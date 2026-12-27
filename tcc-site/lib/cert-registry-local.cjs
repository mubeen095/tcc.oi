/* Local dev certificate registry (in-memory, no fake preloaded credentials).
 * Mirrors api/certificates/* behaviour for `node server.js`.
 * Production uses the Neon-backed Vercel functions. */
'use strict';

const crypto = require('crypto');

const STATE = { certificates: [], templates: [], history: [], audits: [] };

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...res.locals.securityHeaders });
  res.end(JSON.stringify(body));
}

function safeText(v, max = 240) {
  return String(v == null ? '' : v).trim().slice(0, max);
}

const ID_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function publicId() {
  let raw = '';
  for (let i = 0; i < 12; i += 1) raw += ID_ALPHABET[crypto.randomInt(ID_ALPHABET.length)];
  return `TCC-CERT-${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

function publicCertificate(row) {
  const valid = row.status === 'active' || row.status === 'issued';
  return {
    valid,
    status: row.status,
    certificate_id: row.public_id,
    recipient_name: row.recipient_name,
    certification_title: row.certificate_title,
    course_name: row.course_title,
    issuer_name: row.issuer_name,
    issued_at: row.issue_date,
    expires_at: row.expiry_date,
    verification_url: `http://localhost:${process.env.PORT || 3000}/verify/?id=${encodeURIComponent(row.public_id)}`,
  };
}

function audit(actor, action, targetId, details = {}) {
  STATE.audits.push({ actor: actor ? actor.id : null, action, targetId, details, created_at: new Date().toISOString() });
}

async function handle(req, res, url, ctx) {
  res.locals = res.locals || {};
  res.locals.securityHeaders = ctx.securityHeaders;
  const route = url.split('?')[0].replace('/api/', '').replace(/\/+$/, '');
  const method = req.method;
  const query = new URL('http://x' + req.url).searchParams;
  const body = await ctx.mockBody(req);
  const member = ctx.mockCurrentMember(req);

  if (route === 'lms/health' && method === 'GET') {
    if (!member || member.role !== 'admin') return json(res, 403, { error: 'Admin only (local dev)' });
    return json(res, 200, {
      ok: true,
      service: false,
      components: { tcc_site: 'ok', tcc_db: 'local_memory', moodle: 'not_configured' },
      notes: ['Local dev mock registry. Production uses Neon + separate Moodle deployment.'],
    });
  }

  if (route === 'certificates/verify' && (method === 'GET' || method === 'POST')) {
    const raw = safeText(method === 'GET' ? query.get('id') || query.get('certificate_id') || '' : body.id || body.certificate_id || body.public_id || '', 80);
    if (!raw) return json(res, 400, { error: 'certificate_id is required' });
    if (!/^TCC-CERT-[A-Z0-9-]{8,40}$/i.test(raw)) return json(res, 400, { error: 'Invalid certificate ID format' });
    const id = raw.toUpperCase();
    const row = STATE.certificates.find((c) => c.public_id === id);
    if (!row) return json(res, 404, { ok: false, valid: false, status: 'not_found', certificate_id: id });
    const cert = publicCertificate(row);
    audit(member, 'certificate.verify.public', id, { result: cert.status });
    return json(res, 200, { ok: true, ...cert, blockchain: { enabled: false, anchored: false } });
  }

  if (route === 'certificates/admin') {
    if (!member) return json(res, 401, { error: 'Not signed in' });
    if (member.role !== 'admin') return json(res, 403, { error: 'Admin only' });

    if (method === 'GET') {
      if (query.get('scope') === 'templates') return json(res, 200, { templates: STATE.templates });
      return json(res, 200, { certificates: STATE.certificates.map(publicCertificate) });
    }
    if (method !== 'POST') return json(res, 405, { error: 'Method not allowed' });

    const action = safeText(body.action, 60).toLowerCase();
    if (action === 'create_template') {
      const title = safeText(body.title, 160);
      const slug = safeText(body.slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), 120);
      if (!title || !slug) return json(res, 400, { error: 'title is required' });
      let tpl = STATE.templates.find((t) => t.slug === slug);
      if (!tpl) {
        tpl = { id: STATE.templates.length + 1, slug, title, is_active: true, created_at: new Date().toISOString() };
        STATE.templates.push(tpl);
      } else {
        tpl.title = title;
      }
      audit(member, 'certificate_template.upsert', String(tpl.id), { slug });
      return json(res, 201, { ok: true, template: tpl });
    }

    if (action === 'issue_certificate') {
      const recipientName = safeText(body.recipient_name || body.name, 160);
      const courseTitle = safeText(body.course_title || body.course, 160);
      const certificateTitle = safeText(body.certificate_title || `${courseTitle} Certificate`, 160);
      const recipientEmail = safeText(body.recipient_email || body.email, 254).toLowerCase() || null;
      if (!recipientName || !courseTitle) return json(res, 400, { error: 'recipient_name and course_title are required' });

      const issueDate = safeText(body.issue_date, 20) || new Date().toISOString().slice(0, 10);
      const expiryDate = safeText(body.expiry_date, 20) || null;
      const finalScore = body.final_score == null || body.final_score === '' ? null : Number(body.final_score);
      if (finalScore != null && !Number.isFinite(finalScore)) return json(res, 400, { error: 'final_score must be a number' });

      const existing = STATE.certificates.find(
        (c) => c.recipient_email === recipientEmail && c.recipient_name === recipientName &&
          c.course_title === courseTitle && c.certificate_title === certificateTitle &&
          c.issue_date === issueDate && (c.status === 'active' || c.status === 'issued')
      );
      if (existing) return json(res, 200, { ok: true, certificate: publicCertificate(existing), idempotent: true });

      const cert = {
        id: STATE.certificates.length + 1,
        public_id: publicId(),
        recipient_name: recipientName,
        recipient_email: recipientEmail,
        course_title: courseTitle,
        certificate_title: certificateTitle,
        issuer_name: safeText(body.issuer_name, 120) || 'The Coding Company',
        issue_date: issueDate,
        expiry_date: expiryDate,
        final_score: finalScore,
        status: 'active',
      };
      STATE.certificates.push(cert);
      STATE.history.push({ certificate_id: cert.id, old_status: null, new_status: 'active', created_at: new Date().toISOString() });
      audit(member, 'certificate.issue', cert.public_id, { recipient_name: recipientName, course_title: courseTitle });
      return json(res, 201, { ok: true, certificate: publicCertificate(cert) });
    }

    if (action === 'revoke_certificate') {
      const id = safeText(body.certificate_id || body.public_id || body.id, 80).toUpperCase();
      if (!id) return json(res, 400, { error: 'certificate_id is required' });
      const row = STATE.certificates.find((c) => c.public_id === id);
      if (!row) return json(res, 404, { error: 'Certificate not found' });
      if (row.status !== 'revoked') {
        const old = row.status;
        row.status = 'revoked';
        STATE.history.push({ certificate_id: row.id, old_status: old, new_status: 'revoked', reason: safeText(body.reason, 240), created_at: new Date().toISOString() });
        audit(member, 'certificate.revoke', id, { reason: safeText(body.reason, 240), old_status: old });
      }
      return json(res, 200, { ok: true, certificate: publicCertificate(row) });
    }
    return json(res, 400, { error: 'Unknown action' });
  }

  return null;
}

module.exports = { handle, STATE, safeText, publicId, publicCertificate, audit };

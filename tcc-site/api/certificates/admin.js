const {
  sql, json, readJson, requireAdmin, safeText, publicId,
  verificationHash, audit, normalizeStatus, ISSUER,
} = require('../_lms');
const { queueAndAnchor, queueAndRevoke } = require('../_chain-store');

function chainStatus(result) {
  if (!result || result.reason === 'chain disabled' || result.skipped) return 'disabled';
  if (result.ok && !result.queued) return 'anchored';
  return 'pending';
}

async function listCertificates() {
  const { rows } = await sql`
    SELECT public_id, recipient_name, recipient_email, course_title, certificate_title,
           issuer_name, issue_date, expiry_date, status, final_score, created_at
    FROM tcc_certificates
    ORDER BY created_at DESC
    LIMIT 200
  `;
  return rows;
}

async function listTemplates() {
  const { rows } = await sql`
    SELECT id, slug, title, course_id, is_active, created_at, updated_at
    FROM tcc_certificate_templates
    ORDER BY created_at DESC
    LIMIT 100
  `;
  return rows;
}

async function createTemplate(body, admin) {
  const title = safeText(body.title, 160);
  const slug = safeText(body.slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), 120);
  if (!title || !slug) return { status: 400, body: { error: 'title is required' } };
  const { rows } = await sql`
    INSERT INTO tcc_certificate_templates (slug, title, course_id, background_url, config, created_by)
    VALUES (${slug}, ${title}, ${body.course_id || null}, ${safeText(body.background_url, 500) || null}, ${JSON.stringify(body.config || {})}::jsonb, ${admin.id})
    ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title, updated_at = NOW()
    RETURNING id, slug, title, is_active, created_at
  `;
  await audit({ actorMemberId: admin.id, actorRole: admin.role, action: 'certificate_template.upsert', targetType: 'certificate_template', targetId: String(rows[0].id), details: { slug } });
  return { status: 201, body: { ok: true, template: rows[0] } };
}

async function issueCertificate(body, admin) {
  const recipientName = safeText(body.recipient_name || body.name, 160);
  const courseTitle = safeText(body.course_title || body.course, 160);
  const certificateTitle = safeText(body.certificate_title || `${courseTitle} Certificate`, 160);
  const recipientEmail = safeText(body.recipient_email || body.email, 254).toLowerCase() || null;
  if (!recipientName || !courseTitle) {
    return { status: 400, body: { error: 'recipient_name and course_title are required' } };
  }

  const issueDate = safeText(body.issue_date, 20) || new Date().toISOString().slice(0, 10);
  const expiryDate = safeText(body.expiry_date, 20) || null;
  const finalScore = body.final_score == null || body.final_score === '' ? null : Number(body.final_score);
  if (finalScore != null && !Number.isFinite(finalScore)) {
    return { status: 400, body: { error: 'final_score must be a number' } };
  }

  // Idempotency: same actor + recipient + course + title + issue date returns existing active record.
  const existing = await sql`
    SELECT id, public_id, recipient_name, course_title, certificate_title, issuer_name, issue_date, expiry_date, status, final_score
    FROM tcc_certificates
    WHERE LOWER(recipient_email) IS NOT DISTINCT FROM ${recipientEmail}
      AND recipient_name = ${recipientName}
      AND course_title = ${courseTitle}
      AND certificate_title = ${certificateTitle}
      AND issue_date = ${issueDate}::date
      AND status IN ('active', 'issued')
    ORDER BY created_at DESC
    LIMIT 1
  `;
  if (existing.rows[0]) {
    const chain = await queueAndAnchor(existing.rows[0], { inline: false });
    return { status: 200, body: { ok: true, certificate: existing.rows[0], idempotent: true, chain_status: chainStatus(chain) } };
  }

  for (let i = 0; i < 5; i += 1) {
    const pid = publicId();
    const hash = verificationHash({ pid, recipientName, courseTitle, certificateTitle, issueDate, issuer: ISSUER });
    try {
      const { rows } = await sql`
        INSERT INTO tcc_certificates (
          public_id, member_id, course_id, template_id, exam_attempt_id,
          recipient_name, recipient_email, course_title, certificate_title, issuer_name,
          issue_date, expiry_date, final_score, status, verification_hash, pdf_url, metadata, issued_by
        ) VALUES (
          ${pid}, ${body.member_id || null}, ${body.course_id || null}, ${body.template_id || null}, ${body.exam_attempt_id || null},
          ${recipientName}, ${recipientEmail}, ${courseTitle}, ${certificateTitle}, ${safeText(body.issuer_name, 120) || ISSUER},
          ${issueDate}::date, ${expiryDate ? expiryDate : null}::date, ${finalScore}, 'active', ${hash}, ${safeText(body.pdf_url, 500) || null},
          ${JSON.stringify(body.metadata || {})}::jsonb, ${admin.id}
        )
        RETURNING id, public_id, recipient_name, recipient_email, course_title, certificate_title, issuer_name, issue_date, expiry_date, status, final_score, created_at
      `;
      const cert = rows[0];
      await sql`
        INSERT INTO tcc_certificate_status_history (certificate_id, old_status, new_status, reason, actor_member_id)
        SELECT id, NULL, 'active', ${safeText(body.reason || 'issued', 240)}, ${admin.id}
        FROM tcc_certificates WHERE public_id = ${cert.public_id}
      `;
      await audit({ actorMemberId: admin.id, actorRole: admin.role, action: 'certificate.issue', targetType: 'certificate', targetId: cert.public_id, details: { course_title: courseTitle, recipient_name: recipientName } });
      const chain = await queueAndAnchor(cert, { inline: process.env.CHAIN_ANCHOR_INLINE !== '0' });
      return { status: 201, body: { ok: true, certificate: cert, chain_status: chainStatus(chain) } };
    } catch (e) {
      // retry on public_id collision
      if (i === 4) throw e;
    }
  }
  return { status: 500, body: { error: 'Failed to issue certificate' } };
}

async function revokeCertificate(body, admin) {
  const certId = safeText(body.certificate_id || body.public_id || body.id, 80).toUpperCase();
  const reason = safeText(body.reason, 240) || 'revoked by admin';
  if (!certId) return { status: 400, body: { error: 'certificate_id is required' } };

  const found = await sql`SELECT id, public_id, status FROM tcc_certificates WHERE public_id = ${certId} LIMIT 1`;
  const row = found.rows[0];
  if (!row) return { status: 404, body: { error: 'Certificate not found' } };
  if (row.status === 'revoked') {
    await queueAndRevoke(row.public_id, { inline: false });
    return { status: 200, body: { ok: true, certificate_id: row.public_id, status: 'revoked', idempotent: true } };
  }

  const updated = await sql`
    UPDATE tcc_certificates SET status = 'revoked', updated_at = NOW() WHERE public_id = ${certId}
    RETURNING public_id, status, recipient_name, course_title, certificate_title, issue_date, expiry_date
  `;
  await sql`
    INSERT INTO tcc_certificate_status_history (certificate_id, old_status, new_status, reason, actor_member_id)
    VALUES (${row.id}, ${row.status}, 'revoked', ${reason}, ${admin.id})
  `;
  await audit({ actorMemberId: admin.id, actorRole: admin.role, action: 'certificate.revoke', targetType: 'certificate', targetId: certId, details: { reason, old_status: row.status } });
  const chain = await queueAndRevoke(certId, { inline: process.env.CHAIN_ANCHOR_INLINE !== '0' });
  return { status: 200, body: { ok: true, certificate: updated.rows[0], chain_status: chainStatus(chain) } };
}

module.exports = async function handler(req, res) {
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  try {
    if (req.method === 'GET') {
      const scope = safeText((req.query || {}).scope || 'certificates', 40).toLowerCase();
      if (scope === 'templates') {
        return json(res, 200, { templates: await listTemplates() });
      }
      return json(res, 200, { certificates: await listCertificates() });
    }

    if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
    let body;
    try { body = await readJson(req); } catch { return json(res, 400, { error: 'Invalid JSON' }); }
    const action = safeText(body.action, 60).toLowerCase();

    let result;
    if (action === 'create_template') result = await createTemplate(body, admin);
    else if (action === 'issue_certificate') result = await issueCertificate(body, admin);
    else if (action === 'revoke_certificate') result = await revokeCertificate(body, admin);
    else result = { status: 400, body: { error: 'Unknown action' } };

    return json(res, result.status, result.body);
  } catch (e) {
    const msg = String(e && e.message || '');
    if (msg.includes('tcc_certificates') || msg.includes('tcc_certificate_templates') || msg.includes('relation')) {
      return json(res, 503, { error: 'LMS schema not installed. Run npm run db:setup:lms.' });
    }
    return json(res, 500, { error: 'Certificate admin operation failed' });
  }
};

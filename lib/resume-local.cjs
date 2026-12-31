/* Local-dev Resume -> Portfolio API + public page renderer (in-memory).
 * Mirrors api/resume/* and api/portfolio.js for `node server.js`.
 * No preloaded or fake portfolios; state resets when the server restarts. */
'use strict';

const crypto = require('crypto');
const templates = require('./portfolio-templates.cjs');
const dataUtil = require('./portfolio-data.cjs');
const { renderPortfolio, renderPortfolioNotFound } = require('./portfolio-render.cjs');
const { parseResumeUpload, UploadError } = require('../api/_resume-parse.js');
const certRegistry = require('./cert-registry-local.cjs');

const STATE = {
  drafts: new Map(),       // member_id -> { data, config, updated_at }
  portfolios: new Map(),   // member_id -> { id, member_id, slug, data, config, status, published_at, updated_at }
  revisions: [],           // [{ id, portfolio_id, member_id, slug, data, config, created_at }]
  nextPortfolioId: 1,
  nextRevisionId: 1,
};

function resetState() {
  STATE.drafts.clear();
  STATE.portfolios.clear();
  STATE.revisions.length = 0;
  STATE.nextPortfolioId = 1;
  STATE.nextRevisionId = 1;
}

function json(res, status, body, extraHeaders) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
    ...(extraHeaders || {}),
  });
  res.end(JSON.stringify(body));
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c));
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw) return {};
  return JSON.parse(raw);
}

function requestOrigin(req) {
  const configured = String(process.env.TCC_SITE_ORIGIN || '').replace(/\/+$/, '');
  if (configured) return configured;
  const host = req && req.headers && req.headers.host;
  if (host) return `http://${host}`;
  return `http://localhost:${process.env.PORT || 3000}`;
}

function safeCert(row) {
  if (!row) return null;
  return {
    public_id: row.public_id,
    certificate_title: row.certificate_title,
    course_title: row.course_title,
    issuer_name: row.issuer_name || 'The Coding Company',
    issue_date: row.issue_date,
    expiry_date: row.expiry_date || null,
    status: row.status,
  };
}

function getMemberCertificates(member) {
  if (!member) return [];
  const email = String(member.email || '').toLowerCase();
  return certRegistry.STATE.certificates
    .filter((c) => {
      const active = c.status === 'active' || c.status === 'issued';
      const own = c.member_id === member.id || (email && String(c.recipient_email || '').toLowerCase() === email);
      return active && own;
    })
    .sort((a, b) => String(b.issue_date || '').localeCompare(String(a.issue_date || '')))
    .slice(0, 40)
    .map(safeCert)
    .filter(Boolean);
}

function publicPortfolio(row) {
  if (!row) return null;
  return {
    slug: row.slug,
    status: row.status,
    published_at: row.published_at || null,
    updated_at: row.updated_at || null,
    url: row.slug ? `/portfolio/${encodeURIComponent(row.slug)}/` : null,
  };
}

function revisionsFor(memberId) {
  return STATE.revisions
    .filter((r) => r.member_id === memberId)
    .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)) || b.id - a.id)
    .slice(0, 20)
    .map((r) => ({ id: r.id, slug: r.slug, created_at: r.created_at }));
}

function memberState(member) {
  const draft = STATE.drafts.get(member.id);
  const data = dataUtil.sanitizeData(draft ? draft.data : dataUtil.defaultDataForMember(member));
  const config = templates.sanitizeConfig(draft ? draft.config : templates.defaultConfig());
  const portfolioRow = STATE.portfolios.get(member.id);
  const certificates = getMemberCertificates(member);
  return {
    draft: { data, config, updated_at: draft ? draft.updated_at : null },
    portfolio: portfolioRow ? publicPortfolio(portfolioRow) : null,
    revisions: revisionsFor(member.id),
    certificates,
    check: dataUtil.portfolioCheck(data, certificates),
    suggested_slug: (portfolioRow && portfolioRow.slug) || dataUtil.suggestSlug(data.fullName, member.email),
  };
}

function saveDraft(member, input) {
  const data = dataUtil.sanitizeData(input && input.data);
  const config = templates.sanitizeConfig(input && input.config);
  const row = { data, config, updated_at: new Date().toISOString() };
  STATE.drafts.set(member.id, row);
  return row;
}

function publish(member, input) {
  const data = dataUtil.sanitizeData(input && input.data);
  const config = templates.sanitizeConfig(input && input.config);
  const contentCheck = dataUtil.hasPublishableContent(data);
  if (!contentCheck.ok) return { status: 400, body: { error: contentCheck.error } };
  const slugCheck = dataUtil.validateSlug(input && input.slug);
  if (!slugCheck.ok) return { status: 400, body: { error: slugCheck.error } };
  const slug = slugCheck.slug;
  for (const [memberId, row] of STATE.portfolios) {
    if (memberId !== member.id && row.slug === slug) {
      return { status: 409, body: { error: 'That portfolio address is already taken. Choose another.' } };
    }
  }
  saveDraft(member, { data, config });
  const now = new Date().toISOString();
  const existing = STATE.portfolios.get(member.id);
  const portfolioRow = {
    id: existing ? existing.id : STATE.nextPortfolioId++,
    member_id: member.id,
    slug,
    data,
    config,
    status: 'published',
    published_at: existing && existing.published_at ? existing.published_at : now,
    updated_at: now,
  };
  STATE.portfolios.set(member.id, portfolioRow);
  const rev = {
    id: STATE.nextRevisionId++,
    portfolio_id: portfolioRow.id,
    member_id: member.id,
    slug,
    data,
    config,
    created_at: now,
  };
  STATE.revisions.push(rev);
  return {
    status: 200,
    body: {
      ok: true,
      portfolio: publicPortfolio(portfolioRow),
      revision: { id: rev.id, slug: rev.slug, created_at: rev.created_at },
      revisions: revisionsFor(member.id),
    },
  };
}

function unpublish(member) {
  const row = STATE.portfolios.get(member.id);
  if (!row) return { status: 404, body: { error: 'No portfolio has been published yet.' } };
  row.status = 'unpublished';
  row.updated_at = new Date().toISOString();
  return { status: 200, body: { ok: true, portfolio: publicPortfolio(row) } };
}

function restore(member, revisionId) {
  const id = Number(revisionId);
  if (!Number.isInteger(id) || id <= 0) return { status: 400, body: { error: 'Invalid revision.' } };
  const rev = STATE.revisions.find((r) => r.id === id && r.member_id === member.id);
  if (!rev) return { status: 404, body: { error: 'Revision not found.' } };
  const draft = saveDraft(member, { data: rev.data, config: rev.config });
  return { status: 200, body: { ok: true, draft: { ...draft, restored_from: id } } };
}

function findPublished(slug) {
  const check = dataUtil.validateSlug(slug);
  if (!check.ok) return null;
  for (const row of STATE.portfolios.values()) {
    if (row.slug === check.slug && row.status === 'published') {
      const member = { id: row.member_id, email: '' };
      const owner = findMemberById(row.member_id);
      return { ...row, certificates: getMemberCertificates(owner || member) };
    }
  }
  return null;
}

// ctx.members is provided by server.js; used only to match certificate emails in local dev.
let activeMembers = [];
function findMemberById(id) {
  return activeMembers.find((m) => m.id === id) || null;
}

function scriptHash(html) {
  const m = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html);
  if (!m) return '';
  return crypto.createHash('sha256').update(m[1], 'utf8').digest('base64');
}

function sendHtml(req, res, status, html, { noindex = false } = {}) {
  const hash = scriptHash(html);
  const csp = [
    "default-src 'none'",
    "style-src 'self' 'unsafe-inline'",
    `script-src ${hash ? `'sha256-${hash}'` : "'none'"}`,
    "img-src 'self' data:",
    "font-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ].join('; ');
  res.writeHead(status, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Security-Policy': csp,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Cache-Control': status === 200 ? 'public, max-age=0, must-revalidate' : 'no-store',
    ...(noindex ? { 'X-Robots-Tag': 'noindex, nofollow' } : {}),
  });
  res.end(req && req.method === 'HEAD' ? undefined : html);
}

function servePortfolio(req, res, slug, ctx) {
  if (ctx && Array.isArray(ctx.members)) activeMembers = ctx.members;
  const origin = requestOrigin(req);
  const row = findPublished(slug);
  if (!row) return sendHtml(req, res, 404, renderPortfolioNotFound(origin), { noindex: true });
  const rendered = renderPortfolio({ portfolio: row, preview: false, origin });
  return sendHtml(req, res, 200, rendered.html, { noindex: rendered.noindex });
}

async function handle(req, res, url, ctx) {
  if (ctx && Array.isArray(ctx.members)) activeMembers = ctx.members;
  const route = url.split('?')[0].replace('/api/', '').replace(/\/+$/, '');
  const method = req.method;
  const query = new URL('http://x' + req.url).searchParams;
  const member = ctx.mockCurrentMember(req);
  const origin = requestOrigin(req);

  if (route === 'resume/profile' && method === 'GET') {
    if (!member) return json(res, 401, { error: 'Not signed in', meta: templates.publicMeta() });
    return json(res, 200, { ok: true, ...memberState(member), meta: templates.publicMeta() });
  }

  if (route === 'resume/profile' && method === 'PUT') {
    if (!member) return json(res, 401, { error: 'Not signed in' });
    let body;
    try { body = await readJsonBody(req); } catch (_) { return json(res, 400, { error: 'Invalid JSON' }); }
    const draft = saveDraft(member, body);
    const certificates = getMemberCertificates(member);
    return json(res, 200, { ok: true, draft, certificates, check: dataUtil.portfolioCheck(draft.data, certificates) });
  }

  if (route === 'resume/preview') {
    if (method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
    if (!member) return json(res, 401, { error: 'Not signed in' });
    let body;
    try { body = await readJsonBody(req); } catch (_) { return json(res, 400, { error: 'Invalid JSON' }); }
    const data = dataUtil.sanitizeData(body.data);
    const config = templates.sanitizeConfig(body.config);
    const certificates = getMemberCertificates(member);
    const rendered = renderPortfolio({ portfolio: { slug: '', data, config, certificates }, preview: true, origin });
    return json(res, 200, { ok: true, html: rendered.html, check: dataUtil.portfolioCheck(data, certificates), certificates });
  }

  if (route === 'resume/import') {
    if (method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
    if (!member) return json(res, 401, { error: 'Not signed in' });
    try {
      const result = await parseResumeUpload(req);
      return json(res, 200, { ok: true, data: result.data, meta: result.meta });
    } catch (err) {
      if (err instanceof UploadError) return json(res, err.status, { error: err.message });
      return json(res, 422, { error: 'Could not read that resume. Upload a text-based PDF or DOCX.' });
    }
  }

  if (route === 'resume/publish') {
    if (method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
    if (!member) return json(res, 401, { error: 'Not signed in' });
    let body;
    try { body = await readJsonBody(req); } catch (_) { return json(res, 400, { error: 'Invalid JSON' }); }
    const action = String(body.action || 'publish').trim().toLowerCase();
    if (action === 'publish') {
      const result = publish(member, body);
      return json(res, result.status, result.body);
    }
    if (action === 'unpublish') {
      const result = unpublish(member);
      return json(res, result.status, result.body);
    }
    if (action === 'restore') {
      const result = restore(member, body.revision_id || body.id);
      return json(res, result.status, result.body);
    }
    return json(res, 400, { error: `Unknown action: ${action}` });
  }

  if (route === 'portfolio' && (method === 'GET' || method === 'HEAD')) {
    const slug = query.get('slug') || '';
    if (!slug) return sendHtml(req, res, 404, renderPortfolioNotFound(origin), { noindex: true });
    return servePortfolio(req, res, slug, ctx);
  }

  return null;
}

module.exports = {
  handle,
  servePortfolio,
  STATE,
  resetState,
  getMemberCertificates,
  memberState,
  publicPortfolio,
  requestOrigin,
};

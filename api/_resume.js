/* Production data layer for TCC Resume -> Portfolio (Neon Postgres).
 * Tables are additive: tcc_resume_drafts, tcc_portfolios, tcc_portfolio_revisions.
 * Run `npm run db:setup:resume` before first use. */
'use strict';

const crypto = require('crypto');
const { sql, json, readJson, getSessionMember } = require('./_db');
const templates = require('../lib/portfolio-templates.cjs');
const dataUtil = require('../lib/portfolio-data.cjs');
const { renderPortfolio, renderPortfolioNotFound } = require('../lib/portfolio-render.cjs');

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function siteOrigin(req) {
  const configured = String(process.env.TCC_SITE_ORIGIN || '').replace(/\/+$/, '');
  if (configured) return configured;
  if (req && req.headers && req.headers.host) {
    const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() || 'https';
    return `${proto}://${req.headers.host}`;
  }
  return 'https://thecodingcompany.io';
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

async function getMemberCertificates(member) {
  if (!member) return [];
  try {
    const email = String(member.email || '').toLowerCase();
    const { rows } = await sql`
      SELECT public_id, certificate_title, course_title, issuer_name, issue_date, expiry_date, status
      FROM tcc_certificates
      WHERE status IN ('active', 'issued')
        AND (member_id = ${member.id} OR (${email} <> '' AND LOWER(recipient_email) = ${email}))
      ORDER BY issue_date DESC, id DESC
      LIMIT 40
    `;
    return rows.map(safeCert).filter(Boolean);
  } catch (_) {
    // Certificate tables live in the LMS schema; the portfolio still works before that migration.
    return [];
  }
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

function publicRevision(row) {
  return { id: row.id, slug: row.slug || '', created_at: row.created_at || null };
}

async function listRevisions(memberId) {
  try {
    const { rows } = await sql`
      SELECT r.id, r.slug, r.created_at
      FROM tcc_portfolio_revisions r
      JOIN tcc_portfolios p ON p.id = r.portfolio_id
      WHERE p.member_id = ${memberId}
      ORDER BY r.created_at DESC, r.id DESC
      LIMIT 20
    `;
    return rows.map(publicRevision);
  } catch (_) {
    return [];
  }
}

async function getMemberState(member) {
  const [draftRes, portfolioRes, revisions, certificates] = await Promise.all([
    sql`SELECT data, config, updated_at FROM tcc_resume_drafts WHERE member_id = ${member.id} LIMIT 1`,
    sql`SELECT slug, status, published_at, updated_at FROM tcc_portfolios WHERE member_id = ${member.id} LIMIT 1`,
    listRevisions(member.id),
    getMemberCertificates(member),
  ]);
  const draftRow = draftRes.rows[0] || null;
  const data = dataUtil.sanitizeData(draftRow ? draftRow.data : dataUtil.defaultDataForMember(member));
  const config = templates.sanitizeConfig(draftRow ? draftRow.config : templates.defaultConfig());
  const portfolio = portfolioRes.rows[0] ? publicPortfolio(portfolioRes.rows[0]) : null;
  const suggestedSlug = (portfolio && portfolio.slug) || dataUtil.suggestSlug(data.fullName, member.email);
  return {
    draft: { data, config, updated_at: draftRow ? draftRow.updated_at : null },
    portfolio,
    revisions,
    certificates,
    check: dataUtil.portfolioCheck(data, certificates),
    suggested_slug: suggestedSlug,
  };
}

async function saveDraft(member, input) {
  const data = dataUtil.sanitizeData(input && input.data);
  const config = templates.sanitizeConfig(input && input.config);
  const { rows } = await sql`
    INSERT INTO tcc_resume_drafts (member_id, data, config, updated_at)
    VALUES (${member.id}, ${JSON.stringify(data)}::jsonb, ${JSON.stringify(config)}::jsonb, NOW())
    ON CONFLICT (member_id) DO UPDATE
      SET data = EXCLUDED.data, config = EXCLUDED.config, updated_at = NOW()
    RETURNING data, config, updated_at
  `;
  return { data: rows[0].data, config: templates.sanitizeConfig(rows[0].config), updated_at: rows[0].updated_at };
}

async function audit(member, action, targetId, details) {
  try {
    await sql`
      INSERT INTO tcc_audit_logs (actor_member_id, actor_role, action, target_type, target_id, details)
      VALUES (${member.id}, ${member.role || 'member'}, ${action}, 'portfolio', ${String(targetId || '')}, ${JSON.stringify(details || {})}::jsonb)
    `;
  } catch (_) {
    // Audit failure must not break publishing.
  }
}

async function publishPortfolio(member, input) {
  const data = dataUtil.sanitizeData(input && input.data);
  const config = templates.sanitizeConfig(input && input.config);
  const contentCheck = dataUtil.hasPublishableContent(data);
  if (!contentCheck.ok) throw new HttpError(400, contentCheck.error);
  const slugCheck = dataUtil.validateSlug(input && input.slug);
  if (!slugCheck.ok) throw new HttpError(400, slugCheck.error);
  const slug = slugCheck.slug;

  try {
    await saveDraft(member, { data, config });
    const taken = await sql`
      SELECT id FROM tcc_portfolios WHERE slug = ${slug} AND member_id <> ${member.id} LIMIT 1
    `;
    if (taken.rows.length) throw new HttpError(409, 'That portfolio address is already taken. Choose another.');

    const { rows } = await sql`
      INSERT INTO tcc_portfolios (member_id, slug, data, config, status, published_at, updated_at)
      VALUES (${member.id}, ${slug}, ${JSON.stringify(data)}::jsonb, ${JSON.stringify(config)}::jsonb, 'published', NOW(), NOW())
      ON CONFLICT (member_id) DO UPDATE
        SET slug = EXCLUDED.slug, data = EXCLUDED.data, config = EXCLUDED.config,
            status = 'published', published_at = COALESCE(tcc_portfolios.published_at, NOW()), updated_at = NOW()
      RETURNING id, slug, status, published_at, updated_at
    `;
    const portfolio = rows[0];
    const rev = await sql`
      INSERT INTO tcc_portfolio_revisions (portfolio_id, slug, data, config)
      VALUES (${portfolio.id}, ${slug}, ${JSON.stringify(data)}::jsonb, ${JSON.stringify(config)}::jsonb)
      RETURNING id, slug, created_at
    `;
    await audit(member, 'portfolio.publish', slug, { template: config.templateId, palette: config.colorPalette });
    return {
      ok: true,
      portfolio: publicPortfolio(portfolio),
      revision: publicRevision(rev.rows[0]),
      revisions: await listRevisions(member.id),
    };
  } catch (err) {
    if (err && err.code === '23505') throw new HttpError(409, 'That portfolio address is already taken. Choose another.');
    throw err;
  }
}

async function unpublishPortfolio(member) {
  const { rows } = await sql`
    UPDATE tcc_portfolios SET status = 'unpublished', updated_at = NOW()
    WHERE member_id = ${member.id}
    RETURNING slug, status, published_at, updated_at
  `;
  if (!rows[0]) throw new HttpError(404, 'No portfolio has been published yet.');
  await audit(member, 'portfolio.unpublish', rows[0].slug, {});
  return { ok: true, portfolio: publicPortfolio(rows[0]) };
}

async function restoreRevision(member, revisionId) {
  const id = Number(revisionId);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, 'Invalid revision.');
  const { rows } = await sql`
    SELECT r.id, r.data, r.config, r.created_at
    FROM tcc_portfolio_revisions r
    JOIN tcc_portfolios p ON p.id = r.portfolio_id
    WHERE r.id = ${id} AND p.member_id = ${member.id}
    LIMIT 1
  `;
  if (!rows[0]) throw new HttpError(404, 'Revision not found.');
  const draft = await saveDraft(member, { data: rows[0].data, config: rows[0].config });
  await audit(member, 'portfolio.restore', String(id), {});
  return { ok: true, draft: { ...draft, restored_from: id } };
}

async function getPublishedPortfolio(slug) {
  const slugCheck = dataUtil.validateSlug(slug);
  if (!slugCheck.ok) return null;
  const { rows } = await sql`
    SELECT p.id, p.member_id, p.slug, p.data, p.config, p.status, p.published_at, p.updated_at, m.email AS member_email
    FROM tcc_portfolios p
    JOIN members m ON m.id = p.member_id
    WHERE p.slug = ${slugCheck.slug} AND p.status = 'published'
    LIMIT 1
  `;
  const row = rows[0];
  if (!row) return null;
  let certs = [];
  try {
    const email = String(row.member_email || '').toLowerCase();
    const res = await sql`
      SELECT public_id, certificate_title, course_title, issuer_name, issue_date, expiry_date, status
      FROM tcc_certificates
      WHERE status IN ('active', 'issued')
        AND (member_id = ${row.member_id} OR (${email} <> '' AND LOWER(recipient_email) = ${email}))
      ORDER BY issue_date DESC, id DESC
      LIMIT 40
    `;
    certs = res.rows.map(safeCert).filter(Boolean);
  } catch (_) {}
  return { ...row, certificates: certs };
}

function hashIp(req) {
  const forwarded = String(req.headers && (req.headers['x-forwarded-for'] || req.headers['x-real-ip']) || '')
    .split(',')[0].trim();
  if (!forwarded) return null;
  return crypto.createHash('sha256').update(`tcc-portfolio-view|${forwarded}`).digest('hex').slice(0, 32);
}

module.exports = {
  HttpError,
  siteOrigin,
  safeCert,
  getMemberCertificates,
  publicPortfolio,
  publicRevision,
  listRevisions,
  getMemberState,
  saveDraft,
  publishPortfolio,
  unpublishPortfolio,
  restoreRevision,
  getPublishedPortfolio,
  audit,
  hashIp,
  // re-exports used by handlers
  sql, json, readJson, getSessionMember,
  templates, dataUtil, renderPortfolio, renderPortfolioNotFound,
};

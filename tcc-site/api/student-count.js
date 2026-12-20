/* ============================================================================
 * /api/student-count — shared "students trained" counter
 *
 *   GET  → { count, baseline, cohort }
 *   POST → increments once per visitor per day (cookie + server dedupe),
 *          then returns { count, baseline, cohort, incremented }
 *
 * Baseline is 12,386 (13th cohort). The count only ever moves forward.
 * Production uses Vercel Postgres via @vercel/postgres; the table is created
 * lazily so no migration step is required. Local dev uses the equivalent
 * handler in server.js backed by an ignored JSON state file.
 * ==========================================================================*/
'use strict';

const crypto = require('crypto');
const { sql } = require('@vercel/postgres');

const BASELINE = 12386;
const COHORT = '13th cohort';
const VISITOR_COOKIE = 'tcc_visit';
const COOKIE_SECURE = process.env.NODE_ENV === 'production' ? '; Secure' : '';
const BOT_RE = /(bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|quora link preview|pinterest|vkshare|w3c_validator|lighthouse|pagespeed|headlesschrome|phantomjs|curl\/|wget\/|python-requests|go-http-client|axios\/)/i;

function reply(res, status, body, extraHeaders) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (extraHeaders) for (const [k, v] of Object.entries(extraHeaders)) res.setHeader(k, v);
  res.end(JSON.stringify(body));
}

function readCookie(req, name) {
  const cookie = req.headers.cookie || '';
  const m = cookie.match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
  return m ? decodeURIComponent(m[1]) : null;
}

function visitorId(req) {
  const existing = readCookie(req, VISITOR_COOKIE);
  if (existing && /^[a-f0-9]{16,64}$/i.test(existing)) return { id: existing, fresh: false };
  return { id: crypto.randomBytes(16).toString('hex'), fresh: true };
}

function visitKey(id) {
  const day = new Date().toISOString().slice(0, 10);
  return crypto.createHash('sha256').update(id + '|' + day).digest('hex').slice(0, 40);
}

function isBot(req) {
  const ua = String(req.headers['user-agent'] || '');
  if (!ua) return true; // require an explicit user agent
  return BOT_RE.test(ua);
}

async function ensureSchema() {
  await sql`
    CREATE TABLE IF NOT EXISTS student_counter (
      id int PRIMARY KEY DEFAULT 1,
      count bigint NOT NULL DEFAULT 0,
      updated_at timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT student_counter_singleton CHECK (id = 1)
    )
  `;
  await sql`
    INSERT INTO student_counter (id, count)
    VALUES (1, ${BASELINE})
    ON CONFLICT (id) DO NOTHING
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS student_visits (
      visit_key text PRIMARY KEY,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;
  // Keep the dedupe table small; keys are already date-scoped.
  await sql`DELETE FROM student_visits WHERE created_at < NOW() - INTERVAL '3 days'`;
}

async function getCount() {
  const { rows } = await sql`SELECT count FROM student_counter WHERE id = 1`;
  const n = Number(rows[0] && rows[0].count);
  return Number.isFinite(n) && n >= BASELINE ? n : BASELINE;
}

async function recordVisit(key) {
  const inserted = await sql`
    INSERT INTO student_visits (visit_key) VALUES (${key})
    ON CONFLICT (visit_key) DO NOTHING
    RETURNING visit_key
  `;
  if (!inserted.rows.length) return { incremented: false, count: await getCount() };
  const { rows } = await sql`
    UPDATE student_counter
    SET count = GREATEST(count + 1, ${BASELINE + 1}), updated_at = now()
    WHERE id = 1
    RETURNING count
  `;
  return { incremented: true, count: Number(rows[0] && rows[0].count) || BASELINE + 1 };
}

module.exports = async function handler(req, res) {
  const method = req.method || 'GET';
  if (method !== 'GET' && method !== 'POST' && method !== 'HEAD') {
    return reply(res, 405, { error: 'Method not allowed' }, { Allow: 'GET, POST' });
  }

  const visitor = visitorId(req);
  const headers = {};
  if (visitor.fresh) {
    headers['Set-Cookie'] = `${VISITOR_COOKIE}=${visitor.id}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400${COOKIE_SECURE}`;
  }

  try {
    await ensureSchema();
    const current = await getCount();
    let count = current;
    let incremented = false;

    if (method === 'POST' && !isBot(req)) {
      const r = await recordVisit(visitKey(visitor.id));
      count = r.count;
      incremented = r.incremented;
    }

    if (method === 'HEAD') {
      res.statusCode = 200;
      res.setHeader('Cache-Control', 'no-store, max-age=0');
      if (headers['Set-Cookie']) res.setHeader('Set-Cookie', headers['Set-Cookie']);
      return res.end();
    }

    return reply(res, 200, {
      count,
      baseline: BASELINE,
      cohort: COHORT,
      incremented,
      updatedAt: new Date().toISOString()
    }, headers);
  } catch (err) {
    // Never break the page: return the verified baseline if storage is absent.
    return reply(res, 200, {
      count: BASELINE,
      baseline: BASELINE,
      cohort: COHORT,
      incremented: false,
      degraded: true
    }, headers);
  }
};

module.exports.BASELINE = BASELINE;
module.exports.COHORT = COHORT;
module.exports.visitorId = visitorId;
module.exports.visitKey = visitKey;
module.exports.isBot = isBot;
module.exports.readCookie = readCookie;

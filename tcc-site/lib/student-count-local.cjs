/* ============================================================================
 * Local development handler for /api/student-count.
 *
 * Mirrors api/student-count.js (Postgres) with an ignored JSON state file so
 * the live counter works without a database. Dedupe is once per visitor
 * cookie (tcc_visit, valid 24h) per UTC day; bots and empty user agents never
 * increment; the count never moves backward.
 * ==========================================================================*/
'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const BASELINE = 12386;
const COHORT = '13th cohort';
const COOKIE = 'tcc_visit';
const MAX_COOKIE_AGE_MS = 3 * 24 * 60 * 60 * 1000;
const BOT_RE = /(bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|quora link preview|pinterest|vkshare|w3c_validator|lighthouse|pagespeed|headlesschrome|phantomjs|curl\/|wget\/|python-requests|go-http-client|axios\/)/i;

function reply(res, status, body, extraHeaders) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (extraHeaders) for (const [k, v] of Object.entries(extraHeaders)) res.setHeader(k, v);
  res.end(JSON.stringify(body));
}

function loadState(file) {
  const state = { count: BASELINE, visits: {} };
  try {
    if (fs.existsSync(file)) {
      const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (parsed && Number.isFinite(Number(parsed.count))) {
        state.count = Math.max(BASELINE, Math.round(Number(parsed.count)));
      }
      if (parsed && parsed.visits && typeof parsed.visits === 'object') {
        state.visits = parsed.visits;
      }
    }
  } catch { /* start from baseline if the local state file is unreadable */ }
  return state;
}

function saveState(file, state, now = Date.now()) {
  const cutoff = now - MAX_COOKIE_AGE_MS;
  for (const [k, t] of Object.entries(state.visits)) {
    if (Number(t) < cutoff) delete state.visits[k];
  }
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(state));
  } catch { /* read-only environments still get an in-memory count */ }
}

function handle(req, res, opts = {}) {
  const baseline = Number.isFinite(Number(opts.baseline)) ? Number(opts.baseline) : BASELINE;
  const cohort = opts.cohort || COHORT;
  const stateFile = opts.stateFile || path.join(__dirname, '..', 'data', 'student-count.local.json');
  const method = req.method || 'GET';
  const now = opts.now instanceof Date ? opts.now : new Date();
  const today = now.toISOString().slice(0, 10);
  const state = opts.state || loadState(stateFile);

  if (!['GET', 'POST', 'HEAD'].includes(method)) {
    res.setHeader('Allow', 'GET, POST');
    return reply(res, 405, { error: 'Method not allowed' });
  }

  const cookieHeader = req.headers.cookie || '';
  const m = cookieHeader.match(new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]+)'));
  let visitor = m ? decodeURIComponent(m[1]) : null;
  let fresh = false;
  if (!visitor || !/^[a-f0-9]{16,64}$/i.test(visitor)) {
    visitor = crypto.randomBytes(16).toString('hex');
    fresh = true;
  }
  const headers = {};
  if (fresh) headers['Set-Cookie'] = `${COOKIE}=${visitor}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`;

  const ua = String(req.headers['user-agent'] || '');
  const bot = !ua || BOT_RE.test(ua);
  let incremented = false;
  if (method === 'POST' && !bot) {
    const key = crypto.createHash('sha256').update(visitor + '|' + today).digest('hex').slice(0, 40);
    if (!state.visits[key]) {
      state.visits[key] = now.getTime();
      state.count = Math.max(baseline + 1, state.count + 1);
      incremented = true;
      saveState(stateFile, state, now.getTime());
    }
  }

  if (method === 'HEAD') {
    for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
    res.setHeader('Cache-Control', 'no-store, max-age=0');
    res.statusCode = 200;
    return res.end();
  }

  return reply(res, 200, {
    count: state.count,
    baseline,
    cohort,
    incremented,
    updatedAt: now.toISOString()
  }, headers);
}

module.exports = { handle, loadState, saveState, BASELINE, COHORT };

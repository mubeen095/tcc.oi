const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');

function mockRes() {
  const res = {
    statusCode: 200,
    headers: {},
    body: '',
    setHeader(k, v) { this.headers[k] = v; },
    writeHead(status, headers = {}) { this.statusCode = status; Object.assign(this.headers, headers); },
    end(body) { if (body) this.body = body; },
  };
  return res;
}

function mockReq({ method = 'GET', url = '/', query = null, body = null, headers = {}, member = null } = {}) {
  const resolvedQuery = query || Object.fromEntries(new URL('http://x' + url).searchParams);
  return { method, url, query: resolvedQuery, headers, member, async *[Symbol.asyncIterator]() {
    if (body !== null) yield Buffer.from(JSON.stringify(body));
  } };
}

test('additive LMS schema never mutates existing TCC tables', () => {
  const sql = fs.readFileSync(path.join(ROOT, 'scripts/schema-lms.js'), 'utf8');
  const statements = [...sql.matchAll(/sql`([\s\S]*?)`/g)].map((m) => m[1]).join('\n');
  assert.match(statements, /CREATE TABLE IF NOT EXISTS tcc_certificates/);
  assert.match(statements, /CREATE TABLE IF NOT EXISTS tcc_proctor_events/);
  assert.match(statements, /CREATE TABLE IF NOT EXISTS tcc_exam_attempts/);
  assert.doesNotMatch(statements, /\b(DROP|ALTER|TRUNCATE)\b/i);
  for (const existing of ['members', 'sessions', 'submissions', 'otp_challenges']) {
    assert.doesNotMatch(statements, new RegExp(`(DROP|ALTER|UPDATE|DELETE\\s+FROM)\\s+${existing}\\b`, 'i'));
  }
});

test('local-dev certificate registry lifecycle is consistent and safe', async () => {
  const registry = require(path.join(ROOT, 'lib/cert-registry-local.cjs'));
  const ctx = {
    securityHeaders: {},
    mockBody: async (req) => {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      return chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : {};
    },
    mockCurrentMember: (req) => req.member || null,
  };
  const admin = { id: 1, name: 'Admin', email: 'admin@example.com', role: 'admin' };
  const member = { id: 2, name: 'Student', email: 'student@example.com', role: 'member' };

  const call = async (req) => {
    const res = mockRes();
    await registry.handle(req, res, req.url, ctx);
    return { status: res.statusCode, body: JSON.parse(res.body) };
  };

  // Non-admin cannot issue.
  const denied = await call(mockReq({ method: 'POST', url: '/api/certificates/admin', body: { action: 'issue_certificate' }, member }));
  assert.equal(denied.status, 403);

  // Admin issues certificate with idempotency.
  const payload = {
    action: 'issue_certificate',
    recipient_name: 'Ada Lovelace',
    recipient_email: 'ada@example.com',
    course_title: 'AI Engineering',
    certificate_title: 'TCC AI Engineering Certificate',
    final_score: 92,
  };
  const issued = await call(mockReq({ method: 'POST', url: '/api/certificates/admin', body: payload, member: admin }));
  assert.equal(issued.status, 201);
  assert.match(issued.body.certificate.certificate_id, /^TCC-CERT-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
  assert.equal(issued.body.certificate.valid, true);

  const again = await call(mockReq({ method: 'POST', url: '/api/certificates/admin', body: payload, member: admin }));
  assert.equal(again.status, 200);
  assert.equal(again.body.idempotent, true);
  assert.equal(again.body.certificate.certificate_id, issued.body.certificate.certificate_id);

  const id = issued.body.certificate.certificate_id;

  // Public verify returns safe fields only.
  const ok = await call(mockReq({ url: `/api/certificates/verify?id=${id}` }));
  assert.equal(ok.status, 200);
  assert.equal(ok.body.valid, true);
  assert.equal(ok.body.recipient_name, 'Ada Lovelace');
  assert.equal(ok.body.recipient_email, undefined);
  assert.equal(ok.body.final_score, undefined);
  assert.equal(ok.body.verification_hash, undefined);

  // Invalid ID and unknown ID.
  const bad = await call(mockReq({ url: '/api/certificates/verify?id=nope' }));
  assert.equal(bad.status, 400);
  const missing = await call(mockReq({ url: '/api/certificates/verify?id=TCC-CERT-AAAA-BBBB-CCCC' }));
  assert.equal(missing.status, 404);
  assert.equal(missing.body.valid, false);

  // Revoke => verification shows revoked.
  const revoked = await call(mockReq({ method: 'POST', url: '/api/certificates/admin', body: { action: 'revoke_certificate', certificate_id: id, reason: 'test' }, member: admin }));
  assert.equal(revoked.status, 200);
  assert.equal(revoked.body.certificate.status, 'revoked');
  const checked = await call(mockReq({ url: `/api/certificates/verify?id=${id}` }));
  assert.equal(checked.body.valid, false);
  assert.equal(checked.body.status, 'revoked');
});

test('production verify handler rejects invalid IDs and exposes only public fields', async () => {
  const dbPath = require.resolve(path.join(ROOT, 'api/_db.js'));
  const postgresPath = require.resolve('@vercel/postgres');
  const db = require.cache[dbPath];
  const pg = require.cache[postgresPath];
  const verifyPath = require.resolve(path.join(ROOT, 'api/certificates/verify.js'));
  const lmsPath = require.resolve(path.join(ROOT, 'api/_lms.js'));

  const row = {
    id: '7',
    public_id: 'TCC-CERT-ABCD-EFGH-IJKL',
    recipient_name: 'Grace Hopper',
    course_title: 'Cloud Foundations',
    certificate_title: 'TCC Cloud Foundations Certificate',
    issuer_name: 'The Coding Company',
    issue_date: '2026-12-27',
    expiry_date: null,
    status: 'active',
  };
  const sql = async (strings, ...values) => {
    const text = strings.join('?');
    if (text.includes('FROM tcc_certificates')) return { rows: [row] };
    return { rows: [] };
  };

  require.cache[postgresPath] = { id: postgresPath, filename: postgresPath, loaded: true, exports: { sql } };
  require.cache[dbPath] = {
    id: dbPath, filename: dbPath, loaded: true,
    exports: {
      sql,
      json: (res, status, body) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(body)); },
      readJson: async (req) => {
        const chunks = [];
        for await (const c of req) chunks.push(c);
        return chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : {};
      },
      getSessionMember: async () => null,
    },
  };
  delete require.cache[lmsPath];
  delete require.cache[verifyPath];
  try {
    const handler = require(verifyPath);
    const invalid = mockRes();
    await handler(mockReq({ url: '/api/certificates/verify?id=bad' }), invalid);
    assert.equal(invalid.statusCode, 400);

    const valid = mockRes();
    await handler(mockReq({ url: '/api/certificates/verify?id=tcc-cert-abcd-efgh-ijkl' }), valid);
    const body = JSON.parse(valid.body);
    assert.equal(valid.statusCode, 200);
    assert.equal(body.valid, true);
    assert.equal(body.recipient_name, 'Grace Hopper');
    assert.equal(body.recipient_email, undefined);
    assert.equal(body.verification_hash, undefined);
  } finally {
    delete require.cache[verifyPath];
    delete require.cache[lmsPath];
    if (db) require.cache[dbPath] = db; else delete require.cache[dbPath];
    if (pg) require.cache[postgresPath] = pg; else delete require.cache[postgresPath];
  }
});

test('public verification page carries required SEO metadata and no private fields', () => {
  const html = fs.readFileSync(path.join(ROOT, 'public/verify/index.html'), 'utf8');
  assert.match(html, /<link rel="canonical" href="https:\/\/thecodingcompany\.io\/verify\/">/);
  assert.match(html, /<meta property="og:image" content="https:\/\/thecodingcompany\.io\/tcc-og\.png">/);
  assert.match(html, /<meta name="twitter:url" content="https:\/\/thecodingcompany\.io\/verify\/">/);
  assert.match(html, /\/api\/certificates\/verify/);
  assert.doesNotMatch(html, /recipient_email|verification_hash|exam_answers/i);
});

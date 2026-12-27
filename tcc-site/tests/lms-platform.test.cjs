const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.join(__dirname, '..');
const REPO = path.join(ROOT, '..');

function mockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: '',
    setHeader(k, v) { this.headers[k] = v; },
    writeHead(status, headers = {}) { this.statusCode = status; Object.assign(this.headers, headers); },
    end(body) { if (body) this.body = body; },
  };
}

function mockReq({ method = 'GET', url = '/', body = null, headers = {}, member = null } = {}) {
  return {
    method, url, headers, member,
    query: Object.fromEntries(new URL('http://x' + url).searchParams),
    async *[Symbol.asyncIterator]() {
      if (body !== null) yield Buffer.from(typeof body === 'string' ? body : JSON.stringify(body));
    },
  };
}

async function rawBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return Buffer.concat(chunks).toString('utf8');
}

test('service HMAC signing is valid, tamper-proof, and rejects stale timestamps', async () => {
  const { signedHeaders } = require(path.join(ROOT, 'scripts/tcc-service-sign.cjs'));
  const prev = process.env.TCC_LMS_SERVICE_TOKEN;
  process.env.TCC_LMS_SERVICE_TOKEN = 'test-service-secret-value';
  delete require.cache[require.resolve(path.join(ROOT, 'api/_lms.js'))];
  try {
    const { verifySignedRequest } = require(path.join(ROOT, 'api/_lms.js'));
    const payload = { action: 'sync_run', source: 'moodle' };
    const body = JSON.stringify(payload);
    const headers = signedHeaders({ method: 'POST', path: '/api/lms/sync', body });
    const req = mockReq({ method: 'POST', url: '/api/lms/sync', headers, body });
    assert.equal(await verifySignedRequest(req, body), true);

    const tampered = mockReq({ method: 'POST', url: '/api/lms/sync', headers, body: JSON.stringify({ action: 'evil' }) });
    assert.equal(await verifySignedRequest(tampered, JSON.stringify({ action: 'evil' })), false);

    const staleHeaders = signedHeaders({ method: 'POST', path: '/api/lms/sync', body, timestamp: Date.now() - 10 * 60 * 1000 });
    const stale = mockReq({ method: 'POST', url: '/api/lms/sync', headers: staleHeaders, body });
    assert.equal(await verifySignedRequest(stale, body), false);

    const anon = mockReq({ method: 'GET', url: '/api/lms/health' });
    assert.equal(await verifySignedRequest(anon, ''), false);
  } finally {
    if (prev == null) delete process.env.TCC_LMS_SERVICE_TOKEN;
    else process.env.TCC_LMS_SERVICE_TOKEN = prev;
    delete require.cache[require.resolve(path.join(ROOT, 'api/_lms.js'))];
  }
});

test('private R2 presigner uses SigV4 and never embeds the secret key', () => {
  const { presignR2, r2Configured } = require(path.join(ROOT, 'lib/r2-presign.cjs'));
  const env = {
    R2_ACCOUNT_ID: 'acct123',
    R2_ACCESS_KEY_ID: 'access-key-id',
    R2_SECRET_ACCESS_KEY: 'super-secret-key-do-not-leak',
    R2_BUCKET: 'tcc-private-evidence',
  };
  assert.equal(r2Configured(env), true);
  assert.equal(r2Configured({}), false);
  const signed = presignR2({ method: 'GET', key: 'evidence/ev-1/snapshot.jpg', expiresSeconds: 120, env });
  assert.match(signed.url, /^https:\/\/acct123\.r2\.cloudflarestorage\.com\/tcc-private-evidence\/evidence\/ev-1\/snapshot\.jpg\?/);
  assert.match(signed.url, /X-Amz-Algorithm=AWS4-HMAC-SHA256/);
  assert.match(signed.url, /X-Amz-Signature=[0-9a-f]{64}/);
  assert.match(signed.url, /X-Amz-Expires=120/);
  assert.doesNotMatch(signed.url, /super-secret-key-do-not-leak/);
  assert.equal(signed.expiresSeconds, 120);
  assert.throws(() => presignR2({ key: '../escape', env }), /Invalid object key/);
  const minioEnv = {
    R2_ENDPOINT: 'http://minio:9000',
    R2_REGION: 'us-east-1',
    R2_ACCESS_KEY_ID: 'access-key-id',
    R2_SECRET_ACCESS_KEY: 'super-secret-key-do-not-leak',
    R2_BUCKET: 'tcc-private-evidence',
  };
  assert.equal(r2Configured(minioEnv), true);
  const minio = presignR2({ method: 'PUT', key: 'evidence/ev-2/snapshot.jpg', contentType: 'image/jpeg', env: minioEnv });
  assert.match(minio.url, /^http:\/\/minio:9000\/tcc-private-evidence\/evidence\/ev-2\/snapshot\.jpg\?/);
  assert.match(minio.url, /X-Amz-Credential=access-key-id(?:%2F|\/)[0-9]{8}(?:%2F|\/)us-east-1(?:%2F|\/)s3(?:%2F|\/)aws4_request/);
  assert.doesNotMatch(minio.url, /super-secret-key-do-not-leak/);
});

test('Moodle sync handler requires signed service auth and rejects unknown actions', async () => {
  const prev = process.env.TCC_LMS_SERVICE_TOKEN;
  process.env.TCC_LMS_SERVICE_TOKEN = 'sync-secret';
  delete require.cache[require.resolve(path.join(ROOT, 'api/_lms.js'))];
  const dbPath = require.resolve(path.join(ROOT, 'api/_db.js'));
  const pgPath = require.resolve('@vercel/postgres');
  const savedDb = require.cache[dbPath];
  const savedPg = require.cache[pgPath];

  const calls = [];
  const fakeSql = async (strings, ...values) => {
    calls.push(strings.join('?'));
    return { rows: [{ id: 1, source: 'moodle', status: 'ok', counts: {}, finished_at: new Date().toISOString() }] };
  };
  require.cache[pgPath] = { id: pgPath, filename: pgPath, loaded: true, exports: { sql: fakeSql } };
  require.cache[dbPath] = {
    id: dbPath, filename: dbPath, loaded: true,
    exports: {
      sql: fakeSql,
      json: (res, status, body) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(body)); },
      readJson: async (req) => JSON.parse(await rawBody(req) || '{}'),
      getSessionMember: async () => null,
    },
  };
  delete require.cache[require.resolve(path.join(ROOT, 'api/lms/sync.js'))];

  try {
    const handler = require(path.join(ROOT, 'api/lms/sync.js'));
    const { signedHeaders } = require(path.join(ROOT, 'scripts/tcc-service-sign.cjs'));

    const anon = mockRes();
    await handler(mockReq({ method: 'POST', url: '/api/lms/sync', body: { action: 'sync_run' } }), anon);
    assert.equal(anon.statusCode, 403);

    const body = JSON.stringify({ action: 'nonexistent_action' });
    const unknown = mockRes();
    await handler(mockReq({ method: 'POST', url: '/api/lms/sync', headers: signedHeaders({ method: 'POST', path: '/api/lms/sync', body }), body }), unknown);
    assert.equal(unknown.statusCode, 400);

    const body2 = JSON.stringify({ action: 'sync_run', source: 'moodle', status: 'ok' });
    const accepted = mockRes();
    await handler(mockReq({ method: 'POST', url: '/api/lms/sync', headers: signedHeaders({ method: 'POST', path: '/api/lms/sync', body: body2 }), body: body2 }), accepted);
    assert.equal(accepted.statusCode, 201);
    assert.equal(JSON.parse(accepted.body).run.status, 'ok');
  } finally {
    if (prev == null) delete process.env.TCC_LMS_SERVICE_TOKEN;
    else process.env.TCC_LMS_SERVICE_TOKEN = prev;
    delete require.cache[require.resolve(path.join(ROOT, 'api/lms/sync.js'))];
    delete require.cache[require.resolve(path.join(ROOT, 'api/_lms.js'))];
    if (savedDb) require.cache[dbPath] = savedDb; else delete require.cache[dbPath];
    if (savedPg) require.cache[pgPath] = savedPg; else delete require.cache[pgPath];
  }
});

test('local LMS lifecycle enforces human proctoring review and eligibility gates', async () => {
  const lms = require(path.join(ROOT, 'lib/lms-local.cjs'));
  const ctx = {
    securityHeaders: {},
    mockBody: async (req) => JSON.parse(await rawBody(req) || '{}'),
    mockCurrentMember: (req) => req.member || null,
    members: [{ id: 42, name: 'Test Learner', email: 'learner@example.com', role: 'member' }],
  };
  const admin = { id: 1, name: 'Admin', email: 'admin@example.com', role: 'admin' };
  const call = async (req) => {
    const res = mockRes();
    const handled = await lms.handle(req, res, req.url, ctx);
    if (handled === null) throw new Error('route not handled');
    return { status: res.statusCode, body: JSON.parse(res.body) };
  };
  const post = (url, body, member = admin) => call(mockReq({ method: 'POST', url, body, member }));

  assert.equal((await post('/api/lms/sync', { action: 'upsert_course', slug: 'ai-engineering', title: 'AI Engineering' })).status, 200);
  assert.equal((await post('/api/lms/sync', { action: 'upsert_enrolment', member_id: 42, course_slug: 'ai-engineering', completed: true })).status, 200);
  const attempt = await post('/api/lms/sync', { action: 'upsert_exam_attempt', exam_id: 9, course_slug: 'ai-engineering', member_id: 42, score: 88, max_score: 100, passed: true });
  assert.equal(attempt.status, 200);
  assert.equal(attempt.body.attempt.integrity_status, 'pending');

  const ev = await post('/api/lms/sync', { action: 'record_proctor_event', attempt_id: attempt.body.attempt.id, event_type: 'tab_switch', severity: 'medium' });
  assert.equal(ev.status, 201);

  const queue = await call(mockReq({ url: '/api/lms/proctoring', member: admin }));
  assert.equal(queue.status, 200);
  assert.equal(queue.body.queue.length, 1);
  assert.equal(queue.body.queue[0].review_status, 'pending');

  const eligibleBefore = await post('/api/certificates/eligibility', { member_id: 42, course_slug: 'ai-engineering' });
  assert.equal(eligibleBefore.status, 409);
  assert.ok(eligibleBefore.body.reasons.includes('integrity_review_pending'));

  const review = await post('/api/lms/proctoring', { action: 'review_event', event_id: ev.body.event.id, decision: 'approved', notes: 'reviewed' });
  assert.equal(review.status, 201);
  const queueAfter = await call(mockReq({ url: '/api/lms/proctoring', member: admin }));
  assert.equal(queueAfter.body.queue[0].review_status, 'reviewed');

  const eligible = await post('/api/certificates/eligibility', { member_id: 42, course_slug: 'ai-engineering' });
  assert.equal(eligible.status, 201);
  assert.match(eligible.body.certificate.certificate_id, /^TCC-CERT-/);
});

test('admin LMS dashboard is private and contains no privileged tokens', () => {
  const html = fs.readFileSync(path.join(ROOT, 'public/admin/lms/index.html'), 'utf8');
  assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
  assert.match(html, /\/lms\/health/);
  assert.match(html, /\/lms\/proctoring/);
  assert.match(html, /\/certificates\/eligibility/);
  assert.doesNotMatch(html, /TCC_LMS_SERVICE_TOKEN|MOODLE_WS_TOKEN|R2_SECRET_ACCESS_KEY/i);
});

test('Moodle deployment scaffold enforces TLS, internal DB network, and private dataroot', () => {
  const compose = fs.readFileSync(path.join(REPO, 'deploy/moodle/docker-compose.yml'), 'utf8');
  const caddy = fs.readFileSync(path.join(REPO, 'deploy/moodle/Caddyfile'), 'utf8');
  const config = fs.readFileSync(path.join(REPO, 'deploy/moodle/config.php.example'), 'utf8');
  const envExample = fs.readFileSync(path.join(REPO, 'deploy/moodle/.env.example'), 'utf8');
  assert.match(compose, /learn\.thecodingcompany\.io|moodle_internal/);
  assert.match(compose, /internal: true/);
  assert.match(compose, /cron\.php/);
  assert.match(caddy, /learn\.thecodingcompany\.io/);
  assert.match(caddy, /reverse_proxy moodle:80/);
  assert.match(config, /\$CFG->forcessl = 1/);
  assert.match(config, /\$CFG->cookiesecure = 1/);
  assert.match(config, /\$CFG->dataroot\s*=\s*'\/var\/www\/moodledata'/);
  assert.match(envExample, /MOODLE_TARBALL_URL/);
  assert.match(config, /REPLACE_WITH_MOODLE_DB_PASSWORD/); // template, not live secret
  assert.match(envExample, /REPLACE_WITH_64_CHAR_RANDOM/);
});

test('Moodle bridge uses the same HMAC contract and never exposes tokens in browser code', () => {
  const bridge = path.join(REPO, 'deploy/moodle/plugins/local_tccbridge');
  const sender = fs.readFileSync(path.join(bridge, 'classes/sender.php'), 'utf8');
  const ajax = fs.readFileSync(path.join(bridge, 'ajax.php'), 'utf8');
  const settings = fs.readFileSync(path.join(bridge, 'settings.php'), 'utf8');
  const events = fs.readFileSync(path.join(bridge, 'db/events.php'), 'utf8');
  assert.match(sender, /hash_hmac\('sha256', \$message, \$token\)/);
  assert.match(sender, /"POST\\n\{\$path\}\\n\{\$ts\}\\n\{\$bodyhash\}"/);
  assert.match(sender, /hash\('sha256', \$raw\)/);
  assert.match(ajax, /PARAM_ALPHAEXT/);
  assert.match(ajax, /require_sesskey\(\)/);
  assert.match(ajax, /require_login\(\)/);
  assert.match(ajax, /record_proctor_event/);
  assert.doesNotMatch(ajax, /service_token|TCC_LMS_SERVICE_TOKEN/);
  assert.match(settings, /configpasswordunmask/);
  assert.match(events, /attempt_submitted/);
  assert.match(fs.readFileSync(path.join(bridge, 'classes/event_observer.php'), 'utf8'), /user_info_field/);
  assert.match(fs.readFileSync(path.join(REPO, 'deploy/moodle/Dockerfile'), 'utf8'), /COPY plugins\/local_tccbridge/);
});

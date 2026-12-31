'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const local = require('../lib/student-count-local.cjs');
const api = require('../api/student-count.js');

function fakeRes() {
  const headers = {};
  return {
    statusCode: 200,
    headers,
    body: '',
    ended: false,
    setHeader(k, v) { headers[k.toLowerCase()] = v; },
    end(chunk) { this.body = chunk ? String(chunk) : ''; this.ended = true; },
    json() { return JSON.parse(this.body); },
  };
}

function fakeReq({ method = 'GET', cookie = '', ua = 'Mozilla/5.0 TestBrowser' } = {}) {
  const headers = { 'user-agent': ua };
  if (cookie) headers.cookie = cookie;
  return { method, headers };
}

function tempState() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tcc-count-'));
  return path.join(dir, 'student-count.json');
}

test('local counter starts at the 12,386 baseline and 13th cohort', () => {
  const res = fakeRes();
  local.handle(fakeReq(), res, { stateFile: tempState() });
  const body = res.json();
  assert.equal(res.statusCode, 200);
  assert.equal(body.count, 12386);
  assert.equal(body.baseline, 12386);
  assert.equal(body.cohort, '13th cohort');
  assert.equal(body.incremented, false);
});

test('local counter increments once per visitor cookie per day', () => {
  const stateFile = tempState();
  const first = fakeRes();
  local.handle(fakeReq({ method: 'POST' }), first, { stateFile });
  const firstBody = first.json();
  assert.equal(firstBody.incremented, true);
  assert.equal(firstBody.count, 12387);
  const cookie = String(first.headers['set-cookie']).split(';')[0];
  assert.match(cookie, /^tcc_visit=[a-f0-9]{32}$/);

  const repeat = fakeRes();
  local.handle(fakeReq({ method: 'POST', cookie }), repeat, { stateFile });
  const repeatBody = repeat.json();
  assert.equal(repeatBody.incremented, false);
  assert.equal(repeatBody.count, 12387);
  assert.equal(repeat.headers['set-cookie'], undefined);

  const nextDay = fakeRes();
  local.handle(
    fakeReq({ method: 'POST', cookie }),
    nextDay,
    { stateFile, now: new Date(Date.now() + 24 * 60 * 60 * 1000) }
  );
  assert.equal(nextDay.json().incremented, true);
  assert.equal(nextDay.json().count, 12388);

  const get = fakeRes();
  local.handle(fakeReq({ cookie }), get, { stateFile });
  assert.equal(get.json().count, 12388);
  assert.equal(get.json().incremented, false);
});

test('local counter never increments for bots, empty user agents or GET/HEAD', () => {
  const stateFile = tempState();
  for (const [method, ua] of [
    ['POST', 'Googlebot/2.1 (+http://www.google.com/bot.html)'],
    ['POST', ''],
    ['GET', 'Mozilla/5.0 TestBrowser'],
    ['HEAD', 'Mozilla/5.0 TestBrowser'],
  ]) {
    const res = fakeRes();
    local.handle(fakeReq({ method, ua }), res, { stateFile });
    if (method === 'HEAD') {
      assert.equal(res.statusCode, 200);
      assert.equal(res.ended, true);
    } else {
      assert.equal(res.json().incremented, false);
      assert.equal(res.json().count, 12386);
    }
  }
  assert.equal(fs.existsSync(stateFile), false, 'no state written when nothing incremented');
});

test('local counter rejects unsupported methods with 405', () => {
  const res = fakeRes();
  local.handle(fakeReq({ method: 'DELETE' }), res, { stateFile: tempState() });
  assert.equal(res.statusCode, 405);
  assert.equal(res.headers.allow, 'GET, POST');
  assert.deepEqual(res.json(), { error: 'Method not allowed' });
});

test('local counter clamps a stale or corrupt state file to the baseline', () => {
  const stateFile = tempState();
  fs.writeFileSync(stateFile, JSON.stringify({ count: 10, visits: {} }));
  const res = fakeRes();
  local.handle(fakeReq(), res, { stateFile });
  assert.equal(res.json().count, 12386);
});

test('production API exports the shared counter contract and helpers', () => {
  assert.equal(api.BASELINE, 12386);
  assert.equal(api.COHORT, '13th cohort');
  assert.equal(api.isBot(fakeReq({ ua: 'Googlebot/2.1' })), true);
  assert.equal(api.isBot(fakeReq({ ua: '' })), true);
  assert.equal(api.isBot(fakeReq({ ua: 'Mozilla/5.0 Safari' })), false);
  assert.equal(api.readCookie(fakeReq({ cookie: 'a=1; tcc_visit=abc' }), 'tcc_visit'), 'abc');
  const fresh = api.visitorId(fakeReq());
  assert.equal(fresh.fresh, true);
  assert.match(fresh.id, /^[a-f0-9]{32}$/);
  const reused = api.visitorId(fakeReq({ cookie: 'tcc_visit=' + fresh.id }));
  assert.equal(reused.fresh, false);
  assert.equal(reused.id, fresh.id);
  assert.equal(api.visitKey('abc'), api.visitKey('abc'));
  assert.notEqual(api.visitKey('abc'), api.visitKey('def'));
});

test('production API degrades to the baseline JSON when storage is unavailable', async () => {
  const pgPath = require.resolve('@vercel/postgres');
  const apiPath = require.resolve('../api/student-count.js');
  const savedPg = require.cache[pgPath];
  const savedApi = require.cache[apiPath];
  require.cache[pgPath] = {
    id: pgPath,
    filename: pgPath,
    loaded: true,
    exports: {
      sql: async () => { throw new Error('storage unavailable'); },
    },
  };
  delete require.cache[apiPath];
  try {
    const degradedApi = require(apiPath);
    const res = fakeRes();
    const req = fakeReq({ method: 'GET' });
    await degradedApi(req, res);
    assert.equal(res.statusCode, 200);
    const body = res.json();
    assert.equal(body.count, 12386);
    assert.equal(body.baseline, 12386);
    assert.equal(body.cohort, '13th cohort');
    assert.equal(body.incremented, false);
    assert.equal(body.degraded, true);
    assert.match(String(res.headers['set-cookie']), /^tcc_visit=/);
  } finally {
    if (savedPg) require.cache[pgPath] = savedPg; else delete require.cache[pgPath];
    if (savedApi) require.cache[apiPath] = savedApi; else delete require.cache[apiPath];
  }
});

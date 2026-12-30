/* ─────────────────────────────────────────────────────────────────────────
   tests/auth-otp.test.cjs

   End-to-end checks for account creation, phone OTP verification and login
   against the local server's in-memory API (same contract as the Vercel
   functions in api/). Runs with `node --test tests/*.test.cjs`.
   ───────────────────────────────────────────────────────────────────────── */

const test = require('node:test');
const assert = require('node:assert');
const { spawn } = require('node:child_process');
const path = require('node:path');

const PORT = 39000 + Math.floor(Math.random() * 4000);
const BASE = `http://127.0.0.1:${PORT}`;

let child;

async function startServer() {
  child = spawn(process.execPath, ['server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(PORT) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Server did not start')), 8000);
    child.stdout.on('data', (chunk) => {
      if (String(chunk).includes('Server running')) { clearTimeout(timeout); resolve(); }
    });
    child.on('exit', (code) => { clearTimeout(timeout); reject(new Error('Server exited: ' + code)); });
  });
}

async function api(route, { method = 'GET', body, cookie } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(BASE + route, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json();
  const setCookie = res.headers.get('set-cookie') || '';
  const session = (setCookie.match(/tcc_session=([^;]+)/) || [])[1] || null;
  return { status: res.status, data, cookie: session ? `tcc_session=${session}` : null };
}

test.before(startServer);
test.after(() => { if (child) child.kill(); });

test('account signup requires a verified phone OTP and cannot replay the code', async () => {
  const details = { name: 'Asha Rao', email: 'asha@example.com', phone: '9876543210', passkey: 'correct-horse' };

  const missing = await api('/api/register', { method: 'POST', body: details });
  assert.equal(missing.status, 400);

  const send = await api('/api/otp/send', {
    method: 'POST',
    body: { phone: details.phone, email: details.email, purpose: 'signup' },
  });
  assert.equal(send.status, 201);
  assert.equal(send.data.purpose, 'signup');
  assert.match(send.data.devCode, /^\d{6}$/);
  const challengeId = send.data.challengeId;

  const unverified = await api('/api/register', { method: 'POST', body: { ...details, challenge_id: challengeId } });
  assert.equal(unverified.status, 403);

  const bad = await api('/api/otp/verify', { method: 'POST', body: { challenge_id: challengeId, code: '000000' } });
  assert.equal(bad.status, 400);
  const ok = await api('/api/otp/verify', { method: 'POST', body: { challenge_id: challengeId, code: send.data.devCode } });
  assert.equal(ok.status, 200);

  /* A signup code cannot authenticate a login or a Prep+ lead form. */
  const wrongPurposeLogin = await api('/api/login', {
    method: 'POST',
    body: { phone: details.phone, challenge_id: challengeId },
  });
  assert.equal(wrongPurposeLogin.status, 403);
  const wrongPurposeLead = await api('/api/forms', {
    method: 'POST',
    body: { form_type: 'prep-plus-lead', challenge_id: challengeId, verified_phone: '+919876543210' },
  });
  assert.equal(wrongPurposeLead.status, 403);

  const created = await api('/api/register', { method: 'POST', body: { ...details, challenge_id: challengeId } });
  assert.equal(created.status, 201);
  assert.equal(created.data.member.phone, '+919876543210');
  assert.equal(created.data.member.phone_verified, true);
  assert.ok(created.cookie);

  const me = await api('/api/me', { cookie: created.cookie });
  assert.equal(me.status, 200);
  assert.equal(me.data.member.phone_verified, true);

  /* Duplicate email / phone are rejected. */
  const dup = await api('/api/register', { method: 'POST', body: { ...details, challenge_id: challengeId } });
  assert.equal(dup.status, 409);

  const replay = await api('/api/otp/verify', { method: 'POST', body: { challenge_id: challengeId, code: send.data.devCode } });
  assert.equal(replay.status, 400);
});

test('phone OTP sign-in, passkey sign-in and logout', async () => {
  const phone = '9123456789';
  const email = 'rohan@example.com';
  const details = { name: 'Rohan Mehta', email, phone, passkey: 'my-passkey-123' };

  const send = await api('/api/otp/send', { method: 'POST', body: { phone, email, purpose: 'signup' } });
  assert.equal(send.status, 201);
  const verified = await api('/api/otp/verify', {
    method: 'POST',
    body: { challenge_id: send.data.challengeId, code: send.data.devCode },
  });
  assert.equal(verified.status, 200);
  const created = await api('/api/register', {
    method: 'POST',
    body: { ...details, challenge_id: send.data.challengeId },
  });
  assert.equal(created.status, 201);

  const loginSend = await api('/api/otp/send', { method: 'POST', body: { phone, purpose: 'login' } });
  assert.equal(loginSend.status, 201);
  const loginVerify = await api('/api/otp/verify', {
    method: 'POST',
    body: { challenge_id: loginSend.data.challengeId, code: loginSend.data.devCode },
  });
  assert.equal(loginVerify.status, 200);
  const otpLogin = await api('/api/login', {
    method: 'POST',
    body: { phone, challenge_id: loginSend.data.challengeId },
  });
  assert.equal(otpLogin.status, 200);
  assert.equal(otpLogin.data.member.email, email);
  assert.equal(otpLogin.data.member.phone_verified, true);

  const passkeyLogin = await api('/api/login', {
    method: 'POST',
    body: { email, passkey: details.passkey },
  });
  assert.equal(passkeyLogin.status, 200);
  assert.ok(passkeyLogin.cookie);

  const out = await api('/api/logout', { method: 'POST', cookie: passkeyLogin.cookie });
  assert.equal(out.status, 200);
  const after = await api('/api/me', { cookie: passkeyLogin.cookie });
  assert.equal(after.status, 401);
});

test('MSG91 widget verification bridges into signup and phone-code login as a single-use challenge', async () => {
  const phone = '9811122233';
  const email = 'meera@example.com';
  const proof = { type: 'success', message: 'msg91-verified-token', referenceId: 'req-99' };

  const missing = await api('/api/msg91/confirm', { method: 'POST', body: { purpose: 'signup', phone, proof: {} } });
  assert.equal(missing.status, 400);

  const confirm = await api('/api/msg91/confirm', {
    method: 'POST',
    body: { purpose: 'signup', phone, email, proof },
  });
  assert.equal(confirm.status, 201);
  assert.equal(confirm.data.provider, 'msg91');
  const challengeId = confirm.data.challengeId;

  const created = await api('/api/register', {
    method: 'POST',
    body: { name: 'Meera Nair', email, phone, passkey: 'widget-pass', challenge_id: challengeId },
  });
  assert.equal(created.status, 201);
  assert.equal(created.data.member.phone_verified, true);

  /* The same challenge cannot be replayed or repurposed for login. */
  const replay = await api('/api/login', {
    method: 'POST',
    body: { phone, challenge_id: challengeId },
  });
  assert.equal(replay.status, 403);

  const loginConfirm = await api('/api/msg91/confirm', { method: 'POST', body: { purpose: 'login', phone, proof } });
  assert.equal(loginConfirm.status, 201);
  const login = await api('/api/login', {
    method: 'POST',
    body: { phone, challenge_id: loginConfirm.data.challengeId },
  });
  assert.equal(login.status, 200);
  assert.equal(login.data.member.email, email);
});

/* ─────────────────────────────────────────────────────────────────────────
   tests/auth-otp.test.cjs
 
   End-to-end checks for password-based account creation, login and password
   reset against the local server's in-memory API (same contract as the Vercel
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
  child = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], {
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

/* ── Helper: register a new account with phone OTP ─────────────────────── */
async function doSignupWithOtp(api, details) {
  /* Reset full state between test cases */
  await api('/api/reset-all', { method: 'POST' });
  const send = await api('/api/otp/send', {
    method: 'POST', body: { phone: details.phone, email: details.email, purpose: 'signup' },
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

  const created = await api('/api/register', { method: 'POST', body: { ...details, challenge_id: challengeId } });
  assert.equal(created.status, 201);
  assert.equal(created.data.member.phone, details.phone);
  assert.equal(created.data.member.phone_verified, true);
  assert.ok(created.cookie);

  const me = await api('/api/me', { cookie: created.cookie });
  assert.equal(me.status, 200);
  assert.equal(me.data.member.phone_verified, true);

  return { challengeId, cookie: created.cookie };
}

/* ── Helper: sign in with email+password ──────────────────────────────── */
async function doLoginWithEmailPassword(api, email, password) {
  const login = await api('/api/auth/login', { method: 'POST', body: { identifier: email, password } });
  assert.equal(login.status, 200);
  assert.ok(login.cookie);
  assert.equal(login.data.member.email, email);
  return login;
}

/* ── Helper: sign in with phone+password ──────────────────────────────── */
async function doLoginWithPhonePassword(api, phone, password) {
  const login = await api('/api/auth/login', { method: 'POST', body: { identifier: phone, password } });
  assert.equal(login.status, 200);
  assert.ok(login.cookie);
  assert.equal(login.data.member.phone, phone);
  return login;
}

test('account signup with phone OTP and password', async () => {
  const details = { name: 'Asha Rao', email: 'asha@example.com', phone: '+919876543210', password: 'SecurePass123!' };

  /* Send OTP and verify */
  const { cookie } = await doSignupWithOtp(api, details);

  /* Duplicate email / phone are rejected. */
  /* Send a new OTP and try to register again with the same details. */
  const send = await api('/api/otp/send', { method: 'POST', body: { phone: '+919876543210', email: 'asha@example.com', purpose: 'signup' } });
  const cid = send.data.challengeId;
  const dup = await api('/api/register', { method: 'POST', body: { name: 'Asha Rao', email: 'asha@example.com', phone: '+919876543210', password: 'SecurePass123!', challenge_id: cid } });
  assert.equal(dup.status, 409);

  /* Wrong password during signup is caught by server validation. */
  const wrongPwd = await api('/api/register', { method: 'POST', body: { name: 'Asha Rao', email: 'asha@example.com', phone: '+919876543210', password: 'weak', challenge_id: cid } });
  assert.equal(wrongPwd.status, 400);
});

test('phone OTP sign-in and password login (email + password)', async () => {
  const phone = '+919876543210';
  const email = 'rohan@example.com';
  const details = { name: 'Rohan Mehta', email, phone, password: 'SecurePass123!' };

  /* Sign up with phone OTP first */
  const { cookie } = await doSignupWithOtp(api, details);

  /* Sign in with email + password */
  await doLoginWithEmailPassword(api, email, details.password);

  /* Sign in with phone + password */
  await doLoginWithPhonePassword(api, phone, details.password);

  /* Wrong password fails generically. */
  const badLogin = await api('/api/auth/login', { method: 'POST', body: { identifier: email, password: 'wrong' } });
  assert.equal(badLogin.status, 401);
  assert.equal(badLogin.data.error, 'Invalid email/phone or password.');
});

test('password reset via MSG91 OTP', async () => {
  const phone = '+919876543210';
  const email = 'testreset@example.com';
  const newPassword = 'NewSecurePass123!';
  const details = { name: 'Test User', email, phone, password: 'OldPass123!' };

  /* Sign up */
  const { cookie: signupCookie } = await doSignupWithOtp(api, details);

  /* Initiate password reset: send OTP to the registered phone. */
  const resetSend = await api('/api/otp/send', { method: 'POST', body: { phone, purpose: 'password_reset' } });
  assert.equal(resetSend.status, 201);
  assert.equal(resetSend.data.purpose, 'password_reset');
  const resetChallengeId = resetSend.data.challengeId;

  /* Verify the OTP code. */
  const resetVerify = await api('/api/otp/verify', { method: 'POST', body: { challenge_id: resetChallengeId, code: resetSend.data.devCode } });
  assert.equal(resetVerify.status, 200);

  /* Submit new password via password-reset endpoint. */
  const reset = await api('/api/auth/password-reset', { method: 'POST', body: { challenge_id: resetChallengeId, password: newPassword } });
  assert.equal(reset.status, 200);
  assert.ok(reset.cookie);

  /* Old password should now fail. */
  const oldLogin = await api('/api/auth/login', { method: 'POST', body: { identifier: email, password: details.password } });
  assert.equal(oldLogin.status, 401);

  /* New password should work. */
  const newLogin = await api('/api/auth/login', { method: 'POST', body: { identifier: email, password: newPassword } });
  assert.equal(newLogin.status, 200);
});

test('passkey login rejected; accounts must use password', async () => {
  const phone = '+919876543210';
  const email = 'passkeyblock@example.com';
  const details = { name: 'Passkey Tester', email, phone, password: 'SecurePass123!' };

  /* Sign up with password + OTP. */
  const { cookie: signupCookie } = await doSignupWithOtp(api, details);

  /* Since the account was created with phone OTP, email lookup returns no user.
     Login with email+passkey should fail with generic auth error. */
  const badLogin = await api('/api/auth/login', { method: 'POST', body: { identifier: email, passkey: 'anything' } });
  assert.equal(badLogin.status, 401);
  assert.ok(badLogin.data.error.includes('Invalid email/phone or password.'));
});

test('duplicate email/phone rejected with sign-in/reset guidance', async () => {
  const phone = '+919876543210';
  const email = 'dupuser@example.com';
  const details = { name: 'Duplicate Tester', email, phone, password: 'SecurePass123!' };

  /* First account. */
  await doSignupWithOtp(api, details);

  /* Duplicate email via register with challenge */
  const send = await api('/api/otp/send', { method: 'POST', body: { phone, email, purpose: 'signup' } });
  const challengeId = send.data.challengeId;
  const dupEmail = await api('/api/register', { method: 'POST', body: { ...details, challenge_id: challengeId } });
  assert.equal(dupEmail.status, 409);

  /* Duplicate phone (different email) via register with challenge */
  const send2 = await api('/api/otp/send', { method: 'POST', body: { phone: '+919876543200', email: 'other@example.com', purpose: 'signup' } });
  const challengeId2 = send2.data.challengeId;
  const dupPhone = await api('/api/register', { method: 'POST', body: { name: 'Duplicate Tester2', email: 'other@example.com', phone: '+919876543210', password: 'SecurePass123!', challenge_id: challengeId2 } });
  assert.equal(dupPhone.status, 409);
});

test('logout clears session', async () => {
  const phone = '+919876543210';
  const email = 'logoutuser@example.com';
  const details = { name: 'Logout Tester', email, phone, password: 'SecurePass123!' };

  /* Sign up and log in. */
  const { cookie: signupCookie } = await doSignupWithOtp(api, details);
  await doLoginWithPhonePassword(api, phone, details.password);

  /* Log out. */
  const out = await api('/api/logout', { method: 'POST', cookie: signupCookie });
  assert.equal(out.status, 200);

  /* Session should be expired. */
  const after = await api('/api/me', { cookie: signupCookie });
  assert.equal(after.status, 401);
});
test('frontend /api/login alias accepts email/phone identifier and password', async () => {
  const details = { name: 'Alias Login', email: 'alias@example.com', phone: '+919876543211', password: 'SecurePass123!' };
  await doSignupWithOtp(api, details);

  const byEmail = await api('/api/login', { method: 'POST', body: { identifier: details.email, password: details.password } });
  assert.equal(byEmail.status, 200);
  assert.ok(byEmail.cookie);
  assert.equal(byEmail.data.member.email, details.email);

  const byPhone = await api('/api/login', { method: 'POST', body: { identifier: details.phone, password: details.password } });
  assert.equal(byPhone.status, 200);
  assert.ok(byPhone.cookie);
  assert.equal(byPhone.data.member.phone, details.phone);
});

test('forgot-password widget confirm creates a password_reset challenge consumed by reset', async () => {
  const details = { name: 'Reset Tester', email: 'widgetreset@example.com', phone: '+919876543212', password: 'OldPass123!' };
  await doSignupWithOtp(api, details);

  const confirm = await api('/api/msg91/confirm', {
    method: 'POST',
    body: { purpose: 'password_reset', phone: details.phone, proof: 'widget-proof-token' },
  });
  assert.equal(confirm.status, 201);
  assert.equal(confirm.data.purpose, 'password_reset');
  assert.deepEqual(confirm.data.challengeId ? true : false, true);

  const newPassword = 'NewSecurePass456!';
  const reset = await api('/api/auth/password-reset', {
    method: 'POST',
    body: { challenge_id: confirm.data.challengeId, password: newPassword },
  });
  assert.equal(reset.status, 200);
  assert.ok(reset.cookie);

  const oldLogin = await api('/api/login', { method: 'POST', body: { identifier: details.email, password: details.password } });
  assert.equal(oldLogin.status, 401);
  const newLogin = await api('/api/login', { method: 'POST', body: { identifier: details.email, password: newPassword } });
  assert.equal(newLogin.status, 200);
});

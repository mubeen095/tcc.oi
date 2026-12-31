const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const LOGIN_HTML = fs.readFileSync(path.join(ROOT, 'public/login/index.html'), 'utf8');
const scriptMatch = LOGIN_HTML.match(/<script type="module">([\s\S]*?)<\/script>/);
const LOGIN_SCRIPT = scriptMatch ? scriptMatch[1] : '';

test('login page: every DOM id used by the inline module exists in the markup', () => {
  assert.ok(LOGIN_SCRIPT.length > 1000, 'login inline module script was not found');
  const ids = new Set();
  for (const match of LOGIN_SCRIPT.matchAll(/getElementById\((['"])([^'"]+)\1\)/g)) ids.add(match[2]);
  for (const match of LOGIN_SCRIPT.matchAll(/['"](err-[A-Za-z]+)['"]/g)) ids.add(match[1]);
  assert.ok(ids.size >= 15, 'expected the login script to reference its form controls');
  for (const id of ids) {
    assert.ok(LOGIN_HTML.includes(`id="${id}"`), `Missing element id="${id}" referenced by login script`);
  }
});

test('login page: signup fields, member type details and OTP input are present', () => {
  for (const id of [
    'tabSignin', 'tabApply', 'f-identifier', 'f-name', 'f-email', 'f-phone',
    'f-password', 'memberTypeField', 'studentFields', 'professionalFields',
    'f-college', 'f-yearOfStudy', 'f-designation', 'f-linkedin',
    'otpBox', 'f-code', 'captchaSlot', 'submitBtn', 'altBtn', 'forgotLink',
  ]) {
    assert.ok(LOGIN_HTML.includes(`id="${id}"`), `Missing login form element #${id}`);
  }
  assert.match(LOGIN_HTML, /name="memberType" value="student"/);
  assert.match(LOGIN_HTML, /name="memberType" value="professional"/);
  assert.match(LOGIN_SCRIPT, /function syncMemberFields/);
  assert.match(LOGIN_SCRIPT, /value === 'student'/);
  assert.match(LOGIN_SCRIPT, /value === 'professional'/);
  assert.match(LOGIN_SCRIPT, /otpBox\.hidden = false/);
  assert.match(LOGIN_SCRIPT, /codeInput\.maxLength = otpLength/);
});

test('login page: submits the payload shapes expected by the production API', () => {
  assert.match(LOGIN_SCRIPT, /post\('\/api\/login',\s*\{\s*identifier:/);
  assert.doesNotMatch(LOGIN_SCRIPT, /post\('\/api\/login',\s*\{\s*(email|phone):/);
  assert.match(LOGIN_SCRIPT, /post\('\/api\/register',\s*\{[\s\S]*?password:\s*passwordInput\.value/);
  assert.match(LOGIN_SCRIPT, /member_type:\s*memberType/);
  assert.match(LOGIN_SCRIPT, /college:\s*college/);
  assert.match(LOGIN_SCRIPT, /year_of_study:\s*yearOfStudy/);
  assert.match(LOGIN_SCRIPT, /designation:\s*designation/);
  assert.match(LOGIN_SCRIPT, /linkedin_url:\s*linkedinUrl/);
  assert.match(LOGIN_SCRIPT, /post\('\/api\/auth\/password-reset'/);
  assert.doesNotMatch(LOGIN_SCRIPT, /otp-signin|\bprompt\(/);
  assert.doesNotMatch(LOGIN_HTML, /devCode|api\/otp\/send|6-Digit Verification Code|maxlength="6"/);
});

test('login page: tabs switch modes and reset the form state', () => {
  assert.match(LOGIN_SCRIPT, /tabSignin\.addEventListener\('click', function \(\) \{ setMode\('signin'\); \}\)/);
  assert.match(LOGIN_SCRIPT, /tabApply\.addEventListener\('click', function \(\) \{ setMode\('apply'\); \}\)/);
  assert.match(LOGIN_SCRIPT, /forgotLink\.addEventListener\('click', function \(e\) \{[\s\S]*?setMode\('reset'\)/);
  assert.match(LOGIN_SCRIPT, /setMode\('signin'\);\s*$/);
  assert.doesNotMatch(LOGIN_SCRIPT, /else if \(m === 'apply'\)[\s\S]*else if \(m === 'apply'\)/);
});

test('production auth endpoints enforce password rules and support password reset', () => {
  const register = fs.readFileSync(path.join(ROOT, 'api/register.js'), 'utf8');
  assert.match(register, /password\.length < 8/);

  const confirm = fs.readFileSync(path.join(ROOT, 'api/msg91/confirm.js'), 'utf8');
  assert.match(confirm, /password_reset/);

  const otpLib = fs.readFileSync(path.join(ROOT, 'api/otp/_lib.js'), 'utf8');
  assert.match(otpLib, /password_reset/);

  const resetPath = path.join(ROOT, 'api/auth/password-reset.js');
  assert.ok(fs.existsSync(resetPath), 'api/auth/password-reset.js is missing');
  const reset = fs.readFileSync(resetPath, 'utf8');
  assert.match(reset, /consumeVerifiedChallenge/);
  assert.match(reset, /password_reset/);
  assert.match(reset, /password\.length < 8/);
  assert.match(reset, /DELETE FROM sessions/);

  const db = fs.readFileSync(path.join(ROOT, 'api/_db.js'), 'utf8');
  assert.match(db, /m\.member_type/);
  assert.match(db, /m\.college/);

  const server = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8');
  assert.match(server, /route === 'login'/);
});

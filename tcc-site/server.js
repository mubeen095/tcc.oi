const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const PUBLIC = path.join(__dirname, 'public');
const PORT = Number(process.env.PORT) || 3000;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml',
  '.mp4': 'video/mp4',
  '.mp3': 'audio/mpeg',
  '.txt': 'text/plain; charset=utf-8',
  '.jsonl': 'application/jsonl; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

const COMPRESSABLE = new Set(['.html', '.js', '.css', '.json', '.jsonl', '.xml', '.svg', '.txt', '.md']);

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Access-Control-Allow-Origin': '*',
};

const REDIRECTS = new Map([
  ['/bootcamps', '/cert-plus/'],
  ['/gigs', '/gigs/'],
  ['/domains', '/domains/'],
  ['/100-club', '/100-club/'],
  ['/prep+', '/prep+/'],
  ['/placement', '/placement/'],
  ['/projects', '/projects/'],
  ['/roadmaps', '/roadmaps/'],
  ['/outcomes', '/outcomes/'],
  ['/partners', '/partners/'],
  ['/diagnostic', '/diagnostic/'],
  ['/blog', '/blog/'],
  ['/contact', '/contact/'],
  ['/careers', '/careers/'],
  ['/careers/accounts-finance', '/careers/'],
  ['/webinars', '/webinars/'],
  ['/worksim', '/worksim/'],
  ['/become-a-member', '/become-a-member/'],
  ['/enrol', '/enrol/'],
  ['/refund-policy', '/refund-policy/'],
  ['/terms-of-service', '/terms-of-service/'],
  ['/login', '/login/'],
  ['/resume', '/resume/'],
  ['/verify', '/verify/'],
  ['/ai-courses-for', '/ai-courses-for/'],
  ['/vybeclub', '/100-club/'],
  ['/vybing', '/100-club/app/'],
  ['/architecture', '/domains/architecture/'],
  ['/bba', '/domains/bba/'],
  ['/biotech', '/domains/biotech/'],
  ['/civil', '/domains/civil/'],
  ['/commerce', '/domains/commerce/'],
  ['/cse', '/domains/cse/'],
  ['/design', '/domains/design/'],
  ['/ece', '/domains/ece/'],
  ['/eee', '/domains/eee/'],
  ['/it', '/domains/it/'],
  ['/mba', '/domains/mba/'],
  ['/mechanical', '/domains/mechanical/'],
  ['/learn/1-on-1', '/cert-plus/'],
  ['/learn/custom-course', '/cert-plus/'],
  ['/spa.html', '/'],
]);

const MOCK = { members: [], sessions: {}, otps: {}, nextId: 1 };

function mockJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...SECURITY_HEADERS });
  res.end(JSON.stringify(body));
}

function mockBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (c) => { data += c; });
    req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch { resolve({}); } });
  });
}

function mockPhone(value) {
  const digits = String(value || '').replace(/\D/g, '');
  if (digits.length === 10) return '+91' + digits;
  if (digits.length === 12 && digits.startsWith('91')) return '+91' + digits.slice(2);
  return null;
}

function normaliseIndianMobile(value) {
  const phone = mockPhone(value);
  return /^\+91[6-9]\d{9}$/.test(phone || '') ? phone : null;
}

function validMobile(value) {
  return normaliseIndianMobile(value);
}

function mockSessionToken(req) {
  const cookie = req.headers.cookie || '';
  const m = cookie.match(/(?:^|;\s*)tcc_session=([^;]+)/);
  return m ? m[1] : null;
}

function mockMemberView(m) {
  return {
    id: m.id,
    name: m.name,
    email: m.email,
    role: m.role,
    phone: m.phone || null,
    phone_verified: Boolean(m.phone_verified_at),
    member_type: m.member_type,
    college: m.college,
    year_of_study: m.year_of_study,
    designation: m.designation,
    linkedin_url: m.linkedin_url,
  };
}

function mockConsumeChallenge(challengeId, phone, purpose) {
  const c = MOCK.otps[String(challengeId || '')];
  if (!c || c.purpose !== purpose || c.phone !== phone || !c.verified || c.consumed) return null;
  if (Date.now() - c.verifiedAt > 15 * 60 * 1000) return null;
  c.consumed = true;
  return c;
}

function mockCurrentMember(req) {
  const token = mockSessionToken(req);
  if (!token || !MOCK.sessions[token]) return null;
  return mockMemberView(MOCK.sessions[token]);
}

const PASS = (pass, salt) => crypto.scryptSync(String(pass), salt, 64).toString('hex');
const genSalt = () => crypto.randomBytes(16).toString('hex');

function verifyPassword(pass, stored) {
  if (!stored || !stored.password_hash) return false;
  const [salt, hash] = String(stored.password_hash).split(':');
  if (!salt || !hash) return false;
  const candidate = crypto.scryptSync(String(pass), salt, 64).toString('hex');
  const expected = Buffer.from(hash, 'hex');
  const actual = Buffer.from(candidate, 'hex');
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

async function handleAuthLogin(req, res) {
  const b = await mockBody(req);
  const identifier = (b.identifier || '').trim();
  const password = (b.password || '').trim();

  let email, phone;
  if (identifier.includes('@')) {
    email = identifier.toLowerCase();
  } else {
    phone = validMobile(identifier);
    if (!phone) return mockJson(res, 400, { error: 'Enter a valid Indian mobile number or email address.' });
  }

  let member;
  if (phone) {
    member = MOCK.members.find((m) => m.phone === phone);
  } else {
    member = MOCK.members.find((m) => m.email === email);
  }

  if (!member) return mockJson(res, 401, { error: 'Invalid email/phone or password.' });
  if (!verifyPassword(password, member)) return mockJson(res, 401, { error: 'Invalid email/phone or password.' });

  const token = crypto.randomBytes(16).toString('hex');
  MOCK.sessions[token] = member;
  res.setHeader('Set-Cookie', 'tcc_session=' + token + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000');
  mockJson(res, 200, { member: mockMemberView(member) });
}

async function handleAuthPasswordReset(req, res) {
  const b = await mockBody(req);
  const challengeId = String(b.challenge_id || b.challengeId || '').trim();
  const newPassword = (b.password || '').trim();

  if (!challengeId) return mockJson(res, 400, { error: 'Challenge ID required.' });
  if (!newPassword) return mockJson(res, 400, { error: 'New password required.' });
  if (newPassword.length < 8) return mockJson(res, 400, { error: 'Password must be at least 8 characters.' });

  const c = MOCK.otps[String(challengeId)];
  if (!c || c.purpose !== 'password_reset' || !c.verified || c.consumed) return mockJson(res, 403, { error: 'Invalid or expired challenge.' });
  if (Date.now() - c.verifiedAt > 15 * 60 * 1000) return mockJson(res, 410, { error: 'Challenge expired.' });

  const member = MOCK.members.find((m) => m.email === c.email || m.phone === c.phone);
  if (!member) return mockJson(res, 403, { error: 'No account found.' });

  c.consumed = true;
  const salt = genSalt();
  member.password_hash = salt + ':' + PASS(newPassword, salt);
  Object.keys(MOCK.sessions).forEach(key => delete MOCK.sessions[key]);

  const token = crypto.randomBytes(16).toString('hex');
  MOCK.sessions[token] = member;
  res.setHeader('Set-Cookie', 'tcc_session=' + token + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000');
  mockJson(res, 200, { member: mockMemberView(member) });
}

async function handleRegister(req, res) {
  const b = await mockBody(req);
  const name = (b.name || '').trim();
  const email = (b.email || '').trim().toLowerCase();
  const password = (b.password || '').trim();
  const phone = validMobile(b.phone);
  const challengeId = String(b.challenge_id || b.challengeId || '').trim();

  if (!challengeId) return mockJson(res, 400, { error: 'Verify your phone number first.' });
  if (!name || !email || !password) return mockJson(res, 400, { error: 'name, email and password are required' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return mockJson(res, 400, { error: 'Invalid email' });
  if (!phone) return mockJson(res, 400, { error: 'Enter a valid 10-digit Indian mobile number.' });

  if (password.length < 8) return mockJson(res, 400, { error: 'Password must be at least 8 characters.' });

  const memberType = (b.member_type || '').trim().toLowerCase() || null;
  const college = (b.college || '').trim() || null;
  const yearOfStudy = (b.year_of_study || '').trim() || null;
  const designation = (b.designation || '').trim() || null;
  const linkedin = (b.linkedin_url || '').trim() || null;

  const validMemberTypes = new Set(['student', 'professional']);
  if (memberType && !validMemberTypes.has(memberType)) return mockJson(res, 400, { error: 'member_type must be "student" or "professional".' });
  if (memberType === 'student') {
    if (!college) return mockJson(res, 400, { error: 'College is required for student members.' });
    if (!yearOfStudy) return mockJson(res, 400, { error: 'Year of study is required for student members.' });
  }
  if (memberType === 'professional') {
    if (!designation) return mockJson(res, 400, { error: 'Designation is required for professional members.' });
  }
  if (linkedin) {
    if (!linkedin.startsWith('http://') && !linkedin.startsWith('https://')) return mockJson(res, 400, { error: 'LinkedIn URL must start with http:// or https://.' });
  }

  const existing = MOCK.members.find((m) => m.email === email || m.phone === phone);
  if (existing) return mockJson(res, 409, {
    error: existing.email === email ? 'An account with that email already exists' : 'An account with that phone number already exists',
  });

  const challenge = MOCK.otps[String(challengeId)];
  if (!challenge || challenge.purpose !== 'signup' || challenge.phone !== phone || !challenge.verified) {
    return mockJson(res, 403, { error: 'Phone not verified. Send a new code.' });
  }
  if (challenge.email && challenge.email !== email) return mockJson(res, 403, { error: 'Email changed after verification. Send a new code.' });

  const salt = genSalt();
  const password_hash = salt + ':' + PASS(password, salt);
  const member = {
    id: MOCK.nextId++, name, email, phone, phone_verified_at: new Date(),
    password_hash, role: 'member', created_at: new Date(),
    member_type: memberType, college: college, year_of_study: yearOfStudy,
    designation: designation, linkedin_url: linkedin,
  };
  MOCK.members.push(member);
  const token = crypto.randomBytes(16).toString('hex');
  MOCK.sessions[token] = member;
  challenge.consumed = true;
  res.setHeader('Set-Cookie', 'tcc_session=' + token + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000');
  mockJson(res, 201, { member: { id: member.id, name: member.name, email: member.email, role: member.role, phone: member.phone || null, phone_verified: Boolean(member.phone_verified_at), member_type: member.member_type, college: member.college, year_of_study: member.year_of_study, designation: member.designation, linkedin_url: member.linkedin_url } });
}

async function handleLogout(req, res) {
  const token = mockSessionToken(req);
  if (token) delete MOCK.sessions[token];
  res.setHeader('Set-Cookie', 'tcc_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
  mockJson(res, 200, { ok: true });
}

async function handleMe(req, res) {
  const m = mockCurrentMember(req);
  return m ? mockJson(res, 200, { member: m }) : mockJson(res, 401, { error: 'Not signed in' });
}

async function handleResetAll(req, res) {
  MOCK.otps = {};
  MOCK.members = [];
  Object.keys(MOCK.sessions).forEach(key => delete MOCK.sessions[key]);
  mockJson(res, 200, { ok: true });
}

async function handleMsg91Confirm(req, res) {
  const b = await mockBody(req);
  const purpose = (b.purpose || '').trim();
  if (!['signup', 'login', 'password_reset'].includes(purpose)) return mockJson(res, 400, { error: 'Unknown verification purpose.' });
  const phone = validMobile(b.phone || b.identifier);
  if (!phone) return mockJson(res, 400, { error: 'Enter a valid 10-digit Indian mobile number.' });
  const proof = typeof b.proof === 'string' ? b.proof : (b.proof && (b.proof['access-token'] || b.proof.message || b.proof.token));
  if (!proof) return mockJson(res, 400, { error: 'Verification proof is missing.' });
  let email = (b.email || '').trim().toLowerCase();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return mockJson(res, 400, { error: 'Enter a valid email address.' });
  const id = crypto.randomUUID();
  MOCK.otps[id] = { phone, email, purpose, code: '', attempts: 0, verified: true, consumed: false, created: Date.now(), expires: Date.now() + 900000, verifiedAt: Date.now(), provider: 'msg91' };
  mockJson(res, 201, { challengeId: id, phone, purpose, provider: 'msg91' });
}

async function handleOtpSend(req, res) {
  const b = await mockBody(req);
  const purpose = (b.purpose || 'lead').trim();
  if (!['signup', 'login', 'lead', 'password_reset'].includes(purpose)) return mockJson(res, 400, { error: 'Unknown verification purpose.' });
  const phone = validMobile(b.phone);
  if (!phone) return mockJson(res, 400, { error: 'Enter a valid 10-digit Indian mobile number.' });
  let email = (b.email || '').trim().toLowerCase();
  if (purpose === 'login' || purpose === 'password_reset') {
    const m = MOCK.members.find((x) => x.phone === phone);
    if (!m) return mockJson(res, 400, { error: 'No account with that number. Create an account first.' });
    email = m.email;
  } else if (!email) {
    return mockJson(res, 400, { error: 'Enter a valid email address so we can send your code.' });
  }
  const now = Date.now();
  const id = crypto.randomUUID();
  const code = String(crypto.randomInt(100000, 1000000));
  MOCK.otps[id] = { phone, email, purpose, code, attempts: 0, verified: false, consumed: false, created: now, expires: now + 300000 };
  mockJson(res, 201, { challengeId: id, purpose, channel: 'dev', expiresIn: 300, resendIn: 30, devCode: code });
}

async function handleOtpVerify(req, res) {
  const b = await mockBody(req);
  const c = MOCK.otps[String(b.challengeId || b.challenge_id || '')];
  if (!c || c.consumed) return mockJson(res, 400, { error: 'That code has expired. Send a new one.' });
  if (c.verified) return mockJson(res, 200, { ok: true });
  if (Date.now() > c.expires) return mockJson(res, 410, { error: 'That code has expired. Send a new one.' });
  if (c.attempts >= 5) return mockJson(res, 429, { error: 'Too many attempts. Send a new code.' });
  if (String(b.code || '').replace(/\D/g, '') !== c.code) {
    c.attempts += 1;
    return mockJson(res, 400, { error: 'That code is incorrect. Check and try again.' });
  }
  c.verified = true;
  c.verifiedAt = Date.now();
  mockJson(res, 200, { ok: true });
}

function getExtname(url) {
  return path.extname(url).toLowerCase() || '.html';
}

function serveStatic(req, res, url) {
  let targetUrl = url;
  if (targetUrl.includes('?')) targetUrl = targetUrl.split('?')[0];
  if (targetUrl === '/') targetUrl = '/login/index.html';
  if (targetUrl.startsWith('/api/')) return false;
  const filePath = path.join(PUBLIC, targetUrl === '/' ? 'login/index.html' : targetUrl);
  try {
    if (fs.existsSync(filePath)) {
      const ext = getExtname(filePath);
      const contentType = MIME[ext] || 'application/octet-stream';
      if (COMPRESSABLE.has(ext) && req.headers['accept-encoding'] && req.headers['accept-encoding'].includes('gzip')) {
        res.writeHead(200, { 'Content-Type': contentType, 'Content-Encoding': 'gzip' });
        res.end(zlib.gzipSync(fs.readFileSync(filePath)));
      } else {
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(fs.readFileSync(filePath));
      }
      return true;
    }
  } catch (e) {}
  return false;
}

function redirectIfNeeded(url, res) {
  const redirectTo = REDIRECTS.get(url.replace(/\/+$/, '') || '/');
  if (redirectTo && redirectTo !== url) {
    res.writeHead(301, { Location: redirectTo, ...SECURITY_HEADERS });
    res.end();
    return true;
  }
  return false;
}

const server = http.createServer(async (req, res) => {
  try {
    let url = req.url || '/';
    if (url.includes('?')) url = url.split('?')[0];

    // Redirects
    if (redirectIfNeeded(url, res)) return;

    // API routes
    if (url.startsWith('/api/')) {
      const route = url.replace('/api/', '');

      if (route === 'auth/login' && req.method === 'POST') { await handleAuthLogin(req, res); return; }
      if (route === 'auth/password-reset' && req.method === 'POST') { await handleAuthPasswordReset(req, res); return; }
      if (route === 'register' && req.method === 'POST') { await handleRegister(req, res); return; }
      if (route === 'logout' && req.method === 'POST') { await handleLogout(req, res); return; }
      if (route === 'me' && req.method === 'GET') { await handleMe(req, res); return; }
      if (route === 'reset-all' && req.method === 'POST') { await handleResetAll(req, res); return; }
      if (route === 'msg91/confirm' && req.method === 'POST') { await handleMsg91Confirm(req, res); return; }
      if (route === 'otp/send' && req.method === 'POST') { await handleOtpSend(req, res); return; }
      if (route === 'otp/verify' && req.method === 'POST') { await handleOtpVerify(req, res); return; }

      mockJson(res, 404, { error: 'Not found' });
      return;
    }

    // Static files
    if (serveStatic(req, res, url)) return;

    mockJson(res, 404, { error: 'Not found' });
  } catch (e) {
    mockJson(res, 500, { error: 'Server error' });
  }
});

server.listen(PORT, () => {
  console.log('Server running at http://localhost:' + PORT);
});
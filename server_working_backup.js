const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const worksim = require('./worksim-store');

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
  /* ── machine-readable facts for AI assistants / crawlers ── */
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

/* ── Permanent redirects (kept in sync with vercel.json) ──
   Keys are paths without a trailing slash. Legacy brand routes and the old
   "Moved" stubs both land here so local dev matches production. */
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
  ['/privacy-policy', '/privacy-policy/'],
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

const MOCK = { members: [], sessions: {}, submissions: [], otps: {}, nextId: 1 };
const crypto = require('crypto');

function mockJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...SECURITY_HEADERS });
  res.end(JSON.stringify(body));
}

function worksimJson(req, res, status, body) {
  const json = JSON.stringify(body);
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache',
    ...SECURITY_HEADERS,
  };

  if ((req.headers['accept-encoding'] || '').includes('gzip')) {
    headers['Content-Encoding'] = 'gzip';
    res.writeHead(status, headers);
    res.end(zlib.gzipSync(json));
    return;
  }

  res.writeHead(status, headers);
  res.end(json);
}

function mockPromote(m) {
  if (process.env.MOCK_ADMIN_EMAIL && m.email === String(process.env.MOCK_ADMIN_EMAIL).toLowerCase()) m.role = 'admin';
  m.member_type = m.member_type || null;
  m.college = m.college || null;
  m.year_of_study = m.year_of_study || null;
  m.designation = m.designation || null;
  m.linkedin_url = m.linkedin_url || null;
  return m;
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

async function serveMockApi(req, res, url) {
  const route = url.split('?')[0].replace('/api/', '');
  const method = req.method;
  const setCookie = (token) => res.setHeader('Set-Cookie', `tcc_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000`);

  /* Live students-trained counter. Local dev uses an ignored JSON state file
     via lib/student-count-local.cjs with the same once-per-visitor-per-day
     dedupe as api/student-count.js. */
  if (route === 'student-count') {
    return require('./lib/student-count-local.cjs').handle(req, res, {
      stateFile: path.join(__dirname, 'data', 'student-count.local.json'),
    });
  }

  /* The diagnostic handler needs no database, so local dev runs the real
     code path instead of a mock. Same questions, same scoring. */
  if (route === 'diagnostic') {
    try {
      return require('./api/diagnostic')(req, res);
    } catch (err) {
      return mockJson(res, 500, { error: 'Diagnostic unavailable' });
    }
  }

  /* ── Auth: signup ───────────────────────────────────────────────────────── */
  if (route === 'auth/signup' && method === 'POST') {
    const b = await mockBody(req);
    const name = String(b.name || '').trim();
    const email = String(b.email || '').trim().toLowerCase();
    const password = String(b.password || '').trim();
    const phone = validMobile(b.phone);
    const challengeId = String(b.challenge_id || b.challengeId || '').trim();
    const memberType = String(b.member_type || '').trim().toLowerCase() || null;
    const college = String(b.college || '').trim() || null;
    const yearOfStudy = String(b.year_of_study || '').trim() || null;
    const designation = String(b.designation || '').trim() || null;
    const linkedin = String(b.linkedin_url || '').trim() || null;

    if (!challengeId) return mockJson(res, 400, { error: 'Verify your phone number first.' });
    if (!name || !email || !password) return mockJson(res, 400, { error: 'name, email and password are required' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return mockJson(res, 400, { error: 'Invalid email' });
    if (!phone) return mockJson(res, 400, { error: 'Enter a valid 10-digit Indian mobile number.' });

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
      if (!/^https?:\/\/.+/.test(linkedin)) return mockJson(res, 400, { error: 'LinkedIn URL must start with http:// or https://.' });
    }

    try {
      const { rows: existing } = await sql`SELECT id, email, phone FROM members WHERE email = ${email} OR phone = ${phone} LIMIT 1`;
      if (existing.length) {
        return mockJson(res, 409, {
          error: existing[0].email === email
            ? 'An account with that email already exists'
            : 'An account with that phone number already exists',
        });
      }

      const challenge = mockConsumeChallenge(challengeId, phone, 'signup');
      if (!challenge) return mockJson(res, 403, { error: 'Phone not verified. Send a new code.' });
      if (challenge.email && challenge.email !== email) {
        return mockJson(res, 403, { error: 'Email changed after verification. Send a new code.' });
      }

      const salt = genSalt();
      const password_hash = ':' + salt + ':' + PASS(password, salt);
      const { rows } = await sql`
        INSERT INTO members (name, email, password_hash, phone, phone_verified_at, member_type, college, year_of_study, designation, linkedin_url)
        VALUES (${name}, ${email}, ${password_hash}, ${phone}, NOW(), ${memberType}, ${college}, ${yearOfStudy}, ${designation}, ${linkedin})
        RETURNING id, name, email, role, phone, phone_verified_at, member_type, college, year_of_study, designation, linkedin_url
      `;
      const member = rows[0];

      const token = crypto.randomBytes(16).toString('hex');
      MOCK.sessions[token] = mockPromote({
        id: member.id, name, email, phone, phone_verified_at: new Date(),
        member_type, college: college || null, year_of_study: yearOfStudy || null,
        designation: designation || null, linkedin_url: linkedin || null,
      });
      MOCK.members.push(MOCK.sessions[token]);
      setCookie(token);
      return mockJson(res, 201, { member: mockMemberView(MOCK.sessions[token]) });
    } catch (e) {
      if (e && (e.code === '23505' || /unique|duplicate/i.test(String(e.message)))) {
        return mockJson(res, 409, { error: 'An account with that email or phone number already exists' });
      }
      return mockJson(res, 500, { error: 'Failed to create account' });
    }
  }

  /* ── Auth: login ────────────────────────────────────────────────────────── */
  if (route === 'auth/login' && method === 'POST') {
    const b = await mockBody(req);
    const identifier = String(b.identifier || '').trim();
    const password = String(b.password || '').trim();

    let email, phone;
    if (identifier.includes('@')) {
      email = identifier.toLowerCase();
    } else {
      phone = validMobile(identifier);
      if (!phone) return mockJson(res, 400, { error: 'Enter a valid Indian mobile number or email address.' });
    }

    try {
      let member;
      if (phone) {
        const { rows } = await sql`SELECT * FROM members WHERE phone = ${phone} LIMIT 1`;
        member = rows[0];
      } else {
        const { rows } = await sql`SELECT * FROM members WHERE email = ${email} LIMIT 1`;
        member = rows[0];
      }

      if (!member) {
        return mockJson(res, 401, { error: 'Invalid email/phone or password.' });
      }

      if (!verifyPassword(password, member)) { return mockJson(res, 401, { error: 'Invalid email/phone or password.' }); }
      const token = crypto.randomBytes(16).toString('hex');
      MOCK.sessions[token] = mockPromote(member);
      setCookie(token);
      return mockJson(res, 200, { member: mockMemberView(MOCK.sessions[token]) });
    } catch (e) {
      return mockJson(res, 500, { error: 'Failed to sign in' });
    }
  }

  /* ── Auth: password-reset ───────────────────────────────────────────────── */
  if (route === 'auth/password-reset' && method === 'POST') {
    const b = await mockBody(req);
    const challengeId = String(b.challenge_id || b.challengeId || '').trim();
    const newPassword = String(b.password || '').trim();

    if (!challengeId) return mockJson(res, 400, { error: 'Challenge ID required.' });
    if (!newPassword) return mockJson(res, 400, { error: 'New password required.' });

    try {
      const c = MOCK.otps[String(challengeId)];
      if (!c || c.purpose !== 'password_reset' || !c.verified || c.consumed) return mockJson(res, 403, { error: 'Invalid or expired challenge.' });
      if (Date.now() - c.verifiedAt > 15 * 60 * 1000) return mockJson(res, 410, { error: 'Challenge expired.' });

      const member = MOCK.members.find((m) => m.email === c.email);
      if (!member) return mockJson(res, 403, { error: 'No account found.' });

      const salt = genSalt();
      const password_hash = PASS(newPassword, salt);
      member.password_hash = password_hash;
      /* Revoke all sessions on password change */
      Object.keys(MOCK.sessions).forEach(key => delete MOCK.sessions[key]);

      return mockJson(res, 200, { member: mockMemberView(member) });
    } catch (e) {
      return mockJson(res, 500, { error: 'Failed to reset password' });
    }
  }

  /* ── Existing: register ─────────────────────────────────────────────────── */
  if (route === 'register' && method === 'POST') {
    const b = await mockBody(req);
    const name = String(b.name || '').trim();
    const email = String(b.email || '').trim().toLowerCase();
    const password = String(b.password || '').trim();
    const phone = validMobile(b.phone);
    const challengeId = String(b.challenge_id || b.challengeId || '').trim();

    if (!challengeId) return mockJson(res, 400, { error: 'Verify your phone number first.' });
    if (!name || !email || !password) return mockJson(res, 400, { error: 'name, email and password are required' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return mockJson(res, 400, { error: 'Invalid email' });
    if (!phone) return mockJson(res, 400, { error: 'Enter a valid 10-digit Indian mobile number.' });

    const memberType = String(b.member_type || '').trim().toLowerCase() || null;
    const college = String(b.college || '').trim() || null;
    const yearOfStudy = String(b.year_of_study || '').trim() || null;
    const designation = String(b.designation || '').trim() || null;
    const linkedin = String(b.linkedin_url || '').trim() || null;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return mockJson(res, 400, { error: 'Invalid email' });
    if (!phone) return mockJson(res, 400, { error: 'Enter a valid 10-digit Indian mobile number.' });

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

    if (password.length < 8) return mockJson(res, 400, { error: 'Password must be at least 8 characters.' });

  const existing = MOCK.members.find((m) => m.email === email || m.phone === phone);
  if (existing) return mockJson(res, 409, {
    error: existing.email === email ? 'An account with that email already exists' : 'An account with that phone number already exists',
  });
  const challenge = mockConsumeChallenge(challengeId, phone, 'signup');
    if (!challenge) return mockJson(res, 403, { error: 'Phone not verified. Send a new code.' });
    if (challenge.email && challenge.email !== email) return mockJson(res, 403, { error: 'Email changed after verification. Send a new code.' });

    const salt = genSalt();
    const password_hash = salt + ':' + PASS(password, salt);
    const member = mockPromote({
      id: MOCK.nextId++, name, email, phone, phone_verified_at: new Date(),
      password_hash, role: 'member', created_at: new Date(),
      member_type: memberType, college: college, year_of_study: yearOfStudy,
      designation: designation, linkedin_url: linkedin,
    });
    MOCK.members.push(member);
    const token = crypto.randomBytes(16).toString('hex');
    MOCK.sessions[token] = member;
    setCookie(token);
    return mockJson(res, 201, { member: mockMemberView(member) });
  }

  /* ── Auth: login ────────────────────────────────────────────────────────── */
  if (route === 'auth/login' && method === 'POST') {
    const b = await mockBody(req);
    const identifier = String(b.identifier || '').trim();
    const password = String(b.password || '').trim();

    let email, phone;
    if (identifier.includes('@')) {
      email = identifier.toLowerCase();
    } else {
      phone = validMobile(identifier);
      if (!phone) return mockJson(res, 400, { error: 'Enter a valid Indian mobile number or email address.' });
    }

    try {
      let member;
      if (phone) {
        const { rows } = await sql`SELECT * FROM members WHERE phone = ${phone} LIMIT 1`;
        member = rows[0];
      } else {
        const { rows } = await sql`SELECT * FROM members WHERE email = ${email} LIMIT 1`;
        member = rows[0];
      }

      if (!member) {
        return mockJson(res, 401, { error: 'Invalid email/phone or password.' });
      }

      if (!verifyPassword(password, member)) { return mockJson(res, 401, { error: 'Invalid email/phone or password.' }); }
      const token = crypto.randomBytes(16).toString('hex');
      MOCK.sessions[token] = mockPromote(member);
      setCookie(token);
      return mockJson(res, 200, { member: mockMemberView(MOCK.sessions[token]) });
    } catch (e) {
      return mockJson(res, 500, { error: 'Failed to sign in' });
    }
  }

  /* ── Auth: password-reset ───────────────────────────────────────────────── */
  if (route === 'auth/password-reset' && method === 'POST') {
    const b = await mockBody(req);
    const challengeId = String(b.challenge_id || b.challengeId || '').trim();
    const newPassword = String(b.password || '').trim();

    if (!challengeId) return mockJson(res, 400, { error: 'Challenge ID required.' });
    if (!newPassword) return mockJson(res, 400, { error: 'New password required.' });

    try {
      const c = MOCK.otps[String(challengeId)];
      if (!c || c.purpose !== 'password_reset' || !c.verified || c.consumed) return mockJson(res, 403, { error: 'Invalid or expired challenge.' });
      if (Date.now() - c.verifiedAt > 15 * 60 * 1000) return mockJson(res, 410, { error: 'Challenge expired.' });

      const member = MOCK.members.find((m) => m.email === c.email);
      if (!member) return mockJson(res, 403, { error: 'No account found.' });

      const salt = genSalt();
      member.password_hash = salt + ':' + PASS(newPassword, salt);
      /* Revoke all sessions on password change */
      Object.keys(MOCK.sessions).forEach(key => delete MOCK.sessions[key]);

      return mockJson(res, 200, { member: mockMemberView(member) });
    } catch (e) {
      return mockJson(res, 500, { error: 'Failed to reset password' });
    }
  }

  /* ── Existing: logout ──────────────────────────────────────────────────── */
  if (route === 'logout' && method === 'POST') {
    const token = mockSessionToken(req);
    if (token) delete MOCK.sessions[token];
    res.setHeader('Set-Cookie', 'tcc_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
    return mockJson(res, 200, { ok: true });
  }

/* ── Existing: me ───────────────────────────────────────────────────────── */
  if (route === 'me' && method === 'GET') {
    const m = mockCurrentMember(req);
    return m ? mockJson(res, 200, { member: m }) : mockJson(res, 401, { error: 'Not signed in' });
  }

  /* ── Reset: clear all mock state ──────────────────────────────────────── */
  if (route === 'reset-all' && method === 'POST') {
    MOCK.otps = {};
    MOCK.members = [];
    Object.keys(MOCK.sessions).forEach(key => delete MOCK.sessions[key]);
    return mockJson(res, 200, { ok: true });
  }

  /* ── Existing: msg91/confirm ────────────────────────────────────────────── */
  if (route === 'msg91/confirm' && method === 'POST') {
    const b = await mockBody(req);
    const purpose = String(b.purpose || '').trim();
    if (!['signup', 'login'].includes(purpose)) return mockJson(res, 400, { error: 'Unknown verification purpose.' });
    const phone = validMobile(b.phone || b.identifier);
    if (!phone) return mockJson(res, 400, { error: 'Enter a valid 10-digit Indian mobile number.' });
    const proof = typeof b.proof === 'string' ? b.proof : (b.proof && (b.proof['access-token'] || b.proof.message || b.proof.token));
    if (!proof) return mockJson(res, 400, { error: 'Verification proof is missing.' });
    let email = String(b.email || '').trim().toLowerCase();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return mockJson(res, 400, { error: 'Enter a valid email address.' });
    const id = crypto.randomUUID();
    MOCK.otps[id] = {
      phone, email, purpose, code: '', attempts: 0, verified: true, consumed: false,
      created: Date.now(), expires: Date.now() + 900000, verifiedAt: Date.now(), provider: 'msg91',
    };
    return mockJson(res, 201, { challengeId: id, phone, purpose, provider: 'msg91' });
  }

  /* ── Existing: otp/send ─────────────────────────────────────────────────── */
  if (route === 'otp/send' && method === 'POST') {
    const b = await mockBody(req);
    const purpose = String(b.purpose || 'lead').trim();
    if (!['signup', 'login', 'lead'].includes(purpose)) return mockJson(res, 400, { error: 'Unknown verification purpose.' });
    const phone = validMobile(b.phone);
    if (!phone) return mockJson(res, 400, { error: 'Enter a valid 10-digit Indian mobile number.' });
    let email = String(b.email || '').trim().toLowerCase();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return mockJson(res, 400, { error: 'Enter a valid email address.' });
    if (purpose === 'login') {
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
    return mockJson(res, 201, { challengeId: id, purpose, channel: 'dev', expiresIn: 300, resendIn: 30, devCode: code });
  }

  /* ── Existing: otp/verify ───────────────────────────────────────────────── */
  if (route === 'otp/verify' && method === 'POST') {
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
    return mockJson(res, 200, { ok: true });
  }

  /* ── Existing: forms ────────────────────────────────────────────────────── */
  if (route === 'forms' && method === 'POST') {
    const b = await mockBody(req);
    const formType = b.form_type || b.source || 'contact';
    if (formType === 'prep-plus-lead') {
      const c = MOCK.otps[String(b.challenge_id || '')];
      const phone = String(b.verified_phone || b.phone || '');
      if (!c || !c.verified || c.consumed || c.purpose !== 'lead' || c.phone !== phone) return mockJson(res, 403, { error: 'Phone not verified' });
    }
    if (formType === 'exam-lead') {
      const missing = ['name', 'email', 'phone', 'college', 'study_year'].filter(
        (k) => !String(b[k] || '').trim()
      );
      if (missing.length) return mockJson(res, 400, { error: `Missing: ${missing.join(', ')}` });
    }
    if (formType === 'placement-plan') {
      const whatsapp = normaliseIndianMobile(b.whatsapp);
      if (!whatsapp) return mockJson(res, 400, { error: 'Enter a valid 10-digit Indian mobile number.' });
      const missing = ['college', 'graduation_year'].filter(
        (k) => !String(b[k] || '').trim()
      );
      if (missing.length) return mockJson(res, 400, { error: `Missing: ${missing.join(', ')}` });
      if (!/^(19|20)\d{2}$/.test(String(b.graduation_year).trim())) {
        return mockJson(res, 400, { error: 'Enter a 4-digit graduation year.' });
      }
      b.whatsapp = whatsapp;
      b.college = String(b.college).trim();
      b.graduation_year = String(b.graduation_year).trim();
    }
    const row = { id: MOCK.nextId++, form_type: formType, email: b.email || null, payload: b, created_at: new Date() };
    MOCK.submissions.push(row);
    return mockJson(res, 201, { id: row.id, ok: true });
  }

  /* ── Existing: exam-score ───────────────────────────────────────────────── */
  if (route === 'exam-score' && method === 'POST') {
    const b = await mockBody(req);
    const lead = MOCK.submissions.find((s) => s.id === Number(b.lead_id) && s.form_type === 'exam-lead');
    if (!lead) return mockJson(res, 403, { error: 'Unknown lead' });
    const attempt = Math.max(1, Math.trunc(Number(b.attempt) || 1));
    const existing = MOCK.submissions.find(
      (s) => s.form_type === 'exam-score' && Number(s.payload.lead_id) === Number(b.lead_id) && Number(s.payload.attempt) === attempt
    );
    if (existing) {
      existing.payload = { ...b, submitted_at: new Date().toISOString() };
      return mockJson(res, 200, { ok: true, id: existing.id, sheet: 'skipped' });
    }
    const row = {
      id: MOCK.nextId++,
      form_type: 'exam-score',
      email: lead.email || null,
      payload: { ...b, submitted_at: new Date().toISOString() },
      created_at: new Date(),
    };
    MOCK.submissions.push(row);
    return mockJson(res, 200, { ok: true, id: row.id, sheet: 'skipped' });
  }

  /* ── WorkSim ── */
  if (route === 'worksim/manifest' && method === 'GET') {
    return worksimJson(req, res, 200, worksim.manifest());
  }
  if (route === 'worksim/pack/' && method === 'GET') {
    const id = route.slice('worksim/pack/'.length);
    const pack = worksim.pack(id);
    if (!pack) return worksimJson(req, res, 404, { error: 'Unknown shift' });
    return worksimJson(req, res, 200, pack);
  }

  /* ── Member LMS launch ──────────────────────────────────────────────────── */
  if (route === 'lms/launch' && (method === 'GET' || method === 'POST')) {
    const member = mockCurrentMember(req);
    if (!member) {
      res.writeHead(302, { Location: '/login/?next=%2Fapi%2Flms%2Flaunch', 'Cache-Control': 'no-store', ...SECURITY_HEADERS });
      return res.end();
    }
    const base = String(process.env.MOODLE_BASE_URL || process.env.TCC_LMS_URL || '').replace(/\/+$/, '');
    const dest = base
      ? (process.env.MOODLE_OIDC_ISSUER ? `${base}/auth/oidc/` : `${base}/login/index.php`)
      : '/lms/?status=coming-soon';
    res.writeHead(302, { Location: dest, 'Cache-Control': 'no-store', ...SECURITY_HEADERS });
    return res.end();
  }

  /* ── Resume -> Portfolio ── */
  if (route.startsWith('resume/') || route === 'portfolio') {
    return require('./lib/resume-local.cjs').handle(req, res, url, {
      securityHeaders: SECURITY_HEADERS,
      members: MOCK.members,
      mockCurrentMember,
    });
  }

  /* ── Certificates / LMS integration scaffold ── */
  if (route.startsWith('certificates/') || route.startsWith('lms/')) {
    const ctx = { securityHeaders: SECURITY_HEADERS, mockBody, mockCurrentMember, members: MOCK.members };
    if (route === 'lms/health' || route === 'certificates/verify' || route === 'certificates/admin') {
      return require('./lib/cert-registry-local.cjs').handle(req, res, url, ctx);
    }
    return require('./lib/lms-local.cjs').handle(req, res, url, ctx);
  }

  if (route === 'admin' && method === 'GET') {
    const m = mockCurrentMember(req);
    if (!m) return mockJson(res, 401, { error: 'Not signed in' });
    if (m.role !== 'admin') return mockJson(res, 403, { error: 'Admin only' });
    const scope = new URL('http://x' + url).searchParams.get('scope') || 'submissions';
    if (scope === 'members') return mockJson(res, 200, { members: MOCK.members.map(({ id, name, email, phone, phone_verified_at, role, created_at }) => ({ id, name, email, phone, phone_verified_at, role, created_at })) });
    return mockJson(res, 200, { submissions: MOCK.submissions.map(({ id, form_type, email, payload, created_at }) => ({ id, form_type, email, payload, created_at })) });
  }

  return mockJson(res, 404, { error: 'Not found' });
}

function serveFile(res, filePath, statusCode = 200) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME[ext] || 'application/octet-stream';
  const acceptEncoding = (res.req.headers['accept-encoding'] || '');
  const useGzip = COMPRESSABLE.has(ext) && acceptEncoding.includes('gzip');

  const headers = {
    'Content-Type': contentType,
    'Vary': 'Accept-Encoding',
    ...SECURITY_HEADERS,
  };
  const fingerprinted = /-[0-9a-f]{8,}\.[a-z0-9]+$/i.test(filePath);
  if (ext === '.html') headers['Cache-Control'] = 'public, max-age=0, must-revalidate';
  else if (filePath.includes(`${path.sep}assets${path.sep}`) && fingerprinted) headers['Cache-Control'] = 'public, max-age=31536000, immutable';
  else if (['.js', '.css', '.png', '.jpg', '.jpeg', '.webp', '.svg', '.ico', '.woff', '.woff2', '.ttf', '.mp4', '.mp3'].includes(ext)) headers['Cache-Control'] = 'no-cache';
  if (useGzip) headers['Content-Encoding'] = 'gzip';

  res.writeHead(statusCode, headers);

  if (res.req.method === 'HEAD') {
    res.end();
    return;
  }

  const stream = fs.createReadStream(filePath);
  stream.on('error', () => {
    res.destroy();
  });

  if (useGzip) {
    stream.pipe(zlib.createGzip()).pipe(res);
  } else {
    stream.pipe(res);
  }
}

function serve404(res) {
  const fallback = path.join(PUBLIC, '404.html');
  if (fs.existsSync(fallback)) {
    const ext = path.extname(fallback).toLowerCase();
    const contentType = MIME[ext] || 'text/html; charset=utf-8';
    res.writeHead(404, {
      'Content-Type': contentType,
      ...SECURITY_HEADERS,
    });
    fs.createReadStream(fallback).pipe(res);
  } else {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', ...SECURITY_HEADERS });
    res.end('<h1>404 Not Found</h1>');
  }
}

const server = http.createServer((req, res) => {
  res.req = req;

  let url;
  try {
    url = decodeURIComponent(req.url.split('?')[0]);
  } catch {
    res.writeHead(400, SECURITY_HEADERS);
    res.end('Bad request');
    return;
  }

  if (url.startsWith('/api/')) {
    serveMockApi(req, res, req.url);
    return;
  }

  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405, { 'Allow': 'GET, HEAD', ...SECURITY_HEADERS });
    res.end('Method not allowed');
    return;
  }

  /* Permanent redirects for retired routes (see REDIRECTS above). */
  const redirectTo = REDIRECTS.get(url.replace(/\/+$/, '') || '/');
  if (redirectTo && redirectTo !== url) {
    res.writeHead(301, { Location: redirectTo, ...SECURITY_HEADERS });
    res.end();
    return;
  }

  if (url.includes('\0')) {
    res.writeHead(400, SECURITY_HEADERS);
    res.end('Bad request');
    return;
  }

  if (url === '/portfolio' || url.startsWith('/portfolio/')) {
    const slug = url.replace(/^\/portfolio\/?/, '').replace(/\/+$/, '');
    return require('./lib/resume-local.cjs').servePortfolio(req, res, slug, { members: MOCK.members });
  }

  const resolved = path.resolve(PUBLIC, `.${url.endsWith('/') ? url + 'index.html' : url}`);

  const isDirectory = fs.existsSync(resolved) && fs.statSync(resolved).isDirectory();
  const filePath = isDirectory ? path.join(resolved, 'index.html') : resolved;

  if (!filePath.startsWith(`${PUBLIC}${path.sep}`)) {
    serve404(res);
    return;
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    serveFile(res, filePath, 200);
  } else {
    serve404(res);
  }
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
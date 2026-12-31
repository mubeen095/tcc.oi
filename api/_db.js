const { sql } = require('@vercel/postgres');

const SESSION_COOKIE = 'tcc_session';
const SESSION_DAYS = 30;

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => { data += chunk; });
    req.on('end', () => {
      try { resolve(data ? JSON.parse(data) : {}); }
      catch (e) { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

const COOKIE_SECURE = process.env.NODE_ENV === 'production' ? '; Secure' : '';

function cookieHeader(res, token, maxAgeDays) {
  const maxAge = maxAgeDays * 24 * 60 * 60;
  res.setHeader('Set-Cookie', `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${COOKIE_SECURE}`);
}

function clearCookieHeader(res) {
  res.setHeader('Set-Cookie', `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${COOKIE_SECURE}`);
}

function getSessionToken(req) {
  const cookie = req.headers.cookie || '';
  const m = cookie.match(new RegExp(`(?:^|;\\s*)${SESSION_COOKIE}=([^;]+)`));
  return m ? m[1] : null;
}

async function getSessionMember(req) {
  const token = getSessionToken(req);
  if (!token) return null;
  try {
    const { rows } = await sql`
      SELECT m.id, m.name, m.email, m.role, m.phone, m.phone_verified_at,
             m.member_type, m.college, m.year_of_study, m.designation, m.linkedin_url
      FROM sessions s
      JOIN members m ON m.id = s.member_id
      WHERE s.token = ${token} AND s.expires_at > NOW()
    `;
    return rows[0] || null;
  } catch (e) {
    return null;
  }
}

/* Normalise 10-digit Indian mobile or 12-digit 91-prefixed input to E.164. */
function validIndianMobile(value) {
  const digits = String(value || '').replace(/\D/g, '');
  if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) return '+91' + digits;
  if (digits.length === 12 && /^91[6-9]\d{9}$/.test(digits)) return '+91' + digits.slice(2);
  return null;
}

module.exports = {
  sql, SESSION_COOKIE, SESSION_DAYS, json, readJson,
  cookieHeader, clearCookieHeader, getSessionToken, getSessionMember,
  validIndianMobile,
};

/* ─────────────────────────────────────────────
   SCHEMA — run once via `npm run db:setup`
   ─────────────────────────────────────────────
   members(id serial PK, name text, email text UNIQUE,
           password_hash text, role text DEFAULT 'member',
           phone text, phone_verified_at timestamptz,
           member_type text, college text, year_of_study text,
           designation text, linkedin_url text,
           created_at timestamptz DEFAULT now())
   sessions(token text PK, member_id int REFERENCES members(id),
            expires_at timestamptz)
   submissions(id serial PK, form_type text, email text,
               payload jsonb, created_at timestamptz DEFAULT now())
   otp_challenges(id uuid PK, phone text, email text,
                  purpose text DEFAULT 'lead', code_hash text,
                  attempts int DEFAULT 0, verified_at timestamptz,
                  consumed_at timestamptz, expires_at timestamptz,
                  created_at timestamptz DEFAULT now())
                                        ───────────────────────────── */
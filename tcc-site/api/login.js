const crypto = require('crypto');
const { sql, json, readJson, cookieHeader, validIndianMobile } = require('./_db');
const { consumeVerifiedChallenge } = require('./otp/_lib');

const verifyPassword = (pass, stored) => {
  if (!stored || !stored.password_hash) return false;
  const [salt, hash] = stored.password_hash.split(':');
  if (!salt || !hash) return false;
  const candidate = crypto.scryptSync(String(pass), salt, 64).toString('hex');
  const expected = Buffer.from(hash, 'hex');
  const actual = Buffer.from(candidate, 'hex');
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
};

async function issueSession(member, res) {
  const token = crypto.randomBytes(32).toString('hex');
  await sql`INSERT INTO sessions (token, member_id, expires_at) VALUES (${token}, ${member.id}, NOW() + interval '30 days')`;
  cookieHeader(res, token, 30);
  return {
    id: member.id,
    name: member.name,
    email: member.email,
    role: member.role,
    phone: member.phone || null,
    phone_verified: Boolean(member.phone_verified_at),
    member_type: member.member_type,
    college: member.college,
    year_of_study: member.year_of_study,
    designation: member.designation,
    linkedin_url: member.linkedin_url,
  };
}

module.exports = async function (req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  let body;
  try { body = await readJson(req); } catch (e) { return json(res, 400, { error: 'Invalid JSON' }); }

  const identifier = String(body.identifier || '').trim();
  const password = String(body.password || '').trim();

  /* Accept email or Indian phone as identifier. */
  let email, phone;
  if (identifier.includes('@')) {
    email = identifier.toLowerCase();
  } else {
    phone = validIndianMobile(identifier);
    if (!phone) return json(res, 400, { error: 'Enter a valid Indian mobile number or email address.' });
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
      return json(res, 401, { error: 'Invalid email/phone or password.' });
    }

    if (!verifyPassword(password, member)) {
      return json(res, 401, { error: 'Invalid email/phone or password.' });
    }

    return json(res, 200, { member: await issueSession(member, res) });
  } catch (e) {
    return json(res, 500, { error: 'Failed to sign in' });
  }
};
const crypto = require('crypto');
const { sql, json, readJson, cookieHeader, validIndianMobile } = require('./_db');
const { consumeVerifiedChallenge } = require('./otp/_lib');

const verify = (pass, stored) => {
  const [salt, hash] = String(stored).split(':');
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
  };
}

module.exports = async function (req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  let body;
  try { body = await readJson(req); } catch (e) { return json(res, 400, { error: 'Invalid JSON' }); }

  /* Phone-code sign-in: a verified login OTP replaces the passkey. */
  const challengeId = String(body.challenge_id || body.challengeId || '').trim();
  if (challengeId) {
    const phone = validIndianMobile(body.phone);
    if (!phone) return json(res, 400, { error: 'Enter a valid 10-digit Indian mobile number.' });
    try {
      const challenge = await consumeVerifiedChallenge(challengeId, phone, 'login');
      if (!challenge) return json(res, 403, { error: 'Phone not verified. Send a new code.' });
      const { rows } = await sql`SELECT * FROM members WHERE phone = ${phone} LIMIT 1`;
      const member = rows[0];
      if (!member) return json(res, 401, { error: 'No account found for that number.' });
      if (!member.phone_verified_at) {
        await sql`UPDATE members SET phone_verified_at = NOW() WHERE id = ${member.id}`;
        member.phone_verified_at = new Date();
      }
      return json(res, 200, { member: await issueSession(member, res) });
    } catch (e) {
      return json(res, 500, { error: 'Failed to sign in' });
    }
  }

  const email = String(body.email || '').trim().toLowerCase();
  const passkey = String(body.passkey || '');
  if (!email || !passkey) return json(res, 400, { error: 'email and passkey are required' });

  try {
    const { rows } = await sql`SELECT * FROM members WHERE email = ${email}`;
    const member = rows[0];
    if (!member || !verify(passkey, member.passkey_hash)) {
      return json(res, 401, { error: 'Invalid email or passkey' });
    }
    return json(res, 200, { member: await issueSession(member, res) });
  } catch (e) {
    return json(res, 500, { error: 'Failed to sign in' });
  }
};

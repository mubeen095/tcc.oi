const crypto = require('crypto');
const { sql, json, readJson, cookieHeader, validIndianMobile } = require('./_db');
const { consumeVerifiedChallenge } = require('./otp/_lib');

const hashPass = (pass, salt) => crypto.scryptSync(String(pass), salt, 64).toString('hex');
const genSalt = () => crypto.randomBytes(16).toString('hex');

module.exports = async function (req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  let body;
  try { body = await readJson(req); } catch (e) { return json(res, 400, { error: 'Invalid JSON' }); }

  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const passkey = String(body.passkey || '');
  const phone = validIndianMobile(body.phone);
  const challengeId = String(body.challenge_id || body.challengeId || '').trim();

  if (!name || !email || !passkey) return json(res, 400, { error: 'name, email and passkey are required' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json(res, 400, { error: 'Invalid email' });
  if (passkey.length < 6) return json(res, 400, { error: 'Passkey must be at least 6 characters' });
  if (!phone) return json(res, 400, { error: 'Enter a valid 10-digit Indian mobile number.' });
  if (!challengeId) return json(res, 400, { error: 'Verify your phone number first.' });

  try {
    const { rows: existing } = await sql`SELECT id, email, phone FROM members WHERE email = ${email} OR phone = ${phone} LIMIT 1`;
    if (existing.length) {
      return json(res, 409, {
        error: existing[0].email === email
          ? 'An account with that email already exists'
          : 'An account with that phone number already exists',
      });
    }

    /* The OTP must have been verified for this exact phone and signup purpose,
       and is consumed here so it cannot be replayed to create another account. */
    const challenge = await consumeVerifiedChallenge(challengeId, phone, 'signup');
    if (!challenge) return json(res, 403, { error: 'Phone not verified. Send a new code.' });
    if (challenge.email && challenge.email !== email) {
      return json(res, 403, { error: 'Email changed after verification. Send a new code.' });
    }

    const salt = genSalt();
    const passkey_hash = hashPass(passkey, salt);
    const { rows } = await sql`
      INSERT INTO members (name, email, passkey_hash, phone, phone_verified_at)
      VALUES (${name}, ${email}, ${salt + ':' + passkey_hash}, ${phone}, NOW())
      RETURNING id, name, email, role, phone, phone_verified_at
    `;
    const member = rows[0];

    const token = crypto.randomBytes(32).toString('hex');
    await sql`INSERT INTO sessions (token, member_id, expires_at) VALUES (${token}, ${member.id}, NOW() + interval '30 days')`;
    cookieHeader(res, token, 30);

    return json(res, 201, {
      member: { id: member.id, name: member.name, email: member.email, role: member.role, phone: member.phone, phone_verified: true },
    });
  } catch (e) {
    if (e && (e.code === '23505' || /unique|duplicate/i.test(String(e.message)))) {
      return json(res, 409, { error: 'An account with that email or phone number already exists' });
    }
    return json(res, 500, { error: 'Failed to create account' });
  }
};

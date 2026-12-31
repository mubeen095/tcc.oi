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
  const memberType = String(body.member_type || '').trim().toLowerCase() || null;
  const college = String(body.college || '').trim() || null;
  const yearOfStudy = String(body.year_of_study || '').trim() || null;
  const designation = String(body.designation || '').trim() || null;
  const linkedin = String(body.linkedin_url || '').trim() || null;

  /* Allow registration without passkey when verified via OTP challenge.
     Traditional email+passkey sign-in still requires passkey. */
  const hasChallengeId = !!challengeId;
  if (!hasChallengeId && (!name || !email || !passkey)) return json(res, 400, { error: 'name, email and passkey are required' });
  if (!hasChallengeId && passkey.length < 6) return json(res, 400, { error: 'Passkey must be at least 6 characters' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json(res, 400, { error: 'Invalid email' });
  if (!phone) return json(res, 400, { error: 'Enter a valid 10-digit Indian mobile number.' });
  if (!challengeId) return json(res, 400, { error: 'Verify your phone number first.' });

  /* Validate member_type and conditional fields. */
  const validMemberTypes = new Set(['student', 'professional']);
  if (memberType && !validMemberTypes.has(memberType)) {
    return json(res, 400, { error: 'member_type must be "student" or "professional".' });
  }
  if (memberType === 'student') {
    if (!college) return json(res, 400, { error: 'College is required for student members.' });
    if (!yearOfStudy) return json(res, 400, { error: 'Year of study is required for student members.' });
  }
  if (memberType === 'professional') {
    if (!designation) return json(res, 400, { error: 'Designation is required for professional members.' });
  }
  if (linkedin) {
    if (!/^https?:\/\/.+/.test(linkedin)) return json(res, 400, { error: 'LinkedIn URL must start with http:// or https://.' });
  }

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
    const passkey_hash = hasChallengeId ? hashPass(passkey, salt) : null;
    const { rows } = await sql`
      INSERT INTO members (name, email, passkey_hash, phone, phone_verified_at, member_type, college, year_of_study, designation, linkedin_url)
      VALUES (${name}, ${email}, ${passkey_hash}, ${phone}, NOW(), ${memberType}, ${college}, ${yearOfStudy}, ${designation}, ${linkedin})
      RETURNING id, name, email, role, phone, phone_verified_at, member_type, college, year_of_study, designation, linkedin_url
    `;
    const member = rows[0];

    const token = crypto.randomBytes(32).toString('hex');
    await sql`INSERT INTO sessions (token, member_id, expires_at) VALUES (${token}, ${member.id}, NOW() + interval '30 days')`;
    cookieHeader(res, token, 30);

    return json(res, 201, {
      member: { id: member.id, name: member.name, email: member.email, role: member.role, phone: member.phone, phone_verified: true, member_type: member.member_type, college: member.college, year_of_study: member.year_of_study, designation: member.designation, linkedin_url: member.linkedin_url },
    });
  } catch (e) {
    if (e && (e.code === '23505' || /unique|duplicate/i.test(String(e.message)))) {
      return json(res, 409, { error: 'An account with that email or phone number already exists' });
    }
    return json(res, 500, { error: 'Failed to create account' });
  }
};

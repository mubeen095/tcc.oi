const crypto = require('crypto');
const { sql, json, readJson, cookieHeader } = require('../_db');
const { consumeVerifiedChallenge } = require('../otp/_lib');

const hashPass = (pass, salt) => crypto.scryptSync(String(pass), salt, 64).toString('hex');
const genSalt = () => crypto.randomBytes(16).toString('hex');

function memberView(member) {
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

  const challengeId = String(body.challenge_id || body.challengeId || '').trim();
  const password = String(body.password || '').trim();
  if (!challengeId) return json(res, 400, { error: 'Challenge ID required.' });
  if (!password) return json(res, 400, { error: 'New password required.' });
  if (password.length < 8) return json(res, 400, { error: 'Password must be at least 8 characters.' });

  try {
    const { rows: challenges } = await sql`
      SELECT id, phone, email, purpose, verified_at, consumed_at
      FROM otp_challenges
      WHERE id = ${challengeId}
      LIMIT 1
    `;
    const challenge = challenges[0];
    if (!challenge || challenge.purpose !== 'password_reset' || !challenge.verified_at || challenge.consumed_at) {
      return json(res, 403, { error: 'Invalid or expired challenge.' });
    }

    const verifiedAt = new Date(challenge.verified_at).getTime();
    if (!Number.isFinite(verifiedAt) || Date.now() - verifiedAt > 15 * 60 * 1000) {
      return json(res, 410, { error: 'Challenge expired.' });
    }

    let member;
    if (challenge.phone) {
      const { rows } = await sql`SELECT * FROM members WHERE phone = ${challenge.phone} LIMIT 1`;
      member = rows[0];
    }
    if (!member && challenge.email) {
      const { rows } = await sql`SELECT * FROM members WHERE email = ${challenge.email} LIMIT 1`;
      member = rows[0];
    }
    if (!member) return json(res, 403, { error: 'No account found.' });

    const consumed = await consumeVerifiedChallenge(challengeId, challenge.phone, 'password_reset');
    if (!consumed) return json(res, 403, { error: 'Invalid or expired challenge.' });

    const salt = genSalt();
    const passwordHash = salt + ':' + hashPass(password, salt);
    const { rows: updated } = await sql`
      UPDATE members
      SET password_hash = ${passwordHash}
      WHERE id = ${member.id}
      RETURNING id, name, email, role, phone, phone_verified_at,
                member_type, college, year_of_study, designation, linkedin_url
    `;
    const saved = updated[0] || member;

    await sql`DELETE FROM sessions WHERE member_id = ${member.id}`;
    const token = crypto.randomBytes(32).toString('hex');
    await sql`INSERT INTO sessions (token, member_id, expires_at) VALUES (${token}, ${member.id}, NOW() + interval '30 days')`;
    cookieHeader(res, token, 30);

    return json(res, 200, { member: memberView(saved) });
  } catch (e) {
    return json(res, 500, { error: 'Failed to reset password' });
  }
};

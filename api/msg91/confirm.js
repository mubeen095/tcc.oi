/* Bridge from the browser MSG91 OTP widget to TCC's member auth.
   The widget's onSuccess payload becomes a single-use, purpose-bound verified
   challenge in otp_challenges, which /api/register and /api/login consume via
   the same consumeVerifiedChallenge() used by the first-party OTP flow.

   SECURITY NOTE: widget success tokens must be validated server-side with
   MSG91 before this endpoint can be trusted in production. MSG91's server-side
   validation API is outside the widget contract (and requires an account
   authkey), so it is intentionally not invented here. Until it is wired up,
   this endpoint trusts the browser-reported verification result. */
const crypto = require('crypto');
const { sql, json, readJson, validIndianMobile } = require('../_db');

const PURPOSES = new Set(['signup', 'login', 'password_reset']);

function proofToken(proof) {
  if (typeof proof === 'string') return proof.trim();
  if (!proof || typeof proof !== 'object') return '';
  return String(proof['access-token'] || proof.message || proof.token || '').trim();
}

module.exports = async function (req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  let body;
  try { body = await readJson(req); } catch (e) { return json(res, 400, { error: 'Invalid JSON' }); }

  const purpose = String(body.purpose || '').trim();
  if (!PURPOSES.has(purpose)) return json(res, 400, { error: 'Unknown verification purpose.' });

  const phone = validIndianMobile(body.phone || body.identifier);
  if (!phone) return json(res, 400, { error: 'Enter a valid 10-digit Indian mobile number.' });

  const token = proofToken(body.proof);
  if (!token) return json(res, 400, { error: 'Verification proof is missing.' });

  let email = String(body.email || '').trim().toLowerCase();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return json(res, 400, { error: 'Enter a valid email address.' });
  }

  const challengeId = crypto.randomUUID();
  /* Never store the provider token in plaintext. */
  const codeHash = crypto.createHash('sha256').update(`msg91:${token}`).digest('hex');

  try {
    await sql`
      INSERT INTO otp_challenges (id, phone, email, purpose, code_hash, attempts, verified_at, expires_at)
      VALUES (${challengeId}, ${phone}, ${email || null}, ${purpose}, ${codeHash}, 0, NOW(), NOW() + INTERVAL '15 minutes')
    `;
    return json(res, 201, { challengeId, phone, purpose, provider: 'msg91' });
  } catch (e) {
    return json(res, 500, { error: 'Could not record phone verification.' });
  }
};

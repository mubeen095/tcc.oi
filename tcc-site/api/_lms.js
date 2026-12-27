const crypto = require('crypto');
const { sql, json, readJson, getSessionMember } = require('./_db');

const SERVICE_TOKEN = process.env.TCC_LMS_SERVICE_TOKEN || '';
const ISSUER = process.env.TCC_CERT_ISSUER_NAME || 'The Coding Company';
const VERIFY_BASE = process.env.TCC_CERT_VERIFY_BASE_URL || 'https://thecodingcompany.io/verify';

function hashIp(req) {
  const forwarded = String(req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || '')
    .split(',')[0]
    .trim();
  if (!forwarded) return null;
  return crypto.createHash('sha256').update(`tcc-cert-verify|${forwarded}`).digest('hex').slice(0, 32);
}

function safeText(v, max = 240) {
  return String(v == null ? '' : v).trim().slice(0, max);
}

function isAdmin(member) {
  return member && (member.role === 'admin' || member.role === 'super_admin');
}

function getServiceToken(req) {
  return String(req.headers['x-tcc-service-token'] || '').trim();
}

function isServiceRequest(req) {
  return Boolean(SERVICE_TOKEN) && timingSafeMatch(getServiceToken(req), SERVICE_TOKEN);
}

function timingSafeMatch(a, b) {
  const left = String(a || '');
  const right = String(b || '');
  if (!left || !right) return false;
  const leftBuf = crypto.createHash('sha256').update(left).digest();
  const rightBuf = crypto.createHash('sha256').update(right).digest();
  return crypto.timingSafeEqual(leftBuf, rightBuf);
}

function readRawBody(req) {
  if (req && typeof req[Symbol.asyncIterator] === 'function') {
    return (async () => {
      const chunks = [];
      for await (const chunk of req) chunks.push(Buffer.from(chunk));
      return Buffer.concat(chunks).toString('utf8');
    })();
  }
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

/**
 * Preferred server-to-server auth: HMAC-SHA256 over
 *   METHOD \n PATH \n TIMESTAMP \n SHA256(rawBody)
 * Headers: x-tcc-timestamp, x-tcc-signature (hex), x-tcc-service-token (service id).
 * Also accepts direct x-tcc-service-token equality for simple Moodle web service
 * callers. Never trusts browser-supplied tokens.
 */
async function verifySignedRequest(req, rawBody = '') {
  if (!SERVICE_TOKEN) return false;
  const providedToken = getServiceToken(req);
  const ts = String(req.headers['x-tcc-timestamp'] || '').trim();
  const sig = String(req.headers['x-tcc-signature'] || '').trim();

  if (ts && sig && timingSafeMatch(providedToken, SERVICE_TOKEN)) {
    const age = Math.abs(Date.now() - Number(ts));
    if (!Number.isFinite(age) || age > 5 * 60 * 1000) return false;
    const pathname = String(req.url || '').split('?')[0];
    const bodyHash = crypto.createHash('sha256').update(rawBody).digest('hex');
    const expected = crypto
      .createHmac('sha256', SERVICE_TOKEN)
      .update(`${String(req.method || 'GET').toUpperCase()}\n${pathname}\n${ts}\n${bodyHash}`)
      .digest('hex');
    return timingSafeMatch(sig, expected);
  }
  return isServiceRequest(req);
}

function requireService(req, rawBody = '') {
  return verifySignedRequest(req, rawBody);
}

async function requireAdmin(req, res) {
  const member = await getSessionMember(req);
  if (!member) {
    json(res, 401, { error: 'Not signed in' });
    return null;
  }
  if (!isAdmin(member)) {
    json(res, 403, { error: 'Admin only' });
    return null;
  }
  return member;
}

const ID_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function publicId() {
  // Non-sequential, URL-safe, human-readable prefix. Never member DB ID.
  let raw = '';
  for (let i = 0; i < 12; i += 1) raw += ID_ALPHABET[crypto.randomInt(ID_ALPHABET.length)];
  return `TCC-CERT-${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

function verificationHash(payload) {
  return crypto
    .createHash('sha256')
    .update(JSON.stringify(payload))
    .digest('hex');
}

async function audit({ actorMemberId = null, actorRole = null, action, targetType = null, targetId = null, details = {}, ipHash = null }) {
  try {
    await sql`
      INSERT INTO tcc_audit_logs (actor_member_id, actor_role, action, target_type, target_id, details, ip_hash)
      VALUES (${actorMemberId}, ${actorRole}, ${action}, ${targetType}, ${targetId}, ${JSON.stringify(details)}::jsonb, ${ipHash})
    `;
  } catch (e) {
    // Audit failure must not leak internals to client; caller can decide criticality.
  }
}

function normalizeStatus(status) {
  const s = safeText(status, 40).toLowerCase();
  const allowed = new Set(['active', 'issued', 'expired', 'revoked', 'reissued']);
  return allowed.has(s) ? s : 'active';
}

function publicCertificate(row) {
  if (!row) return null;
  const status = normalizeStatus(row.status);
  const valid = status === 'active' || status === 'issued';
  return {
    valid,
    status,
    certificate_id: row.public_id,
    recipient_name: row.recipient_name,
    certification_title: row.certificate_title,
    course_name: row.course_title,
    issuer_name: row.issuer_name || ISSUER,
    issued_at: row.issue_date,
    expires_at: row.expiry_date,
    verification_url: `${VERIFY_BASE}/?id=${encodeURIComponent(row.public_id)}`,
  };
}

module.exports = {
  sql,
  json,
  readJson,
  getSessionMember,
  requireAdmin,
  isServiceRequest,
  verifySignedRequest,
  requireService,
  readRawBody,
  isAdmin,
  hashIp,
  safeText,
  publicId,
  verificationHash,
  audit,
  normalizeStatus,
  publicCertificate,
  ISSUER,
  VERIFY_BASE,
};

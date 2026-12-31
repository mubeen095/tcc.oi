const crypto = require('crypto');
const {
  sql, json, readRawBody, getSessionMember, isAdmin, requireService, safeText, audit,
} = require('../_lms');
const { r2Configured, presignR2 } = require('../../lib/r2-presign');

const ALLOWED_MIME = new Set([
  'image/jpeg', 'image/png', 'image/webp', 'video/webm', 'video/mp4', 'application/json',
]);

async function registerObject(body, actor) {
  if (!r2Configured()) return { status: 503, body: { error: 'Private evidence storage is not configured' } };
  const evidenceRef = safeText(body.evidence_ref || `ev-${crypto.randomUUID()}`, 120);
  const objectKey = safeText(body.object_key || `evidence/${evidenceRef}`, 400);
  const mimeType = safeText(body.mime_type, 80);
  if (mimeType && !ALLOWED_MIME.has(mimeType)) return { status: 400, body: { error: 'Unsupported evidence MIME type' } };
  const attemptId = Number(body.attempt_id) || null;
  const eventId = Number(body.event_id) || null;

  const { rows } = await sql`
    INSERT INTO tcc_evidence_objects (evidence_ref, attempt_id, event_id, storage_provider, object_key, mime_type, size_bytes, sha256, expires_at, metadata)
    VALUES (${evidenceRef}, ${attemptId}, ${eventId}, 'r2', ${objectKey}, ${mimeType || null}, ${Number(body.size_bytes) || null}, ${safeText(body.sha256, 64) || null}, ${body.expires_at || null}, ${JSON.stringify(body.metadata || {})}::jsonb)
    ON CONFLICT (evidence_ref) DO UPDATE SET
      status = EXCLUDED.status,
      size_bytes = COALESCE(EXCLUDED.size_bytes, tcc_evidence_objects.size_bytes),
      sha256 = COALESCE(EXCLUDED.sha256, tcc_evidence_objects.sha256)
    RETURNING evidence_ref, object_key, mime_type, status
  `;
  const signed = presignR2({ method: 'PUT', key: objectKey, contentType: mimeType, expiresSeconds: 300 });
  await audit({
    actorMemberId: actor ? actor.id : null,
    actorRole: actor ? actor.role : 'service',
    action: 'evidence.presign_put',
    targetType: 'evidence_object',
    targetId: evidenceRef,
    details: { attempt_id: attemptId, mime_type: mimeType },
  });
  return { status: 201, body: { ok: true, object: rows[0], upload_url: signed.url, expires_seconds: signed.expiresSeconds } };
}

async function signedGet(ref, actor) {
  if (!r2Configured()) return { status: 503, body: { error: 'Private evidence storage is not configured' } };
  const safeRef = safeText(ref, 120);
  const { rows } = await sql`SELECT evidence_ref, object_key, mime_type FROM tcc_evidence_objects WHERE evidence_ref = ${safeRef} LIMIT 1`;
  const obj = rows[0];
  if (!obj) return { status: 404, body: { error: 'Evidence object not found' } };
  const signed = presignR2({ method: 'GET', key: obj.object_key, expiresSeconds: 300 });
  await audit({
    actorMemberId: actor ? actor.id : null,
    actorRole: actor ? actor.role : 'service',
    action: 'evidence.presign_get',
    targetType: 'evidence_object',
    targetId: safeRef,
  });
  return { status: 200, body: { ok: true, evidence_ref: obj.evidence_ref, mime_type: obj.mime_type, url: signed.url, expires_seconds: signed.expiresSeconds } };
}

module.exports = async function handler(req, res) {
  const raw = req.method === 'POST' ? await readRawBody(req) : '';
  const member = await getSessionMember(req);
  const service = await requireService(req, raw);
  const admin = member && isAdmin(member);
  if (!admin && !service) {
    if (!member) return json(res, 401, { error: 'Not signed in' });
    return json(res, 403, { error: 'Admin only' });
  }

  try {
    if (req.method === 'GET') {
      const ref = (req.query || {}).evidence_ref || (req.query || {}).ref || '';
      const result = await signedGet(ref, admin ? member : null);
      return json(res, result.status, result.body);
    }
    if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
    let body;
    try { body = raw ? JSON.parse(raw) : {}; } catch { return json(res, 400, { error: 'Invalid JSON' }); }
    const action = safeText(body.action, 60).toLowerCase();
    if (action !== 'presign_put') return json(res, 400, { error: 'Unknown action' });
    const result = await registerObject(body, admin ? member : null);
    return json(res, result.status, result.body);
  } catch (e) {
    const msg = String(e && e.message || '');
    if (/R2 storage is not configured/.test(msg)) {
      return json(res, 503, { error: 'Private evidence storage is not configured' });
    }
    if (/Invalid object key/.test(msg)) return json(res, 400, { error: msg });
    if (/relation .* does not exist|tcc_/.test(msg)) {
      return json(res, 503, { error: 'LMS schema not installed. Run npm run db:setup:lms.' });
    }
    return json(res, 500, { error: 'Evidence operation failed' });
  }
};

const {
  sql, json, readRawBody, getSessionMember, isAdmin, requireService, safeText, audit,
} = require('../_lms');

const DECISIONS = new Set(['approved', 'cleared', 'flagged', 'rejected', 'dismissed']);
const INTEGRITY = new Set(['pending', 'approved', 'flagged', 'rejected']);

async function queue() {
  const { rows } = await sql`
    SELECT e.id, e.attempt_id, e.exam_id, e.member_id, e.event_type, e.severity,
           e.message, e.evidence_ref, e.occurred_at, e.review_status,
           a.status AS attempt_status, a.score, a.max_score, a.passed, a.integrity_status,
           c.title AS course_title
    FROM tcc_proctor_events e
    LEFT JOIN tcc_exam_attempts a ON a.id = e.attempt_id
    LEFT JOIN tcc_exams x ON x.id = a.exam_id
    LEFT JOIN tcc_courses c ON c.id = x.course_id
    ORDER BY
      CASE e.review_status WHEN 'pending' THEN 0 ELSE 1 END,
      CASE e.severity WHEN 'high' THEN 0 WHEN 'medium' THEN 1 ELSE 2 END,
      e.occurred_at DESC
    LIMIT 200
  `;
  return rows;
}

async function reviews() {
  const { rows } = await sql`
    SELECT id, event_id, attempt_id, reviewer_member_id, decision, notes, created_at
    FROM tcc_proctor_reviews
    ORDER BY created_at DESC
    LIMIT 200
  `;
  return rows;
}

async function reviewEvent(body, actor) {
  const eventId = Number(body.event_id);
  const decision = safeText(body.decision, 40).toLowerCase();
  if (!Number.isInteger(eventId) || eventId <= 0) return { status: 400, body: { error: 'valid event_id is required' } };
  if (!DECISIONS.has(decision)) return { status: 400, body: { error: 'invalid decision' } };

  const found = await sql`SELECT id, attempt_id, review_status FROM tcc_proctor_events WHERE id = ${eventId} LIMIT 1`;
  const event = found.rows[0];
  if (!event) return { status: 404, body: { error: 'Event not found' } };

  const reviewStatus = decision === 'approved' || decision === 'cleared' || decision === 'dismissed' ? 'reviewed' : decision;
  await sql`
    UPDATE tcc_proctor_events
    SET review_status = ${reviewStatus}, reviewer_member_id = ${actor ? actor.id : null}, reviewed_at = NOW()
    WHERE id = ${eventId}
  `;
  const { rows } = await sql`
    INSERT INTO tcc_proctor_reviews (event_id, attempt_id, reviewer_member_id, decision, notes, metadata)
    VALUES (${eventId}, ${event.attempt_id}, ${actor ? actor.id : null}, ${decision}, ${safeText(body.notes, 2000) || null}, ${JSON.stringify(body.metadata || {})}::jsonb)
    RETURNING id, event_id, attempt_id, decision, notes, created_at
  `;

  if (event.attempt_id && ['approved', 'flagged', 'rejected'].includes(decision)) {
    const integrity = decision === 'approved' ? 'approved' : decision;
    await sql`UPDATE tcc_exam_attempts SET integrity_status = ${integrity} WHERE id = ${event.attempt_id}`;
  }

  await audit({
    actorMemberId: actor ? actor.id : null,
    actorRole: actor ? actor.role : 'service',
    action: 'proctoring.review',
    targetType: 'proctor_event',
    targetId: String(eventId),
    details: { decision, attempt_id: event.attempt_id, previous_status: event.review_status },
  });
  return { status: 201, body: { ok: true, review: rows[0], review_status: reviewStatus } };
}

async function setAttemptIntegrity(body, actor) {
  const attemptId = Number(body.attempt_id);
  const status = safeText(body.integrity_status, 40).toLowerCase();
  if (!Number.isInteger(attemptId) || attemptId <= 0) return { status: 400, body: { error: 'valid attempt_id is required' } };
  if (!INTEGRITY.has(status)) return { status: 400, body: { error: 'invalid integrity_status' } };

  const { rows } = await sql`
    UPDATE tcc_exam_attempts SET integrity_status = ${status}
    WHERE id = ${attemptId}
    RETURNING id, exam_id, member_id, score, max_score, passed, integrity_status
  `;
  if (!rows[0]) return { status: 404, body: { error: 'Attempt not found' } };
  await audit({
    actorMemberId: actor ? actor.id : null,
    actorRole: actor ? actor.role : 'service',
    action: 'proctoring.attempt_integrity',
    targetType: 'exam_attempt',
    targetId: String(attemptId),
    details: { integrity_status: status, notes: safeText(body.notes, 500) },
  });
  return { status: 200, body: { ok: true, attempt: rows[0] } };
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
      return json(res, 200, { queue: await queue(), reviews: await reviews() });
    }
    if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
    let body;
    try { body = raw ? JSON.parse(raw) : {}; } catch { return json(res, 400, { error: 'Invalid JSON' }); }
    const action = safeText(body.action, 60).toLowerCase();
    let result;
    if (action === 'review_event') result = await reviewEvent(body, admin ? member : null);
    else if (action === 'set_attempt_integrity') result = await setAttemptIntegrity(body, admin ? member : null);
    else result = { status: 400, body: { error: 'Unknown action' } };
    return json(res, result.status, result.body);
  } catch (e) {
    const msg = String(e && e.message || '');
    if (/relation .* does not exist|tcc_/.test(msg)) {
      return json(res, 503, { error: 'LMS schema not installed. Run npm run db:setup:lms.' });
    }
    return json(res, 500, { error: 'Proctoring operation failed' });
  }
};

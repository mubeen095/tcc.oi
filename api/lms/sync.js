const {
  sql, json, readRawBody, requireService, safeText, audit,
} = require('../_lms');

function intOrNull(v) {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
}

function jsonOrEmpty(v) {
  return JSON.stringify(v && typeof v === 'object' ? v : {});
}

async function upsertUser(b) {
  const memberId = intOrNull(b.member_id);
  if (!memberId) return { status: 400, body: { error: 'valid member_id is required' } };
  const provider = safeText(b.provider || 'moodle', 40);
  const { rows } = await sql`
    INSERT INTO tcc_lms_users_map (member_id, provider, external_user_id, external_email, status)
    VALUES (${memberId}, ${provider}, ${safeText(b.external_user_id, 80) || null}, ${safeText(b.external_email, 254).toLowerCase() || null}, ${safeText(b.status || 'linked', 40)})
    ON CONFLICT (member_id, provider) DO UPDATE SET
      external_user_id = COALESCE(EXCLUDED.external_user_id, tcc_lms_users_map.external_user_id),
      external_email = COALESCE(EXCLUDED.external_email, tcc_lms_users_map.external_email),
      status = EXCLUDED.status,
      updated_at = NOW()
    RETURNING member_id, provider, external_user_id, status
  `;
  return { status: 200, body: { ok: true, user_map: rows[0] } };
}

async function upsertCourse(b) {
  const slug = safeText(b.slug, 120).toLowerCase();
  const title = safeText(b.title, 200);
  if (!slug || !title) return { status: 400, body: { error: 'slug and title are required' } };
  const { rows } = await sql`
    INSERT INTO tcc_courses (slug, title, description, moodle_course_id, status, metadata)
    VALUES (${slug}, ${title}, ${safeText(b.description, 2000) || null}, ${safeText(b.moodle_course_id, 80) || null}, ${safeText(b.status || 'published', 40)}, ${jsonOrEmpty(b.metadata)}::jsonb)
    ON CONFLICT (slug) DO UPDATE SET
      title = EXCLUDED.title,
      description = COALESCE(EXCLUDED.description, tcc_courses.description),
      moodle_course_id = COALESCE(EXCLUDED.moodle_course_id, tcc_courses.moodle_course_id),
      status = EXCLUDED.status,
      metadata = EXCLUDED.metadata,
      updated_at = NOW()
    RETURNING id, slug, title, moodle_course_id, status
  `;
  return { status: 200, body: { ok: true, course: rows[0] } };
}

async function upsertEnrolment(b) {
  const memberId = intOrNull(b.member_id);
  let courseId = intOrNull(b.course_id);
  if (!courseId && b.course_slug) {
    const slug = safeText(b.course_slug, 120).toLowerCase();
    const found = await sql`SELECT id FROM tcc_courses WHERE slug = ${slug} LIMIT 1`;
    courseId = intOrNull(found.rows[0] && found.rows[0].id);
  }
  if (!memberId || !courseId) return { status: 400, body: { error: 'member_id and course_id (or course_slug) are required' } };
  const progress = Number(b.progress_pct);
  const progressPct = Number.isFinite(progress) ? Math.max(0, Math.min(100, progress)) : 0;
  const completed = b.completed === true || progressPct >= 100;
  const cohortId = intOrNull(b.cohort_id);
  const source = safeText(b.source || 'moodle', 40);
  const status = safeText(b.status || 'active', 40);
  const completedAt = completed ? new Date().toISOString() : null;
  const metadata = jsonOrEmpty(b.metadata);
  const { rows } = cohortId == null
    ? await sql`
        INSERT INTO tcc_enrolments (member_id, course_id, cohort_id, source, status, progress_pct, completed_at, metadata)
        VALUES (${memberId}, ${courseId}, NULL, ${source}, ${status}, ${progressPct}, ${completedAt}, ${metadata}::jsonb)
        ON CONFLICT (member_id, course_id) WHERE cohort_id IS NULL DO UPDATE SET
          status = EXCLUDED.status,
          progress_pct = GREATEST(tcc_enrolments.progress_pct, EXCLUDED.progress_pct),
          completed_at = COALESCE(tcc_enrolments.completed_at, EXCLUDED.completed_at),
          metadata = EXCLUDED.metadata,
          updated_at = NOW()
        RETURNING id, member_id, course_id, status, progress_pct, completed_at
      `
    : await sql`
        INSERT INTO tcc_enrolments (member_id, course_id, cohort_id, source, status, progress_pct, completed_at, metadata)
        VALUES (${memberId}, ${courseId}, ${cohortId}, ${source}, ${status}, ${progressPct}, ${completedAt}, ${metadata}::jsonb)
        ON CONFLICT (member_id, course_id, cohort_id) DO UPDATE SET
          status = EXCLUDED.status,
          progress_pct = GREATEST(tcc_enrolments.progress_pct, EXCLUDED.progress_pct),
          completed_at = COALESCE(tcc_enrolments.completed_at, EXCLUDED.completed_at),
          metadata = EXCLUDED.metadata,
          updated_at = NOW()
        RETURNING id, member_id, course_id, status, progress_pct, completed_at
      `;
  return { status: 200, body: { ok: true, enrolment: rows[0] } };
}

async function upsertAttempt(b) {
  const examId = intOrNull(b.exam_id) || intOrNull(b.moodle_quiz_id);
  if (!examId) return { status: 400, body: { error: 'exam_id (tcc_exams.id) is required' } };
  const score = b.score == null || b.score === '' ? null : Number(b.score);
  const maxScore = b.max_score == null || b.max_score === '' ? null : Number(b.max_score);
  if ((score != null && !Number.isFinite(score)) || (maxScore != null && !Number.isFinite(maxScore))) {
    return { status: 400, body: { error: 'score and max_score must be numbers' } };
  }
  const passPercent = Number(maxScore > 0 && score != null ? (score / maxScore) * 100 : (b.pass_percent || 0));
  const passed = b.passed === true || (maxScore > 0 && score != null && passPercent >= Number(b.pass_percent || 60));
  const { rows } = await sql`
    INSERT INTO tcc_exam_attempts (exam_id, member_id, moodle_attempt_id, status, score, max_score, passed, integrity_status, submitted_at, metadata)
    VALUES (${examId}, ${intOrNull(b.member_id)}, ${safeText(b.moodle_attempt_id, 80) || null}, ${safeText(b.status || 'submitted', 40)}, ${score}, ${maxScore}, ${passed}, ${safeText(b.integrity_status || 'pending', 40)}, ${b.submitted_at || new Date().toISOString()}, ${jsonOrEmpty(b.metadata)}::jsonb)
    ON CONFLICT (exam_id, moodle_attempt_id) WHERE moodle_attempt_id IS NOT NULL DO UPDATE SET
      status = EXCLUDED.status,
      score = COALESCE(EXCLUDED.score, tcc_exam_attempts.score),
      max_score = COALESCE(EXCLUDED.max_score, tcc_exam_attempts.max_score),
      passed = COALESCE(EXCLUDED.passed, tcc_exam_attempts.passed),
      submitted_at = COALESCE(EXCLUDED.submitted_at, tcc_exam_attempts.submitted_at),
      metadata = EXCLUDED.metadata
    RETURNING id, exam_id, member_id, status, score, max_score, passed, integrity_status
  `;
  return { status: 200, body: { ok: true, attempt: rows[0] } };
}

async function recordProctorEvent(b) {
  const attemptId = intOrNull(b.attempt_id);
  const eventType = safeText(b.event_type, 80);
  if (!attemptId || !eventType) return { status: 400, body: { error: 'attempt_id and event_type are required' } };
  const severity = ['info', 'low', 'medium', 'high'].includes(safeText(b.severity, 20).toLowerCase())
    ? safeText(b.severity, 20).toLowerCase() : 'info';
  const { rows } = await sql`
    INSERT INTO tcc_proctor_events (attempt_id, member_id, exam_id, event_type, severity, message, evidence_ref, occurred_at, metadata)
    VALUES (${attemptId}, ${intOrNull(b.member_id)}, ${intOrNull(b.exam_id)}, ${eventType}, ${severity}, ${safeText(b.message, 1000) || null}, ${safeText(b.evidence_ref, 255) || null}, ${b.occurred_at || new Date().toISOString()}, ${jsonOrEmpty(b.metadata)}::jsonb)
    RETURNING id, attempt_id, event_type, severity, evidence_ref, review_status, occurred_at
  `;
  return { status: 201, body: { ok: true, event: rows[0] } };
}

async function recordSyncRun(b) {
  const status = safeText(b.status || 'completed', 40);
  const { rows } = await sql`
    INSERT INTO tcc_lms_sync_runs (source, status, counts, error_message, finished_at)
    VALUES (${safeText(b.source || 'moodle', 40)}, ${status}, ${jsonOrEmpty(b.counts)}::jsonb, ${safeText(b.error_message, 1000) || null}, ${new Date().toISOString()})
    RETURNING id, source, status, counts, finished_at
  `;
  return { status: 201, body: { ok: true, run: rows[0] } };
}

const ACTIONS = {
  upsert_user: upsertUser,
  upsert_course: upsertCourse,
  upsert_enrolment: upsertEnrolment,
  upsert_exam_attempt: upsertAttempt,
  record_proctor_event: recordProctorEvent,
  sync_run: recordSyncRun,
};

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  const raw = await readRawBody(req);
  if (!(await requireService(req, raw))) return json(res, 403, { error: 'Signed service request required' });

  let body;
  try { body = raw ? JSON.parse(raw) : {}; } catch { return json(res, 400, { error: 'Invalid JSON' }); }
  const action = safeText(body.action, 60).toLowerCase();
  const fn = ACTIONS[action];
  if (!fn) return json(res, 400, { error: `Unknown action: ${action || '(empty)'}` });

  try {
    const result = await fn(body);
    if (result.status < 400) {
      await audit({ actorRole: 'service', action: `lms.sync.${action}`, targetType: 'lms', details: { keys: Object.keys(body) } });
    }
    return json(res, result.status, result.body);
  } catch (e) {
    const msg = String(e && e.message || '');
    if (/relation .* does not exist|tcc_/.test(msg)) {
      return json(res, 503, { error: 'LMS schema not installed. Run npm run db:setup:lms.' });
    }
    return json(res, 500, { error: 'LMS sync operation failed' });
  }
};

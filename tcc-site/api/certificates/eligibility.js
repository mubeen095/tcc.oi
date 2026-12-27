const {
  sql, json, readRawBody, getSessionMember, isAdmin, requireService,
  safeText, publicCertificate,
} = require('../_lms');
const { issueCertificateRecord } = require('../_cert-issue');

async function evaluate(body, actor) {
  const memberId = Number(body.member_id);
  if (!Number.isInteger(memberId) || memberId <= 0) {
    return { status: 400, body: { error: 'valid member_id is required' } };
  }

  const courseId = Number(body.course_id) || null;
  const courseSlug = safeText(body.course_slug, 120).toLowerCase() || null;
  if (!courseId && !courseSlug) return { status: 400, body: { error: 'course_id or course_slug is required' } };

  const courseRes = courseId
    ? await sql`SELECT id, slug, title FROM tcc_courses WHERE id = ${courseId} LIMIT 1`
    : await sql`SELECT id, slug, title FROM tcc_courses WHERE slug = ${courseSlug} LIMIT 1`;
  const course = courseRes.rows[0];
  if (!course) return { status: 404, body: { error: 'Course not found' } };

  const reasons = [];
  const enrolRes = await sql`
    SELECT id, progress_pct, completed_at, status
    FROM tcc_enrolments
    WHERE member_id = ${memberId} AND course_id = ${course.id}
    ORDER BY COALESCE(completed_at, updated_at) DESC NULLS LAST
    LIMIT 1
  `;
  const enrol = enrolRes.rows[0];
  if (!enrol) reasons.push('no_enrolment');
  else if (!enrol.completed_at && Number(enrol.progress_pct) < 100) reasons.push('course_not_completed');

  const attemptId = Number(body.exam_attempt_id) || null;
  const attemptRes = attemptId
    ? await sql`
        SELECT a.id, a.score, a.max_score, a.passed, a.integrity_status, a.exam_id, x.course_id
        FROM tcc_exam_attempts a
        JOIN tcc_exams x ON x.id = a.exam_id
        WHERE a.id = ${attemptId} AND a.member_id = ${memberId}
        LIMIT 1
      `
    : await sql`
        SELECT a.id, a.score, a.max_score, a.passed, a.integrity_status, a.exam_id, x.course_id
        FROM tcc_exam_attempts a
        JOIN tcc_exams x ON x.id = a.exam_id
        WHERE a.member_id = ${memberId} AND x.course_id = ${course.id}
        ORDER BY a.submitted_at DESC NULLS LAST
        LIMIT 1
      `;
  const attempt = attemptRes.rows[0];
  if (!attempt) reasons.push('no_exam_attempt');
  else {
    if (!attempt.passed) reasons.push('exam_not_passed');
    if (attempt.integrity_status !== 'approved' && attempt.integrity_status !== 'clear') {
      reasons.push('integrity_review_pending');
    }
  }

  if (reasons.length) {
    return { status: 409, body: { ok: false, eligible: false, reasons, course: { id: course.id, slug: course.slug, title: course.title } } };
  }

  const memberRes = await sql`SELECT id, name, email FROM members WHERE id = ${memberId} LIMIT 1`;
  const member = memberRes.rows[0];
  if (!member) return { status: 404, body: { error: 'Member not found' } };

  const templateRes = await sql`
    SELECT id, title FROM tcc_certificate_templates WHERE course_id = ${course.id} AND is_active = TRUE LIMIT 1
  `;
  const template = templateRes.rows[0];

  return issueCertificateRecord({
    member_id: memberId,
    course_id: course.id,
    template_id: template ? template.id : null,
    exam_attempt_id: attempt.id,
    recipient_name: member.name,
    recipient_email: member.email,
    course_title: course.title,
    certificate_title: safeText(body.certificate_title || (template ? template.title : `${course.title} Certificate`), 160),
    final_score: attempt.score,
    issue_date: safeText(body.issue_date, 20) || new Date().toISOString().slice(0, 10),
    expiry_date: safeText(body.expiry_date, 20) || null,
    pdf_url: safeText(body.pdf_url, 500) || null,
    reason: 'automated eligibility check',
  }, actor);
}

module.exports = async function handler(req, res) {
  const raw = req.method === 'POST' ? await readRawBody(req) : '';
  const member = await getSessionMember(req);
  const service = await requireService(req, raw);
  const admin = member && isAdmin(member);

  if (!admin && !service && !member) return json(res, 401, { error: 'Not signed in' });

  try {
    if (req.method === 'GET') {
      const requestedId = Number((req.query || {}).member_id);
      const targetMember = admin || service
        ? (Number.isInteger(requestedId) && requestedId > 0 ? requestedId : null)
        : member.id;
      if (!targetMember) return json(res, 400, { error: 'member_id is required' });
      const { rows } = await sql`
        SELECT public_id, recipient_name, course_title, certificate_title, issuer_name,
               issue_date, expiry_date, status, final_score
        FROM tcc_certificates
        WHERE member_id = ${targetMember}
        ORDER BY created_at DESC
        LIMIT 100
      `;
      return json(res, 200, { certificates: rows.map(publicCertificate) });
    }

    if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
    if (!admin && !service) return json(res, 403, { error: 'Admin or signed service request required' });
    let body;
    try { body = raw ? JSON.parse(raw) : {}; } catch { return json(res, 400, { error: 'Invalid JSON' }); }
    const result = await evaluate(body, admin ? member : null);
    return json(res, result.status, result.body);
  } catch (e) {
    const msg = String(e && e.message || '');
    if (/relation .* does not exist|tcc_/.test(msg)) {
      return json(res, 503, { error: 'LMS schema not installed. Run npm run db:setup:lms.' });
    }
    return json(res, 500, { error: 'Certificate eligibility check failed' });
  }
};

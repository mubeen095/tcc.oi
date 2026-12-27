/* Local-dev LMS sync/proctoring/eligibility registry (in-memory, no fake data).
 * Mirrors api/lms/* and api/certificates/eligibility.js for `node server.js`.
 * Production uses Neon via the Vercel functions. */
'use strict';

const registry = require('./cert-registry-local.cjs');

const { STATE, safeText } = registry;
const LMS = {
  users: [],
  courses: [],
  enrolments: [],
  attempts: [],
  exams: new Map(), // exam_id -> course_id
  proctorEvents: [],
  reviews: [],
  syncRuns: [],
  nextId: 1,
};

function json(res, status, body, headers) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
  res.end(JSON.stringify(body));
}

function numId(v) {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
}

async function handle(req, res, url, ctx) {
  const route = url.split('?')[0].replace('/api/', '').replace(/\/+$/, '');
  const headers = ctx.securityHeaders;
  const method = req.method;
  const body = await ctx.mockBody(req);
  const member = ctx.mockCurrentMember(req);
  const admin = member && member.role === 'admin';

  if (route === 'lms/sync' && method === 'POST') {
    const action = safeText(body.action, 60).toLowerCase();
    const act = (fn) => {
      const result = fn();
      return json(res, result.status, result.body, headers);
    };
    if (action === 'upsert_user') return act(() => {
      const id = numId(body.member_id);
      if (!id) return { status: 400, body: { error: 'valid member_id is required' } };
      const row = { member_id: id, provider: safeText(body.provider || 'moodle', 40), external_user_id: safeText(body.external_user_id, 80) || null, status: safeText(body.status || 'linked', 40) };
      const existing = LMS.users.find((u) => u.member_id === id && u.provider === row.provider);
      if (existing) Object.assign(existing, row); else LMS.users.push(row);
      return { status: 200, body: { ok: true, user_map: row } };
    });
    if (action === 'upsert_course') return act(() => {
      const slug = safeText(body.slug, 120).toLowerCase();
      const title = safeText(body.title, 200);
      if (!slug || !title) return { status: 400, body: { error: 'slug and title are required' } };
      const row = { id: LMS.nextId++, slug, title, moodle_course_id: safeText(body.moodle_course_id, 80) || null, status: safeText(body.status || 'published', 40) };
      const existing = LMS.courses.find((c) => c.slug === slug);
      if (existing) Object.assign(existing, row, { id: existing.id }); else LMS.courses.push(row);
      return { status: 200, body: { ok: true, course: existing || row } };
    });
    if (action === 'upsert_enrolment') return act(() => {
      const memberId = numId(body.member_id);
      const courseObj = LMS.courses.find((c) => c.id === numId(body.course_id) || c.slug === safeText(body.course_slug, 120).toLowerCase());
      const courseId = courseObj ? courseObj.id : null;
      if (!memberId || !courseId) return { status: 400, body: { error: 'member_id and course_id (or course_slug) are required' } };
      const progress = Math.max(0, Math.min(100, Number(body.progress_pct) || 0));
      const row = { id: LMS.nextId++, member_id: memberId, course_id: courseId, progress_pct: progress, completed_at: body.completed === true || progress >= 100 ? new Date().toISOString() : null, status: safeText(body.status || 'active', 40) };
      const existing = LMS.enrolments.find((e) => e.member_id === memberId && e.course_id === courseId);
      if (existing) { existing.progress_pct = Math.max(existing.progress_pct, progress); existing.completed_at = existing.completed_at || row.completed_at; }
      else LMS.enrolments.push(row);
      return { status: 200, body: { ok: true, enrolment: existing || row } };
    });
    if (action === 'upsert_exam_attempt') return act(() => {
      const examId = numId(body.exam_id);
      if (!examId) return { status: 400, body: { error: 'exam_id (tcc_exams.id) is required' } };
      const score = body.score == null ? null : Number(body.score);
      const maxScore = body.max_score == null ? null : Number(body.max_score);
      const passed = body.passed === true || (maxScore > 0 && score != null && (score / maxScore) * 100 >= Number(body.pass_percent || 60));
      const courseObj = LMS.courses.find((c) => c.id === numId(body.course_id) || c.slug === safeText(body.course_slug, 120).toLowerCase());
      if (courseObj) LMS.exams.set(examId, courseObj.id);
      else if (!LMS.exams.has(examId)) {
        const byId = LMS.courses.find((c) => c.id === examId);
        if (byId) LMS.exams.set(examId, byId.id);
      }
      const row = { id: LMS.nextId++, exam_id: examId, member_id: numId(body.member_id), score, max_score: maxScore, passed, integrity_status: safeText(body.integrity_status || 'pending', 40), status: safeText(body.status || 'submitted', 40), submitted_at: new Date().toISOString() };
      const existing = body.moodle_attempt_id && LMS.attempts.find((a) => a.exam_id === examId && a.moodle_attempt_id === safeText(body.moodle_attempt_id, 80));
      if (existing) Object.assign(existing, row, { id: existing.id }); else { row.moodle_attempt_id = safeText(body.moodle_attempt_id, 80) || null; LMS.attempts.push(row); }
      return { status: 200, body: { ok: true, attempt: existing || row } };
    });
    if (action === 'record_proctor_event') return act(() => {
      const attemptId = numId(body.attempt_id);
      const eventType = safeText(body.event_type, 80);
      if (!attemptId || !eventType) return { status: 400, body: { error: 'attempt_id and event_type are required' } };
      const row = { id: LMS.nextId++, attempt_id: attemptId, event_type: eventType, severity: safeText(body.severity || 'info', 20), evidence_ref: safeText(body.evidence_ref, 255) || null, occurred_at: new Date().toISOString(), review_status: 'pending' };
      LMS.proctorEvents.push(row);
      return { status: 201, body: { ok: true, event: row } };
    });
    if (action === 'sync_run') return act(() => {
      const row = { id: LMS.nextId++, source: safeText(body.source || 'moodle', 40), status: safeText(body.status || 'completed', 40), counts: body.counts || {}, finished_at: new Date().toISOString() };
      LMS.syncRuns.push(row);
      return { status: 201, body: { ok: true, run: row } };
    });
    return json(res, 400, { error: `Unknown action: ${action || '(empty)'}` }, headers);
  }

  if (route === 'lms/proctoring') {
    if (!admin) return json(res, admin ? 403 : 401, { error: admin ? 'Admin only' : 'Not signed in' }, headers);
    if (method === 'GET') {
      return json(res, 200, { queue: LMS.proctorEvents, reviews: LMS.reviews }, headers);
    }
    if (method === 'POST') {
      const action = safeText(body.action, 60).toLowerCase();
      if (action === 'review_event') {
        const id = numId(body.event_id);
        const decision = safeText(body.decision, 40).toLowerCase();
        const event = LMS.proctorEvents.find((e) => e.id === id);
        if (!event) return json(res, 404, { error: 'Event not found' }, headers);
        if (!['approved', 'cleared', 'flagged', 'rejected', 'dismissed'].includes(decision)) return json(res, 400, { error: 'invalid decision' }, headers);
        event.review_status = ['approved', 'cleared', 'dismissed'].includes(decision) ? 'reviewed' : decision;
        const review = { id: LMS.nextId++, event_id: event.id, attempt_id: event.attempt_id, decision, notes: safeText(body.notes, 2000) || null, created_at: new Date().toISOString() };
        LMS.reviews.push(review);
        const attempt = LMS.attempts.find((a) => a.id === event.attempt_id);
        if (attempt && ['approved', 'flagged', 'rejected'].includes(decision)) attempt.integrity_status = decision === 'approved' ? 'approved' : decision;
        return json(res, 201, { ok: true, review, review_status: event.review_status }, headers);
      }
      if (action === 'set_attempt_integrity') {
        const attempt = LMS.attempts.find((a) => a.id === numId(body.attempt_id));
        if (!attempt) return json(res, 404, { error: 'Attempt not found' }, headers);
        attempt.integrity_status = safeText(body.integrity_status, 40).toLowerCase();
        return json(res, 200, { ok: true, attempt }, headers);
      }
      return json(res, 400, { error: 'Unknown action' }, headers);
    }
  }

  if (route === 'lms/evidence') {
    if (!admin) return json(res, admin ? 403 : 401, { error: admin ? 'Admin only' : 'Not signed in' }, headers);
    return json(res, 503, { error: 'Private evidence storage is not configured (set R2_* env vars)' }, headers);
  }

  if (route === 'certificates/eligibility' && (method === 'GET' || method === 'POST')) {
    if (!member) return json(res, 401, { error: 'Not signed in' }, headers);
    if (method === 'GET') {
      const query = Object.fromEntries(new URL('http://x' + req.url).searchParams);
      const target = admin ? (numId(query.member_id) || member.id) : member.id;
      return json(res, 200, { certificates: STATE.certificates.filter((c) => c.member_id === target).map(registry.publicCertificate) }, headers);
    }
    if (!admin) return json(res, 403, { error: 'Admin or signed service request required' }, headers);
    const memberId = numId(body.member_id);
    const course = LMS.courses.find((c) => c.id === numId(body.course_id) || c.slug === safeText(body.course_slug, 120).toLowerCase());
    if (!memberId || !course) return json(res, 404, { error: 'member_id and course are required' }, headers);
    const enrol = LMS.enrolments.find((e) => e.member_id === memberId && e.course_id === course.id);
    const attempt = LMS.attempts.find((a) =>
      a.id === numId(body.exam_attempt_id) ||
      (a.member_id === memberId && LMS.exams.get(a.exam_id) === course.id)
    );
    const reasons = [];
    if (!enrol || (!enrol.completed_at && enrol.progress_pct < 100)) reasons.push('course_not_completed');
    if (!attempt || !attempt.passed) reasons.push('exam_not_passed');
    if (!attempt || !['approved', 'clear'].includes(attempt.integrity_status)) reasons.push('integrity_review_pending');
    if (reasons.length) return json(res, 409, { ok: false, eligible: false, reasons }, headers);

    const target = (ctx.members || []).find((m) => m.id === memberId) || null;
    const issueBody = {
      action: 'issue_certificate',
      member_id: memberId,
      course_id: course.id,
      recipient_name: safeText(body.recipient_name || (target && target.name), 160),
      recipient_email: safeText(body.recipient_email || (target && target.email), 254).toLowerCase() || null,
      course_title: course.title,
      certificate_title: safeText(body.certificate_title, 160) || `${course.title} Certificate`,
      final_score: attempt.score == null ? undefined : Number(attempt.score),
      issue_date: safeText(body.issue_date, 20) || new Date().toISOString().slice(0, 10),
      reason: 'automated eligibility check',
    };
    if (!issueBody.recipient_name) return json(res, 404, { error: 'Member not found in local registry' }, headers);

    const issue = await registry.handle(
      { method: 'POST', url: '/api/certificates/admin', headers: req.headers, member, body: issueBody },
      res,
      '/api/certificates/admin',
      { ...ctx, mockBody: async () => issueBody }
    );
    return issue;
  }

  return null;
}

module.exports = { handle };

/* ─────────────────────────────────────────────────────────────────────────
   scripts/lms-sync.mjs

   Server-side Moodle -> TCC sync. Run on the ops host / CI with:
     MOODLE_BASE_URL=https://learn.thecodingcompany.io
     MOODLE_WS_TOKEN=...
     TCC_API_BASE=https://thecodingcompany.io
     TCC_LMS_SERVICE_TOKEN=...
     node scripts/lms-sync.mjs [--dry-run]

   Reads Moodle via REST Web Services (server-side only) and pushes normalized
   courses, enrolments, and quiz attempts to /api/lms/sync using HMAC signing.
   No credentials or privileged tokens ever reach the browser.
   ───────────────────────────────────────────────────────────────────────── */

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { callTcc } = require('./tcc-service-sign.cjs');

const MOODLE_BASE = (process.env.MOODLE_BASE_URL || '').replace(/\/+$/, '');
const MOODLE_TOKEN = process.env.MOODLE_WS_TOKEN || '';
const TCC_BASE = process.env.TCC_API_BASE || 'https://thecodingcompany.io';
const DRY_RUN = process.argv.includes('--dry-run');

async function moodle(wsfunction, params = {}) {
  if (!MOODLE_BASE || !MOODLE_TOKEN) throw new Error('MOODLE_BASE_URL and MOODLE_WS_TOKEN are required');
  const url = new URL(`${MOODLE_BASE}/webservice/rest/server.php`);
  url.searchParams.set('wstoken', MOODLE_TOKEN);
  url.searchParams.set('wsfunction', wsfunction);
  url.searchParams.set('moodlewsrestformat', 'json');
  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) {
      value.forEach((v, i) => url.searchParams.set(`${key}[${i}]`, String(v)));
    } else if (value != null) {
      url.searchParams.set(key, String(value));
    }
  }
  const res = await fetch(url.toString());
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Moodle ${wsfunction} HTTP ${res.status}`);
  if (data.exception) throw new Error(`Moodle ${wsfunction}: ${data.errorcode || data.exception} ${data.message || ''}`);
  return data;
}

async function push(action, payload, counts) {
  counts[action] = (counts[action] || 0) + 1;
  if (DRY_RUN) return { dry_run: true };
  const result = await callTcc(TCC_BASE, 'POST', '/api/lms/sync', { action, ...payload });
  if (!result.ok) throw new Error(`TCC sync ${action} failed (${result.status}): ${JSON.stringify(result.data)}`);
  return result.data;
}

async function main() {
  const counts = {};
  const courses = await moodle('core_course_get_courses');
  if (!Array.isArray(courses)) throw new Error('Unexpected Moodle course response');

  for (const c of courses) {
    if (!c.id || c.id == 1) continue; // skip site front page
    const slug = String(c.shortname || c.id).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '') || `course-${c.id}`;
    await push('upsert_course', {
      slug,
      title: c.fullname || c.shortname || `Course ${c.id}`,
      description: c.summary || '',
      moodle_course_id: String(c.id),
      status: c.visible ? 'published' : 'archived',
    }, counts);

    let enrolled = [];
    try {
      enrolled = await moodle('enrol_get_enrolled_users', { courseid: c.id });
    } catch (e) {
      console.warn(`  enrol_get_enrolled_users course ${c.id}: ${e.message}`);
    }
    for (const u of (Array.isArray(enrolled) ? enrolled : [])) {
      if (!u.id) continue;
      // Moodle user id -> TCC member mapping is stored in tcc_lms_users_map.
      // Only push enrolment when an explicit TCC member_id is available in
      // customfields/profile or via the mapping sync step below.
      const mappedMember = u.customfields?.find((f) => f.shortname === 'tcc_member_id')?.value;
      if (!mappedMember) continue;
      await push('upsert_user', {
        member_id: Number(mappedMember),
        external_user_id: String(u.id),
        external_email: u.email,
        provider: 'moodle',
      }, counts);
      await push('upsert_enrolment', {
        member_id: Number(mappedMember),
        course_slug: slug,
        status: 'active',
        source: 'moodle',
      }, counts);
    }
  }

  await push('sync_run', { source: 'moodle', status: 'completed', counts }, counts);
  console.log(DRY_RUN ? '[dry-run] counts:' : 'sync counts:', counts);
}

main().catch((e) => {
  console.error('LMS sync failed:', e.message);
  process.exitCode = 1;
});

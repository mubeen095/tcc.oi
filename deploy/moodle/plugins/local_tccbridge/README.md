# local_tccbridge (Moodle server-side bridge)

Thin, additive Moodle plugin that forwards **normalized** quiz attempts, enrolments, and proctor telemetry from Moodle to TCC's `/api/lms/sync` using the same HMAC-SHA256 signature scheme as `tcc-site/scripts/tcc-service-sign.cjs`.

**This is not a proctoring engine.** Install an approved proctoring plugin for camera/screen/lockdown enforcement; the bridge forwards its normalized events and writes no recordings itself. Evidence objects live in private Cloudflare R2 via `/api/lms/evidence` (short-TTL presigned URLs, 180-day retention), and every flagged event requires human review in `/admin/lms/`.

## Install
1. Copy this directory to `<moodledata-or-code>/local/tccbridge` on the Moodle container/image (or add to the TCC Moodle Dockerfile build).
2. Create the custom profile field `tcc_member_id` (shortname exactly `tcc_member_id`) in Moodle *Site administration → Users → User profile fields*, and populate it with each learner's TCC `members.id`.
3. In Moodle admin → *Plugins → Local plugins → TCC LMS bridge*:
   - Enable the bridge.
   - Set `tcc_sync_url` = `https://thecodingcompany.io/api/lms/sync`.
   - Set `service_token` = `TCC_LMS_SERVICE_TOKEN` (server-side only; must never appear in browser JS).
4. Visit *Site administration → Notifications* to run plugin install/upgrade.
5. Verify with `curl` or a test quiz submission that TCC `/api/lms/health` and `/api/lms/proctoring` show the event.

## Security properties
- Signatures cover `METHOD \n PATH \n TIMESTAMP_MS \n SHA256(rawBody)`, 5-minute timestamp tolerance.
- `ajax.php` requires `require_sesskey()`, `require_login()`, attempt ownership, and `mod/quiz:attempt` capability.
- No service token, R2 credentials, exam answers, or raw evidence bytes pass through the browser bridge.
- All events include `integrity_status: 'pending'` until reviewed by a human; certificates cannot be issued on unreviewed attempts.

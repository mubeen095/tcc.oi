# Additive Schema & API Contract

## Existing tables (unchanged)
`members`, `sessions`, `submissions`, `otp_challenges`. `scripts/schema-lms.js` never drops/alters any existing table.

## New additive tables (prefixed `tcc_`)
Created by `tcc-site/scripts/schema-lms.js` (`npm run db:setup:lms`). Safe to rerun; `CREATE TABLE/INDEX IF NOT EXISTS` only.

- `tcc_lms_users_map` — maps TCC member to external LMS identity (`provider`, `external_user_id`).
- `tcc_courses` — course catalog metadata + optional `moodle_course_id`.
- `tcc_cohorts` / `tcc_enrolments` — cohort and enrolment/progress records.
- `tcc_exams` / `tcc_exam_attempts` — exam config and attempt/result/integrity state (unique `(exam_id, moodle_attempt_id)`).
- `tcc_proctor_events` / `tcc_proctor_reviews` — event timeline and human reviewer decisions.
- `tcc_evidence_objects` — private R2 object registry (key, MIME, size, hash, retention).
- `tcc_certificate_templates` — CustomCert/template metadata.
- `tcc_certificates` — certificate registry/source of truth (non-sequential public ID, status, verification hash, PDF ref).
- `tcc_certificate_status_history` — revoke/reissue/expiry audit.
- `tcc_certificate_deliveries` — delivery tracking.
- `tcc_verification_events` — public verification lookup log (hashed IP, no PII).
- `tcc_lms_sync_runs` — Moodle sync run counts/status.
- `tcc_audit_logs` — admin/system audit trail.
- `tcc_api_idempotency_keys` — idempotent server-to-server operations.

## API
- `POST/GET /api/certificates/verify` (public): looks up certificate by public ID. Returns only safe fields (status, name as issued, title, issuer, dates). No email/phone/answers/evidence. Invalid format 400, unknown 404, revoked → `valid: false`.
- `GET /api/certificates/admin` (admin session): list certificates/templates.
- `POST /api/certificates/admin` (admin session): create template / issue certificate / revoke certificate. Idempotent issuance; unique non-sequential public ID; status history + audit log.
- `GET/POST /api/certificates/eligibility` (admin or signed service; `GET` also allows members to view own certificates): checks completed enrolment + passed attempt + approved integrity status, then issues via idempotent registry helper.
- `GET /api/lms/health` (admin or signed service): integration health/config status.
- `POST /api/lms/sync` (signed service): `upsert_user`, `upsert_course`, `upsert_enrolment`, `upsert_exam_attempt`, `record_proctor_event`, `sync_run`.
- `GET/POST /api/lms/proctoring` (admin or signed service): review queue + `review_event` / `set_attempt_integrity`.
- `GET/POST /api/lms/evidence` (admin or signed service): `presign_put` and short-TTL `GET ?evidence_ref=` SigV4 R2 URLs. Private objects only.

## Security
- Admin endpoints require existing admin session (`getSessionMember` + role check).
- Service endpoints accept HMAC-SHA256 signed requests (`x-tcc-timestamp`, `x-tcc-signature`, `x-tcc-service-token`) over `METHOD \n PATH \n TIMESTAMP \n SHA256(rawBody)` with a 5-minute clock tolerance, or direct equality on `x-tcc-service-token` for simple Moodle callers. `TCC_LMS_SERVICE_TOKEN` is server-side only; no browser token.
- Public verification is read-only, hashed-IP logged, and returns no private data.
- Certificate IDs: `TCC-CERT-XXXX-XXXX-XXXX` from a 32-character unambiguous alphabet (non-sequential). Never a member DB ID.
- Evidence: MIME allowlist, ≤300s presign TTL, 180-day retention, no public R2 access.

## Env (server-side only)
- `TCC_LMS_SERVICE_TOKEN` — service-to-server integration secret.
- `TCC_CERT_ISSUER_NAME` — defaults to `The Coding Company`.
- `TCC_CERT_VERIFY_BASE_URL` — defaults to `https://thecodingcompany.io/verify`.
- `MOODLE_BASE_URL`, `MOODLE_WS_TOKEN` — ops sync scripts only.
- `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` — private evidence storage.

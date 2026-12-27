# TCC LMS / Exam / Proctoring / Certification — Deployment Runbook

Target topology:
- `thecodingcompany.io` → Vercel (existing public site + TCC APIs, `api/**`).
- `learn.thecodingcompany.io` → independent VPS/Docker Moodle stack (`deploy/moodle/`).
- Private Cloudflare R2 bucket → proctoring evidence only (180-day lifecycle, no public access).
- Existing Neon Postgres (via `@vercel/postgres`) → additive `tcc_*` tables only.

## 1. Prerequisites / credentials required
- GitHub push access to `mubeen095/tcc.oi` (current local credential `mubeen564` gets HTTP 403).
- Vercel project deploy access for `tcc-site/`.
- VPS with Docker + Compose v2; DNS for `learn.thecodingcompany.io`.
- Neon connection string (`POSTGRES_URL`) for the existing TCC database.
- Cloudflare R2 account + bucket + scoped API token.

## 1b. One-command deploy (once credentials are supplied)
The account owner fills `tcc-site/.env.deploy` (gitignored; copy from `tcc-site/.env.deploy.example`) with `GITHUB_TOKEN`, `POSTGRES_URL`, `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, and `R2_*`, then runs:
```sh
cd tcc-site
node scripts/deploy-platform.mjs --dry-run   # credentials + local validation only
node scripts/deploy-platform.mjs             # commit → push → db:setup:lms → Vercel env + production deploy → optional VPS stack
```
The script masks all secret values in output and never writes tokens to `.git/config`. Moodle CLI install, OIDC, proctoring plugins, and CustomCert still require the interactive steps in section 4.

## 2. Database (additive, no existing tables altered)
```sh
cd tcc-site
POSTGRES_URL=... npm run db:setup:lms
```
Creates `tcc_lms_users_map`, `tcc_courses`, `tcc_cohorts`, `tcc_enrolments`, `tcc_exams`,
`tcc_exam_attempts`, `tcc_proctor_events`, `tcc_proctor_reviews`, `tcc_evidence_objects`,
`tcc_certificate_templates`, `tcc_certificates`, `tcc_certificate_status_history`,
`tcc_verification_events`, `tcc_audit_logs`, `tcc_lms_sync_runs`, `tcc_certificate_deliveries`,
`tcc_api_idempotency_keys`. Never drops/alters `members`, `sessions`, `submissions`, `otp_challenges`.

## 3. Environment variables (Vercel server-side only — never in browser bundles)
| Variable | Purpose |
| --- | --- |
| `TCC_LMS_SERVICE_TOKEN` | Shared secret for HMAC-signed Moodle ↔ TCC calls (`x-tcc-*` headers) |
| `TCC_CERT_ISSUER_NAME` | Issuer displayed on `/verify/` (default `The Coding Company`) |
| `TCC_CERT_VERIFY_BASE_URL` | Public verification base URL (default `https://thecodingcompany.io/verify`) |
| `MOODLE_BASE_URL`, `MOODLE_WS_TOKEN` | Server-side ops sync only |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` | Private evidence presigning |

### Locally generated secrets (gitignored)
- `tcc-site/.env.local` — 64-hex `TCC_LMS_SERVICE_TOKEN`.
- `deploy/moodle/.env` and `deploy/moodle/config.php` — matching service token + unique 64-hex MariaDB user/root passwords, derived from `.env.example` / `config.php.example`.
- These are local dev/VPS staging credentials only. Provider-issued credentials (Neon `POSTGRES_URL`, Cloudflare R2 keys, Vercel deploy token, GitHub push access, VPS SSH) still must come from the account owner.

## 4. Moodle (`learn.thecodingcompany.io`)
See `deploy/moodle/README.md`:
1. Pin a verified Moodle release tarball URL in `.env.example` → `.env`.
2. `cp config.php.example config.php` (mounted read-only; gitignored), `docker compose build && docker compose up -d`.
3. `install_database.php` CLI install; Caddy handles TLS/HSTS.
4. Enable Web Services/REST, `auth_oidc` SSO, proctoring plugin(s), and `mod_customcert`.
5. CustomCert template includes certificate public ID + QR to `https://thecodingcompany.io/verify/?id=...`.
6. Set R2 lifecycle rule to delete objects after 180 days; never make the bucket public.

## 5. Sync & operations
```sh
cd tcc-site
npm run lms:sync:dry   # preview Moodle -> TCC counts
npm run lms:sync       # signed push to /api/lms/sync
```
Ops console: `https://thecodingcompany.io/admin/lms/` (session-protected, `noindex`).
Covers integration health, human proctoring review, certificate registry issue/revoke, and eligibility gates.

Signed service request format (`scripts/tcc-service-sign.cjs`):
```
signature = hex(HMAC_SHA256(TCC_LMS_SERVICE_TOKEN,
  METHOD + "\n" + PATH + "\n" + TIMESTAMP_MS + "\n" + SHA256(rawBody)))
headers: x-tcc-service-token, x-tcc-timestamp, x-tcc-signature
```
Timestamp tolerance: 5 minutes. Direct `x-tcc-service-token` equality also accepted for simple Moodle callers.

> Local dev note: `node server.js` uses the in-memory `lib/lms-local.cjs` + `lib/cert-registry-local.cjs` parity shims and accepts an admin session cookie on `/api/lms/*`. Production Vercel functions (`api/lms/*`) require HMAC-signed service auth on `/api/lms/sync` and admin session on ops endpoints; do not infer local auth behaviour from the mock server.

## 6. Verification & revocation flow
1. Eligibility (`/api/certificates/eligibility`): completed enrolment + passed exam + `integrity_status = approved` required.
2. Issue (`/api/certificates/admin` or eligibility): non-sequential `TCC-CERT-XXXX-XXXX-XXXX` ID, idempotent per recipient/course/title/date, status history + audit log.
3. Public `/verify/` (`/api/certificates/verify`): looks up only safe public fields (`recipient_name`, `certification_title`, `course_name`, `issuer_name`, `issued_at`, `expires_at`, `status`, `valid`); never exposes email, score, hash, or internal IDs. Revoked certificates report `valid: false`.
4. Verification events are logged with hashed IP (no raw PII).
5. Optional Base L2 on-chain anchoring: see `docs/lms-cert-platform/BLOCKCHAIN.md`. When `CHAIN_ENABLED=1`, `/api/certificates/verify` adds a `blockchain` object with `pending | verified | mismatch | revoked` proof state and explorer links; `npm run chain:deploy` deploys the contract and `npm run chain:anchor` retries queued anchors/revocations.

## 7. Evidence privacy
- Browser/Moodle proctor events → `/api/lms/sync` (`record_proctor_event`).
- `/api/lms/evidence` (`presign_put`, `GET ?evidence_ref=`) returns short-TTL (≤300s) SigV4 R2 URLs to admin/service callers only; credentials never reach the browser.
- Human reviewers decide `approved`/`flagged`/`rejected` in `/admin/lms/` or `/api/lms/proctoring`; every decision writes `tcc_proctor_reviews` + `tcc_audit_logs`.

## 8. Validation before go-live
```sh
cd tcc-site
npm test
npm run verify:brand
node scripts/build-sitemap.mjs && node scripts/audit-seo.mjs
```
Then run an HTTP smoke test against staging: `/verify/` 200, `/verify` 301, invalid ID 400, unknown ID 404, issue → active verify → revoke → revoked verify, `/api/lms/health` 401 anon / 200 admin, `/admin/lms/` 200.

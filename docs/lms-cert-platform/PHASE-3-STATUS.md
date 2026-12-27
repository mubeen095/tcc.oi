# Platform Build Status — In-Repo Complete (Infra Pending)

Date: 2026-12-27

## Delivered in-repo (additive, no existing TCC pages/auth/tables broken)

### Documentation & architecture
- `docs/lms-cert-platform/ARCHITECTURE.md` — target architecture, decisions, data flows.
- `docs/lms-cert-platform/REPO-EVALUATION.md` — OSS evaluation and install gates.
- `docs/lms-cert-platform/SCHEMA-AND-APIS.md` — additive schema/API contract.
- `docs/lms-cert-platform/DEPLOYMENT-RUNBOOK.md` — env vars, DB migration, Moodle setup, sync, verification, evidence privacy, go-live checks.
- `docs/lms-cert-platform/PHASE-3-STATUS.md` — this file.

### Additive Neon schema (`npm run db:setup:lms`)
`tcc-site/scripts/schema-lms.js` creates 17 `tcc_*` tables and indexes:
users map, courses, cohorts, enrolments, exams, attempts, proctor events/reviews,
evidence objects, certificate templates/certificates/status history, verification events,
audit logs, sync runs, certificate deliveries, API idempotency keys.
Never drops/alters `members`, `sessions`, `submissions`, `otp_challenges`.

### Public site & verification
- `tcc-site/public/verify/index.html` — branded certificate verification UI wired to `/api/certificates/verify`; `/verify` → `/verify/` canonical redirect in `vercel.json` and `server.js`. Old `/verify/*` claims pages stay removed.
- `tcc-site/public/admin/lms/index.html` — private (`noindex`), session-protected ops console: health, proctoring review queue, certificate issue/revoke, automated eligibility. No secrets in browser.

### Server APIs (Vercel functions, `api/`)
- `api/_lms.js` — timing-safe service-token check, HMAC-SHA256 signed requests (5-min timestamp tolerance), non-sequential `TCC-CERT-*` IDs, hashed IP, audit, safe public-field projection.
- `api/certificates/verify.js` — public `GET/POST /api/certificates/verify`; safe fields only, verification event logging.
- `api/certificates/admin.js` — admin-only templates / issue (idempotent) / revoke (status history + audit).
- `api/certificates/eligibility.js` — automated eligibility gates (completed enrolment + passed exam + approved integrity) → issue via `api/_cert-issue.js`.
- `api/lms/health.js` — admin or signed service config health.
- `api/lms/sync.js` — signed service upserts for users, courses, enrolments, exam attempts, proctor events, sync runs.
- `api/lms/proctoring.js` — admin/service review queue, human decisions, attempt integrity status.
- `api/lms/evidence.js` + `lib/r2-presign.cjs` — short-TTL SigV4 R2 presigned PUT/GET for private evidence; MIME allowlist and audit logs.

### Ops scripts & local parity
- `scripts/tcc-service-sign.cjs` — HMAC signer shared by ops scripts.
- `scripts/lms-sync.mjs` (`npm run lms:sync`, `lms:sync:dry`) — Moodle REST → signed TCC sync.
- `scripts/lms-evidence-cleanup.mjs` (`npm run lms:evidence:cleanup`) — 180-day private R2 evidence retention.
- `lib/cert-registry-local.cjs` + `lib/lms-local.cjs` wired into `server.js` — full local-dev lifecycle with no fake seeded certificates.
- `deploy/moodle/` — pinned Moodle Dockerfile, Docker Compose (MariaDB + Moodle + cron + Caddy TLS, internal DB network), Caddyfile, config.php template, `.env.example`, README.
- `deploy/moodle/plugins/local_tccbridge/` — server-side Moodle bridge plugin (HMAC-signed quiz/enrolment/proctor event forwarding, session-checked `ajax.php`, no browser tokens), baked into the Moodle image.
- `tests/lms-cert.test.cjs`, `tests/lms-platform.test.cjs` — 10 LMS/cert tests.

### Motion/test unblocking (pre-existing failures resolved)
Shared DS CSS/JS, Projects CSS/JS, and Assessment progressive motion layers now pass `tests/site-motion.test.cjs` and `tests/assessment-page.test.cjs` with reduced-motion, print, keyboard-focus, and no double-animation guarantees.

### Base L2 on-chain certificate anchoring (new)
- `contracts/TccCertificateRegistry.sol` — owner-only, non-upgradeable hash registry (`anchor`, `revoke`, `verify`); no PII on-chain.
- `lib/cert-hash.cjs` — canonical record hash shared by issuance, anchoring, and verification.
- `api/_chain.js` (`viem`) + `api/_chain-store.js` — server-side anchoring/revocation adapter and retry queue; disabled cleanly without env vars; chain outages never break issuance or verification.
- `tcc_blockchain_anchors` additive table in `scripts/schema-lms.js`; hooks in `api/_cert-issue.js`, `api/certificates/admin.js`, `api/certificates/verify.js`; on-chain proof card in `public/verify/index.html` and status notices in `/admin/lms/`.
- `scripts/chain-deploy.mjs` (`npm run chain:deploy`), `scripts/blockchain-anchor.mjs` (`npm run chain:anchor`), env template in `.env.deploy.example`, docs in `BLOCKCHAIN.md`.
- `tests/blockchain.test.cjs` — Solidity compile + ABI parity, hash tamper detection, config/key safety, queue lifecycle, mismatch/revocation states, schema safety.

## Validation results
- `npm test`: **50/50 pass**.
- `node scripts/build-sitemap.mjs` + `node scripts/audit-seo.mjs`: **0 problems** (764 pages, 695 sitemap URLs).
- `npm run verify:brand`: OK.
- `npm run preflight`: **9 ok · 3 warnings · 1 problem** — the sole remaining problem is the local absence of `POSTGRES_URL` (expected until Neon env is supplied); homepage cohort line and viewport `viewport-fit=cover` are fixed.
- Local HTTP smoke test: `/verify/` 200, `/verify` 301, invalid ID 400, unknown ID 404; signed/admin auth; sync → proctor event → eligibility gate (409) → human review → eligibility pass → issue → active verify; `evidence` 503 without R2 creds; `/admin/lms/` 200.

## Credentials generated locally (gitignored, not deployed)
- `tcc-site/.env.local` (`TCC_LMS_SERVICE_TOKEN`), `deploy/moodle/.env` and `deploy/moodle/config.php` (matching bridge token + unique MariaDB user/root passwords). `config.php.example` is the tracked template; real `config.php` and `.env` are gitignored.

## Still requires real infra / credentials / approval (not provisioned)
- GitHub push permission for `mubeen095/tcc.oi` (local `mubeen564` gets 403 on `git push --dry-run origin main`), Vercel CLI/auth (not installed), Docker daemon (not running), and explicit push/deploy instruction.
- Neon production run of `npm run db:setup:lms` + Vercel env vars (`TCC_LMS_SERVICE_TOKEN`, `TCC_CERT_ISSUER_NAME`, `TCC_CERT_VERIFY_BASE_URL`, `MOODLE_*`, `R2_*`).
- VPS/Docker Moodle deployment on `learn.thecodingcompany.io` (DNS/TLS, Web Services, `auth_oidc` SSO, proctoring plugin, `mod_customcert` template with QR to `/verify/`).
- Private Cloudflare R2 bucket + 180-day lifecycle rule.
- Real backlink/GSC work and visible-text emoji/dash cleanup (if still wanted).

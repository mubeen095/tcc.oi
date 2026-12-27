# TCC LMS + Exam + Proctoring + Certification Platform — Architecture (Phase 1/2)

## Status
- Date: 2026-12-27
- Phase delivered in repo: **Phase 1 audit + Phase 2 architecture docs + Phase 3 additive scaffolding** (safe foundation).
- Not delivered (requires infra/access): live Moodle VPS deployment, DNS/TLS for `learn.thecodingcompany.io`, R2 bucket provisioning, OIDC IdP wiring, SEB rollout, production data migration, end-to-end production certification operations.

## Existing TCC infrastructure (audited)
- Repo: `/Users/mubeen/Desktop/tcc.oi` (`tcc-site/` deployed site).
- Frontend: static HTML/CSS/JS in `tcc-site/public`, generated via scripts. Existing design/brand/routes must remain unchanged.
- Hosting: Vercel (`outputDirectory: public`, `buildCommand: npm test`), redirects/rewrites in `tcc-site/vercel.json`.
- Local dev: `tcc-site/server.js` static server + local mock API.
- Backend: Vercel serverless Node APIs in `tcc-site/api/` (`_db.js`, auth, forms, otp, diagnostic, exam-score, admin, student-count, worksim).
- DB: Neon/Vercel Postgres via `@vercel/postgres`. Existing schema (`scripts/schema.js`) creates only `members`, `sessions`, `submissions`, `otp_challenges`.
- Auth: email + passkey (`scrypt` `salt:hash`), random session token in `sessions`, `HttpOnly` `tcc_session` cookie (30 days). No SSO, limited role model (`member/admin`).
- Constraint: Moodle (PHP) cannot run on Vercel; LMS must be independently deployable.

## Non-negotiable constraints
- Do not redesign/modify existing TCC website UX/branding.
- Do not overwrite/delete existing DB schemas/components.
- No secrets/DB creds/API keys in client.
- Moodle/service tokens server-side only.
- No fake proctoring/certificates/mock-as-real functionality.
- No blockchain dependency for ordinary cert issuance/verification.

## Target architecture (modular)

```text
thecodingcompany.io (existing Vercel site, preserved)
  |- /verify/                        Public certificate verification (server-verified)
  |- /member, /admin, existing pages Existing flows preserved
  |- /api/*                          TCC integration APIs (Vercel)
  |    |- existing APIs              unchanged
  |    |- /api/certificates/verify   public cert verification (safe fields only)
  |    |- /api/certificates/admin    admin issue/list/revoke (RBAC + audit)
  |    |- /api/lms/*                 server-side LMS integration endpoints (signed)
  |
  |- Neon Postgres (TCC integration DB)
  |    |- existing: members/sessions/submissions/otp_challenges
  |    |- new additive: tcc_* tables (LMS map, exams, proctoring, cert registry, audit)
  |
  └─ server-to-server signed calls (HMAC / service token) 
         |
learn.thecodingcompany.io (Moodle, VPS/Docker, supported DB)  [separate infra]
  |- Moodle core (courses, lessons, quizzes, assignments, completion)
  |- Moodle Web Services (REST) for server-side integration only
  |- mod_customcert for PDF/template rendering (selected after evaluation)
  |- quizaccess_proctoring (selected after evaluation) for exam monitoring
  |- optional Safe Exam Browser mode for high-security exams

Private object storage (Cloudflare R2 private bucket) [separate infra]
  |- proctoring evidence (images/screenshots/recordings metadata refs)
  |- signed short-TTL URLs generated server-side only
```

## Component responsibilities
- **TCC website (Vercel):** public marketing/site, login, member/admin UX, public credential verification, integration API.
- **TCC integration layer (serverless APIs):** auth/RBAC, Moodle sync, exam/proctoring record ingestion, certificate eligibility/issuance registry, verification, audit logs.
- **Moodle LMS:** course content, enrolment, lessons, assignments, quizzes, grades/completion, proctoring plugin capture.
- **Proctoring service/plugin:** browser/device checks, evidence capture, event logging, reviewer queue; AI signals are review signals only.
- **Certificate engine:** TCC registry is source of truth for public verification/status; CustomCert renders PDFs/templates; issuance transactional + idempotent.
- **Digital credentials:** OB3/VC optional module; blockchain optional/off by default.

## Key decisions (recommended defaults applied for scaffolding)
1. **`/verify/` repurposed** for public certificate verification (spec-compliant). Old “verify our claims” links were already moved to `/outcomes/`.
2. **DB isolation:** additive `tcc_*` tables in existing Neon DB for MVP scaffolding (no existing table changes). Production can move to separate DB/schema with same migrations.
3. **SSO:** OIDC/OAuth2-compatible integration preferred; no password duplication. Current TCC auth remains active until OIDC is configured.
4. **Moodle hosting:** VPS/Docker (e.g. Ubuntu + Docker Compose + Nginx/Caddy + PHP-FPM/official Moodle image) with managed supported DB. Requires operator access.
5. **Evidence storage:** private Cloudflare R2; signed URLs; default retention 180 days (configurable).
6. **Proctoring MVP:** browser checks + webcam snapshots + event timeline + human review; SEB optional mode.
7. **Certificate source of truth:** TCC `tcc_certificates` registry for verification/revocation; Moodle CustomCert for template/PDF.
8. **Implementation scope now:** docs + additive schema + verification/registry/admin APIs + public verify page + tests. No Moodle install.

## Data flow (target)
1. Admin creates course/cert program in TCC admin; course published in Moodle; IDs mapped in `tcc_courses`.
2. Student registers/logs in (TCC now; OIDC later). Account mapped in `tcc_users_map`.
3. Enrolment/progress/completion sync via Moodle Web Services (server-side scheduled sync/webhook).
4. Student launches exam in Moodle; proctoring plugin records events/evidence metadata to TCC integration API.
5. Exam result stored; reviewer resolves integrity status.
6. Eligibility evaluator checks completion + score + integrity + policy; issues certificate transactionally.
7. Certificate PDF generated (CustomCert/TCC renderer), hash/QR recorded.
8. Student downloads/shares; third party verifies at `/verify/` via server-side lookup.

## Deployment topology (target)
- `thecodingcompany.io` — Vercel (existing).
- `learn.thecodingcompany.io` — VPS/Docker Moodle.
- Neon Postgres — existing TCC DB + additive tcc_* tables (or separate DB).
- R2 private bucket — evidence/cert assets (private).
- DNS: A/AAAA/CNAME for learn subdomain to VPS; HTTPS via Let's Encrypt/Caddy/Nginx.
- Cron: Moodle cron every minute; TCC sync jobs scheduled (Vercel cron/GitHub Actions/worker).

## Compatibility notes
- Moodle stable release must be selected against supported PHP/DB versions at install time.
- Use Moodle-supported DB for Moodle (PostgreSQL/MariaDB/MySQL per selected release). Do not point Moodle at arbitrary unsupported DB config.
- Keep TCC integration DB independent from Moodle internal tables.

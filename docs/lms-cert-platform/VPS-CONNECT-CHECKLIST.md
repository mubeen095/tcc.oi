# VPS Connect Checklist (next month)

Everything in code is ready. When the VPS is available, connect it in this order.

## 1. VPS + DNS
- Provision Ubuntu 24.04 VPS (recommended 4 vCPU / 8 GB / 80 GB SSD).
- Point DNS A records:
  - `thecodingcompany.io` -> VPS IP (if moving off Vercel)
  - `learn.thecodingcompany.io` -> VPS IP (Moodle)

## 2. TCC app env (Vercel or VPS `.env`)
Set:
- `POSTGRES_URL` (Neon now, or VPS Postgres later)
- `TCC_LMS_SERVICE_TOKEN` (same value in Moodle bridge)
- `TCC_CERT_ISSUER_NAME=The Coding Company`
- `TCC_CERT_VERIFY_BASE_URL=https://thecodingcompany.io/verify`
- `MOODLE_BASE_URL=https://learn.thecodingcompany.io`  (enables `/api/lms/launch` redirect)
- `R2_*` / MinIO vars for private evidence

## 3. Moodle (on VPS)
From `deploy/moodle/`:
```sh
cp .env.example .env
cp config.php.example config.php
# fill secrets + MOODLE_TARBALL_URL
docker compose build
docker compose up -d
docker compose exec --user www-data moodle php admin/cli/install_database.php \
  --agree-license --fullname="The Coding Company Learn" --shortname="TCC Learn" \
  --adminuser=admin --adminpass='CHANGE_ME' --adminemail=admin@thecodingcompany.io
```

## 4. Moodle admin setup
- Enable Web Services + REST; create service token for server-side sync only.
- Install `local_tccbridge` (`deploy/moodle/plugins/local_tccbridge/`) and set:
  - `tcc_sync_url=https://thecodingcompany.io/api/lms/sync`
  - `service_token=<TCC_LMS_SERVICE_TOKEN>`
- Create Moodle user profile field `tcc_member_id` (stores TCC `members.id`).
- Install approved proctoring plugin + `mod_customcert`.
- Configure CustomCert QR/URL to `https://thecodingcompany.io/verify/?id=...`.

## 5. SSO (makes member login = LMS login)
- Configure TCC OIDC provider (to be implemented/enabled) and Moodle `auth_oidc`.
- Set `MOODLE_OIDC_ISSUER` in TCC env once OIDC is live (launch will use `/auth/oidc/`).
- Until SSO is enabled: members click “Continue to LMS” and sign in with the same email.

## 6. Verify
```sh
cd tcc-site
npm test
npm run db:setup:lms
npm run lms:sync:dry
```
- Member login -> `/member/` -> Continue to LMS opens Moodle.
- Quiz submit -> `/admin/lms/` shows attempt/proctor event.
- Human review approved + passed exam -> eligibility issues certificate.
- `/verify/?id=...` shows active cert; revoke flips to invalid.

## 7. Blockchain (optional, already built)
- Deploy contract: `npm run chain:deploy` (Base Sepolia first).
- Set `CHAIN_*`, `CERT_REGISTRY_ADDRESS`, `CERT_ISSUER_PRIVATE_KEY`.
- Run `npm run chain:anchor` on cron.

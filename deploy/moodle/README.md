# TCC Moodle deployment (`learn.thecodingcompany.io`)

Moodle is deployed **independently** of Vercel on its own VPS/Docker host. Vercel hosts `thecodingcompany.io` (public site + TCC APIs); this directory hosts the LMS, exam engine, and proctoring plugins.

## Prerequisites
- VPS with Docker Engine + Compose v2, ports 80/443 reachable, outbound DNS.
- DNS `A` (and `AAAA` if used) record for `learn.thecodingcompany.io` pointing at the VPS.
- Verified Moodle release tarball URL from <https://download.moodle.org/> (pin an exact version, e.g. `moodle-4.5.2.tgz`).
- Secrets generated locally (do not commit `.env` or a real `config.php`).

## Deploy steps
1. `cp .env.example .env` and set strong unique secrets + pinned `MOODLE_TARBALL_URL`.
2. `cp config.php.example config.php` and fill it with the same DB credentials; `config.php` and `.env` are gitignored.
3. `docker compose build` then `docker compose up -d`.
4. Run the one-time CLI install as `www-data`:
   ```sh
   docker compose exec --user www-data moodle php admin/cli/install_database.php \
     --agree-license --fullname="The Coding Company Learn" \
     --shortname="TCC Learn" --adminuser=admin \
     --adminpass=CHANGE_ME --adminemail=admin@thecodingcompany.io
   ```
5. Verify HTTPS on `https://learn.thecodingcompany.io`, then in Moodle admin:
   - Enable Web Services + REST protocol; create a dedicated service account with **read-only** capabilities for syncing enrolments/attempts, and a separate reviewer role for proctoring.
   - Enable `auth_oidc` and configure SSO against the TCC identity provider (OIDC preferred over sharing passwords).
   - Install approved proctoring plugin(s) and `mod_customcert`; set the certificate template to include the TCC public ID and QR to `https://thecodingcompany.io/verify/?id=...`.
   - Install the server-side bridge in `plugins/local_tccbridge/` as `local/tccbridge` (see its README) and create the `tcc_member_id` custom user profile field so quiz/enrolment/proctor events forward to TCC with HMAC signatures.
6. Configure the TCC-side environment variables (in Vercel, never in browser code):
   - `TCC_LMS_SERVICE_TOKEN` — shared secret for signed server-to-server calls.
   - `MOODLE_BASE_URL`, `MOODLE_WS_TOKEN` — for ops scripts (server-side only).
   - `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` — private evidence bucket with 180-day lifecycle rule and no public access.
   - `TCC_CERT_ISSUER_NAME`, `TCC_CERT_VERIFY_BASE_URL`.
   - Run `npm run db:setup:lms` against Neon once before enabling LMS APIs.

## Backups & operations
- DB: `docker compose exec db mariadb-dump -u"$MOODLE_DB_USER" -p"$MOODLE_DB_PASSWORD" "$MOODLE_DB_NAME" > moodle-$(date +%F).sql` (schedule daily offsite).
- Data: snapshot the `moodle_data` volume (includes uploads/evidence metadata).
- Cron container runs `cron.php` every 60s for enrolments, quiz due dates, and forum notifications.
- Evidence: private Cloudflare R2 only; short-TTL presigned URLs via `/api/lms/evidence`; lifecycle deletes after 180 days. Never store proctor recordings in public assets.
- Certificate registry: `tcc_certificates` in Neon is the source of truth for verification/revocation; CustomCert renders PDFs.

## Security notes
- `config.php` sets `forcessl`, `cookiesecure`, and `dataroot` outside web root.
- Keep `db` and `cron` on internal-only Docker networks; only Caddy publishes 80/443.
- Never put `MOODLE_WS_TOKEN`, `TCC_LMS_SERVICE_TOKEN`, or R2 credentials in a browser bundle.

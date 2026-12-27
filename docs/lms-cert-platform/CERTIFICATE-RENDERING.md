# Certificate rendering & verification contract

TCC uses a two-part certificate pipeline so that **verification and revocation never depend on a PDF file**:

1. **Registry (source of truth)** — `tcc_certificates` in the existing Neon database. Every issued credential has a non-sequential `TCC-CERT-XXXX-XXXX-XXXX` public ID, issuer, recipient name, course/certificate title, issue/expiry date, status (`active`, `issued`, `expired`, `revoked`, `reissued`), and SHA-256 verification hash. Only safe public fields are exposed by `/api/certificates/verify` and `/verify/`.
2. **Rendering (Moodle CustomCert)** — `mod_customcert` renders the printable PDF/template from the same eligibility result and embeds the public ID plus a QR code pointing to `https://thecodingcompany.io/verify/?id=<public_id>`.

## CustomCert template checklist (Moodle admin)
- Template name matches `tcc_certificate_templates.slug` / `title`.
- Recipient: `user fullname` (must match `tcc_certificates.recipient_name` at issuance).
- Course/certificate title, issue date, issuer name `The Coding Company`.
- QR/code field: `https://thecodingcompany.io/verify/?id=[[certificateid]]` or dynamic public ID supplied by the issuance webhook. Do **not** use Moodle's internal certificate ID as the public ID — internal IDs are sequential and enumerable.
- No invented accreditations, partner logos, or grade claims that are not stored in `tcc_certificates`.

## Automated issuance gates
`/api/certificates/eligibility` refuses issuance (HTTP 409 with `reasons`) unless:
- `tcc_enrolments` shows a completed enrolment (`completed_at` or `progress_pct >= 100`),
- `tcc_exam_attempts` shows a passed attempt with `integrity_status = approved` (or `clear`),
- the target `members` row exists.

Issuance is idempotent per recipient + course + certificate title + issue date while an active certificate exists. Revocation writes `tcc_certificate_status_history` + `tcc_audit_logs` and immediately changes the public `/verify/` result to `valid: false`.

## Future portable credential (OB3 / VC) module
Keep `tcc_certificates.public_id` and `verification_hash` stable so a future Open Badges 3.0 / W3C VC issuer can sign assertions referencing the same registry URL. Do not issue downloadable VC/OB3 artifacts until a signing key, issuer DID, and revocation status list are provisioned server-side; never generate fake credentials in the browser.

# TCC Resume → Portfolio Builder

Phase 1 implementation of the member-only resume-to-portfolio tool at `/resume/`.
It is an original TCC build (no Portcraft code, assets or copy) that runs on the
existing Vercel + Neon stack with zero new recurring cost. Members upload a
PDF or DOCX resume, review the structured draft, pick a layout, and publish a
public page at `/portfolio/<slug>/` instantly.

## What ships in Phase 1

- **Resume import** — `POST /api/resume/import` accepts `multipart/form-data`
  with a `file` field (or JSON `{ filename, content_base64 }`). Files are
  limited to 5 MB, validated by extension, MIME and magic bytes, parsed in
  memory (never stored), and text-extracted with `pdf-parse` (PDF) or
  `mammoth` (DOCX). A deterministic heuristic maps names, contact details,
  links, summary, experience, projects, skills and education into the editor.
  If `RESUME_AI_API_KEY` is set, an OpenAI-compatible chat completion can refine
  the extraction; without a key the response reports
  `method: "text-extraction"` and `ai_used: false`. No key means no AI claim.
- **Structured editor** — fields for basics, summary, experience, projects,
  skill groups, education and extra links. All values are sanitized on the
  server (`lib/portfolio-data.cjs`): plain text capped by length, emails and
  phone numbers validated, URLs restricted to `http`/`https`.
- **Design controls** — 21 original TCC templates (`lib/portfolio-templates.cjs`),
  10 palettes (default amber/gold) and mix-and-match section styles: hero (6),
  about (4), experience (6), projects (6), skills (6), skills placement (2) and
  contact (6). Every template is included for members; there is no paywall.
- **Verified certificates** — active rows from `tcc_certificates` matching the
  member id or email are pulled automatically and rendered with a link to
  `/verify/?id=<public_id>`. The member can hide the section in privacy
  settings.
- **Portfolio Check** — a rule-based score (0–100) and prioritised suggestion
  list computed on the server. No external model call is involved.
- **Live preview** — `POST /api/resume/preview` returns the same HTML document
  the public page will serve. The builder injects it into an iframe via
  `srcdoc` because the global `X-Frame-Options: DENY` header blocks framed URLs.
- **Publish / unpublish / revisions** — `POST /api/resume/publish` handles
  `publish`, `unpublish` and `restore`. Publishing saves the draft, validates
  content and slug, upserts the member's portfolio and records a revision
  snapshot. Public pages render through the shared server renderer
  (`lib/portfolio-render.cjs`) with a strict CSP, escaped user data, JSON-LD
  only (no executable scripts) and `noindex` when requested.
- **Privacy controls** — hide email, hide phone, hide certificates, search
  engines `noindex`, and built-with badge toggle.
- **Navigation** — the shared TCC sidebar includes a Resume item linking to
  `/resume/`, with active state on the builder route; generated React shells
  mount the same item via `tcc-sidebar.js`.

## Data model (additive only)

`npm run db:setup:resume` creates three new tables. It never alters or drops
existing tables:

| Table | Purpose |
| --- | --- |
| `tcc_resume_drafts` | One private draft per member (`member_id` PK, `data` jsonb, `config` jsonb). |
| `tcc_portfolios` | One published configuration and slug per member (`member_id` unique, `slug` unique, `status`, `published_at`). |
| `tcc_portfolio_revisions` | Snapshot of `data`/`config`/`slug` on each publish, with restore support. |

The public page only reads a row where `status = 'published'`. Drafts are never
exposed publicly.

## Environment

| Variable | Required | Purpose |
| --- | --- | --- |
| `POSTGRES_URL` | yes (production) | Neon connection used by `api/_db.js`. |
| `TCC_SITE_ORIGIN` | recommended | Canonical origin for `/portfolio/<slug>/` links, `/verify/` links and OG URLs. Defaults to `https://thecodingcompany.io`. |
| `RESUME_AI_API_KEY` | optional | Enables optional model-assisted parsing during import. |
| `RESUME_AI_BASE_URL` | optional | OpenAI-compatible base URL (default `https://api.openai.com/v1`). |
| `RESUME_AI_MODEL` | optional | Model name for optional parsing (default `gpt-4o-mini`). |

Run migrations before first use on a database:

```bash
npm run db:setup:resume   # portfolio tables
npm run db:setup:lms      # certificate tables (needed to show certificates)
```

## Routes

| Route | Method | Auth | Notes |
| --- | --- | --- | --- |
| `/resume/` | GET | public shell, member UI | `noindex` page; prompts sign-in and redirects to `/login/?next=%2Fresume%2F`. |
| `/api/resume/profile` | GET, PUT | session | Load state + metadata, or save the draft. |
| `/api/resume/import` | POST | session | Upload PDF/DOCX and extract structured draft data. |
| `/api/resume/preview` | POST | session | Render preview HTML and Portfolio Check. |
| `/api/resume/publish` | POST | session | `{ action: "publish" \| "unpublish" \| "restore" }`. |
| `/api/portfolio?slug=<slug>` | GET, HEAD | public | Rewritten from `/portfolio/:slug/`; 404 unless published. |

Local development (`node server.js`) mirrors these under `/api/resume/*` and
`/portfolio/<slug>/` using in-memory state (`lib/resume-local.cjs`); state
resets when the server restarts and no portfolios are seeded.

## Security and safety

- Session-protected editing and publishing via `getSessionMember`.
- Upload size, MIME, extension and magic-byte validation; filename echoed back
  escaped in responses; file bytes never persisted.
- Slug validation: 3–40 lowercase letters, digits and single hyphens, starting
  and ending alphanumeric; reserved words (`admin`, `api`, `login`, `verify`,
  `resume`, `portfolio`, `lms`, and others) and duplicate slugs across members
  are rejected.
- Renderer escapes every field, allows only `http(s)` URLs and `mailto:`/`tel:`
  generated from validated values, and emits no executable scripts. A strict
  CSP is sent on public pages: `default-src 'none'`, `style-src 'self' 'unsafe-inline'`,
  `script-src 'sha256-<jsonld-hash>'`, `img-src 'self' data:`, `font-src 'self'`,
  `base-uri 'none'`, `form-action 'none'`, `frame-ancestors 'none'`.
- Publish validation requires a name plus at least one content section.
- Unpublishing returns 404 on the public route immediately.
- Public route never exposes a member's unpublished draft; `noindex` is always
  applied to preview pages and not-found pages.

## Local verification

```bash
npm test                         # includes tests/resume-builder.test.cjs
node server.js                   # local platform server (default port 3100)
```

Smoke checklist:

1. Open `/resume/` signed out → landing page renders with sign-in CTA.
2. Sign in (local demo account or registered member) → editor, preview and
   Portfolio Check load.
3. Upload a text-based PDF or DOCX → fields populate, preview updates.
4. Save draft → reload restores it. Before publishing, `/portfolio/<slug>/`
   returns 404.
5. Publish → `/portfolio/<slug>/` serves the page with strict CSP; unpublish
   returns 404.
6. Restore a revision → draft reverts to the snapshot.

## Deferred / not in Phase 1

- Payments or premium-only templates (none; Razorpay integration deferred).
- Custom domains and per-user GitHub/Vercel deployment pipelines.
- Direct resume import into `tcc_certificates` or LMS sync (separate flows).
- True OIDC single sign-on to Moodle (see `VPS-CONNECT-CHECKLIST.md`).

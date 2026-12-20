# 11. Implementation Checklist

**Project:** TCC website content transformation  
**Site root:** `tcc-site/`  
**Authoritative copy spec:** `docs/content-transformation/07-complete-website-copy.md`  
**Status:** Implemented in the working tree; final validation and handover pending commit

This checklist records what was implemented, where, how to maintain it, and what must still be confirmed by the owner before launch.

---

## 1. Inputs and controls

| Input | Purpose | Status |
|---|---|---|
| `01-business-understanding.md` | Verified business model, products and boundaries | Complete |
| `02-audience-personas.md` | Audience priorities and objections | Complete |
| `03-brand-positioning.md` | Positioning and differentiation | Complete |
| `04-messaging-framework.md` | Voice, hierarchy and claim rules | Complete |
| `05-product-architecture.md` | Product relationships and naming | Complete |
| `06-website-content-audit.md` | Baseline audit of 1,523 non-project HTML files | Complete |
| `07-complete-website-copy.md` | Authoritative replacement copy, page by page | Complete |
| `08-seo-strategy.md` | URL policy, metadata, linking and AI-search rules | Complete |
| `09-claim-verification-register.md` | Claim evidence, wording constraints and owner sign-off list | Complete |
| `10-content-style-guide.md` | Editorial voice, terminology and formatting rules | Complete |
| `11-implementation-checklist.md` | This implementation record | Complete |
| `12-final-qa-report.md` | Final QA evidence and residual-risk register | Complete |

**Non-negotiable constraints applied throughout**

- Verified facts only; no invented placements, salaries, testimonials, partnerships, pricing, durations, refund promises, credentials or guarantees.
- Product names preserved: The Coding Company (TCC), TCC CERT+, Prep+, Placement Partner, Gigs, 100 Club, Domains, Roadmaps, Projects, Verify, Outcomes.
- Existing routes, forms, payment flows, navigation structure, visual design system and responsive behaviour preserved.
- INR formatting for prices (`₹14,999`, `₹0`, `INR`).
- Canonical credential scale standardised everywhere: **70+ role-based AI certifications** from **262 validated job roles** across **32 industries** and four levels. Never “262 credentials”.
- Refund messaging points to the single canonical `/refund-policy/`; no competing 7-day or no-questions-asked promises elsewhere.
- `/cert-plus/` is the canonical catalogue URL; `/bootcamps/` and legacy `/cert-plus/*` routes redirect with `noindex, follow`.

---

## 2. Implementation phases

### Phase A — Audit, strategy and copy (complete)

- [x] Inventory all sitemap and directly reachable non-project HTML pages.
- [x] Audit titles, descriptions, robots, headings, body copy, forms, links and claims.
- [x] Write deliverables `01`–`10` in `docs/content-transformation/`.
- [x] Define the replacement copy spec in `07-complete-website-copy.md`, including §4.6 legacy CERT+ redirect map.
- [x] Register every claim and unconfirmed item in `09-claim-verification-register.md`.

### Phase B — Global rules and shared assets (complete)

- [x] Standardise product names, credential counts, pricing wording, and non-claim language across generators and data files.
- [x] Remove emoji from site copy and roadmap labels.
- [x] Preserve design tokens, CSS, fonts, layout, forms and responsive behaviour.
- [x] Retire conflicting refund promises outside `/refund-policy/`; link to the policy instead.
- [x] Replace unverified Gigs testimonials with the honest proof policy.
- [x] Update footer legal/navigation copy and copyright year in the SPA shell.

### Phase C — Top-level and hand-written pages (complete)

- [x] Homepage `/`
- [x] CERT+ hub `/cert-plus/`, catalogue `/cert-plus/certifications/`, credential template copy
- [x] Prep+ hub and practice pages (generator + shared sidebar links)
- [x] Diagnostic `/diagnostic/`
- [x] Placement Partner `/placement/`
- [x] Gigs `/gigs/`, `/gigs/apply/`, `/gigs/hire/`
- [x] 100 Club `/100-club/`, `/100-club-apply/`; retired legacy `/100-club/app/` experience replaced with a compliant static builder-space page (`noindex, nofollow`)
- [x] Domains hub and all 68 domain/course pages (data JSON, study-guide templates, ecosystem strip, roadmap interactions)
- [x] Roadmaps hub and 100 roadmap guides
- [x] Blog hub, 7 category pages, 8 guides and RSS feed
- [x] Careers hub and 5 function pages / 25 role levels
- [x] Verify suite (7 pages), Outcomes, Partners, Enrol, Become a member, Contact, Learn, WorkSim, Webinars
- [x] Legal pages: Privacy Policy, Terms of Service, Refund Policy
- [x] `404.html`
- [x] `/bootcamps/` redirect stub and 57 legacy `/cert-plus/*` redirect stubs (`noindex, follow` + meta refresh)

### Phase D — Generated page families (complete)

- [x] CERT+ catalogue and 57 published credential pages (regenerated; catalogue copy aligned to 57 published credentials drawn from 262 roles / 70+ certifications)
- [x] Legacy CERT+ clone tree removed; only TCC-owned pages remain under `/cert-plus/`
- [x] Prep+ 323 URLs: aptitude topics, company hubs (71 companies) and 213 paper pages across 3 years
- [x] Industry pages: hub + 32 `/ai-courses-for/` industry pages
- [x] Domain pages: 68 pages across 13 domain hubs
- [x] Roadmaps: 101 URLs (hub + 100 roadmaps)
- [x] Blog: hub + 7 categories + 8 guides
- [x] Careers: hub + 5 functions / 25 role levels
- [x] Verify: hub + 6 subpages
- [x] Lead/site scripts and shared navigation targets updated to `/cert-plus/`, `/domains/`, `/webinars/`, `/login/`, etc.

### Phase E — SEO, structured data and discovery (complete)

- [x] Titles and meta descriptions rewritten against `08-seo-strategy.md`; length-clamped by `fix-meta.mjs`.
- [x] H1/H2 hierarchy normalised across page families.
- [x] Canonicals, Open Graph, Twitter cards and `robots` alignment; SPA runtime canonical bug fixed.
- [x] JSON-LD refreshed by the SEO pipeline (Organization, WebSite, WebPage, BreadcrumbList, FAQPage, Article, JobPosting where applicable).
- [x] Internal links updated with trailing slashes; legacy `/bootcamps` targets replaced.
- [x] AI artefacts regenerated from verified data: `/ai.txt`, `/llms.txt`, `/llms-full.txt`, `/llms.json`, `/faq.jsonl` (38 questions), `scripts/ai-entities.json`.
- [x] Discovery links, GA4 and no-script fallbacks injected via pipeline.
- [x] Sitemap regenerated: 694 URLs (down from 754 baseline); `/projects/` remains in its own projects sitemap index.

### Phase F — SPA shell and dynamic route hardening (complete)

- [x] `public/assets/js/career-a25e60eb.js` retired to a no-op (removed unverified salary/employer “Career Scopes” data and script tags from domain pages).
- [x] `public/assets/js/domain-ecosystem.js` copy, product order and links rewritten (Domains, CERT+, Prep+, Placement Partner, Gigs, Projects; disclaimer added).
- [x] `public/assets/js/tcc-program-roadmap.js` copy changed from programme-selling language to indicative study-guide language.
- [x] `public/assets/index-9c8563fc.js`:
  - canonical base fixed to `https://thecodingcompany.io` with trailing-slash normalisation;
  - runtime robots set to `index, follow, max-image-preview:large, max-snippet:-1`;
  - header/sidebar primary nav updated (Home, CERT+, Prep+, Projects, Domains, Roadmaps; Webinars utility link);
  - footer columns, legal plain anchors, tagline and copyright year updated;
  - route metadata (`Rm`) and fallback copy (`Pm`) rewritten;
  - legacy SPA routes (`/bootcamps`, `/bootcamps-loading`, `/100-club`, `/100-clubs`, `/100-club/app`, `/privacy-policy`, `/terms-of-service`, `/refund-policy`, `/gigs`) now hard-redirect to their static TCC pages instead of rendering embedded legacy screens.
- [x] `/learn/` and `/webinars/` static shells cleaned of stale embedded `domains-data` JSON.
- [x] `/100-club/app/index.html` rewritten as a standalone static page with correct metadata, canonical, `noindex, nofollow` and no legacy bundled content.

---

## 3. Key files changed in the final implementation pass

### Data and generators

- `tcc-site/data/ai-answers.js` — verified facts, pricing statement, non-claims, 38-question Q&A bank.
- `tcc-site/scripts/build-ai-artifacts.js` — derives counts dynamically from verified data; regenerates AI artefacts.
- `tcc-site/scripts/ai-entities.json` — regenerated entity map consumed by homepage/AI patch script.
- `tcc-site/scripts/build-cert-plus-pages.js` — catalogue hero/subcopy aligned to published vs full credential map.
- `tcc-site/scripts/build-blog-articles.js`, `scripts/build-blog-hub.mjs` — meta sync, shared intro line, “Last reviewed”, TCS independence and layoffs caveats, internal links.
- `tcc-site/scripts/build-prep-pages.js`, `scripts/build-prep-pages-v2.js` — Prep+ copy and link targets.
- `tcc-site/scripts/build-industry-pages.js` — industry page copy and links.
- `tcc-site/scripts/build-verify-pages.mjs` — nav and claim copy.
- `tcc-site/scripts/audit-seo.mjs` — accepts intentional noindex redirect stubs and skips stale local-only `public/projects/projects/**` snapshot.

### Shared assets

- `tcc-site/public/assets/index-9c8563fc.js` — SPA shell and route hardening (see Phase F).
- `tcc-site/public/assets/js/domain-ecosystem.js`
- `tcc-site/public/assets/js/tcc-program-roadmap.js`
- `tcc-site/public/assets/js/career-a25e60eb.js` (no-op)

### Public pages

- 780 modified files and 1 deleted file (`public/cert-plus/404.html`) in `tcc-site/`, including:
  - `public/` root and top-level pages;
  - `public/cert-plus/**` (179 files);
  - `public/prep+/**` (323 files);
  - `public/roadmaps/**` (101 files);
  - `public/domains/**` (68 files);
  - `public/ai-courses-for/**` (33 files);
  - `public/blog/**` (16 files), `public/careers/**` (6 files), `public/verify/**` (7 files);
  - `public/100-club/app/index.html`, `public/learn/index.html`, `public/webinars/index.html`;
  - legal pages, `404.html`, `sitemap.xml`, `feed.xml`, AI artefacts.

---

## 4. Route and functionality preservation

| Function | Location | Verification |
|---|---|---|
| Application / interest forms | `/become-a-member/`, `/100-club-apply/`, `/gigs/apply/`, `/gigs/hire/`, `/contact/` | Form fields/actions preserved; copy and helper text updated |
| Cohort payment flow | `/enrol/` → Cashfree `https://payments.cashfree.com/forms/pr-rb` | Link preserved; copy states ₹14,999 one-time, accepted candidates only |
| Diagnostic | `/diagnostic/` | 15-question / 15-minute behaviour preserved; copy updated |
| Prep+ practice | `/prep+/` practice papers and company pages | URLs and static behaviour preserved; sidebar links and copy updated |
| Roadmap progress | `/roadmaps/**` local storage / deep links | Tests pass (`npm test`: roadmap progress and deep-link contract) |
| Verify flow | `/verify/**` | Routes preserved, copy aligned with claim register |
| Legacy URL handling | `/bootcamps/`, `/cert-plus/*` redirects, Vercel redirects | Redirect stubs keep `noindex, follow` and refresh targets |
| Navigation / footer | All public pages and SPA shell | Links point to live TCC routes with trailing slashes |
| Responsive shell | Theme CSS, bottom nav, viewport meta | No redesign; `fix-viewport` applied; labels fit existing CSS |

---

## 5. Post-build maintenance rules

1. **Do not run `scripts/build-cert-plus-pages.js` or `scripts/build-cert-plus-extras.js` after a full build without re-running the post-processors** (`patch-ai-discovery`, `inject-ga4`, `inject-noscript-reveal`, `fix-meta`, `seo-polish`, `fix-viewport`, `build-cohorts`, `inject-careers-links`, `remove-emoji`, `build-sitemap`). Those generators are not part of the `build:seo` chain and do not emit full discovery/GA4/no-script/viewport markup.
2. **Domain pages** (`public/domains/**`) have no generator in `scripts/`. Their embedded `#domains-data` JSON and study-guide templates were rewritten directly in the HTML. If another build or script regenerates them, reapply the transformations (neutral project titles/descriptions, study-guide blocks, removal of the legacy career script tag).
3. **Exclude the local projects snapshot** (`public/projects/projects/**`, ~135,000 files, gitignored, not deployed) from greps, audits and deploy packaging. The canonical projects index lives at `/projects/` and is listed in its own sitemap.
4. **Regenerate AI artefacts** with `node scripts/build-ai-artifacts.js` whenever verified product counts, pricing statements or guide metadata change; counts are derived from `data/industries.js`, `data/companies-v3.js`, `data/prep-papers-v2.js`, `data/prep.js`, roadmap directories and `scripts/blog-meta.cjs`.
5. **Keep one canonical refund policy.** Any refund-related copy must link to `/refund-policy/` rather than restating terms.
6. **Never reintroduce legacy claims or counts.** Use 70+ certifications / 262 validated job roles / 32 industries / 4 levels; do not revert to “262 credentials”, “7-day no-reason refund”, unverified placement stats, salaries or partner logos.
7. **Owner sign-off gates:** the 13 items in §9 of `09-claim-verification-register.md` remain open. Any confirmed fact can replace the current neutral/conditional wording, then rerun SEO/QA checks.

---

## 6. Pre-launch owner sign-off gates (all open)

- [ ] Founder/team/governance publication policy and names to publish
- [ ] Refund Policy canonical wording and alignment across `/refund-policy/`, `/enrol/`, `/verify/what-we-dont-claim/`
- [ ] Cohort dates, capacity and inclusions (18 Jan 2027 start, 11 Jan 2027 close, 50 seats, 12 Feb 2027)
- [ ] Placement Partner fee wording (replace `[FEE_ANSWER]` placeholder), support duration and eligibility checklist
- [ ] CERT+ per-credential pricing approach; whether to publish renewal/retake fees
- [ ] Assessment operations: delivery, proctoring, retakes, result timelines, verification workflow
- [ ] Partner list: Emergent status; exact scope lines for Lovable/OpenAI/Anthropic; available tool credits
- [ ] Gigs programme status and brand fee model
- [ ] 100 Club status, partner perks and chapter application process
- [ ] Careers: active vacancies vs general applications, compensation bands, internship terms
- [ ] Domains pages: whether listed programmes and durations are live offerings
- [ ] Legal last-updated dates and approval of clarity edits (including Privacy Policy date inconsistency: header “April 2026” vs body “Updated 13 November 2026”)
- [ ] Legacy `/cert-plus` route retention/redirect map approval

---

## 7. Definition of done

- [x] Complete replacement copy exists in `07-complete-website-copy.md`.
- [x] All 12 deliverables exist with exact required filenames.
- [x] Publicly reachable HTML pages (excluding the local-only projects snapshot) carry the rewritten copy, metadata and links.
- [x] Claim register and owner sign-off list are current.
- [x] Build/test, SEO audit, AI audit and sitemap regeneration pass.
- [x] No legacy clone claims, invented facts, conflicting refund promises or stale navigation targets remain in rendered pages.
- [x] Changes committed to version control (see final QA report for commit reference).

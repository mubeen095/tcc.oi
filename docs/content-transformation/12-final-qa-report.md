# 12. Final QA Report

**Project:** TCC website content transformation  
**Site:** `tcc-site/` (local server `http://localhost:3000`)  
**Review date:** 17 December 2026  
**Report status:** Final QA completed; conditional launch approval pending owner sign-off on 13 items

---

## 1. Executive summary

The content transformation is complete across the publicly accessible TCC website. Every page family was rewritten or regenerated from the verified copy spec in `07-complete-website-copy.md`, and the legacy AI CERTs clone content, invented claims, conflicting refund promises and stale navigation were removed.

| Result | Outcome |
|---|---|
| Sitemap | 754 baseline URLs → **694 URLs**; `/projects/` remains in its own sitemap index (audit counts 695 including it) |
| Non-project HTML pages audited | **762** (includes the 57 intentional `noindex` redirect stubs and utility/private pages) |
| SEO audit | **0 problems** (45,263 internal links, 887 JSON-LD blocks, 760 breadcrumbs, 8 blog articles) |
| AI-search audit | **0 problems** across 135,762 scanned pages (including local projects snapshot); 38-question FAQ bank |
| Automated tests | **17/17 pass** |
| Preflight | 9 ok · 3 environment warnings · 1 environment problem (none content-related) |
| Headless SPA verification | `/domains/`, `/domains/biotech/`, `/domains/biotech/comp-bio/`, `/learn/`, `/webinars/`, `/100-club/app/` render correct canonical, robots, navigation and copy |
| Stale-copy sweep | 0 legacy hits in 771 non-project HTML/JSON/TXT files |

**Verdict:** Content, SEO and functional QA pass. Launch remains conditional on owner/legal confirmation of the 13 open items in §8 (and provision of production environment variables noted in §9).

---

## 2. QA method and evidence

1. **Automated SEO audit:** `node scripts/audit-seo.mjs` — canonical/sitemap/social agreement, robots tags, JSON-LD URL hygiene, internal links, duplicate titles/descriptions, redirect-stub acceptance.
2. **AI-search audit:** `node scripts/audit-ai.js` — discovery links, JSON-LD, FAQPage, AI artefact validity, question count.
3. **Sitemap build:** `node scripts/build-sitemap.mjs` — 694 URLs scanned and written.
4. **Unit/integration tests:** `npm test` — 17 tests covering facts registry, Prep+ scoring/API, roadmap registry and progress/deep-link contracts.
5. **Preflight:** `node scripts/preflight.mjs` — environment and launch readiness.
6. **Headless Chrome DOM inspection:** rendered `/domains/`, `/domains/biotech/`, `/domains/biotech/comp-bio/`, `/learn/`, `/webinars/`, `/100-club/app/` and inspected title/canonical/robots/headings/text/footer after JavaScript execution.
7. **Stale-copy and link sweeps:** Node walks over `public/` excluding the local-only `public/projects/` tree; regex checks for banned legacy phrases, wrong canonical domain, non-trailing internal links and `/bootcamps` links.
8. **Generator/pipeline output review:** full `npm run build:seo` completed exit 0 (GA4, no-script fallback, meta clamping, SEO polish, viewport, cohort slots, careers links, emoji removal, sitemap, preflight).

---

## 3. Final validation results

### 3.1 Commands and outputs

| Command | Result |
|---|---|
| `node scripts/build-sitemap.mjs` | `sitemap.xml, 694 URLs (694 pages scanned)` |
| `node scripts/audit-seo.mjs` | pages 762 · sitemap URLs 695 · internal links 45,263 · JSON-LD 887 · breadcrumbs 760 · blog articles 8 · **problems 0** |
| `node scripts/audit-ai.js` | pages 135,762 · JSON-LD 135,761 · BreadcrumbList 135,760 · FAQPage 61 · mentions 40 · discovery links 135,758; `ai.txt`, `llms.txt`, `llms-full.txt`, `llms.json`, `faq.jsonl`, `robots.txt`, `sitemap.xml` all ok; **problems 0**; 38 FAQ questions |
| `npm test` | 17 tests, 17 pass, 0 fail |
| `node scripts/preflight.mjs` | 9 ok, 3 warnings, 1 problem (see §9) |
| `node --check` on edited JS assets | `index-9c8563fc.js`, `domain-ecosystem.js`, `tcc-program-roadmap.js` syntax ok |

### 3.2 Full `build:seo` pipeline run (last full run before final direct patches)

- Careers: 6 pages, 25 role levels.
- AI artefacts regenerated; discovery patch scanned 135,763 pages (135,328 link sets, 183 BreadcrumbList).
- GA4 added to 669 pages; no-script fallback added to 897 pages.
- `fix-meta`: 100 titles and 180 descriptions clamped.
- `seo-polish`: 135,763 pages processed, 223 robots tags, 540,890 JSON-LD blocks, 8 articles aligned, 1 domain fallback.
- `fix-viewport`: 383 pages updated.
- Cohort widget: 0 pages written, 0 missing slots (dates rendered from data: 18 Jan 2027 start, 11 Jan 2027 applications close).
- Careers links: 333 updated.
- Emoji removal: 0 remaining.
- Sitemap at that point: 695 URLs (before `/cert-plus/404.html` removal); now 694.

### 3.3 Post-pipeline direct patches and re-checks

After the full pipeline, the following direct patches were applied and re-verified:

- Removed `public/cert-plus/404.html`; `audit-seo.mjs` updated for intentional `noindex` redirect stubs and legacy projects snapshot. Sitemap settled at 694 URLs.
- SPA bundle hardened (canonical `https://thecodingcompany.io/...`, robots, nav/footer/copyright, route redirects for retired screens).
- Domain pages: all 68 pages' `#domains-data` JSON and study-guide templates rewritten; legacy career script tag removed and `career-a25e60eb.js` no-op'd.
- Shared sidebar `CERT+` target fixed from `/bootcamps` to `/cert-plus/` and `/domains` to `/domains/` in **425 HTML files**; other non-trailing internal hrefs normalised in **117 HTML files**.
- Stale embedded `domains-data` JSON removed from `/learn/` and `/webinars/`.
- `/100-club/app/index.html` replaced with a static compliant `noindex, nofollow` page; missing `twitter:url` added after audit flagged it.
- Headless Chrome re-check and stale-copy sweep re-run: clean.

---

## 4. Page-family completion matrix

| Family | URLs / scope | QA result |
|---|---|---|
| Homepage | `/` | Rewritten to spec; pricing note, cohort, navigation, disclaimer verified |
| CERT+ | Hub, catalogue, 57 credential pages, 121 indexable URLs in sitemap; 57 `noindex` redirect stubs (178 legacy routes mapped) | Copy standardised to 57 published credentials drawn from 262 roles / 70+ certifications; legacy clone tree removed; redirect stubs accepted by SEO audit |
| Prep+ | 323 URLs (hub, aptitude, 71 companies, 213 papers) | Copy and sidebar links updated; bank validation tests pass |
| Domains | Hub + 68 domain/course pages | Templates, projects, study guides and ecosystem strip rewritten; headless DOM clean |
| Roadmaps | Hub + 100 roadmaps = 101 URLs | Study-map wording patched; progress/deep-link tests pass |
| Industry pages | Hub + 32 `/ai-courses-for/` pages | Copy rewritten and linked to CERT+ |
| Blog | Hub + 7 categories + 8 articles = 16 URLs | Meta synced, caveats added, categories and feed regenerated |
| Careers | Hub + 5 function pages (25 role levels) = 6 URLs | Copy rewritten; no unverified compensation/vacancy claims |
| 100 Club | `/100-club/`, `/100-club-apply/`, `/100-club/app/` | Hub/apply rewritten from spec; app route replaced with static compliant page (`noindex`) |
| Gigs | `/gigs/`, `/gigs/apply/`, `/gigs/hire/` | Unverified testimonials removed; clear-scope proof policy and terms caveats |
| Placement Partner | `/placement/` | Rewritten; support-not-guarantee framing; fee marked for owner confirmation |
| Verify / Outcomes / Partners | 7 verify pages + Outcomes + Partners | Rewritten around evidence and non-claims; pre-launch outcomes state preserved |
| Enrol / Become a member | `/enrol/`, `/become-a-member/` | Copy aligned to ₹14,999 one-time Cashfree flow and accepted-candidate wording |
| Legal | Privacy, Terms, Refund | Aligned to single refund policy; clarity edit added without changing legal meaning; dates flagged |
| AI surfaces | `ai.txt`, `llms.txt`, `llms-full.txt`, `llms.json`, `faq.jsonl`, `scripts/ai-entities.json` | Regenerated from verified data; audit 0 problems; no positive legacy claims |
| Utility / private | `404.html`, `/login/`, `/member/`, `/admin/`, `/worksim/` | Headers/copy updated where stale; private/noindex preserved |

---

## 5. Claims and content compliance

### Verified facts used consistently

- 70+ role-based AI certifications from 262 validated job roles across 32 industries and four levels (Foundation, Practitioner, Strategist, Executive); 3-year credential validity.
- TCC CERT+ is an industry credential, not a government-recognised qualification.
- Placement support is not a job guarantee; Gigs/placement terms are agreed in writing.
- Cohort: ₹14,999 one-time INR via Cashfree; starts 18 Jan 2027; 50 seats; applications close 11 Jan 2027 (owner confirmation still listed).
- Diagnostic: 15 questions / 15 minutes.
- Prep+: 71 companies, 213 papers across 3 years, practice topics and mock tests as published.
- Roadmaps: 100; Domains: 68 pages; Industry pages: 32.
- 10,000 offer letters/year is stated as an annual goal, not a promise.
- No outcome aggregates are published yet; Outcomes page shows pre-launch state.

### Removed or neutralised

- Legacy AI CERTs / AICERTs clone claims and pages.
- Invented salary, employer, placement, testimonial, partnership, pricing, duration, refund and guarantee claims.
- “262 credentials” misstatement; “global AI community” positioning; “script farm”/“650 common job” style claims; “Live, project-based AI training…” tagline.
- Old aggressive 100 Club app copy (profanity, “We have data”, “99% who leave” claim).
- Competing refund promises outside `/refund-policy/`; single canonical policy linked instead.
- Legacy `/bootcamps` navigation targets and retired `/bootcamps` SPA screens (routes redirect to `/cert-plus/`).
- Unverified career salary/employer blocks (`Career Scopes`).
- Emoji from site copy and roadmap labels.

### Wording constraints still in force

- Owner-confirmable items use neutral/conditional copy: founder/team/governance names, refund policy final wording, cohort inclusions, Placement Partner fee (`[FEE_ANSWER]` remains in owner-only register, not published as a price), CERT+ per-credential pricing, assessment operations, partner scopes, Gigs/100 Club status, Careers vacancies/compensation, Domains programme status, legal dates, legacy route retention.

---

## 6. SEO, metadata and AI-search QA

- **Canonicals:** static pages and SPA runtime canonical now resolve to `https://thecodingcompany.io/...` with trailing slash; malformed `https://g thecodingcompany.io` bug eliminated.
- **Robots:** indexable pages use `index, follow, max-image-preview:large, max-snippet:-1`; redirect stubs/private pages use `noindex`; no noindex page appears in the sitemap.
- **Titles/descriptions:** deduplicated and length-clamped; social cards consistent (`og:url`/`twitter:url`/canonical agreement verified by audit).
- **Structured data:** 887 JSON-LD blocks; 760 pages with BreadcrumbList; FAQPage on 61 pages; no stale legacy URLs.
- **Sitemap:** 694 URLs; removed legacy routes; intentional redirect stubs excluded.
- **AI artefacts:** verified entity facts and non-claims; 38 Q&A entries; discovery links present on rendered pages.
- **Blog/RSS:** 8 articles, 7 categories, feed regenerated; independence and TCS layoff caveats applied.

---

## 7. Functional, navigation and responsive QA

- **Headless Chrome checks (after JS execution):**
  - `/domains/` — canonical `https://thecodingcompany.io/domains/`; robots index/follow max-preview; nav Home/CERT+/Prep+/Projects/Domains/Roadmaps + Webinars; footer © 2026; no stale strings.
  - `/domains/biotech/` and `/domains/biotech/comp-bio/` — correct canonicals, study-guide templates (“Study guide”, “Indicative topics”, “Project ideas”, “Applied portfolio project”), no career-scope/salary data.
  - `/learn/` and `/webinars/` — correct canonicals/robots, spec copy, no legacy copy, stale embedded `domains-data` removed.
  - `/100-club/app/` — static compliant page, canonical correct, `noindex, nofollow`, no legacy app claims.
- **Tests:** 17/17 pass (companies registry validation, fact/source discipline, Prep+ API/scoring, roadmap registry/100 catalog, progress contract, status storage).
- **Forms/payment:** fields and actions preserved; Cashfree payment link unchanged; copy aligned to accepted-candidate flow.
- **Links:** `/bootcamps` references remain only in the 2 intentional redirect stubs; non-trailing internal links normalised.
- **Responsive/design:** no redesign; existing CSS/theme and accessibility overrides retained; viewport fixes applied; emoji removed.

---

## 8. Owner confirmation register (open items)

None of the 13 items below was confirmed during the transformation; each is implemented with neutral/conditional wording where it appears publicly.

| # | Item | Current treatment | Owner action |
|---|---|---|---|
| 1 | Founder/team/governance names | Not published as verified biographies; neutral company description | Approve publication policy/names |
| 2 | Refund Policy wording and alignment | `/refund-policy/` remains governing canonical policy; other pages link to it | Legal/owner sign-off |
| 3 | Cohort dates/capacity/inclusions | Displayed from verified data (18 Jan 2027, 50 seats, 11 Jan 2027 close); inclusions described without guarantees | Confirm dates, capacity, inclusions |
| 4 | Placement Partner fee/duration/eligibility | No invented fee; `[FEE_ANSWER]` retained in internal register only | Confirm fee wording and support terms |
| 5 | CERT+ per-credential pricing / renewal fees | Pricing statement says per-certification pricing; no invented amounts | Confirm approach and publication |
| 6 | Assessment operations | Copy states published standard (100 marks, pass 60/100) without unverified proctoring/timeline promises | Confirm delivery, proctoring, retakes, timelines, verification workflow |
| 7 | Partner list/scopes | Only stated scopes where verified; Emergent status and tool credits treated conditionally | Confirm status/scopes/credits |
| 8 | Gigs programme status/brand fee | Conditional availability wording; scope/pay in writing before work; no platform fee claimed | Confirm status and fee model |
| 9 | 100 Club status/perks | Perks conditional on partner terms/availability; no cash valuation claim | Confirm status/perks/process |
| 10 | Careers vacancies/compensation/internships | General/conditional wording; no invented bands or active-role claims | Confirm vacancies, bands, internship terms |
| 11 | Domains programme realities | Pages framed as indicative planning guides; durations labelled indicative | Confirm whether programmes are live offerings |
| 12 | Legal last-updated dates | Headers preserved; Privacy Policy inconsistency (header “April 2026” vs “Updated 13 November 2026”) flagged | Approve dates and clarity edits |
| 13 | Legacy `/cert-plus` route retention/redirect map | 57 legacy routes as `noindex` redirect stubs; 121 TCC routes indexable | Approve redirect map |

---

## 9. Environment warnings (non-content)

`node scripts/preflight.mjs` result: **9 ok · 3 warning(s) · 1 problem(s)**

- **Warning:** `SLACK_WEBHOOK_URL` not set — new leads would land only in the database.
- **Warning:** `SHEETS_URL` / `SHEETS_SECRET` not set — leads not mirrored to Google Sheets.
- **Warning:** `public/outcomes/data.json` has no aggregates — `/outcomes/` shows its pre-launch state (consistent with “no outcomes published yet”).
- **Problem:** `POSTGRES_URL` not set — database connection required in production (`npm run db:setup`).

These are deployment environment tasks, not content regressions. Set `REQUIRE_PROD_ENV=1` once production values exist.

---

## 10. Residual risks and follow-ups

1. **Owner sign-off outstanding:** the 13 items in §8 must be confirmed before promoting affected claims/pages. Copy is safe as written but conditional.
2. **Minified SPA bundle dead code:** `public/assets/index-9c8563fc.js` is a prebuilt bundle whose source is not in this repository. Retired route components (old bootcamps, 100 Club app, embedded legal screens) remain inside the minified file, but are no longer routed: header/footer/nav links were replaced and legacy routes hard-redirect to static TCC pages. A future SPA source rebuild should remove those modules entirely.
3. **Domain pages are hand-maintained:** no generator exists in `scripts/` for `public/domains/**`. If regenerated externally, reapply the data/template/script-tag transformations documented in `11-implementation-checklist.md`.
4. **Cert-plus generators are outside `build:seo`:** running them alone strips discovery/GA4/no-script/viewport markup; run the post-processors afterwards.
5. **Local projects snapshot:** `public/projects/projects/**` (~135,000 stale files, gitignored, not deployed) inflates page counts in AI audit (135,762) and can slow broad searches/builds; exclude it and rely on `/projects/` compact catalogue.
6. **Legal date inconsistency:** Privacy Policy header vs “Updated” date differs; left unchanged pending legal approval.
7. **Refund policy wording:** existing 7-day governing terms remain in `/refund-policy/` pending owner/legal sign-off; all other pages defer to it, so wording is consistent in reference but still needs final approval.
8. **Trailing-slash convention:** internal links and canonicals standardised with trailing slashes; ensure future content uses the same convention (Vercel redirects also cover key routes).

---

## 11. Final QA verdict

- **Content transformation:** PASS — all page families rewritten/regenerated; verified facts only; legacy claims removed.
- **SEO and machine readability:** PASS — audit-seo 0 problems, audit-ai 0 problems, sitemap 694 URLs, AI artefacts valid.
- **Functional regression:** PASS — 17/17 tests, payment/form flows preserved, headless SPA checks clean.
- **Launch readiness:** CONDITIONAL PASS — pending the 13 owner/legal confirmations and production environment variables (`POSTGRES_URL`, Slack/Sheets, outcomes aggregates when available).

**QA completed by:** AI implementation agent  
**Evidence saved in:** `docs/content-transformation/` (`01`–`12`, audit JSON/CSV inventories)

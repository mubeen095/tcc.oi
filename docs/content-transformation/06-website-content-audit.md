# 06 — Website Content Audit

**Audit date:** December 2026 (pre-transformation baseline)  
**Scope:** all publicly accessible TCC pages reachable from navigation, internal links, sitemaps and generated route families, plus direct file inspection of `tcc-site/public`.  
**Supporting file:** `docs/content-transformation/url-inventory.csv` — full pre-transformation inventory of the **754 URLs** listed in TCC's three sitemaps (`sitemap.xml`, `cert-plus/sitemap.xml`, `projects/sitemap.xml`) with family, title, word count and planned action.

---

## 1. Audit method

1. **Crawled/sitemap inventory:** extracted all `<loc>` URLs from the three sitemaps and resolved each to its HTML file. 754 URLs; 0 missing.
2. **Direct file audit:** walked `tcc-site/public` to find HTML files that were publicly reachable by direct path even if not in a sitemap. Found **~1,523 non-project HTML files**, including a large legacy `cert-plus` tree.
3. **Content extraction:** titles, meta descriptions, robots directives, H1/H2 headings, visible body text and word counts.
4. **Functional inspection:** forms, payment links, nav/footer, scripts, shared CSS, route redirects.
5. **Source/generator inspection:** build scripts and data files in `tcc-site/scripts` and `tcc-site/data`.
6. **Claim check:** cross-referenced against `PRODUCT.md`, `TCC_OWNER_APPROVAL_REQUIRED.md`, `TCC_WEBSITE_AUDIT.md` and repository data.

### Baseline numbers

| Check | Finding |
|---|---:|
| Sitemap URLs audited | 754 |
| Missing sitemap targets | 0 |
| HTML files on disk (excluding projects snapshot) | ~1,523 |
| Files containing legacy `AI CERTs` / `AICERTs` / `AI Certs` references | **612** |
| Pages with no meta description (in sitemap set) | 28 |
| Pages under 300 words (thin content) | 47 |
| Duplicate titles in sitemap set | 1 group (3 legacy security cert pages, same AI CERTs® title) |
| Generated `/prep+/companies/` URLs | 285 |
| `/roadmaps/` URLs | 101 |
| `/domains/` URLs | 68 |
| `/cert-plus/certifications/` URLs | 70 |
| `/ai-courses-for/` URLs | 33 |
| `/blog/` URLs | 16 |
| `/careers/` URLs | 6 |
| `/verify/` URLs | 7 |

---

## 2. Headline findings

### 2.1 Critical — legacy clone content under `/cert-plus/`

The largest integrity problem is not tone. It is that `public/cert-plus/` still contained hundreds of pages copied from another certification provider (AI CERTs / AICERTs), including:

- **Hundreds of old blog articles, news items and publications** with another company's brand, claims and editorial content.
- **Staff/board profiles of people who are not TCC governance members**, presented under TCC navigation.
- **Testimonials attributed to real named people from LinkedIn/Trustpilot/G2** with no evidence of consent for use by TCC.
- **Unauthorised partner/accreditation claims**: ISO/IEC 17024, "Microsoft partnership", authorised training/academic partner networks, global partner lists, events and case studies with no verified TCC relationship.
- **Old job listings** that are not TCC roles.
- **Old certification pages** with titles like "AI CERTs® – Empower with AI Certifications", 1-year validity, annual recertification, proctored-exam and fee details that contradict TCC's 3-year credential validity and published assessment policy.
- **Claims such as "Working toward a future where 1 billion learners are empowered"** and unverified rankings/trends.

These pages were accessible directly even where absent from the original sitemap. Any content transformation that left them live would fail the factual accuracy requirement. **Decision:** remove non-TCC clone files, redirect or replace retained top-level routes with accurate TCC content, and rebuild the CERT+ sitemap from a clean tree of TCC-owned pages only.

### 2.2 Critical — unverified or conflicting claims across top-level pages

| Location | Problem found | Evidence / conflict | Required treatment |
|---|---|---|---|
| Homepage partner strip | "Real perks for members: AI credits worth $7,000" | No approved partner benefit schedule; `PRODUCT.md` warns against inventing tool credits | Remove monetary credit claim; say partner benefits depend on terms/availability; link `/partners/` |
| Homepage / CERT+ | "Official partners" with company marks used broadly | Partner scope page restricts each mark to stated scope; only limited partner marks are disclosed | Present partner marks with scope and disclaimer; confirm current partner list |
| CERT+ hub | "262 role-based credentials" | Data maps 262 roles to four tiers; present as 70+ certifications | Standardise "70+ role-based AI certifications across 262 role tracks" |
| CERT+ hub | "100% verifiable credentials" | Vague and potentially misleading if all records are not yet issued | Replace with "verifiable credential design" / "public verification" language; confirm live workflow |
| Generated cert detail pages | "online proctored exam", fixed study hours, "Enrol now", eligibility/price implications | Not all these specifics are confirmed in central verification policy; generated copy invented certainty | Rewrite template; cite `/verify/exam/`, `/verify/rubric/`; remove unsupported proctoring, hours and price claims |
| `/gigs/` | Three testimonial quotes; one repeated first-name attribution ("Priya · Engineering") | No verifiable source or consent evident | Remove testimonials; replace with transparent proof policy |
| `/placement/` | FAQ answer literally shows `[FEE_ANSWER]` | Placeholder left in production HTML | Replace with truthful fee-confirmation statement; no invented price |
| `/verify/what-we-dont-claim/` vs `/enrol/` vs `/refund-policy/` | Three different descriptions of refund promise; `what-we-dont-claim` says "Seven days, in writing…"; `/enrol/` says seven days no reason if final assessment not sat; `/refund-policy/` says 7 days if ≤20% content accessed, case-by-case to 30 days | Legal inconsistency | Keep one governing Refund Policy; remove contradictory promises from other pages; flag owner/legal sign-off |
| `/cert-plus/board-member/` | Six "governance bodies" with mandates/cadence described as established, no public membership evidence | Extras generator content; conflicts with owner-approval item that founder/team facts are unconfirmed | Replace with honest standards/review process page; no invented councils; owner to confirm team publication |
| `/cert-plus/` extras (`about-us`, `testimonials`, `authorized-*`, `events`, etc.) | Legacy AI CERTs claims; fake partner lists; other company's story | Direct page inspection | Remove/redirect or regenerate accurate TCC page |
| `/prep+/companies/` | Employer official facts marked "not published" (good), but old helper copy could imply more | Data schema has `status: not published`; preserve discipline | Keep "not published" status; ensure no intro suggests official patterns are verified |
| `/ai-courses-for/` | "250+ more roles" vs 262 roles / 70+ certifications | Minor copy inconsistency | Standardise to 262 roles / 70+ certifications |
| `/outcomes/` | Good disclosure ("no cohort completed full cycle") but headline framing "numbers, before you trust us with your year" could imply more data exists | Empty state by design | Keep empty-state honesty; tighten subhead and CTA |

### 2.3 High — messaging and conversion weaknesses

- **Abstract homepage headline:** "Your Unfair Advantage." does not explain what TCC offers until several sections later. The hero must name the outcome and audience.
- **Product sprawl:** top-level navigation and homepage list many products without a simple map of which is free, paid, open or eligibility-gated.
- **Inconsistent naming:** "CERT+" vs "CERT+ certifications" vs "TCC CERT+", "Placement Partner" vs "Placement Program", "Prep+" vs "Practice", "AI Score" vs "Diagnostic".
- **Mixed voice:** the site alternates between credible, methodical writing (`/verify/`, `/outcomes/`, `/diagnostic/`) and hype/juvenile copy ("Your E-Cell deserves better than pizza money", "Most E-Cells are LARPing", "WARNING: may replace your next useless seminar", "No-bullshit", "Start earning", "Counting the zeros").
- **Unsupported urgency/scarcity:** cohort "50 seats · closes 11 Jan 2027" is configured, but owner approval flags dates/capacity as assumptions; some countdown/pressure language on cohort pages needs confirmation or neutral waitlist phrasing.
- **Unsupported employment implications:** placement copy mixes "get placed" with "not a guarantee"; headings like "Get placed" should be reframed as "Prepare for the offer" while keeping the published 10,000 goal clearly labelled.
- **Placeholder copy:** `[FEE_ANSWER]` in placement FAQ.
- **Truncated CTA/link labels** such as `&rarr;` visited via text extraction are harmless in source but some pages use vague "Open →", "Explore →" with weak accessible context.

### 2.4 Medium — SEO and metadata issues

- **Title cannibalisation and duplicates** in generated families:
  - Five blog category pages shared duplicate/weak title patterns (earlier audit); need unique title/meta/H1 per category.
  - Legacy AI CERTs security pages shared one title (`AI CERTs® - Empower with AI Certifications`).
  - `/cert-plus/blogs/` and `/cert-plus/news/` legacy index titles still carried old brand.
  - Cert-plus extra pages have `AI CERTs` in titles (e.g. about-us, contact-us, careers, testimonials, vendor-microsoft, ai-military, etc.) — must be regenerated or removed.
- **Thin pages:** 47 sitemap pages under 300 words, mainly short extra pages, news items and category pages; several legacy cert-plus pages are near-empty or duplicate.
- **Missing meta descriptions:** 28 pages (mostly legacy `cert-plus` clones and utility pages).
- **Duplicate/overlapping intent:** `/bootcamps/` redirect stub vs `/cert-plus/`; `/cert-plus/careers/` vs `/careers/`; `/cert-plus/jobs/` vs `/careers/`; `/cert-plus/privacy-policy/` vs `/privacy-policy/`; `/cert-plus/terms/` vs `/terms-of-service/`.
- **Trailing slash inconsistency:** earlier audit recorded canonical vs sitemap mismatches; implementation should not mass-change URLs without redirect plan. Existing canonical URLs should remain stable.
- **Employer name disclaimers:** present on `/contact/` and some pages, but not consistently near company-paper hubs where names appear. Add clear independence disclosure in Prep+ hubs and footer where relevant.
- **Salary/benchmark caveat:** `data/ai-answers.js` says credential pages publish India/USD salary benchmarks labelled illustrative; generated cert page template should be checked so it does not present invented salaries as fact. Prefer removing invented benchmarks unless owner supplies sourced ranges.
- **Meta language drift:** AI artifacts describe TCC as "a global AI community" and "interviews" with no verified global community metrics; simplify to verifiable description.

### 2.5 Accessibility and UX copy issues

- Several CTAs rely on arrow-only or generic "Open" text.
- Some headings use fragments/buzzwords instead of meaningful section labels (e.g. "The kit. Not a certificate.", "CLAIM IT CLAIM IT CLAIM IT").
- Some pages use ALL CAPS and slang ("WARNING:", "SYSTEM OVERRIDE") that hurt readability and premium perception.
- Form error/success messages are functional (preserve them) but some microcopy can be clearer without changing logic.
- Page titles on several generated pages are overly long or clipped by `fix-meta.mjs` at arbitrary boundaries; new titles are written within limits.

---

## 3. Page-family audit

### Homepage (`/`)
- **Current:** "Your Unfair Advantage." hero; partner strip with $7,000 credits; Prep+ company cards; ecosystem overview; five levels; plan; FAQ.
- **Good:** product breadth, company practice links, clear CTAs to diagnostic/prep, FAQ schema.
- **Problems:** abstract hero; unverified credits; partner logos imply endorsement; dense product list; repeated "get placed" language; inconsistent audience focus; multiple competing CTAs.
- **Action:** full rewrite with concrete hero, audience routing, honest partner statement, connected ecosystem narrative, transparent boundaries, refined FAQs. Preserve layout, reveal animations, links and JSON-LD hooks.

### TCC CERT+ hub (`/cert-plus/`)
- **Good:** strong visual system, catalogue framing, clear four-level model.
- **Problems:** 262 vs 70+ inconsistency; "100% verifiable"; "built for teams from organisations where TCC learners already work" with logo strip (unverified employer claims); stale AI CERTs contamination in linked subpages; "CERT+ for business" link points into legacy clone pages.
- **Action:** rewrite hero/stat band/positioning/process/business section; fix counts; replace unverified logo strip with an honest statement (or verified partner/organisation list only if owner provides); update linked ecosystem cards; clean CTAs.

### CERT+ catalogue, categories and credential pages
- **Good:** structured 12 domains, 262 role tracks, generated data.
- **Problems:** detail template claims unverified specifics (proctoring, hours, prices, enrolment CTA); old legacy clone files in subdirectories; long meta descriptions; generated role descriptions may repeat generic copy.
- **Action:** update generator to use verified level descriptions, assessment policy links, no invented hours/proctoring/prices, clear boundary that a credential is not a job guarantee; standardise "70+ certifications / 262 role tracks". Remove unreferenced legacy files.

### CERT+ extras (courses, roles, blogs, governance, news, case studies, tools, partner pages)
- **Good:** some TCC-owned content (12 short courses, 8 role guides, 6 CERT+ guides, tool pages like ROI/Token/Labs/Military) is directionally aligned.
- **Problems:** unverified claims (hours, market size, partner names, governance bodies, news announcements, case studies, testimonials, legacy clone pages for AI CERTs).
- **Action:** keep only TCC-owned, accurate pages. Rewrite generators for courses/roles/guides/standards; replace legacy clone pages with redirects or accurate minimal pages; remove fake testimonials, fake boards, fake news/case studies unless labelled illustrative or removed.

### Prep+ (`/prep+/`) and subpages
- **Good:** clear six-track model, real practice data, good FAQ honesty, worked solutions, no leaked-paper claims, employer facts marked "not published".
- **Problems:** some overly long generic copy on dynamic pages; "Clear the round. Then the next one." is good but could be sharper on value; company-paper hubs need clearer disclaimer about independence and "original TCC practice editions".
- **Action:** refine hub hero/FAQ/CTAs, adjust generated page labels for plain language, keep practice functionality and question data intact.

### Diagnostic (`/diagnostic/`)
- **Good:** excellent transparency, clear format and scoring, no lead-magnet gimmick.
- **Problems:** "Fifteen questions. Fifteen minutes. No sales call." is good; minor tightening and clearer audience relevance; ensure "the same format most campus and fresher tests use" is softened to "modelled on common campus and fresher test sections" to avoid overclaiming exact equivalence.
- **Action:** light rewrite of hero, explanatory copy and FAQ; preserve test logic/questions.

### Placement Partner (`/placement/`)
- **Good:** four-phase structure, eligibility statement, no-guarantee FAQ, link to outcomes.
- **Problems:** `[FEE_ANSWER]` placeholder; headline "Now get the offer" and step "Get placed" overpromise; "71 company interview patterns" should say TCC practice editions; "Five sectors covered" unverified count vs 71 companies; mixed fee/gig messaging; form and CTA clarity.
- **Action:** full rewrite; honest fee statement; "prepare for the offer" framing; clarify eligibility, process, support duration (owner confirmation), separation from Prep+ and Gigs; preserve form and links.

### Gigs (`/gigs/`, `/gigs/apply/`, `/gigs/hire/`)
- **Good:** clear value prop of written scope/fixed pay/human match; ₹0 student fee.
- **Problems:** unverified testimonials; hype tone; "We fixed it" overclaim; "First cohort onboarding" clarity missing from CTA; apply/hire pages need consistent conditions.
- **Action:** full rewrite of all three pages; remove testimonials; state onboarding status honestly; define what TCC does and does not guarantee; preserve forms and application flow.

### 100 Club (`/100-club/`, `/100-club-apply/`)
- **Good:** genuinely energetic idea; clear builder-first intent; honest note that perks depend on partner availability.
- **Problems:** juvenile/profane tone ("pizza money", "no-bullshit", "LARPing", "actually scary", "WARNING"), invented "4+ tools in stack / 1 chapter claim / 0% ceremony" counters, "CLAIM IT CLAIM IT" and "WARNING: High probability of becoming a Founder" are unprofessional and overpromising.
- **Action:** full rewrite in confident, practical tone; keep build-first spirit; remove fake metrics and overclaims; preserve routes/forms/visual layout.

### Domains (`/domains/` + 68 pages)
- **Good:** rich domain mapping content, visual course cards, roadmaps, no salary claims in career sections, clear "pay depends…" disclaimer.
- **Problems:** many specific course durations (e.g., 16 weeks), programme promises and enrolment-style cards not verified as live TCC offerings; metadata is generic; some huge templates/pages with legacy utility classes and thin variations; root hub title "Choose Your Domain" is weak for search.
- **Action:** clarify these are planning guides aligned with CERT+ role tracks, not confirmed cohort schedules; rewrite hub hero and domain page metadata/intros with a generator/script; add disclosure that listed course maps are illustrative learning plans and current offerings are in CERT+. (Full rewrite of every embedded programme bullet is not operationally verifiable; flag as owner decision.)

### Roadmaps (`/roadmaps/` + 100 pages)
- **Good:** genuine study utility, interactive graph, honest "TCC authors these study plans" note, progress in browser.
- **Problems:** hub headline "Every path. One place." generic; thin meta descriptions on graph pages; need tie to role-based CERT+ and Prep+.
- **Action:** rewrite hub title/hero/intro and strengthen template intro/meta; keep 100 graphs/data intact.

### Blog (`/blog/` + 8 articles + 7 categories)
- **Good:** practical, honest guides; strong topics aligned to audience questions.
- **Problems:** category title duplicates; some article claims (e.g., specific percentages, 2026 predictions) need source caveats; hub featured cards have odd meta list (a stray JS-like line in extracted content), category taxonomy "Career News" may collect news commentary that must stay sourced; article intros can be sharper.
- **Action:** rewrite blog hub metadata/hero (already mostly good), unique category titles/meta/H1s, update article metadata/intros and add source caveats where needed; preserve article URLs, layout, RSS, JSON-LD.

### Careers (`/careers/` + 5 function pages / 25 role listings)
- **Good:** clear structure, evidence-based hiring, no cover-letter fluff, ladder transparency.
- **Problems:** claims like "25 open levels" may imply all are active openings; compensation-band and stipend commitments need owner confirmation; duplicate `/cert-plus/careers/` and `/cert-plus/jobs/` listings conflict with main careers page.
- **Action:** rewrite hub and generated function pages with "role levels" vs "open roles" clarity; consolidate/redirect CERT+ careers/jobs to main careers or align them; flag unconfirmed commitments; remove duplicate job sets or mark as discontinued.

### Verify / Outcomes / Partners
- **Good:** strongest content on the site; evidence-led, well-written, differentiated.
- **Problems:** generated by script with some overlong/tricky phrasing; refund line conflicts with Refund Policy; partner list includes Emergent beyond three confirmed; claims about assessment operations need owner sign-off; no evidence for governance bodies on linked pages.
- **Action:** preserve methodology and URLs, rewrite for plain executive clarity, align disclaimers, flag confirmations. Do not add fake evidence.

### Enrol / Become a member
- **Good:** transparent fee, inclusions, Cashfree flow, application-first gate, manual activation explanation.
- **Problems:** cohort dates/capacity unconfirmed; conflicting refund promise; "working AI practitioners" and "50+ lessons" inclusions need owner confirmation; long fee explanation can be clearer; page last reviewed dynamically.
- **Action:** edit generator and page copy; keep fee, form and Cashfree URL; replace refund promise with link to canonical policy; flag assumptions.

### Contact / Learn / WorkSim / Webinars / Legal
- **Contact:** good channels; update copy to current service standards; preserve form.
- **Learn:** near-empty "Learning Space" shell — give honest title/description; no invented features.
- **WorkSim:** pilot app; public page is JS shell; ensure landing/meta copy states pilot and simulation disclaimer.
- **Webinars:** thin page — write clear honest landing without invented schedule; keep any existing scripts.
- **Legal:** Terms/Privacy/Refund need clarity/consistency fixes; do not alter legal meaning without owner/legal; flag "Last updated April 2026" vs Privacy "13 November 2026" discrepancy.

### Machine-readable AI files (`llms.txt`, `llms-full.txt`, `llms.json`, `ai.txt`, `faq.jsonl`)
- **Problems:** claims like "global AI community", "interviews", "650 job titles", salary benchmarks on cert pages, "internships" as guaranteed product, possibly outdated URLs (`/bootcamps/` for CERT+ instead of `/cert-plus/`), orbrand naming `thecodingcompany` lowercase.
- **Action:** update `data/ai-answers.js` and generators to the verified language; ensure URLs canonical; remove invented benchmarks/quantities; regenerate.

### Utility / private / redirect pages
- `/bootcamps/`: redirect stub — keep redirect, adjust description; noindex.
- `/login/`, `/member/`, `/admin/`: functional shells; keep noindex/robots and functionality; do not alter form/API logic.
- `/404.html`: fine; check message clarity if needed.
- `/gigs/apply/`, `/gigs/hire/`: preserve forms; copy rewrite.

---

## 4. Contradictions and repetition

1. **Credential count:** 262 vs 70+.
2. **Credential validity:** legacy pages say 1 year; TCC facts say 3 years.
3. **Refund terms:** three different statements.
4. **Placement fee:** placeholder vs no price.
5. **Partner scope:** homepage implies broad partner benefits/$7,000; partners page states narrow scopes; legacy cert-plus pages claim Microsoft/ISO/global partner networks.
6. **Board/governance:** site says publish verified people only; extras generator names six bodies without public membership evidence.
7. **Tone:** transparent and measured vs profane/aggressive microcopy.
8. **Placement promise:** "get placed" headings vs explicit no-guarantee policy.
9. **Company paper official facts:** prep data correctly says "not published" when unsourced; some other pages could imply verified official patterns. Keep the distinction universal.
10. **Duplicate routes:** CERT+ careers/jobs vs main careers; CERT+ privacy/terms vs main policies.

---

## 5. Content gaps

- No `/about/` route with verified founder/team/company story (owner decision pending). The CERT+ about-us legacy page cannot serve this purpose.
- No visible plain-language comparison table of products (free vs paid vs application).
- No simple "What happens after you apply / after you pay" on all CTAs (enrol has it; placement/certification need similar clarity).
- No clear owner-approved pricing for CERT+ credentials or Placement Partner.
- No verified learner stories/testimonials (must stay absent until real, consented and attributable).
- No current outcome data (correctly so); future publication rules are documented.
- Placement Partner support duration and eligibility checklist need final approved copy.
- Cohort dates/capacity, refund policy, partner scope, founder/team facts, tool credits need owner confirmation.
- Webinars has no substantive public content.
- Domains pages need distinction between study guide and actual purchasable programme.

---

## 6. Audit conclusion and transformation priorities

**Priority 1 — Integrity**
- Purge legacy AI CERTs clone content and regenerate clean CERT+ routes.
- Remove unverified testimonials, credits, governance bodies, partner/accreditation claims and fake news/case studies.
- Fix placeholders (`[FEE_ANSWER]`), count inconsistencies and refund conflicts.

**Priority 2 — Message and journey**
- Rewrite homepage, CERT+, Prep+, Placement, Diagnostic, Gigs, 100 Club and industry hubs with the new positioning and audience-specific copy.
- Make free/paid/eligibility boundaries explicit.
- Standardise naming, tone, CTA language and disclaimers.

**Priority 3 — SEO and metadata**
- Unique titles/descriptions for every indexable URL, category and credential page.
- Correct headings hierarchy; descriptive links; internal links across ecosystem.
- Rebuild sitemaps from clean TCC-owned routes only; verify no orphan/legacy pages.

**Priority 4 — Evidence and governance**
- Publish the claim verification register and require owner sign-off on flagged items before any new factual claim is added.
- Complete final QA across desktop/mobile, links, forms, payment links and metadata.

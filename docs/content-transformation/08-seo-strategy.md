# 08 — SEO Strategy

**Scope:** organic search and AI-answer visibility for The Coding Company's public website. The strategy protects existing indexable routes, removes legacy clone liabilities, and aligns metadata, headings, internal links and structured data with the rewritten site copy.

---

## 1. Objectives

1. **Win role-and-task searches**, not generic "learn AI" head terms. TCC's advantage is 262 validated job roles at four levels.
2. **Own placement-preparation queries** through Prep+ company hubs, topic pages and guides.
3. **Protect brand and trust queries** — "TCC CERT+", "The Coding Company certificate verification", "TCC placement review".
4. **Eliminate index pollution** from legacy AI CERTs clone pages, which dilute topical relevance and contradict TCC's claims.
5. **Support AI-answer engines** with accurate, structured, machine-readable facts (`llms.txt`, `ai.txt`, `faq.jsonl`, schema).

Success is measured by: indexed TCC-owned URLs, unique titles/descriptions, ranking for long-tail role/industry queries, and clean coverage in Search Console — not by raw page count.

---

## 2. Baseline SEO audit findings

| Issue | Baseline | Resolution |
|---|---:|---|
| Sitemap URLs audited | 754 | Clean TCC-owned set after removal/consolidation |
| Legacy AI CERTs references in HTML | 612 files | Legacy clone tree removed; retained CERT+ pages regenerated |
| Missing meta descriptions (sitemap set) | 28 | Every indexable page gets a unique description |
| Duplicate title groups | 1 (legacy security pages) | Legacy pages removed; generated titles unique |
| Thin pages (<300 words) | 47 | Rewritten or consolidated; utility/redirect pages noindexed |
| Blog category duplicate titles | 5 categories | Unique title/description/H1 per category |
| 262 vs 1,048 credential mismatch | CERT+ hub, industry pages, AI facts | Standardised everywhere |
| Unverified partner/credential claims | Homepage, legacy CERT+ | Replaced with scoped partner disclosure and verified facts |

---

## 3. URL and indexation policy

### 3.1 Keep stable

- Existing trailing-slash directory URLs remain unchanged (`/cert-plus/`, `/prep+/`, `/roadmaps/`, `/verify/`).
- No bulk trailing-slash migration. Keep canonicals consistent with existing sitemap URLs.
- Preserve all original sitemap URLs where the content is legitimately TCC-owned (homepage, Prep+, Roadmaps, Domains, Blog, Careers, Verify, Outcomes, Partners, Enrol, 100 Club, Gigs, etc.).

### 3.2 Retain with accurate TCC content (CERT+ original sitemap routes)

These 108 non-certification CERT+ URLs remain live, rewritten as accurate TCC pages or consolidated TCC information pages:

- Core: `/cert-plus/`, `/cert-plus/about-us/`, `/cert-plus/contact-us/`, `/cert-plus/our-team/`, `/cert-plus/board-member/` (+ standards subpages), `/cert-plus/certification-process/`, `/cert-plus/certifications/`, `/cert-plus/courses/` (+ existing courses), `/cert-plus/role/` guides, `/cert-plus/blogs/` guides, `/cert-plus/careers/` + 6 role pages, `/cert-plus/case-studies/` (+ 3), `/cert-plus/news/` (+ 6), `/cert-plus/events/`, `/cert-plus/insights/`, `/cert-plus/publications/`, `/cert-plus/press-release/`, `/cert-plus/testimonials/`, `/cert-plus/compliance-and-polices/`, `/cert-plus/data-security-privacy/`, `/cert-plus/gdpr-compliance/`, `/cert-plus/privacy-policy/`, `/cert-plus/terms/`, `/cert-plus/terms-and-conditions/`, `/cert-plus/trademarks/`, `/cert-plus/quality-assurance-certification/`, `/cert-plus/roadmap/`, `/cert-plus/role-based-solution/`, `/cert-plus/roles/`, `/cert-plus/re-attempt/`, `/cert-plus/recertification/`, `/cert-plus/recertification-request-form/`, `/cert-plus/ai-military/`, `/cert-plus/aict-program/`, `/cert-plus/aict-advisory-board/`, `/cert-plus/business-advisory-board/`, `/cert-plus/partner-advisory-board/`, `/cert-plus/partner-home/`, `/cert-plus/find-a-training-partner/`, `/cert-plus/become-a-trainer/`, `/cert-plus/become-an-authorized-partner/`, `/cert-plus/authorized-partners/`, `/cert-plus/authorized-training-partner/`, `/cert-plus/authorized-academic-partner/`, `/cert-plus/affiliate-partner/`, `/cert-plus/association-partner/`, `/cert-plus/ai-score/`, `/cert-plus/ai-score-tool/`, `/cert-plus/ai-certs-labs/`, `/cert-plus/business-home/`, `/cert-plus/mobile-app/`, `/cert-plus/integrations/`, `/cert-plus/vendor-microsoft/`, `/cert-plus/token/`, `/cert-plus/roi/`, `/cert-plus/jobs/`, `/cert-plus/roles/`, `/cert-plus/tag/` (+ 7 archives), `/cert-plus/certifications/` (+ 12 domains + 57 role pages).

**Rule:** where a legacy route has no genuine TCC product behind it (for example an invented "AICT advisory board", "Microsoft vendor" page or "mobile app"), the retained page explains TCC's actual position honestly, or is a noindex redirect stub to the closest canonical page. It never repeats the legacy claim.

### 3.3 Remove (410/404) — legacy clone pages outside TCC's real product

- `/cert-plus/blog/**` (427 old articles from another provider)
- `/cert-plus/publication/**`, `/cert-plus/publications/**` legacy items outside retained index
- Old flat `/cert-plus/certifications/<slug>/` pages not part of 262-role data (e.g. `3d-artist`, `actuary`, old AI CERTs courses, `rsaif/*`)
- Old `/cert-plus/board-member/<person>/` profiles for people who are not confirmed TCC governance members
- Legacy `/cert-plus/news/*`, `/cert-plus/case-studies/*`, `/cert-plus/careers/*`, `/cert-plus/jobs/*` pages that contained another company's material — replaced by TCC-owned versions at the same URLs
- Legacy `wp-content/`, `wp-includes/` leftovers under `/cert-plus/`

A redirect map may be added in `vercel.json` for high-interest legacy paths (for example old `/cert-plus/blog/...` → `/blog/`), but deleted clone content must not remain reachable as HTML.

### 3.4 Noindex

- `/login/`, `/member/`, `/admin/`, `/enrol/paid/` flows, `/worksim/studio/`, `/100-club/app/`
- `/bootcamps/` redirect stub and consolidated redirect stubs (e.g. legacy CERT+ board profiles)
- Legal/utility pages stay indexable only if useful; Privacy Policy and Terms remain indexable as trust pages.

---

## 4. Metadata framework

### 4.1 Title formula (50–60 characters where possible, never >70)

| Page type | Formula | Example |
|---|---|---|
| Homepage | Primary promise + Brand | Role-Based AI Certifications & Interview Prep | TCC |
| Product hub | Product + Category + Brand | TCC CERT+ | Role-Based AI Certifications |
| Catalogue | Collection + Brand | All CERT+ Role-Based AI Credentials | TCC |
| Credential | Credential title + Brand | AI Foundation Certification | TCC CERT+ |
| Industry hub | Industry + Topic + Brand | Healthcare AI Courses & Certifications | TCC |
| Prep+ hub | Topic + Brand | Interview & Placement Preparation | TCC Prep+ |
| Company hub | Company + Practice + Brand | TCS Practice Papers & Patterns | TCC Prep+ |
| Blog article | Query-led title + Brand | How to Get an AI Internship in 2026 | TCC |
| Category | Category + Brand | Interview Guides | TCC Blog |
| Verify | Trust topic + Brand | How We Mark Assessments | TCC Verify |
| Utility | Short purpose | Contact Us | The Coding Company |

### 4.2 Meta description rules

- 140–160 characters.
- One concrete benefit + one proof/boundary point + implicit next step.
- No "Learn more", "Click here", unverifiable superlatives or invented numbers.
- Every page unique; no template outputs with duplicate descriptions.

### 4.3 Heading rules

- Exactly one `<h1>` per page.
- H1 states the page's primary outcome; H2s run in logical order; H3s only under an H2.
- No keyword stuffing; no "Your Unfair Advantage" abstraction on transactional pages.
- FAQ questions as H3s inside an H2 FAQ section.

### 4.4 Structured data

- Homepage: `Organization` (The Coding Company, Hyderabad), `FAQPage` for visible FAQs, `WebSite`.
- Credential pages: `Course` or `EducationalOccupationalCredential` only where truthful — name, provider, level, description; no `AggregateRating`, no fake reviews, no price unless published, no duration unless confirmed.
- Prep+ content: `LearningResource` where appropriate; question pages don't need quiz schema unless answer content is visible.
- Blog: `Article` with real author/editorial entity, `BreadcrumbList`.
- Verify/Outcomes/Partners: `WebPage` + `BreadcrumbList`.
- No `Review`, `Rating`, `Award`, `Accreditation` markup without verified evidence.

---

## 5. Keyword architecture

### 5.1 Brand and product

- the coding company / TCC
- TCC CERT+ / CERT+ certification
- TCC Prep+ / Prep+ practice
- TCC Placement Partner
- TCC Diagnostic
- 100 Club TCC
- TCC Gigs

### 5.2 High-intent role and industry terms

- AI certification for [role] / AI course for [role]
- [industry] AI certification / AI courses for [industry]
- role-based AI certification India
- AI certification with verification
- AI certification for working professionals India
- AI certification for students / freshers

### 5.3 Practice and interview terms

- [company] practice papers / [company] interview pattern / [company] NQT practice
- aptitude test practice with solutions
- DSA patterns for placements
- technical MCQ practice for interviews
- placement diagnostic test India
- free mock tests for campus placements

### 5.4 Trust terms (TCC's distinctive moat)

- TCC certificate verification
- TCC placement review / is TCC legitimate
- TCC outcomes / TCC refund policy
- role-based certification vs generic AI course
- how placement programmes work in India

### 5.5 Content clusters

- **Cluster A — Role-based certifications:** CERT+ hub → industry hubs → role credential pages → blog comparison guides → diagnostic.
- **Cluster B — Interview preparation:** Prep+ hub → company hubs → topic pages → mock tests → diagnostic → placement.
- **Cluster C — Career guides:** Blog hub → categories → internship/placement/job-description/AI-interview guides → CERT+ and Placement Partner.
- **Cluster D — Trust and verification:** Verify hub → rubric/exam/samples/stats/team/non-claims → Outcomes → Partners → Refund Policy.
- **Cluster E — Self-learning:** Roadmaps hub → role/skill roadmaps → CERT+ credential linking.

Every cluster links upward to its hub and sideways to complementary products; no orphan pages.

---

## 6. Internal linking rules

1. **Every page links to one primary next step** matching its CTA (diagnostic, catalogue, Prep+ or contact).
2. Product pages cross-link: CERT+ credential ↔ diagnostic; Prep+ ↔ mock tests/company hubs ↔ Placement; Blog articles ↔ relevant credential/Prep+ hub.
3. Use descriptive anchor text (`AI Foundation certification`, `TCS practice papers`, `marking rubric`) — never "click here" or bare arrows.
4. Footer/nav links limited to canonical destinations; legacy `cert-plus` shell links updated to truthful destinations (avoid linking to deleted clone pages).
5. Company practice hubs visibly state TCC independence and link to the disclaimer.
6. Breadcrumbs on all deep pages match URL hierarchy.

---

## 7. Programmatic SEO guardrails

TCC publishes large generated families (credential pages, company practice papers, roadmaps, domain guides, industry hubs, career functions). To keep them useful rather than thin/doorway:

- **Unique value per page:** role-specific outcomes, real practice data, real roadmap/graph data, or genuine industry role mappings. No page exists only to repeat a template with a city/company name swapped.
- **No fabricated official facts:** employer process, eligibility, dates and salary remain "not published" until verified. Do not mark up unverified claims.
- **No invented pricing/duration/salary:** credential pages describe level and assessment standards, not made-up salary ranges or study hours.
- **Minimum copy depth:** indexable pages add a clear lede, substantive sections and FAQs; redirect/utility pages carry noindex.
- **Avoid near-duplicate intros:** generator templates add page-specific variables and structured differences; metadata always unique.
- **Review thin pages:** pages with <300 words are either expanded with useful content (FAQ, explanation, links) or consolidated.

---

## 8. AI-search optimisation

- Maintain `public/llms.txt`, `llms-full.txt`, `llms.json`, `ai.txt`, `faq.jsonl` from `data/ai-answers.js` as the single source of fact.
- Include canonical entity facts, verified counts, pricing statements, non-claims and canonical URLs.
- Add `Organization` + `FAQPage` JSON-LD on homepage and key hubs; keep answers consistent with visible copy.
- Replace vague or unverified AI-answer claims ("global AI community", "650 job titles", "salary benchmarks", `/bootcamps/` canonical) with verified facts and canonical `/cert-plus/` links.
- Keep answers evergreen: no hypothetical placements, no testimonials, no fabricated partner claims.

---

## 9. Measurement and governance

- **Search Console:** index coverage of clean TCC pages; track removal of legacy URLs; verify no soft-404s or duplicate canonicals.
- **Keyword clusters:** role/industry pages impressions, Prep+ company papers queries, blog guide queries, verification queries.
- **Quality checks after every build:** `audit-seo.mjs` for missing titles/descriptions/H1s; automated checks for legacy brand strings (`AI CERTs|AICERTs|AI Certs`), placeholders (`[FEE_ANSWER]`), count inconsistency (`262 ... credentials`), and duplicate metadata.
- **Change control:** any claim/number change updates `data/ai-answers.js`, the claim register (`09-claim-verification-register.md`), relevant pages/generators and machine-readable files in the same change.
- **Owner sign-off required** before publishing new claims, fees, durations, partner names, salaries, testimonials, outcome figures or governance structures.

---

## 10. SEO title & description quick reference (key pages)

| URL | Title | Meta description |
|---|---|---|
| `/` | Role-Based AI Certifications & Interview Prep | TCC | Learn AI for your role, practise with original company papers and build a credential employers can check. Explore TCC CERT+, Prep+ and Placement Partner. |
| `/cert-plus/` | TCC CERT+ | Role-Based AI Certifications | 1,048 role-based AI credentials across 262 job roles, 32 industries and four levels. Explore TCC CERT+ and see how capability is assessed and verified. |
| `/cert-plus/certifications/` | All CERT+ Role-Based AI Credentials | TCC | Browse 262 role tracks and 1,048 TCC CERT+ credentials across 32 industries and four levels: Foundation, Practitioner, Strategist and Executive. |
| `/prep+/` | Interview & Placement Preparation | TCC Prep+ | Original practice for aptitude, programming, DSA, technical MCQs, company patterns and mock tests. 71 company hubs, 213 timed papers and worked solutions. |
| `/diagnostic/` | Free 15-Minute Placement Diagnostic | TCC | Take a free 15-question, 15-minute diagnostic covering quantitative, reasoning, technical and data interpretation. Get an instant score with worked explanations. |
| `/placement/` | TCC Placement Partner | Career Support for Students | Portfolio, resume, interview and employer-connection support for eligible Indian college students. Placement support, not a job guarantee. |
| `/gigs/` | Student Gigs with Clear Scope and Fixed Pay | TCC | TCC Gigs connects students with founder-led brands for short paid projects: written scope, fixed pay date, human matching. ₹0 for students to apply. |
| `/100-club/` | 100 Club | Campus E-Cell Toolkit & Builder Playbook | TCC | A build-first toolkit for college E-Cells: chapter playbook, sprint and demo formats, and partner tools where available. Apply for your campus chapter. |
| `/verify/` | Verify Every Claim We Make | The Coding Company | Every claim TCC makes sits beside the evidence or page that supports it. Review our rubric, assessment format, worked samples, stats rules and non-claims. |
| `/outcomes/` | Outcomes & Publication Rules | TCC | No TCC cohort has completed a full cycle yet, so no pass rate or placement percentage is published. Read how offers will be counted and reported. |
| `/partners/` | Partner Marks & Scope | TCC | What each TCC partner mark means — and what it does not. Read the stated scope for Lovable, Emergent, OpenAI and Anthropic (Claude). |
| `/careers/` | Careers at TCC | Build the Company That Proves AI Skills | Explore roles across five functions at The Coding Company. Evidence-based hiring, clear levels from Intern to Manager, and applications by email. |
| `/blog/` | TCC Blog: AI Careers, Internships and Placement | Practical guides on AI courses, role-based certification, internships, interviews and placement. Written for students and professionals building AI careers. |
| `/ai-courses-for/` | AI Courses & Certifications by Industry | TCC | Explore role-based AI credentials for 32 industries, from marketing and finance to healthcare, software and manufacturing. Find the TCC CERT+ track for your work. |
| `/contact/` | Contact Us | The Coding Company | Questions about a programme, payment, application or refund? Reach TCC on WhatsApp or email. A person replies within two working days, Monday to Saturday. |
| `/enrol/` | Complete Your Enrolment | TCC Cohort | Enrolment page for accepted TCC cohort candidates. Pay the ₹14,999 one-time fee securely through Cashfree and submit your payment reference for seat activation. |
| `/refund-policy/` | Refund Policy | The Coding Company | Read The Coding Company's refund policy: eligibility windows, how to request a refund, processing timelines and non-refundable items. |

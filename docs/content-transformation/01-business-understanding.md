# 01 — Business Understanding

**Project:** The Coding Company (TCC) website content transformation  
**Prepared:** December 2026  
**Evidence base:** live and local site (`tcc-site/public`), build generators (`tcc-site/scripts`), product data (`tcc-site/data`), `PRODUCT.md`, `TCC_WEBSITE_AUDIT.md`, `TCC_OWNER_APPROVAL_REQUIRED.md`, and the published verification, policy and enrolment pages.  
**Rule applied:** what follows records only what the business currently publishes or what is present in the repository. Anything that cannot be verified is explicitly marked **Owner confirmation required** rather than asserted.

---

## 1. What TCC is

The Coding Company (TCC) is an independent AI education and career-development company based in Hyderabad, Telangana, India. It operates online-first and serves learners across India and, where relevant, internationally.

TCC's public proposition connects three activities that are usually sold separately:

1. **Structured AI learning and role-based certification** through **TCC CERT+**.
2. **Interview and placement preparation** through **Prep+**.
3. **Career support and proof-building** through **TCC Placement Partner**, **Gigs** and **Projects**, supported by **TCC Diagnostic**, **WorkSim (pilot)** and campus/community programmes such as the **100 Club**.

TCC is not a university, a regulator or a government-accredited institution. TCC CERT+ credentials are industry credentials issued by The Coding Company. They are not government licences or regulated professional qualifications. This distinction is stated on the site and must remain explicit.

The public site also contains **TCC Learn**, the member learning space, and several supporting surfaces: **Domains** (academic-domain course guides), **Roadmaps** (interactive study plans), **Webinars**, **Blog & guides**, **Careers**, **Partners**, **Verify**, **Outcomes** and legal policies.

---

## 2. The problems TCC addresses

### For students and early-career candidates

- Their degree or coursework does not clearly demonstrate the applied AI capability employers ask for.
- They do not know which AI skills matter for a specific job role, or how to choose between hundreds of tools and courses.
- They lack a portfolio of work they can explain, defend and show to an interviewer.
- They lose marks in aptitude, coding, technical and HR rounds because practice is fragmented or unrealistic.
- They need a credible way to present their capability without exaggerating.

### For early-career and working professionals

- Their existing skills may not keep pace with how AI is being applied in their profession.
- They want to move into AI-related work without starting a second career from zero.
- They need role-specific evidence of competence, not a generic certificate.
- They want practical workflows for their current role — marketing, finance, HR, healthcare, operations, engineering, leadership and others.

### For managers and executives

- They need a structured way to assess and build AI capability across a team.
- They need to connect AI training to role outcomes, governance and verifiable records.
- They need to distinguish durable capability from tool-specific familiarity.

### For training partners and employers

- They need a role-based credential catalogue and assessment infrastructure they can use without building everything from scratch.
- They need verifiable credential records their teams, clients or auditors can check.

---

## 3. Who TCC serves

TCC publishes **262 validated job roles across 32 industries** in its CERT+ catalogue. The site's working audience segments are:

| Segment | Primary need | Primary TCC entry point |
|---|---|---|
| **College students** | Practical skills, projects, interview readiness and a first internship or job | Prep+, Diagnostic, CERT+ Foundation/Practitioner, Placement Partner, Gigs |
| **Early-career professionals** | Role-specific capability and credible evidence for progression or transition | CERT+ (role and level), Projects, Placement Partner |
| **Working professionals** | Applied AI for their existing profession and measurable productivity | CERT+ role tracks (Foundation to Executive), short CERT+ courses |
| **Managers and executives** | AI strategy, governance, investment discipline and team capability | CERT+ Executive tracks, CERT+ for business, Diagnostic |
| **Developers and builders** | Production-ready AI engineering, LLM/RAG/agent skills and demonstrable projects | CERT+ Software, Data, Security and Development tracks, Projects, Roadmaps |
| **Campus communities** | Tools, structure and a build-first playbook for E-Cells | 100 Club |
| **Employers and training partners** | Role mapping, assessment infrastructure and verifiable credentials | CERT+ for business / partner conversations |

The site must not address all seven audiences with the same paragraph. Each page states who it is for and routes other readers to the right surface.

---

## 4. Products and services

### 4.1 TCC CERT+ — role-based AI certifications

- **What it is:** A catalogue of **70+ role-based AI certifications**, mapped to **262 validated job roles** across **32 industries**, each offered at **four levels**.
- **Levels:** Foundation, Practitioner, Strategist, Executive.
- **Structure:** Each credential maps to a role, an industry and a level. The catalogue can be filtered by industry and searched by role title.
- **Assessment:** Existing verification pages describe level-specific assessment formats (objective items plus written responses, role artifacts, case defences or decision memos), a published rubric, a 60/100 pass mark with no criterion below 40%, one retake within 30 days, and a published process for AI-tool use and result invalidation. Assessment specifics on generated credential pages must match this policy and must not claim proctoring or formats that are not confirmed.
- **Credential validity:** **3 years** is the published validity stated in the product data and machine-readable facts. Recertification and renewal pricing are **not confirmed** and must not be invented.
- **Verification:** Public credential verification pages are a core product promise (`/verify/` and per-credential records). How an individual credential is issued and looked up must be described accurately; no sample credential ID should be presented as a real issued credential.
- **Price:** The product data states CERT+ is priced per certification, not one fee for all 70+ certifications. Specific per-credential prices are not consistently published in the repository. **Owner confirmation required** before any price is stated on a credential page.
- **What it is not:** Not a job guarantee; not a government-recognised qualification; not a single generic AI course.

### 4.2 Preparation and interview readiness

#### TCC Diagnostic (`/diagnostic/`)
- A free 15-question, 15-minute diagnostic with four sections: Quantitative (4), Reasoning (5), Technical fundamentals (4), Data interpretation (2).
- Instant scored report with answer explanations; optional email copy.
- No account, card or phone number required.

#### Prep+ (`/prep+/`)
- Interview and placement preparation library covering **six tracks**: Aptitude, Programming, DSA, Technical MCQs, Company Patterns and Mock Tests.
- Published library counts: **10 aptitude and reasoning topics**, **5 programming languages**, **19 DSA problems organised into 4 sets**, **30 technical MCQ concept checks (5 sets)**, **71 company practice hubs** with **213 timed practice papers** across three TCC editions, and **4 general timed mock tests**. These counts come from repository data and the published Prep+ page.
- **Price:** Prep+ questions, exercises and mock tests are stated to be included while preparing; CERT+ and Placement Partner are separate paid products. No Prep+ subscription price is published. **Owner confirmation required** if a price is added.
- **Limits:** Company hubs explicitly mark official process, eligibility, dates and salary as "not published" until an official source is verified. Prep+ practice papers are original TCC material, not leaked papers.

### 4.3 TCC Placement Partner (`/placement/`)
- **What it is:** A placement-readiness programme for Indian college students and early-career candidates. Published activities: personalised plan, portfolio building, resume and interview preparation, company-pattern practice, and employer connections.
- **Eligibility (published):** Indian college students who have completed a TCC CERT+ certification relevant to their target role or a TCC in-depth course, and who meet the portfolio-readiness criteria.
- **Published goal:** **10,000 offer letters per year** across the TCC learner community. This is a goal, not a guarantee or a historical outcome.
- **Price:** Not published. The live page contains an unresolved `[FEE_ANSWER]` placeholder that must be replaced with a truthful statement (no invented fee).
- **What it does not promise:** A job, salary, internship or employer introduction. Hiring decisions belong to employers.

### 4.4 Gigs (`/gigs/`, `/gigs/apply/`, `/gigs/hire/`)
- **What it is:** A proposed matching service connecting student freelancers with founder-led brands for short, paid work.
- **Published terms:** Written scope before work starts; fixed pay amount and date agreed upfront; human review of applications; ₹0 fee for students to apply.
- **Status:** The live page says TCC is onboarding its first cohort of freelancers and brands. Existing testimonial quotes on the page are unattributed/minimal and cannot be verified; they must be removed unless the owner supplies written consent and verifiable attribution.
- **Limits:** No guaranteed volume of gigs, income or conversion to internships/full-time roles.

### 4.5 The 100 Club (`/100-club/`, `/100-club-apply/`)
- **What it is:** A campus E-Cell toolkit and chapter/community route for students who want to build products and run build sprints.
- **What it offers:** A partner-tool stack where available, a chapter playbook, sprint/demo formats and a builder route. Perks depend on partner terms, eligibility and availability. No monetary value of perks is verified; the old "₹10 lakh worth of tools" framing must stay removed.
- **Status:** Application-based; chapter verification required. No claim of a fixed number of active chapters or members is verified.

### 4.6 Projects (`/projects/`)
- A directory of curated public GitHub repositories for building a portfolio. It is a discovery resource, not a TCC-issued qualification or a guarantee that listed repositories are maintained by TCC.

### 4.7 Domains (`/domains/`)
- Academic-domain guides (for example CSE, ECE, Mechanical, Commerce, Design) that map academic backgrounds to AI-related learning and career paths.
- Existing pages contain detailed course maps, durations and project ideas. Specific course durations, curricula and enrolment commitments on these pages are not verified as live TCC products and must be labelled as planning guides, not purchased programmes, unless the owner confirms otherwise.

### 4.8 Roadmaps (`/roadmaps/`)
- **100 TCC-authored interactive study roadmaps** across role-based, skill-based, beginner and best-practice categories.
- Node notes explain the concept, exercise and outcome; progress is stored in the browser. These are study plans, not accredited courses.

### 4.9 TCC Learn (`/learn/`)
- The member learning space interface. Content access is tied to login/membership. Public content should describe what it is without implying access is open if it is not.

### 4.10 WorkSim (`/worksim/`)
- A **pilot** browser-based work simulation producing a reviewable record of how a candidate scopes, builds and explains an AI task. Labelled pilot; simulated assessments are not employment decisions.

### 4.11 Webinars (`/webinars/`)
- Career sessions and webinars. Existing page is a thin session landing; content should describe current sessions only and avoid inventing schedules or recordings.

### 4.12 TCC Verify, Outcomes, Partners and Diagnostic
- **Verify (`/verify/`):** Evidence hub listing claims and links to rubric, assessment format, graded samples, published stats, team/paper-writing policy and what TCC does not claim.
- **Outcomes (`/outcomes/`):** States that no cohort has completed a full cycle yet; publishes rules for when and how pass-rate, completion, placement rate, median package and time-to-offer will be reported. No historical placement figures are currently published.
- **Partners (`/partners/`):** Discloses the scope of partner marks: Lovable (Official Solutions Partner), Emergent (Solutions Partner), OpenAI (Affiliate Partner), Anthropic/Claude (Affiliate Partner). The live site includes Emergent; the product brief lists three confirmed partners. **Owner confirmation required** on Emergent and on current partner scope lines. No partner endorses assessments or guarantees outcomes.
- **Webinars:** Sessions exist as a route; no verified schedule data in repo beyond current page copy. Do not invent dates, speakers or recordings.

### 4.13 Enrolment and cohort programme (`/become-a-member/`, `/enrol/`, `/100-club-apply/`)

- **Cohort application:** Human-read application; published response time of 2 working days; no payment before acceptance.
- **Cohort dates and capacity (as configured):** Next cohort 18 January 2027, applications close 11 January 2027, 50 seats; a second cohort is configured for 12 February 2027. These values come from `data/cohorts.json` and are **Owner confirmation required** (the owner-approval register flags date/capacity assumptions).
- **Fee on enrolment page:** **₹14,999** one-time cohort fee (INR), payable through Cashfree only after acceptance. Seats activated manually, normally within one working day.
- **Published inclusions on `/enrol/`:** live programme sessions with working AI practitioners; one CERT+ assessment at the learner's level with one retake within 30 days; builder community access for the cohort; course library of 50+ lessons while enrolled; partner tool credits subject to availability at start; placement track with portfolio, resume and interview support and employer introductions where there is a fit.
- **Limits:** Not a job guarantee; not a government-recognised qualification. Tool credits subject to partner availability.
- **Refund inconsistency:** `/enrol/` currently says seven days from payment, no reason required, provided the final assessment has not been sat. `/refund-policy/` says a full refund within 7 days if no more than 20% of course content has been accessed, with requests between 7 and 30 days considered case-by-case and no refunds after 30 days. **This is a legal inconsistency and requires owner/legal confirmation before a single canonical policy is published.**

### 4.14 Careers (`/careers/` and five function pages)
- Published hiring structure: five functions (Inside Sales, Marketing, Revenue Operations, Human Resources, Accounts & Finance) with five levels each (Intern, Associate, Executive, Senior, Manager) = 25 role levels.
- Location: remote-first in India with a Hyderabad office (existing published statement; **Owner confirmation required** to keep as a commitment).
- Hiring process: application with evidence, scoped work sample, two conversations, decision target within 10 working days.
- **Owner confirmation required** on current open roles, compensation-band publication promise and internship/stipend specifics before they are made contractual.

### 4.15 Blog & guides (`/blog/`)
- **8 in-depth guides** across **7 topics**: Career News, AI at Work, AI Courses, Internships, Placement, AI Career, Interview.
- Guides cover AI placement programmes, AI internships, role-based certification vs generic courses, working with AI, reading a job description, AI tools in interviews, TCS NQT patterns, and reading layoff news.

### 4.16 Legal and policy pages
- Terms of Service, Privacy Policy, Refund Policy. Privacy Policy is written to India's Digital Personal Data Protection Act, 2023 (DPDP Act) and describes cookieless aggregate analytics, processors including Cashfree, retention periods and data rights.
- Legal content is legal copy; transformation may improve clarity and consistency but must not change legal meaning without owner/legal approval.

### 4.17 Legacy / low-quality surfaces identified in the codebase
- `public/cert-plus/` contains legacy pages cloned from another certification provider's site (brand name, testimonials, partner claims, staff profiles, events, news and blog articles). These are not TCC facts. They were never acceptable as public TCC content and are a brand, legal and SEO liability. The transformation removes or replaces them rather than rewriting them as if they were true.
- Several `cert-plus` generated pages state assessment/duration/price details that are not present in TCC's central verification policy. These are normalised or flagged.
- `/gigs/` currently publishes three testimonial quotes with little or no verifiable attribution.
- `/placement/` publishes a literal `[FEE_ANSWER]` placeholder.
- `/bootcamps/` is a redirect stub to `/cert-plus/`.
- `/about/` and `/contact/` were flagged in the earlier audit: a `/contact/` route exists now, while `/about/` does not. Founder/team facts remain unconfirmed.

---

## 5. How the products connect

```
DISCOVER            TCC Diagnostic · Prep+ · Roadmaps · Domains · Blog · Webinars · 100 Club
   ↓
LEARN               TCC CERT+ learning path · CERT+ short courses · TCC Learn · Roadmaps · Domains
   ↓
BUILD               Projects · CERT+ role artifacts · WorkSim (pilot) · 100 Club build sprints
   ↓
DEMONSTRATE         TCC CERT+ assessment · verifiable credential · portfolio
   ↓
PREPARE             Prep+ six tracks · company practice papers · mock tests · Diagnostic
   ↓
ADVANCE             TCC Placement Partner (eligible learners) · Gigs (paid project work)
   ↓
CONNECT             Employer introductions where there is a fit · builder community · 100 Club · alumni/community (not yet evidenced)
```

**Journey validation:** The seven-stage journey is broadly accurate as a *narrative map*, with three rules:

1. **Discovery products are not prerequisites for each other.** Prep+ is open practice; Diagnostic is free; Roadmaps, Domains and Blog are guides. A learner can start anywhere.
2. **Certification and placement are separate commercial products and separate eligibility gates.** Buying or completing Prep+ does not enrol a learner in CERT+. Completing CERT+ does not automatically enrol a learner in Placement Partner; Placement Partner has its own eligibility review.
3. **Paid work and job offers are conditional.** Gigs depend on matching and client briefs. Placement support depends on eligibility, portfolio readiness and employer decisions. No stage guarantees the next.

---

## 6. How TCC generates revenue

Confirmed or published revenue paths:

1. **TCC CERT+ credentials** — priced per certification (individual prices not consistently published; owner to confirm).
2. **Cohort programme enrolment** — ₹14,999 one-time fee on `/enrol/` after application acceptance, collected via Cashfree.
3. **TCC Placement Partner** — paid programme, fee not currently published (owner to confirm).
4. **TCC in-depth courses / cohort learning** — included in the cohort programme description; standalone pricing not confirmed.
5. **CERT+ for business / training partners / employers** — institutional conversations; pricing not published.
6. **Prep+** — currently published as included/open practice; no subscription price published.
7. **Gigs** — ₹0 for students to apply; whether TCC charges brands is not publicly stated.
8. **100 Club** — no published fee; partner perks depend on availability.

No revenue figure, margin, customer count or valuation is published. Do not create one.

---

## 7. What makes TCC different (credible differentiation)

These differentiators are supportable from published material:

1. **Role-based structure:** 70+ certifications mapped to 262 job roles across 32 industries and four levels, rather than one generic AI course.
2. **A connected pathway:** certification, interview practice and placement support are designed to sit on one journey.
3. **Published assessment standards:** the `/verify/` cluster publishes rubric weights, pass rule, assessment format, worked exemplars, publication rules for outcomes and a non-claims list.
4. **Radical transparency about what is not yet known:** no historical placement percentage is published because no cohort has completed a full cycle; partner marks have stated scope; test questions are original; outcome metrics have pre-committed definitions and thresholds.
5. **Practice volume and access:** Prep+ provides original worked practice across six tracks, including 71 company practice hubs and 213 timed papers.
6. **Applied outputs:** CERT+ levels and the cohort programme emphasise role artifacts, projects and judgement/trade-off explanations, not only multiple-choice recall.

What TCC should **not** claim as a differentiator without owner evidence: "world's best", "globally recognised", "accredited", "guaranteed placement", "highest package", "only platform", "official partner of [employer]" or named alumni outcomes.

---

## 8. What TCC can credibly promise

TCC can promise what it controls:

- A structured role-based certification catalogue with clear levels and public verification.
- Original practice material, timed papers and detailed explanations.
- A diagnostic users can sit before paying.
- A published rubric and transparent method for assessment.
- Clear statements of what is not claimed, and honest reporting rules for outcomes.
- A human response target (2 working days on contact/application pages; 10 working days on careers applications; these are published commitments and should be tracked as service standards).
- Placement *support* and eligibility criteria, without an employment guarantee.
- Subjective, content-quality commitments: clear explanations, practical workflows, explicit limits and no fake urgency.

TCC cannot credibly promise:
- A job, internship, offer letter, salary or placement rate.
- Government recognition or accreditation it does not hold.
- Partner endorsement, tool credits or discounts that depend on third-party availability.
- Exact outcomes from a cohort that has not yet completed.
- Refund terms beyond one confirmed canonical policy.

---

## 9. Evidence supporting claims (summary)

| Claim | Existing evidence in repo | Status |
|---|---|---|
| 70+ CERT+ credentials; 262 job roles; 32 industries; 4 levels | `data/industries.js`, `scripts/build-certs.js`, `public/certs-data.js` | **Verified in product data** |
| 3-year credential validity | `data/ai-answers.js`, site copy | **Published; owner confirmation recommended for consistency** |
| Public verification/credential records | `/verify/`, cert-plus generator, cert data | **Product design claim; need exact verification workflow/URL accuracy** |
| Prep+ counts: 10 topics, 5 languages, 4 DSA sets (19 problems), 5 MCQ sets (30 questions), 71 companies, 213 papers, 4 mock tests | `data/prep.js`, `data/companies-v3.js`, `public/prep+/` | **Verified in data/published pages** |
| Diagnostic: 15 questions, 15 minutes, section split 4/5/4/2 | `/diagnostic/`, `/verify/rubric/` | **Verified in site data** |
| Assessment rubric: 30/45/25 weights, 60 pass, no criterion <40%, blind review, 10% double-marked | `/verify/rubric/` | **Published policy; owner confirmation recommended** |
| Assessment formats and AI-tool rules | `/verify/exam/` | **Published policy; owner confirmation recommended** |
| 10,000 offer letters/year | `data/ai-answers.js`, homepage/placement copy | **Published goal, not guarantee; retain framing** |
| Outcomes not yet published because no cohort completed | `/outcomes/`, `/verify/stats/` | **Published current state; recheck when first cohort completes** |
| ₹14,999 cohort fee, Cashfree, 50 seats, 18 Jan 2027 | `/enrol/`, `data/cohorts.json` | **Published; owner confirmation required on cohort assumptions and fee** |
| Refund 7 days | `/enrol/`, `/refund-policy/`, `/verify/what-we-dont-claim/` | **Inconsistent between pages; owner/legal confirmation required** |
| Partner marks (Lovable, Emergent, OpenAI, Anthropic) | `/partners/` | **Published scope; Emergent scope & current status need owner confirmation** |
| Job roles/functions 5 × 5 = 25 | `/careers/` + generated function pages | **Published; owner confirmation required on active openings/terms** |
| Roadmaps: 100 | `/roadmaps/` + graph data | **Verified in data** |
| Blog: 8 guides, 7 topics | `scripts/blog-meta.cjs`, `/blog/` | **Verified in data** |
| Career outcomes, salaries, testimonials, alumni | None verified | **Do not publish** |
| Placement fee | none; placeholder only | **Owner confirmation required** |

---

## 10. Open questions requiring owner confirmation

These must be resolved or explicitly left neutral before launch:

1. **Refund policy:** single canonical wording reconciling `/refund-policy/` and `/enrol/`; exact 7-day/20% rule; case-by-case window; timeline for refunds.
2. **Founder and team facts:** whether to publish founder name/bio, instructors, assessors and governance members; the old `/cert-plus/board-member/` generated bodies are not supported by public evidence and should not present invented councils as established.
3. **Cohort assumptions:** confirm 18 Jan 2027 / 11 Jan 2027 / 50 seats and second cohort 12 Feb 2027, or switch to waitlist language.
4. **Pricing:** per-certification pricing, Placement Partner fee, standalone course fees, certification retake/renewal fees, and any partner/employer pricing.
5. **Partner scope:** confirm whether Emergent remains an active partner and whether scope lines for Lovable, OpenAI and Anthropic are current and approved.
6. **Placement Partner:** replace `[FEE_ANSWER]` with approved fee wording; confirm duration of support and exact eligibility checklist.
7. **Tool credits / partner benefits:** exact current credits/perks and availability conditions (remove unverified "$7,000" or equivalent).
8. **Certification assessment operations:** confirm proctoring, exam delivery, retake rules, result timelines and AI-tool rules match actual operations; remove unsupported claims from generated cert pages.
9. **Credential verification:** confirm live verification URL/workflow and sample credential policy.
10. **Testimonials and outcomes:** written consent and verifiable attribution for any testimonial; none can be published without both. First cohort outcome data later.
11. **Gigs status:** whether the programme is active or waitlist-only; fee model for brands; no invented testimonials.
12. **100 Club status:** active chapters, available tools/perks, application process.
13. **Careers:** which of the 25 levels are actively hiring; compensation-band commitment; internship terms.
14. **Domains pages:** confirm whether listed programmes/durations are actual TCC offerings; otherwise present as study guides.
15. **Legal pages:** confirm the "Last updated" dates and have counsel approve any wording changed for clarity.
16. **Trailing slash / canonical convention:** earlier audit flagged mixed canonical and sitemap forms; implementation should keep existing canonical URLs stable unless a redirect plan is approved.
17. **Legacy cert-plus routes:** approve redirect/removal plan for legacy clone pages that are not TCC content (testimonials, news, publications, old board profiles, old jobs and old blog articles).

---

## 11. Business model in one paragraph

TCC sells structured, role-based AI capability and career readiness. Learners can start free with diagnostic, practice and guidance tools, then pay for certification or cohort-based learning, and apply separately for placement support once they meet eligibility and portfolio criteria. Employers and training partners can engage TCC for role-based credential infrastructure. Trust is the core commercial asset: because TCC publishes assessment standards and refuses to publish unverifiable outcomes, every page must protect that discipline rather than slip into generic ed-tech hype.

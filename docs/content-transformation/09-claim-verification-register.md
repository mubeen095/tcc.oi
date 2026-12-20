# 09 — Claim Verification Register

**Purpose:** record every material factual claim that can appear on the TCC website, its source/status and whether it can be published now. Copy must not introduce a claim outside this register without owner approval and a register entry.

**Status legend**
- **VERIFIED** — present in TCC product data, repository generators, live published policy pages or confirmed in `PRODUCT.md`; publish as stated.
- **PUBLISHED — OWNER CONFIRM** — already published on the live site or configured in repository data, but flagged in `TCC_OWNER_APPROVAL_REQUIRED.md` or not independently evidenced in `PRODUCT.md`. Keep until owner/legal confirms or changes.
- **GOAL — NOT A GUARANTEE** — may be published only with goal framing.
- **DO NOT PUBLISH** — unsupported, contradicted or legacy clone content.

---

## 1. Company and identity

| ID | Claim | Status | Evidence / source | Publish rule |
|---|---|---|---|---|
| C-01 | Company name is The Coding Company (TCC) | VERIFIED | Site-wide, `PRODUCT.md` | Use "The Coding Company (TCC)" first mention |
| C-02 | TCC is an independent AI education and career-readiness company | VERIFIED | `PRODUCT.md`, site copy | "Independent" — not government affiliated |
| C-03 | TCC is based in Hyderabad, Telangana, India | PUBLISHED — OWNER CONFIRM | Site contact/legal, `PRODUCT.md` says Hyderabad HQ; owner register lists founder/team facts | Keep as published location; confirm office address before adding street details |
| C-04 | TCC is not a university, regulator or government-accredited institution | VERIFIED | Published on site | State explicitly near certification claims |
| C-05 | Founder / leadership names, bios, photos and mandates | DO NOT PUBLISH | `TCC_OWNER_APPROVAL_REQUIRED.md` flags founder/instructor/team unconfirmed; legacy boards were clone content | Publish only after owner provides verified bios and consent |
| C-06 | `hello@thecodingcompany.io`, `admissions@thecodingcompany.io`, `careers@thecodingcompany.io` | PUBLISHED — OWNER CONFIRM | Site contact/enrol/careers pages | Confirm monitored addresses before campaigns |
| C-07 | WhatsApp +91 91821 60152 and 10:00–19:00 IST | PUBLISHED — OWNER CONFIRM | `/contact/` | Confirm number/hours before publication |
| C-08 | Replies within two working days (contact/application/cohort) | PUBLISHED — OWNER CONFIRM | `/contact/`, `/become-a-member/` | Keep; track service level |
| C-09 | Careers decisions within 10 working days | PUBLISHED — OWNER CONFIRM | `/careers/` | Keep as target; qualify "aim to" |
| C-10 | "Global AI community", "1 billion learners", rankings | DO NOT PUBLISH | Legacy AI CERTs clone; unsupported | Remove from all generated/AI files |

---

## 2. TCC CERT+ credentials and assessment

| ID | Claim | Status | Evidence / source | Publish rule |
|---|---|---|---|---|
| C-11 | TCC CERT+ publishes **70+ role-based AI certifications** | VERIFIED | `data/industries.js`: 32 industries, 262 roles, four levels; public figure 70+ | State as **70+ role-based AI certifications across 262 role tracks** |
| C-12 | **262 validated job roles** across **32 industries** | VERIFIED | `data/industries.js`; `public/certs-data.js` | Use exactly; do not write "262 credentials" |
| C-13 | Four levels: Foundation, Practitioner, Strategist, Executive | VERIFIED | `data/industries.js`, `/verify/rubric/` | Always capitalise and order Foundation → Executive |
| C-14 | Credential validity is **3 years** | PUBLISHED — OWNER CONFIRM | `data/ai-answers.js`, certification copy | State 3 years; do not state renewal fees/process until confirmed |
| C-15 | Legacy "1-year validity / annual recertification" | DO NOT PUBLISH | Legacy AI CERTs clone, contradicts C-14 | Remove; renewal terms "confirmed separately" |
| C-16 | Assessment rubric: Applied knowledge 30%, Role artifact 45%, Judgement/trade-offs 25%; pass 60/100; no criterion <40% | PUBLISHED — OWNER CONFIRM | `/verify/rubric/` | Publish exact weights and pass rule; confirm operations |
| C-17 | Assessment formats and durations: Foundation 40 min (25 objective + short written); Practitioner 60 min (20 objective + artifact); Strategist 75 min (case + recorded defence); Executive 45 min (decision memo); one retake within 30 days; results within 5 working days for human-marked | PUBLISHED — OWNER CONFIRM | `/verify/exam/` | Publish per Verify pages; do not add proctoring or delivery claims not in policy |
| C-18 | AI tools allowed on Practitioner, Strategist, Executive with disclosure; Foundation closed-book | PUBLISHED — OWNER CONFIRM | `/verify/exam/` | State with disclosure requirement |
| C-19 | Blind marking; 10% double-marked; discrepancies >10 points resolved by third reviewer; rubric changes trigger re-marking | PUBLISHED — OWNER CONFIRM | `/verify/rubric/` | Publish as marking method; owner confirm operations |
| C-20 | "Online proctored exam" | DO NOT PUBLISH | Legacy template / not in central exam policy | Do not use |
| C-21 | Fixed study hours per credential (e.g., "5–6 hours", "8–12 hours") | DO NOT PUBLISH | Generated extras/templates; not verified | Either remove or label indicative "being reviewed"; owner confirm |
| C-22 | Specific certification prices / "Enrol now" | DO NOT PUBLISH | Not published in repo | Say pricing confirmed for chosen credential before enrolment |
| C-23 | Salary benchmarks on credential pages (INR/USD) | DO NOT PUBLISH | `data/ai-answers.js`/legacy template — no sourced ranges | Remove; never present as data |
| C-24 | Public verification of credentials exists / "100% verifiable credentials" | PUBLISHED — OWNER CONFIRM | Product design stated on site; verification workflow/URL not independently evidenced | Say "designed to be verifiable" / "verification design"; confirm live lookup before stating process details |
| C-25 | "Government recognised", "ISO/IEC 17024", "accredited" | DO NOT PUBLISH | Legacy clone; no evidence | State not a government licence or regulated qualification |
| C-26 | CERT+ is priced per certification, not one fee for all 70+ | PUBLISHED — OWNER CONFIRM | `PRODUCT.md`/`data/ai-answers.js` | State "priced per certification" without amount |
| C-27 | CERT+ tracks/roles are "validated" | VERIFIED (internal term) | `PRODUCT.md`, data | Use "262 validated job roles" as product descriptor |

---

## 3. Prep+ and Diagnostic

| ID | Claim | Status | Evidence / source | Publish rule |
|---|---|---|---|---|
| C-28 | Prep+ has 6 tracks: Aptitude, Programming, DSA, Technical MCQs, Company Patterns, Mock Tests | VERIFIED | `/prep+/`, `data/prep.js` | Publish |
| C-29 | **10** aptitude/reasoning topics, **5** programming languages, **19** DSA problems (4 sets), **30** technical MCQs (5 sets), **4** general mock tests | VERIFIED | `data/prep.js` counts | Publish exact; avoid "PROGRAMMING 6 languages" conflict |
| C-30 | **71 company practice hubs**, **213 timed practice papers** across three TCC editions | VERIFIED | `data/companies-v3.js`; `/prep+/` | Publish exact |
| C-31 | Practice questions/explanations are original TCC material, not leaked papers | VERIFIED | Data/copy; licensing rule | Publish |
| C-32 | Official company process, eligibility, salary and dates are marked "not published" until verified from official source | VERIFIED | `data/companies-v3.js` schema `not published` | Preserve on every company page |
| C-33 | Prep+ is open/included while preparing; no subscription price published | PUBLISHED — OWNER CONFIRM | `/prep+/` FAQ | Publish; confirm no paid tier is planned |
| C-34 | Diagnostic: 15 questions, 15 minutes, split Quant 4 / Reasoning 5 / Technical 4 / DI 2, instant scored report with explanations, no account/card/phone required | VERIFIED | `/diagnostic/`, `/verify/rubric/` | Publish exact |
| C-35 | Diagnostic bands: 13–15 Tier-1 ready; 10–12 Close; 6–9 Foundation needs structured work; 0–5 Start from mechanics | PUBLISHED — OWNER CONFIRM | `/verify/rubric/` | Publish; clarify bands indicate readiness for next 8 weeks of practice, not selection guarantee |
| C-36 | Diagnostic is "the same format most campus and fresher tests use" | RECOMMEND QUALIFY | Diagnostic copy | Soften to "modelled on sections commonly used in campus and fresher assessments" |

---

## 4. Placement Partner, Gigs, 100 Club

| ID | Claim | Status | Evidence / source | Publish rule |
|---|---|---|---|---|
| C-37 | Placement Partner is a placement-readiness programme for Indian college students and early-career candidates | PUBLISHED — OWNER CONFIRM | `/placement/`, `PRODUCT.md` | Publish; "Indian college students" eligibility |
| C-38 | Published goal: **10,000 offer letters per year** across TCC learner community | GOAL — NOT A GUARANTEE | `data/ai-answers.js`, `/placement/` | Always label a goal, never results/guarantee |
| C-39 | No cohort has completed a full cycle; no placement percentage/pass rate/package figure published | VERIFIED | `/outcomes/`, `/verify/stats/` | Publish as current state; update only when data meets rule |
| C-40 | Outcome publication rule / threshold of 30 responses, metric definitions (pass rate, completion, placement rate, median package, time-to-offer) | PUBLISHED — OWNER CONFIRM | `/verify/stats/`, `/outcomes/` | Keep definitions; confirm before first publication |
| C-41 | Placement Partner eligibility: Indian college students who completed a relevant TCC CERT+ certification or TCC in-depth course and meet portfolio-readiness criteria | PUBLISHED — OWNER CONFIRM | `/placement/` | Publish; confirm exact checklist/duration |
| C-42 | Placement Partner fee — `[FEE_ANSWER]` placeholder | DO NOT PUBLISH (placeholder) | `/placement/` FAQ | Replace with "Fees confirmed in writing after eligibility review and before payment." No amount until owner approves |
| C-43 | Placement support duration "while actively applying" / 1:1 mentor / "5 sectors" | PUBLISHED — OWNER CONFIRM | `/placement/` | Use neutral wording until confirmed; "1:1" only if confirmed |
| C-44 | Gigs: written scope before start, fixed pay amount/date upfront, human review of applications, ₹0 fee for students to apply | PUBLISHED — OWNER CONFIRM | `/gigs/` | Publish; confirm programme active status |
| C-45 | Gigs is onboarding its first cohort of freelancers and brands | PUBLISHED — OWNER CONFIRM | `/gigs/` | State honestly; no guaranteed gig volume/income |
| C-46 | Three student testimonials on `/gigs/` including "Priya · Engineering" | DO NOT PUBLISH | No attribution or consent evidence | Remove; replace with proof policy |
| C-47 | 100 Club: campus E-Cell toolkit, chapter playbook, sprint/demo formats, partner tools where available, application-based | PUBLISHED — OWNER CONFIRM | `/100-club/` | Publish; perks subject to partner terms/availability |
| C-48 | "$10 lakh / ₹10 lakh worth of tools", "$7,000 AI credits", "4+ tools in stack", "0% ceremony" counters | DO NOT PUBLISH | Unverified / removed earlier | Never reinstate without partner evidence |
| C-49 | 100 Club chapter levels/milestones Registered, Active, Builder, Flagship | UNVERIFIED (framework copy) | Existing page copy | Present as self-assessment framework only; no guaranteed benefits |

---

## 5. Enrolment, cohort, refunds

| ID | Claim | Status | Evidence / source | Publish rule |
|---|---|---|---|---|
| C-50 | Cohort fee **₹14,999** one-time (INR), paid via Cashfree after acceptance | PUBLISHED — OWNER CONFIRM | `/enrol/`, `PRODUCT.md` flags cohort assumptions | Display exact on `/enrol/`; preserve Cashfree link |
| C-51 | Next cohort 18 January 2027; applications close 11 January 2027; 50 seats; second cohort 12 February 2027 | PUBLISHED — OWNER CONFIRM | `data/cohorts.json`; owner register flags date/capacity assumptions | Render from data; owner confirm before promoting |
| C-52 | Enrolment flow: apply first, human review, seat activation manually normally within 1 working day after reference submission | PUBLISHED — OWNER CONFIRM | `/become-a-member/`, `/enrol/` | Publish; preserve functionality |
| C-53 | Inclusions: live sessions with working AI practitioners, one CERT+ assessment with one retake/30 days, builder community, 50+ lessons, partner tool credits subject to availability, placement track | PUBLISHED — OWNER CONFIRM | `/enrol/` | Owner confirm each inclusion; keep tool credits conditional |
| C-54 | Refund: 7-day full refund if ≤20% content accessed; 7–30 days case-by-case; none after 30 days | PUBLISHED — OWNER/LEGAL CONFIRM (canonical `/refund-policy/`) | `/refund-policy/` | Keep as governing policy; link from other pages |
| C-55 | Refund: "7 days, no reason required, if final assessment not sat" | CONFLICTS — DO NOT REPEAT | `/enrol/` currently | Remove standalone promise; align with canonical policy after legal sign-off |
| C-56 | Refund: "Seven days, in writing" on non-claims page | CONFLICTS — DO NOT REPEAT | `/verify/what-we-dont-claim/` | Replace with link to Refund Policy |
| C-57 | "Not a job guarantee" / "not a government-recognised qualification" | VERIFIED | Site-wide | Keep on programme pages |
| C-58 | "Cohort programme is online" | NOT CONFIRMED | — | Do not add delivery-mode specifics unless confirmed |

---

## 6. Partners and tooling

| ID | Claim | Status | Evidence / source | Publish rule |
|---|---|---|---|---|
| C-59 | Partner marks currently published: **Lovable** (Official Solutions Partner), **Emergent** (Solutions Partner), **OpenAI** (Affiliate Partner), **Anthropic/Claude** (Affiliate Partner) | PUBLISHED — OWNER CONFIRM | `/partners/`; `PRODUCT.md` confirms only 3 (Lovable, OpenAI, Anthropic) and flags Emergent | Keep table with exact scopes; owner confirm Emergent and current scope lines |
| C-60 | Partner marks do not accredit TCC assessments, guarantee outcomes or imply endorsement | VERIFIED policy | `/partners/` | State on homepage, partners page and relevant pages |
| C-61 | "$7,000 AI credits", tool credit amounts | DO NOT PUBLISH | No approved benefit schedule | Say partner benefits/credits depend on terms and availability |
| C-62 | Microsoft partnership / "vendor-microsoft" / "authorized training partners" / global partner logos / ISO 17024 | DO NOT PUBLISH | Legacy clone claims | Remove; retained routes state TCC has no such claim |
| C-63 | AICT Authorized AI Trainer programme, military & veterans pathway, mobile app, integrations, token/blockchain standard | NOT VERIFIED AS LIVE PRODUCTS | Extras generator copy not in `PRODUCT.md` | Reframe as planned/information pages or simplify; no invented benefits, fees, recognition or app downloads |
| C-64 | ROI calculator outputs are estimates, not forecasts | VERIFIED (tool caveat) | `/cert-plus/roi/` | Keep calculator; label assumptions clearly |
| C-65 | AI Score tool is a planning self-assessment, not a psychometric test or certification | VERIFIED (appropriate framing) | `/cert-plus/ai-score/` | State clearly |

---

## 7. Careers, editorial, legal, machine-readable

| ID | Claim | Status | Evidence / source | Publish rule |
|---|---|---|---|---|
| C-66 | 5 functions (Inside Sales, Marketing, Revenue Operations, Human Resources, Accounts & Finance) × 5 levels (Intern, Associate, Executive, Senior, Manager) = 25 levels | PUBLISHED — OWNER CONFIRM | `/careers/` + generator | Publish as role levels, not necessarily active vacancies |
| C-67 | Remote-first in India with Hyderabad office | PUBLISHED — OWNER CONFIRM | `/careers/` | Confirm before restating as policy |
| C-68 | Compensation bands shared before first interview; internships paid stipend + 6-month scope; 10-day decision target | PUBLISHED — OWNER CONFIRM | `/careers/` | Confirm before retaining as commitments |
| C-69 | Roadmaps: **100 TCC-authored interactive study roadmaps** | VERIFIED | `/roadmaps/` + `roadmap-graphs` data | Publish; progress stored in browser; not accredited courses |
| C-70 | Blog: **8 in-depth guides across 7 topics** | VERIFIED | `scripts/blog-meta.cjs` | Publish; keep article URLs |
| C-71 | Domains: **68 guide pages** (13 domains + programme subpages) | VERIFIED (count) | `/domains/` files | Present as planning guides; course durations/programmes not confirmed live offerings (owner confirm) |
| C-72 | Course durations / programme promises on Domains pages (e.g., 16 weeks) | DO NOT PUBLISH AS FACT | Not verified as current TCC offerings | Label indicative study plans; owner confirm actual offerings |
| C-73 | Webinar schedule, speakers, recordings | DO NOT PUBLISH | None in repo | Landing page says details appear when scheduled |
| C-74 | Legal "Last updated" dates (Terms/Privacy/Refund) | OWNER/LEGAL CONFIRM | Repo shows differing dates (April 2026 vs 13 Nov 2026) | Align dates only with owner/legal approval; do not alter rights retroactively |
| C-75 | Cashfree as payment processor | VERIFIED (published) | `/enrol/`, Privacy Policy | Keep |
| C-76 | DPDP Act 2023 alignment | PUBLISHED — LEGAL CONFIRM | Privacy Policy | Keep legal text; legal review recommended |
| C-77 | Company/organisation entity counts, revenue, customer numbers, valuation | DO NOT PUBLISH | None in repo | Never invent |
| C-78 | Testimonials, alumni stories, employer logos, ratings, rankings | DO NOT PUBLISH without written consent + verifiable attribution | None verified | Use honest proof policy until real evidence exists |

---

## 8. Legacy clone content to purge (never migrate)

| Legacy claim / content | Source | Action |
|---|---|---|
| AI CERTs® brand, "Empower with AI Certifications", 1 billion learners | `public/cert-plus/**` legacy clone | Delete/rewrite |
| Named board members from another organisation (Russell Sarder, David Fremed, Ben Watson, etc.) | `/cert-plus/our-team/`, `/cert-plus/board-member/*` legacy | Delete; do not republish names as TCC staff |
| Testimonials from named individuals with photos | `/cert-plus/testimonials/` legacy | Delete; replace with feedback policy |
| Partner logos and "Authorized Training Partner" network claims | `/cert-plus/authorized-*`, partner pages legacy | Replace with accurate partner scope page |
| Microsoft vendor badge / "AI CERTs labs" clone claims | `/cert-plus/vendor-microsoft/` legacy | Replace with honest tooling/disclosure page |
| News, press releases, publications, events, case studies with another company's claims | `/cert-plus/news/*`, `publication/*`, `press-release/`, `events/`, `case-studies/*` legacy | Replace retained top-level routes with TCC-owned honest pages; delete rest |
| Security/blockchain/etc. old certification pages with 1-year validity, proctored exams, fees | `public/cert-plus/certifications/<legacy-slug>/` | Delete outside 12-domain generated catalogue |
| Old `/cert-plus/blog/**` articles | 427 files | Delete (not TCC content) |

---

## 9. Sign-off checklist for owner

Before launch (or before promoting the affected pages), the owner/legal team must confirm:

- [ ] Founder/team/governance publication policy and any names to publish
- [ ] REFUND POLICY canonical wording and alignment across `/refund-policy/`, `/enrol/`, `/verify/what-we-dont-claim/`
- [ ] Cohort dates/capacity (18 Jan 2027, 11 Jan deadline, 50 seats, 12 Feb 2027) and cohort inclusions
- [ ] Placement Partner fee wording (replacing `[FEE_ANSWER]`), support duration and eligibility checklist
- [ ] CERT+ per-credential pricing approach and whether to publish renewal/retake fees
- [ ] Assessment operations confirm: exam delivery, proctoring, retake, result timelines, verification workflow
- [ ] Partner list: Emergent status, exact scope lines for Lovable/OpenAI/Anthropic, available tool credits
- [ ] Gigs programme status (onboarding/active), brand fee model
- [ ] 100 Club status, partner perks, chapter application process
- [ ] Careers: active vacancies vs general applications, compensation band commitment, internship terms
- [ ] Domains pages: whether listed programmes/durations are live offerings
- [ ] Legal last-updated dates and approval of any clarity edits
- [ ] Legacy `/cert-plus` route retention/redirect map approval

**Owner confirmation status at time of transformation:** none of the above items had been confirmed in `TCC_OWNER_APPROVAL_REQUIRED.md`; the site therefore uses neutral/conditional wording for each and flags the item in this register.

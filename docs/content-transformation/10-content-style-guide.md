# 10 — Content Style Guide

**Applies to:** every public page, generated template, form microcopy, email-facing copy, metadata, JSON-LD and machine-readable file for The Coding Company (TCC).

---

## 1. Voice and tone

**Voice:** Intelligent, assured, practical, candid, human.
**Tone:** Calm, direct and specific. Executive clarity in plain English. We respect the reader's time and intelligence.

We write like an experienced operator explaining a decision to a smart colleague:

- Start with the point.
- Give the reason or mechanism next.
- State the condition or limit before the call to action.
- Stop when the point is made.

### Tone dials

| Dimension | Aim for | Avoid |
|---|---|---|
| Confidence | Evidence-led, specific | Superlatives, hype, aggressive selling |
| Clarity | Short sentences, concrete nouns | Jargon, buzzwords, abstract slogans |
| Candour | Plain limits, prices, conditions | Hidden caveats, misleading omission |
| Energy | Practical, builder-focused | Juvenile slang, profanity, all-caps |
| Warmth | Direct and human | Corporate coldness or false familiarity |

### Audience calibration

| Audience | Tone adjustment |
|---|---|
| Students / freshers | Clear, encouraging, practical; explain the "why"; never patronising or slang-heavy |
| Early-career professionals | Peer-to-peer, capability-focused, concrete |
| Working professionals | Respect expertise; start from work, not tools |
| Managers / executives | Concise, governance/value-focused, no hype or fake ROI |
| Developers | Technical precision; systems, trade-offs, failure modes |
| Campus E-Cells | Energetic but professional; build-first, no profanity |
| Employers / partners | Precise, scope-driven, evidence-led |

---

## 2. Language and spelling (Indian English)

- Use Indian/British spelling: **programme, organisation, recognise, prioritise, analyse, centre, behaviour, licence** (noun), **practise** (verb), **practising**.
- Use **₹** with Indian digit grouping: `₹14,999`, `₹0`, `₹1,00,000`. State currency once: "₹14,999 (INR)".
- Use **lakh** and **crore** only where natural; use **LPA** for annual packages and always label estimates/benchmarks as such (and avoid unverified salary data altogether).
- Dates: `18 January 2027` in body copy; `18 Jan 2027` only in compact UI chips. Time zone `IST`.
- Use **TCC** after first mention of "The Coding Company (TCC)".
- Use **email**, **online**, **website** (one word), **login** (noun) / **log in** (verb).
- Use sentence case for headings and buttons. Title Case only where the existing visual component requires it.

---

## 3. Product names and terminology

| Use | Do not use |
|---|---|
| The Coding Company (TCC) | "thecodingcompany" in editorial copy; "The Coding Company™" |
| TCC CERT+ / CERT+ | CERT Plus, Cert+, CERT+ certifications loosely |
| TCC Placement Partner / Placement Partner | Placement Program, Job Placement, "placement guarantee" |
| Prep+ | Prep Plus, Practice+, "Prep+ placement" |
| 100 Club | The 100 Club™, "100 club" lowercase |
| TCC Diagnostic | "AI Score" as primary name (legacy route may remain); "CERT+ AI Score" |
| WorkSim (pilot) | WorkSim Pro, WorkSim certification |
| TCC Learn | LMS, Learning Management System |
| Gigs / TCC Gigs | Gigs program, freelance marketplace |
| TCC Verify / Verify | Verification Authority |
| TCC Outcomes / Outcomes | Placement report, results page |
| Foundation, Practitioner, Strategist, Executive | foundation level, practitioner tier (lowercase) |
| role-based credential | role certificate, micro-certification, nano-degree |
| 262 validated job roles · 70+ certifications | "262 credentials", "500+ courses", "thousands of certifications" |
| role artifact | "capstone project" only when describing a course; artifacts are assessed outputs |
| published rubric | scoring criteria, marking scheme (use "marking rubric" sparingly) |

---

## 4. Headlines, headings and body

### Headlines

- Lead with the outcome or task. A headline should make sense without the subhead.
- One idea per headline. Use a qualifier after a full stop where useful: "Clear the round. Then the next one."
- No abstractions such as "Your Unfair Advantage" on transactional pages unless the subhead immediately grounds it.
- Avoid puns that hide meaning, all-caps, and exclamation marks.

### Headings hierarchy

- One `<h1>` per page, containing the primary subject.
- `<h2>` for major sections; sentence case, scannable.
- `<h3>` for cards, FAQs and subsections.
- Never skip heading levels for visual sizing (use CSS classes, not heading tags).

### Paragraphs

- 1–3 sentences per paragraph in UI; 4 lines maximum on desktop.
- Open with the conclusion. Use active voice.
- Replace vague adjectives with numbers, mechanisms or examples.

### Lists and steps

- Use numbered steps for sequential processes (Apply → Review → Decision).
- Use bullets for genuinely parallel items; do not turn prose into bullets when the items are not parallel.
- Start each item with a verb or a concrete noun; keep items grammatical in parallel.

### CTAs

- Use specific verbs and nouns: "Take the 15-minute diagnostic", "Find your certification", "Open the six tracks", "Apply for the toolkit", "Pay ₹14,999 securely".
- Avoid "Click here", "Learn more", "Get started", bare "→" or "Open".
- One primary CTA per section. Secondary CTA only if it serves a different intent.

---

## 5. Evidence, numbers and claims

1. **Every number has an owner and a source.** Use only numbers in `09-claim-verification-register.md`.
2. **Standard counts:** 70+ certifications; 262 validated job roles; 32 industries; 4 levels; 3-year validity; 71 company practice hubs; 213 timed papers; 10 aptitude topics; 5 languages; 19 DSA problems; 30 technical MCQs; 4 mock tests; 100 roadmaps; 8 guides / 7 topics; 15-question diagnostic.
3. **Goals are labelled goals.** "Our published goal is 10,000 offer letters per year" — never "we place 10,000 students".
4. **No invented evidence.** No testimonials, ratings, logos, salary figures, placement percentages, partner endorsements, accreditations or founding stories without written approval.
5. **Explain the boundary next to the benefit.** If a credential is not a government qualification, say so on the same page; if support is not a job guarantee, say so near the CTA.
6. **Pricing:** publish only approved prices. If not yet published, say "Fees are confirmed in writing before payment" — never "affordable", "starting from" or a placeholder.
7. **Company names:** mention only for practice/identification, with the independence disclaimer. Never imply endorsement, affiliation or official partnership.
8. **Third-party content:** do not copy, paraphrase or present another provider's claims, staff, testimonials, logos or articles as TCC's.

---

## 6. Disclaimers (use the standard wording)

**Certification (short)**
> TCC CERT+ is an industry credential issued by The Coding Company. It is not a government licence or a regulated professional qualification.

**Placement (short)**
> TCC Placement Partner provides preparation and employer connections. It is not a job guarantee, and hiring decisions belong to employers. TCC's published goal is 10,000 offer letters per year across its learner community; it is a goal, not a promise.

**Employer names**
> All company names and marks are the property of their respective owners. TCC is an independent education company and is not affiliated with, endorsed by or sponsored by any employer named on this site. Employer process details are published as practice context and are marked "not published" where no official source has been verified.

**Outcomes**
> TCC publishes outcome metrics only when its fixed publication rule is met. No cohort has completed a full cycle yet, so no pass rate, placement rate or package figure is currently published.

**Partner scope**
> Partner marks state a specific relationship scope. They do not accredit TCC assessments, guarantee outcomes or imply endorsement.

**Refunds**
> Refund eligibility, process and timelines are governed by the TCC Refund Policy. Read it before you pay.

Keep disclaimers readable: standard body size, not hidden in collapsed accordions, never in contrast below accessibility requirements.

---

## 7. FAQ writing rules

- Write the question the reader actually types: "Is Prep+ free?", "Do I need a coding background?", "Does TCC guarantee a job?"
- Answer in the first sentence, then add context.
- Put conditions before benefits.
- 40–120 words per answer; one paragraph plus optional short list.
- Never use an FAQ to hide a term that belongs in the main body.
- Link to the relevant policy/product page instead of repeating long legal text.

---

## 8. Metadata, links and alt text

- **Title:** 50–60 characters, unique, primary keyword + brand. No emoji, all caps or clickbait.
- **Meta description:** 140–160 characters, active voice, concrete benefit + boundary. No quotation marks that break attributes.
- **URLs:** stable, lowercase, hyphenated; preserve existing routes. Do not add tracking parameters to internal links.
- **Link text:** descriptive: "read the marking rubric", "TCS practice papers", "compare the four levels". Do not use "here" or bare arrows as the only text.
- **Alt text:** describe the content/purpose for informative images; empty `alt=""` for decorative marks/icons. Do not start with "image of".
- **Buttons:** 2–6 words, verb-first, sentence case.

---

## 9. Forms and microcopy

- Label fields plainly; keep required indicators consistent.
- Helper text explains why a field is needed when it is not obvious.
- Button labels state the action ("Submit application", "Send my plan", "Pay ₹14,999 securely").
- Error copy: say what happened and what to do next; never blame the user.
- Success copy: confirm what was received, what happens next and the expected timeline.
- Privacy microcopy: "By submitting, you agree to our Privacy Policy. We use your details only to respond to this request."
- Never promise "no sales call" unless operationally true.

---

## 10. Words and phrases: use vs avoid

### Avoid

- Hype: unlock, unleash, revolutionise, game-changer, cutting-edge, world-class, best-in-class, next-gen, supercharge, 10x, future-proof, stay ahead of the curve, crush it.
- False certainty: guaranteed, 100% placement, job-ready in 30 days, assured package, highest package, proven system, risk-free.
- Unverified status: accredited, government-recognised, ISO-certified, official partner (without scope).
- Slang/profanity: no-bullshit, LARPing, scary, pizza money, hustle, rockstar, ninja, "CLAIM IT".
- Fake urgency: countdown timers, "only X seats left" (unless real-time truthful), "price expires tonight", "last chance".
- Placeholders: `[FEE_ANSWER]`, `TBD`, `Lorem`, `undefined`, `NaN`.

### Prefer

| Instead of | Write |
|---|---|
| Unlock your potential | Learn the skills your next role asks for |
| Guaranteed placement | Placement support; hiring decisions belong to employers |
| World-class curriculum | Role-based curriculum assessed against a published rubric |
| Get certified in 30 days | Choose your level; prepare and sit the assessment |
| Free course | Open practice; no Prep+ subscription price published |
| Job-ready | Prepare for the work and the interview |
| We are the best | Here is what is included and how to check it |
| Students love us | (omit until verified, consented evidence exists) |

---

## 11. Components and formatting standards

- **Stats:** always pair a number with a label and source context (e.g., "213 timed practice papers"). Do not show "0" counters as marketing.
- **Cards:** kicker (optional, short) → title → one-sentence explanation → descriptive link.
- **Tables:** header row; short cells; avoid tables for prose on mobile.
- **Callouts:** one key boundary or tip; do not stack multiple callouts consecutively.
- **Accordions:** use for FAQs or modules, not to hide pricing, eligibility or disclaimers.
- **Breadcrumbs:** Home / Section / Page, matching URL path.
- **Numbers in UI chips:** use comma-grouped numerals; avoid all-caps labels longer than two words.

---

## 12. Accessibility and inclusive language

- Write descriptive link text out of context.
- Do not use colour alone to convey meaning ("green" link) — say "available", "open", "closed".
- Expand acronyms on first use on a page (artificial intelligence (AI), large language model (LLM), data interpretation (DI)).
- Use gender-neutral language and examples across roles.
- Avoid ability-based metaphors ("blind spot" as a label in UI; in assessment methodology, "blind marking" is the established technical term and may remain).
- Keep reading level clear: short sentences, common words; explain technical terms for non-technical roles.

---

## 13. Legal and policy copy

- Keep the published legal meaning; clarity edits only.
- Never move rights, refund windows or liability terms without owner/legal approval.
- Use one canonical refund policy. Other pages link to it rather than restating a summary that could conflict.
- Keep the "Last updated" date accurate after any approved change.

---

## 14. Content QA checklist (run before publishing any page)

- [ ] States who the page is for within the first two lines.
- [ ] H1 is concrete; heading order H1 → H2 → H3 is valid.
- [ ] Every claim matches the claim verification register; no new unverified number, price, duration, testimonial, logo or partner.
- [ ] Price/eligibility/refund conditions are accurate and linked to the governing page.
- [ ] Product counts consistent (70+ certifications / 262 roles / 32 industries / 4 levels).
- [ ] No legacy AI CERTs/AICERTs text, no placeholders, no unverified staff/boards/testimonials.
- [ ] CTAs have descriptive labels and working destinations; primary action obvious.
- [ ] At least one internal link to a related product and one trust/verification link.
- [ ] Meta title and description unique and within length.
- [ ] Images have appropriate alt text; charts/tables have text alternatives.
- [ ] Indian English spelling and INR formatting.
- [ ] Disclaimers present where required and visible (not hidden).
- [ ] Mobile layout intact; no overflow introduced by copy.
- [ ] Forms, payment links and app scripts unchanged and functional.

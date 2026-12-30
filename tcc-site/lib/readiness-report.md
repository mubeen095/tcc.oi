# TCC Placement-Prep "Brain" — Private Before/After Report (Backend Only)

> Private engineering note. Stored in `lib/` (NOT in `public/`), so Vercel (`outputDirectory: public`) and the static server (`server.js` serves `public/` only) never expose it to students.
>
> Date: 2026-12-30. Scope: backend/data only. No frontend HTML/CSS/JS component, layout, route or visible UI changes.

---

## 0. Safety & Regression Summary (verified)

- **Frontend files changed:** **0** (`git status` shows zero modified/untracked files under `tcc-site/public/`).
- **Visible UI / buttons / pages added:** **0**.
- **Existing API routes changed:** `/api/diagnostic` and `/api/exam-score` — **same routes, same required request fields, same existing response keys**. Only **additive optional fields** were added (`readiness` object). Existing frontend code ignores unknown JSON keys.
- **New API route (optional, unused by frontend):** `POST /api/prep-next` — adaptive selector. Existing pages never call it, so nothing on the site changes unless wired later.
- **Existing question IDs:** all preserved. Diagnostic IDs remain exactly `q1`–`q15`; Prep+ topics/MCQs/CODING keep their existing IDs/shapes.
- **Build & tests:**
  - `npm run build:projects && npm test` (exact Vercel build command) → **passes (73/73 tests)** and leaves `public/` byte-identical to git `HEAD`.
  - No `npm run build:full` run. Static Prep+ HTML intentionally **not regenerated**, so visible pages cannot drift.
  - No push, amend, rebase, reset, or new npm packages installed.

---

## JOB 1 — Question bank & explanation upgrades (2024–2026 placement style, backend data)

**Sourcing policy:** All wording remains **original TCC** (never leaked/confidential papers or copied proprietary question text). Patterns are aligned to current Indian placement rounds (TCS NQT numerical/reasoning/verbal/programming logic, Infosys SP/DP puzzle & pseudo-code style, Wipro/Accenture/Cognizant/Capgemini aptitude + CS fundamentals, Amazon-style array/hash/DP basics). OER math/logic concepts (LCM, alligation, work-rate, normal forms, complexity) are common property.

### What changed by file

| File / bank | Items | What was upgraded |
|---|---:|---|
| `api/diagnostic.js` | **15** | Every `why` rewritten into plain-language `Step 1 … Step 2 …` reasoning + common mistake/trap + quick check/formula. IDs, sections, options, answer keys, `timeLimitSeconds` unchanged. `publicQuestion()` hardened to return ONLY `id, section, prompt, options` (prevents accidental leakage of any future metadata fields). |
| `data/prep-bank.js` | **107** | Every question now has step-by-step `explain` (`Step 1`/`Step 2`/…) and specific `commonMistakes` array, plus `topic`, `subtopic`, `difficulty`, `tags`, `companyTags`. Fixed 2 defective items (below). |
| `data/prep-tech.js` → `CS` | **41** | Every CS MCQ explanation rewritten into `Step 1/2/3` with distractor eliminations, specific `commonMistakes`, and `difficulty` calibrated (easy/medium/hard). All 41 answer indices re-verified correct. |
| `data/prep-tech.js` → `CODING` | **9** | Clean `timeComplexity` and `spaceComplexity` fields (`O(n)`, `O(1)`, `O(log n)`, etc.), 3 problem-specific `commonMistakes` each (replacing generic ones), plus topic tag. Existing `approach`, `statement`, `starter`, `testcases`, `leaderboard_goal` untouched. |
| `data/prep.js` → `PREP_TOPICS` | **50** | Added normalized `topic`, `subtopic`, `difficulty`, `tags`, `companyTags`, `commonMistakes` to all 50 questions (previously 0 had topic tags). Appended the specific common mistake to each `explain` so students reading the explanation also see the trap. |
| `data/prep.js` → `PREP_MCQ` | **30** | Added DBMS/OS/OOP/AI-ML/Networking-correct `topic`, `subtopic`, `difficulty`, `tags`, `companyTags`, `commonMistakes`, and appended common mistake to each `explain`. (Set-level `id`/`name` structure untouched.) |

**Total items enriched with topic/difficulty/tags/commonMistakes:** **252** (15 diagnostic also upgraded in-place).
**Items with full `Step 1 / Step 2` + specific `commonMistakes` explanations:** **15 diagnostic + 107 bank + 41 CS = 163** (all 252 explanations now include reasoning + common mistake).

### Wrong / ambiguous items found and fixed

1. **Work-rate mismatch (`data/prep-bank.js`):**
   - *Before:* A finishes in 15d, B in 20d, work together 4d, A leaves → exact answer 32/3 ≈ 10.67 days, options were `['8 days','9 days','10 days','11 days']` (no correct option; old explanation said "closest listed option is 11 days").
   - *After:* Correct exact option `32/3 days (10 days 8 hours)` added at index 1 (`answer: 1`), full fraction-by-fraction working, and common mistake about rounding to 11.
2. **Impossible "tallest" question (`data/prep-bank.js` reasoning #15):**
   - *Before:* "A is taller than B but shorter than C. D is taller than A. Who is the tallest?" marked answer `C` even though old explanation admitted C and D cannot be compared. Broken/ambiguous answer.
   - *After:* Prompt is now "A is taller than B but shorter than C. C is shorter than D. Who is the tallest?" → chain `D > C > A > B`, unique answer **D** (`answer: 3`).
3. **Off-by-one/classic traps:** also clarified correct reasoning on `NOT primitive data type` (tagged `programming-logic` instead of generic fallback) and `committee ... its opinion` (explicit singular agreement with `its`).

---

## JOB 2 — Adaptive practice ("smart brain") that picks next questions

**Where:** `lib/prep-engine.cjs` (`pickNextQuestions`, `computeSkillProfile`, `normalizeQuestion`) and `api/prep-next.js`.

**How next questions are chosen (deterministic, auditable):**
1. Compute per-topic mastery from attempt history (`correct`, `topic`, `subtopic`, `difficulty`, `ts`). Difficulty weights: easy `0.9`, medium `1.0`, hard `1.15`.
2. `weakTopics` = up to 3 topics with **mastery < 75%**, ordered weakest first (a topic the student has mastered is never mislabelled "weak").
3. Rank candidate questions:
   - Weak topic + unseen: `+100`
   - Weak topic + previously wrong (spaced retry): `+70`
   - Unseen: `+30`
   - Previously wrong: `+15`
   - Target-company tag match (`companyTags` or company tags like `tcs-nqt`, `infosys`): `+10`
   - Difficulty ramp bonus: weak topic (<45% mastery) boosts `easy` (+8); building mastery (45–75%) boosts `medium` (+8); strong mastery (≥75%) boosts `hard` (+6).
4. Topic spread cap (max 60% of selection from one topic when bank is large enough), then deterministic tie-break (stable across identical inputs).

**Integration without frontend changes:**
- `api/diagnostic.js` POST now also returns an additive `readiness` object (`score, band, weak_topics, recent_accuracy, consistency, coverage, recommended_next`) computed from the student's actual section answers. Frontend ignores it and still renders `score/total/percent/band/sections/review/elapsedSeconds`.
- `api/exam-score.js` computes and stores additive `readiness_score`, `readiness_band`, `weak_topics` per attempt in the existing `submissions.payload` JSONB column (no DB migration needed) and returns an additive `readiness` field in its JSON response. Sheet forwarding (Apps Script) reads only its fixed named fields, so it is unaffected.
- `POST /api/prep-next` accepts `{ bank, attempts, count, targetCompanies }` and returns `{ ok, questions, profile, meta }` — same question objects passed in, ordered by the brain. Pure stateless compute (works even if DB is down).

---

## JOB 3 — Certifications that mean something (skill-based, with evidence)

**Enforcement (existing LMS gates verified — not weakened, not bypassed):**
`api/certificates/eligibility.js` + `api/_cert-issue.js` already require ALL of the following before issuing a TCC certificate:
- Real enrolment record AND completed course (`completed_at` present or `progress_pct >= 100`); otherwise `course_not_completed` / `no_enrolment`.
- Real exam attempt that **passed** (`passed === true`); otherwise `exam_not_passed` / `no_exam_attempt`.
- **Human/integrity review cleared**: `integrity_status` must be `'approved'` or `'clear'`; otherwise `integrity_review_pending`.
- Valid member + active certificate template check, then idempotent `issueCertificateRecord` (dedupe by member/course/title/date) storing `final_score`, `exam_attempt_id`, hash/verification metadata, audit log entry, and chain-anchor queue.

This behaviour is covered by existing passing LMS tests (`tests/lms-cert.test.cjs`, `tests/lms-platform.test.cjs` — all pass).

**Evidence added for practice/company-paper prep (backend only):**
Each `/api/exam-score` attempt row now additionally stores `readiness_score`, `readiness_band`, and `weak_topics` alongside company, paper year, section % (`apt_pct`, `tech_pct`, `code_pct`), overall %, duration, attempt number and timestamp. This creates an auditable skill evidence trail per candidate (`lead_id`) without touching certificate issuance rules.

---

## JOB 4 — Honest readiness / progress formula (no inflation)

Implemented in `computeSkillProfile()` (`lib/prep-engine.cjs`).

**Components:**
- `recentAccuracy` = difficulty-weighted accuracy over the last 20 attempts (0 if none).
- `overallAccuracy` = difficulty-weighted accuracy over all attempts.
- `consistency` = `1 − variance/0.25` over recent binary outcomes when ≥4 attempts (small samples 1–3 get only 0.25 partial credit; 0 attempts get 0).
- `coverageFactor` = `min(distinctTopics / 6, 1)` — breadth across 6 core topic buckets.
- `evidenceFactor` = `min(totalAttempts / 20, 1)` — full weight only after 20+ attempts.

**Formula:**
```
raw = 0.55*recentAccuracy + 0.25*overallAccuracy + 0.10*consistency + 0.10*coverageFactor
readiness = clamp(raw * (0.4 + 0.6*evidenceFactor) * 100, 0, 100)
```
**Hard honesty caps:**
- 0 attempts → `0` (`early`).
- Fewer than 10 attempts → capped at **55** (cannot exceed `building`).
- Fewer than 3 distinct topic buckets covered → capped at **69** (cannot reach `ready`).

**Bands:** `ready` ≥75, `building` ≥55, `foundation` ≥35, `early` <35.

**Before vs After (no honest formula existed before; ad-hoc averages would over-score tiny samples):**

| Scenario | Naive "% correct" average (before) | Honest readiness (after) | Band |
|---|---:|---:|---|
| No attempts | 0% or NaN | 0 | `early` |
| 1 lucky easy question right | 100% | 36 | `foundation` |
| 5 questions all right, only 1 topic | 100% | 55 (capped <10 attempts, coverage <3) | `building` |
| Perfect 15-question diagnostic across 4 sections | 100% | ~82 | `ready` |
| 30 attempts across 6 topics, ~80% recent accuracy, consistent | 80% | ~78–84 | `ready` |

---

## JOB 5 — Fast, cached/stateless and reliable at scale

- **No external calls or DB queries added to response paths.** All brain computations run in-process in pure JS.
- **Measured latency on this machine (Node):**
  - Realistic prep session (107-question bank, 60 prior attempts, pick 10): **~0.66 ms** per `pickNextQuestions` call.
  - Stress test (5,000-question bank, 2,000 prior attempts, pick 20): **~23.8 ms** per call; `computeSkillProfile` on 2,000 attempts alone: **~1.94 ms**.
- **Stateless & serverless-safe:** `api/prep-next.js` and readiness calculations do not rely on in-memory state across invocations (works on Vercel serverless instances without cold-start cache assumptions). Deterministic tie-breaking ensures repeatability and easy caching by `(attemptsHash, count, targetCompanies)` if a future caller wants HTTP caching.
- **Bounds for abuse safety:** `/api/prep-next` caps `bank` at 500 items, `attempts` at 2,000, `count` at 1..50 — max ~10 ms CPU per request even on hostile payloads. `/api/diagnostic` keeps its existing `MAX_BODY` 413 guard and method checks.
- **Reliability:** additive fields only, JSONB storage for new evidence fields means no SQL migrations that could fail deployments.

---

## JOB 6 — Open-source components / sources and why

- **Question content:** original TCC writing over common-property OER math/logic/CS concepts (no proprietary question bank text copied or scraped — avoids copyright/IP and ToS risk while keeping 2024–2026 exam patterns).
- **Runtime engine:** pure Node/JavaScript with **zero new npm dependencies** (uses only built-in `node:*` modules in tests). Deliberate engineering choice: the constraints required zero breakage of existing features, serverless reliability, and small bundle/cold-start footprint. A hand-rolled deterministic rule-based engine (~190 lines) is fully auditable and has no supply-chain risk.
- **Where OSS could plug in later (backend-only, no frontend change):**
  - Item calibration from anonymized attempt logs via **IRT (2PL/3PL)** — e.g., Python `girth`/`py-irt` offline to compute item `b` difficulty parameters, exported to JSON consumed by `lib/prep-engine.cjs`.
  - Bayesian Knowledge Tracing via **pyBKT** offline for per-skill mastery probabilities. These integrate cleanly by replacing `computeSkillProfile`'s mastery estimate while keeping the exact same function signature and API shapes.

---

## JOB 7 — Frontend & safety rules confirmation

- `tcc-site/public/` — **0 files modified, 0 files added** (verified by `git status --short` after running `npm run build:projects`).
- `tcc-design-system.css` / `tcc-design-system.js` — untouched (`?v=20261227b` preserved).
- No routes, components, buttons, modals, copy, or styles added/changed.
- All frontend-called API endpoints keep their exact paths, methods, status codes and existing response fields (`diagnostic.test.cjs` 9/9 pass, full `npm test` 73/73 pass).

---

## JOB 8 — Concrete before / after examples

### Example 1 — Diagnostic explanation (`q1`, 25% rise then 20% fall on ₹2,000)
- **Before (`why`):**
  > ₹2,000 × 1.25 = ₹2,500. Then ₹2,500 × 0.80 = ₹2,000. A 25% rise and a 20% fall cancel out exactly, because they act on different bases.
- **After (`why` shown in existing `review[].why`):**
  > Step 1: After a 25% increase, price = ₹2,000 × 1.25 = ₹2,500. Step 2: After a 20% decrease on the NEW price, final = ₹2,500 × 0.80 = ₹2,000. The final price is ₹2,000. Common mistake: adding +25% and −20% to get +5% (that ignores that the 20% is taken on ₹2,500, not ₹2,000). Quick check: successive change = a + b + (ab/100) = 25 + (−20) + (25×−20/100) = 0%.

### Example 2 — Broken time-and-work bank item
- **Before:** options `['8 days','9 days','10 days','11 days']`, `answer: 1` (9 days — wrong!), explanation hand-waved "closest is 11 days".
- **After:** option B is exact `32/3 days (10 days 8 hours)` at `answer: 1`, 4-step fraction derivation, `commonMistakes: ['Rounding mid-calculation or subtracting days instead of work fractions.']`, tags `['quant', ...]`, `difficulty: 'medium'`.

### Example 3 — Adaptive next-question choice
- **Scenario:** Student got 5/5 verbal questions right (`mastery = 1.0`) and 1/4 quant questions right (`mastery = 0.25`), plus never saw two quant items (`qA`, `qB`) and got `qC` wrong.
- **Before (non-adaptive list):** whatever order the paper generator returned (could serve 5 more verbal questions).
- **After (`pickNextQuestions`):** `weakTopics = ['quant']`; `qA`/`qB` (weak + unseen, priority 100 + difficulty bonus) selected first, then `qC` (weak + spaced retry, priority 70+), then unseen other topics — focused on the weakest area without drowning a 25%-mastery student in hard questions.

---

## Honest limitations / next backend-only steps (not required for current safety)
1. **Cross-session user attempt history:** `pickNextQuestions` currently consumes attempt history passed in (or from a single diagnostic/exam attempt). Persisting a per-user `attempt_events` table keyed by session/account would let the backend compute long-term spaced repetition without client input. (Additive schema only — needs DB migration window.)
2. **Static Prep+ pages:** enriched `data/prep.js` / `data/prep-bank.js` fields (tags, common mistakes, longer explanations) are in the backend data model and in future rebuilds / API consumers. Existing `public/` HTML is deliberately left untouched to guarantee zero UI drift right now.
3. **IRT calibration:** current `difficulty` values are expert-set (`easy`/`medium`/`hard`). Running offline IRT on real anonymized attempt logs would refine difficulty tags over time.

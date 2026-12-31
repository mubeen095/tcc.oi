/* ─────────────────────────────────────────────────────────────────────────
   /api/diagnostic — the free placement-readiness diagnostic.

   The point of this endpoint is credibility, so the answer key never leaves
   the server:
     GET  → the question set, with `answer` and `why` stripped
     POST → score, per-section breakdown, and explanations for wrong answers

   It works with no database configured. If a database is present and the
   candidate leaves an email, the result is stored as a lead; a storage
   failure must never cost the candidate their score.
   ───────────────────────────────────────────────────────────────────────── */

const { sql, json, readJson } = require('./_db');
const { notifySlack } = require('./_notify');
const { computeSkillProfile } = require('../lib/prep-engine.cjs');

const TIME_LIMIT_SECONDS = 15 * 60;
const MAX_BODY = 32 * 1024;

const SECTIONS = [
  { id: 'quant', name: 'Quantitative' },
  { id: 'reasoning', name: 'Reasoning' },
  { id: 'technical', name: 'Technical' },
  { id: 'data', name: 'Data interpretation' },
];

/* Questions are written in the shape Indian placement tests actually use:
   one unambiguous correct option, no trick wording, no negative marking.
   Keep IDs stable: the frontend and tests depend on them. */
const QUESTIONS = [
  {
    id: 'q1',
    section: 'quant',
    prompt: 'A product is priced at ₹2,000. The price is raised by 25%, then the new price is reduced by 20%. What is the final price?',
    options: ['₹1,900', '₹2,000', '₹2,100', '₹2,400'],
    answer: 1,
    why: 'Step 1: After a 25% increase, price = ₹2,000 × 1.25 = ₹2,500. Step 2: After a 20% decrease on the NEW price, final = ₹2,500 × 0.80 = ₹2,000. The final price is ₹2,000. Common mistake: adding +25% and −20% to get +5% (that ignores that the 20% is taken on ₹2,500, not ₹2,000). Quick check: successive change = a + b + (ab/100) = 25 + (−20) + (25×−20/100) = 0%.',
  },
  {
    id: 'q2',
    section: 'quant',
    prompt: 'Four engineers ship 3 features in 12 days. At the same rate, how many days do six engineers need to ship 9 features?',
    options: ['18 days', '24 days', '27 days', '36 days'],
    answer: 1,
    why: 'Step 1: Find one engineer\'s rate. 4 engineers × 12 days = 48 engineer-days produce 3 features, so 1 feature needs 16 engineer-days (rate = 3/48 = 1/16 feature per engineer-day). Step 2: For 9 features with 6 engineers, days = (9 × 16) / 6 = 144 / 6 = 24 days. Common mistake: scaling only engineers (4→6) or only features (3→9) and forgetting the other. A fast sanity check: more features need more time, more engineers need less time — 9/3 × 4/6 × 12 = 24.',
  },
  {
    id: 'q3',
    section: 'quant',
    prompt: '250 candidates take round one. 40% clear it, and 30% of those who clear round one also clear round two. How many reach round three?',
    options: ['25', '30', '40', '75'],
    answer: 1,
    why: 'Step 1: Round-one clears = 40% of 250 = 0.40 × 250 = 100 candidates. Step 2: Round-two clears = 30% of those 100 = 0.30 × 100 = 30 candidates. So 30 reach round three. Common mistake: adding 40% + 30% = 70% (percentages of different bases do not add) or taking 30% of 250 directly. Rule: when a filter applies after another filter, multiply step by step.',
  },
  {
    id: 'q4',
    section: 'quant',
    prompt: 'The average of five numbers is 18. One number, 30, is removed and replaced with 10. What is the new average?',
    options: ['10', '12', '14', '16'],
    answer: 2,
    why: 'Step 1: Original total = average × count = 18 × 5 = 90. Step 2: Remove 30 and add 10: new total = 90 − 30 + 10 = 70. Step 3: Count is still 5, so new average = 70 / 5 = 14. Common mistake: averaging 30 and 10 directly. Shortcut: the total dropped by 20 over 5 numbers, so average drops by 20/5 = 4, giving 18 − 4 = 14.',
  },
  {
    id: 'q5',
    section: 'reasoning',
    prompt: 'What comes next: 2, 6, 12, 20, 30, ?',
    options: ['36', '40', '42', '46'],
    answer: 2,
    why: 'Step 1: Find the gaps between terms: 6−2 = 4, 12−6 = 6, 20−12 = 8, 30−20 = 10. Step 2: The gaps themselves increase by 2 each time (4, 6, 8, 10...). Step 3: Next gap = 12, so next term = 30 + 12 = 42. Common mistake: looking only at multiplication (×3, ×2...) which does not fit every step here. Another way to see it: terms are n×(n+1) for n=1..5, so next is 6×7 = 42.',
  },
  {
    id: 'q6',
    section: 'reasoning',
    prompt: 'In a batch of 60 students, 30 play cricket, 20 play football, and 10 play both. How many play at least one of the two?',
    options: ['30', '40', '50', '60'],
    answer: 1,
    why: 'Step 1: Use inclusion–exclusion: At least one = Cricket + Football − Both. Step 2: 30 + 20 − 10 = 40. Why subtract 10? The 10 students who play both were counted inside the 30 and again inside the 20, so they were counted twice. Common mistake: 30 + 20 = 50 (double-counts the overlap). Quick check: only-cricket = 20, only-football = 10, both = 10, total = 40; neither = 60 − 40 = 20.',
  },
  {
    id: 'q7',
    section: 'reasoning',
    prompt: 'No engineer is a manager. Some managers are designers. Which statement must be true?',
    options: [
      'Some engineers are designers',
      'Some designers are not engineers',
      'All designers are managers',
      'No designer is an engineer',
    ],
    answer: 1,
    why: 'Step 1: Translate the facts. Fact A: Engineer ∩ Manager = empty (no overlap). Fact B: some Managers are Designers. Step 2: Take those designers who are managers (Fact B). They cannot be engineers, because no engineer is a manager (Fact A). Step 3: Therefore "Some designers are not engineers" must be true. Common mistakes: picking "No designer is an engineer" (too strong — designers who are not managers could still be engineers) or "Some engineers are designers" (not forced by the facts). In syllogisms, choose only what MUST follow, not what could be possible.',
  },
  {
    id: 'q8',
    section: 'reasoning',
    prompt: 'A survey of 1,200 engineering graduates found that 62% could not explain how a hash table handles collisions, and 48% had never used version control in a team. The authors concluded that curricula lag industry practice. Which claim is best supported by the survey?',
    options: [
      'Most graduates are unemployable',
      'A majority of those surveyed lacked one specific data-structures concept',
      'Version control matters more than data structures',
      'Bootcamps teach better than degree programmes',
    ],
    answer: 1,
    why: 'Step 1: Identify what was actually measured. The survey measured two specific gaps: collision handling (62%) and team version-control use (48%). Step 2: Check each option against the data. "A majority..." matches 62% and names the exact concept measured — supported. Step 3: Reject over-claims. "Unemployable" is a judgment the survey never measured. "Matters more" compares importance, not measured. "Bootcamps teach better" compares groups never studied. Common mistake: choosing the strongest-sounding statement instead of the one directly backed by evidence.',
  },
  {
    id: 'q9',
    section: 'reasoning',
    prompt: 'Meticulous is to Careless as Candid is to…',
    options: ['Honest', 'Evasive', 'Blunt', 'Open'],
    answer: 1,
    why: 'Step 1: Identify the relationship in the first pair. Meticulous means very careful; careless means not careful. They are opposites (antonyms). Step 2: Apply the same relationship. Candid means open and truthful, so its opposite is evasive (avoiding direct, honest answers). Step 3: Eliminate near-synonyms. Honest, blunt, and open are close in meaning to candid, not opposites. Common mistake: picking a synonym because it "feels related". In analogy questions, name the relationship first (opposite, part-whole, cause-effect, degree) then match it.',
  },
  {
    id: 'q10',
    section: 'technical',
    prompt: 'What is the time complexity of binary search on a sorted array of n elements?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    answer: 1,
    why: 'Step 1: Binary search checks the middle element and discards half the remaining array each time. Step 2: After k steps, the remaining size is n / 2^k. It reaches 1 when 2^k = n, so k = log2(n). That is O(log n). Step 3: Why not others? O(1) would mean one step regardless of n. O(n) is linear search (check one by one). O(n log n) is typical for efficient sorting, not searching a sorted array. Common mistake: confusing binary search (O(log n), array must already be sorted) with sorting (O(n log n)).',
  },
  {
    id: 'q11',
    section: 'technical',
    prompt: 'What does this print?\n\nlet a = [1, 2, 3];\nconst b = a;\nb.push(4);\nconsole.log(a.length);',
    options: ['3', '4', '5', 'It throws an error'],
    answer: 1,
    why: 'Step 1: `let a = [1, 2, 3]` creates an array in memory; `a` holds a reference (address) to it. Step 2: `const b = a` copies the reference, not the array. Now both `a` and `b` point to the same array. Step 3: `b.push(4)` changes that shared array to [1,2,3,4]. Step 4: `a.length` reads the same array, so it prints 4. `const` on `b` only prevents reassigning `b` to a new value; it does not make the array immutable. Common mistake: thinking `const` freezes the array or that `b = a` makes a copy. To copy, use `[...a]` or `a.slice()`.',
  },
  {
    id: 'q12',
    section: 'technical',
    prompt: 'A table has 10 order rows. Three rows have a NULL status. What do these return?\n\nSELECT COUNT(*) FROM orders;\nSELECT COUNT(status) FROM orders;',
    options: ['10 and 10', '10 and 7', '7 and 7', '7 and 10'],
    answer: 1,
    why: 'Step 1: `COUNT(*)` counts rows, no matter what values are inside. There are 10 rows, so it returns 10. Step 2: `COUNT(status)` counts only rows where `status` is NOT NULL. 3 rows are NULL, so 10 − 3 = 7. Step 3: Result is 10 and 7. Common mistake: assuming COUNT ignores nothing and always returns row count. Remember: `COUNT(*)` = rows; `COUNT(column)` = non-NULL values in that column; `COUNT(DISTINCT column)` = unique non-NULL values. This shows up often in TCS NQT, Infosys, and analyst SQL rounds.',
  },
  {
    id: 'q13',
    section: 'technical',
    prompt: 'An API request succeeds and creates a new record. Which status code is correct?',
    options: ['200 OK', '201 Created', '204 No Content', '202 Accepted'],
    answer: 1,
    why: 'Step 1: Read what happened: the request succeeded AND a new record/resource was created. Step 2: Match to HTTP semantics. 201 Created means success + a new resource now exists (usually with a Location header). 200 OK means success but is generic (often used for reads/updates). 204 No Content means success but there is no response body to return. 202 Accepted means the server accepted the request but has not finished processing it yet. Step 3: Best match is 201 Created. Common mistake: using 200 for everything. In API design rounds, pick the most specific correct status code.',
  },
  {
    id: 'q14',
    section: 'data',
    prompt: 'Offers were 40 in January and 60 in March. What is the percentage increase from January to March?',
    options: ['20%', '33%', '50%', '66%'],
    answer: 2,
    why: 'Step 1: Find the absolute increase = 60 − 40 = 20 offers. Step 2: Percentage increase is always calculated on the ORIGINAL (starting) value: (increase / original) × 100 = (20 / 40) × 100 = 50%. Common mistake: dividing by the new value (20/60 = 33%) — that answers a different question. Memory rule: "percent change = change / where you started". A quick check: 50% of 40 is 20, and 40 + 20 = 60. Correct.',
  },
  {
    id: 'q15',
    section: 'data',
    prompt: 'A page gets 4,000 views, 800 form starts, 200 submissions and 50 interviews. Where is the largest absolute drop-off?',
    options: [
      'Views to form starts',
      'Form starts to submissions',
      'Submissions to interviews',
      'All drops are equal',
    ],
    answer: 0,
    why: 'Step 1: Compute each absolute drop (how many people were lost). Views → form starts: 4,000 − 800 = 3,200 lost. Form starts → submissions: 800 − 200 = 600 lost. Submissions → interviews: 200 − 50 = 150 lost. Step 2: Compare absolutes: 3,200 is the largest. Step 3: Practical meaning: fix the page/message before the form, because that is where most candidates leave. Common mistake: picking the biggest percentage drop without checking the question asked "largest absolute drop-off" (absolute = count, percentage = rate). Read the unit the question asks for.',
  },
];

const TOTAL = QUESTIONS.length;

const BANDS = [
  {
    min: 13,
    key: 'ready',
    title: 'Tier-1 ready',
    line: 'You would clear most aptitude rounds today. The work left is speed and interview polish, not fundamentals.',
  },
  {
    min: 10,
    key: 'close',
    title: 'Close, with named gaps',
    line: 'The foundation is real. Two or three specific topics are costing you marks, and they are fixable in weeks.',
  },
  {
    min: 6,
    key: 'foundation',
    title: 'Foundation needs structured work',
    line: 'You know more than you can currently execute under time pressure. This is the most common profile — and the most improvable.',
  },
  {
    min: 0,
    key: 'start',
    title: 'Start from the mechanics',
    line: 'Begin with the underlying rules rather than practice papers. Practising a shaky foundation locks the errors in.',
  },
];

function bandFor(score) {
  return BANDS.find((b) => score >= b.min) || BANDS[BANDS.length - 1];
}

function publicQuestion(q) {
  // Return only fields the frontend needs; never leak answer/explanation metadata.
  return {
    id: q.id,
    section: q.section,
    prompt: q.prompt,
    options: q.options.slice(),
  };
}

module.exports = async function (req, res) {
  if (req.method === 'GET' || req.method === 'HEAD') {
    return json(res, 200, {
      timeLimitSeconds: TIME_LIMIT_SECONDS,
      sections: SECTIONS,
      questions: QUESTIONS.map(publicQuestion),
    });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return json(res, 405, { error: 'Method not allowed' });
  }

  let body;
  try {
    body = await readJson(req);
  } catch (e) {
    return json(res, 400, { error: 'Invalid JSON' });
  }

  if (JSON.stringify(body || {}).length > MAX_BODY) {
    return json(res, 413, { error: 'Payload too large' });
  }

  const answers = body.answers && typeof body.answers === 'object' ? body.answers : {};
  const startedAt = Number(body.started_at || 0);
  const submittedAt = Number(body.submitted_at || 0);
  const elapsedMs =
    startedAt > 0 && submittedAt > startedAt ? submittedAt - startedAt : 0;

  const sectionStats = new Map(
    SECTIONS.map((s) => [s.id, { id: s.id, name: s.name, correct: 0, total: 0 }])
  );

  let score = 0;
  const review = [];

  for (const q of QUESTIONS) {
    const stat = sectionStats.get(q.section);
    stat.total += 1;

    const raw = answers[q.id];
    const given = Number.isInteger(raw) ? raw : Number(raw);
    const isCorrect = given === q.answer;

    if (isCorrect) {
      score += 1;
      stat.correct += 1;
    } else {
      review.push({
        id: q.id,
        prompt: q.prompt,
        your: Number.isInteger(given) && q.options[given] !== undefined ? q.options[given] : null,
        correct: q.options[q.answer],
        why: q.why,
      });
    }
  }

  const percent = Math.round((score / TOTAL) * 100);
  const band = bandFor(score);

  // Backend-only readiness profile (additive fields; frontend ignores unknown keys).
  const attempts = QUESTIONS.map((q) => {
    const raw = answers[q.id];
    const given = Number.isInteger(raw) ? raw : Number(raw);
    return {
      questionId: q.id,
      topic: q.section,
      subtopic: q.section,
      difficulty: q.difficulty || 'medium',
      correct: given === q.answer,
      ts: submittedAt || Date.now(),
    };
  });
  const readiness = computeSkillProfile(attempts);
  const weakSections = readiness.weakTopics.slice(0, 3);

  /* Storage is best-effort: the score is the product, the lead is a bonus. */
  const email = String(body.email || '').trim().toLowerCase();
  if (email && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    const payload = {
      score,
      total: TOTAL,
      percent,
      band: band.key,
      sections: [...sectionStats.values()],
      elapsed_seconds: Math.round(elapsedMs / 1000),
      source: 'diagnostic',
      page_url: '/diagnostic/',
      _t: submittedAt || Date.now(),
    };
    try {
      const { rows } = await sql`
        INSERT INTO submissions (form_type, email, payload)
        VALUES ('diagnostic', ${email}, ${JSON.stringify(payload)}::jsonb)
        RETURNING id
      `;
      notifySlack({
        title: 'New lead — diagnostic',
        fields: {
          id: rows[0] && rows[0].id,
          name: body.name,
          email,
          score: `${score}/${TOTAL} (${percent}%)`,
          band: band.title,
          time: payload.elapsed_seconds ? `${payload.elapsed_seconds}s` : '',
        },
        url: '/diagnostic/',
      }).catch(() => {});
    } catch (e) {
      /* No database yet? The candidate still gets their report. */
    }
  }

  return json(res, 200, {
    ok: true,
    score,
    total: TOTAL,
    percent,
    band,
    sections: [...sectionStats.values()],
    review,
    elapsedSeconds: Math.round(elapsedMs / 1000),
    // additive (optional) - backend brain; existing frontend ignores unknown fields
    readiness: {
      score: readiness.readinessScore,
      band: readiness.readinessBand,
      weak_topics: weakSections,
      recent_accuracy: readiness.recentAccuracy,
      consistency: readiness.consistency,
      coverage: readiness.coverage,
      recommended_next: weakSections.length ? `Practice ${weakSections.join(', ')} next (weakest-first).` : 'Keep mixed practice and increase difficulty gradually.',
    },
  });
};

module.exports.QUESTIONS = QUESTIONS;
module.exports.SECTIONS = SECTIONS;
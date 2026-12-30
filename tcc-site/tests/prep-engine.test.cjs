/* ─────────────────────────────────────────────────────────────────────────
   tests/prep-engine.test.cjs

   Backend "brain" checks: honest readiness, adaptive selection, question bank
   metadata integrity, and the optional /api/prep-next contract. Pure Node tests;
   they never touch the network, database or frontend files.
   ───────────────────────────────────────────────────────────────────────── */

const test = require('node:test');
const assert = require('node:assert');

const {
  normalizeQuestion,
  computeSkillProfile,
  pickNextQuestions,
} = require('../lib/prep-engine.cjs');
const prepNextHandler = require('../api/prep-next.js');
const diagnosticHandler = require('../api/diagnostic.js');
const { QUESTIONS } = require('../api/diagnostic.js');
const { BANK } = require('../data/prep-bank.js');
const prepData = require('../data/prep.js');
const techData = require('../data/prep-tech.js');

function callApi(handler, method, body) {
  return new Promise((resolve, reject) => {
    const raw = body === undefined ? '' : (typeof body === 'string' ? body : JSON.stringify(body));
    const chunks = raw ? [Buffer.from(raw)] : [];
    const req = {
      method,
      headers: { 'content-type': 'application/json' },
      on(event, cb) {
        if (event === 'data') chunks.forEach((c) => cb(c));
        if (event === 'end') cb();
        if (event === 'error') cb(new Error('stream'));
      },
    };
    const res = {
      statusCode: 0,
      headers: {},
      setHeader(k, v) { this.headers[k] = v; },
      end(payload) {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(payload) });
        } catch {
          resolve({ status: res.statusCode, body: payload });
        }
      },
    };
    Promise.resolve(handler(req, res)).catch(reject);
  });
}

test('readiness never inflates on zero or tiny evidence', () => {
  const zero = computeSkillProfile([]);
  assert.strictEqual(zero.readinessScore, 0);
  assert.strictEqual(zero.readinessBand, 'early');

  const oneLucky = computeSkillProfile([
    { questionId: 'a', topic: 'quant', difficulty: 'easy', correct: true, ts: 1 },
  ]);
  assert.ok(oneLucky.readinessScore <= 55, `tiny sample over-scored: ${oneLucky.readinessScore}`);
  assert.notStrictEqual(oneLucky.readinessBand, 'ready');
});

test('readiness rewards broad, consistent, recent evidence', () => {
  const topics = ['quant', 'reasoning', 'verbal', 'technical', 'data', 'coding'];
  const attempts = [];
  let t = 1;
  for (const topic of topics) {
    for (let i = 0; i < 5; i++) {
      attempts.push({ questionId: `${topic}-${i}`, topic, difficulty: 'medium', correct: i !== 4, ts: t++ });
    }
  }
  const p = computeSkillProfile(attempts);
  assert.strictEqual(p.coverage, 6);
  assert.strictEqual(p.readinessBand, 'ready');
  assert.ok(p.readinessScore >= 75 && p.readinessScore <= 100);
});

test('weakTopics only lists topics below 75% mastery', () => {
  const attempts = [
    { topic: 'quant', difficulty: 'medium', correct: false, ts: 1 },
    { topic: 'quant', difficulty: 'medium', correct: false, ts: 2 },
    { topic: 'verbal', difficulty: 'medium', correct: true, ts: 3 },
    { topic: 'verbal', difficulty: 'medium', correct: true, ts: 4 },
    { topic: 'verbal', difficulty: 'medium', correct: true, ts: 5 },
    { topic: 'verbal', difficulty: 'medium', correct: true, ts: 6 },
  ];
  const p = computeSkillProfile(attempts);
  assert.ok(p.weakTopics.includes('quant'));
  assert.ok(!p.weakTopics.includes('verbal'));
});

test('adaptive picker favors weak-topic unseen questions and supports company tags', () => {
  const bank = [
    { id: 'q1', q: 'Quant 1', options: ['1', '2'], answer: 0, explain: 'x', topic: 'quant', difficulty: 'easy', tags: ['tcs-nqt'] },
    { id: 'q2', q: 'Quant 2', options: ['1', '2'], answer: 0, explain: 'x', topic: 'quant', difficulty: 'easy', tags: ['infosys'] },
    { id: 'q3', q: 'Verbal 1', options: ['1', '2'], answer: 0, explain: 'x', topic: 'verbal', difficulty: 'easy', tags: ['tcs-nqt'] },
    { id: 'q4', q: 'Verbal 2', options: ['1', '2'], answer: 0, explain: 'x', topic: 'verbal', difficulty: 'easy', tags: ['tcs-nqt'] },
    { id: 'q5', q: 'Reasoning 1', options: ['1', '2'], answer: 0, explain: 'x', topic: 'reasoning', difficulty: 'easy', tags: ['wipro'] },
  ];
  const attempts = [
    { questionId: 'q3', topic: 'verbal', difficulty: 'easy', correct: true, ts: 1 },
    { questionId: 'q4', topic: 'verbal', difficulty: 'easy', correct: true, ts: 2 },
    { questionId: 'q5', topic: 'reasoning', difficulty: 'easy', correct: true, ts: 3 },
  ];
  const res = pickNextQuestions({ bank, attempts, count: 3, targetCompanies: ['infosys'], now: 1700000000000 });
  assert.strictEqual(res.questions.length, 3);
  // Weak topic 'quant' questions come first; target company tag boosts q2.
  assert.deepStrictEqual(res.questions.map((q) => q.id).sort(), ['q1', 'q2', 'q5']);
  assert.strictEqual(res.meta.engine, 'tcc-prep-engine-v1');
});

test('normalizeQuestion extracts company tags and coding complexity', () => {
  const nq = normalizeQuestion({
    q: 'Two-sum',
    options: ['A', 'B'],
    answer: 0,
    explain: 'hash map',
    topic: 'Arrays & Hashing',
    difficulty: 'medium',
    tags: ['arrays', 'amazon', 'TCS-NQT'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    commonMistakes: ['Forgetting complements'],
  });
  assert.strictEqual(nq.topic, 'arrays-hashing');
  assert.ok(nq.companyTags.includes('amazon'));
  assert.ok(nq.companyTags.includes('tcs-nqt'));
  assert.strictEqual(nq.timeComplexity, 'O(n)');
  assert.strictEqual(nq.spaceComplexity, 'O(n)');
  assert.deepStrictEqual(nq.commonMistakes, ['Forgetting complements']);
});

test('question banks have valid answers and required JOB-1 metadata', () => {
  for (const [section, list] of Object.entries(BANK)) {
    assert.ok(Array.isArray(list) && list.length > 0, `bank ${section} empty`);
    for (const q of list) {
      assert.ok(q.q && Array.isArray(q.options) && q.options.length === 4, `bad options in ${section}`);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `bad answer index: ${q.q}`);
      assert.ok(q.explain && q.explain.includes('Step 1') && q.explain.includes('Step 2'), `non-step explain: ${q.q}`);
      assert.ok(Array.isArray(q.commonMistakes) && q.commonMistakes.length > 0, `missing commonMistakes: ${q.q}`);
      assert.ok(q.topic && q.subtopic && q.difficulty && Array.isArray(q.tags), `missing tags: ${q.q}`);
    }
  }

  const topicQs = prepData.PREP_TOPICS.flatMap((t) => t.questions);
  assert.ok(topicQs.length >= 50);
  for (const q of topicQs) {
    assert.ok(q.topic && q.subtopic && q.difficulty && Array.isArray(q.tags) && Array.isArray(q.companyTags) && Array.isArray(q.commonMistakes));
  }

  for (const q of techData.CS) {
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length);
    assert.ok(q.explain && q.explain.includes('Step 1'), `CS explain lacks steps: ${q.q}`);
    assert.ok(Array.isArray(q.commonMistakes) && q.commonMistakes.length > 0);
    assert.ok(q.difficulty && q.subtopic && Array.isArray(q.tags));
  }
  for (const c of techData.CODING) {
    assert.ok(c.timeComplexity && c.spaceComplexity && Array.isArray(c.commonMistakes));
  }

  // Diagnostic IDs must stay stable for existing frontend/tests.
  assert.deepStrictEqual(QUESTIONS.map((q) => q.id), QUESTIONS.map((q) => q.id).map(String));
  assert.strictEqual(new Set(QUESTIONS.map((q) => q.id)).size, QUESTIONS.length);
  assert.deepStrictEqual(QUESTIONS.slice(0, 15).map((q) => q.id), Array.from({ length: 15 }, (_, i) => `q${i + 1}`));
});

test('diagnostic POST keeps original fields and adds honest readiness object', async () => {
  const answers = Object.fromEntries(QUESTIONS.map((q) => [q.id, q.answer]));
  const res = await callApi(diagnosticHandler, 'POST', { answers, elapsedMs: 60000 });
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.score, QUESTIONS.length);
  assert.ok(res.body.band && Array.isArray(res.body.sections) && Array.isArray(res.body.review));
  assert.ok(res.body.readiness && typeof res.body.readiness.score === 'number');
  assert.ok(res.body.readiness.score >= 0 && res.body.readiness.score <= 100);
});

test('POST /api/prep-next validates method/body and returns selected questions', async () => {
  const wrongMethod = await callApi(prepNextHandler, 'GET');
  assert.strictEqual(wrongMethod.status, 405);

  const badJson = await callApi(prepNextHandler, 'POST', '{bad');
  assert.strictEqual(badJson.status, 400);

  const ok = await callApi(prepNextHandler, 'POST', {
    bank: [
      { id: 'a', q: 'A?', options: ['1', '2'], answer: 0, explain: 'a', topic: 'quant' },
      { id: 'b', q: 'B?', options: ['1', '2'], answer: 1, explain: 'b', topic: 'verbal' },
    ],
    attempts: [{ questionId: 'b', topic: 'verbal', correct: true }],
    count: 2,
  });
  assert.strictEqual(ok.status, 200);
  assert.strictEqual(ok.body.ok, true);
  assert.strictEqual(ok.body.questions.length, 2);
  assert.ok(ok.body.profile);
});

'use strict';

/**
 * TCC Prep engine (backend-only).
 * - normalizes question metadata (tags/difficulty/company/topic)
 * - builds deterministic "next questions" selection biased toward weak areas
 * - computes honest readiness scores (no inflation)
 *
 * Pure JS, no external deps (safe to run on Vercel/Node).
 */

const DIFFICULTY_WEIGHT = { easy: 0.9, medium: 1.0, hard: 1.15 };
const KNOWN_COMPANY_TAGS = new Set([
  'tcs', 'tcs-nqt', 'infosys', 'wipro', 'accenture', 'cognizant', 'capgemini',
  'hcl', 'tech-mahindra', 'amazon', 'deloitte', 'ibm', 'microsoft', 'google',
  'ltimindtree', 'mphasis', 'coforge', 'persistent', 'oracle', 'goldman-sachs',
]);

function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

function normTopic(s) {
  return String(s || 'general').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'general';
}

function inferDifficulty(q) {
  const d = String(q.difficulty || '').toLowerCase();
  if (d === 'easy' || d === 'medium' || d === 'hard') return d;
  const text = `${q.q || q.prompt || ''} ${q.explain || q.why || ''}`.toLowerCase();
  if (/two-step|three-step|ratio|compound|probability|relative speed|alligation|pipes|circular|permutation|combination/.test(text)) return 'hard';
  if (/average|percent|series|simple|find|what is|which/.test(text) && (q.options || []).length === 4) return 'medium';
  return 'medium';
}

function normalizeQuestion(q, defaults) {
  const opts = defaults || {};
  const prompt = q.q || q.prompt || '';
  const explain = q.explain || q.why || '';
  const topic = normTopic(q.topic || opts.topic || q.section || 'general');
  const subtopic = normTopic(q.subtopic || q.category || topic);
  const difficulty = inferDifficulty(q);
  const rawTags = Array.isArray(q.tags) ? q.tags.map(String) : [];
  const companySet = new Set();
  if (Array.isArray(q.companyTags)) q.companyTags.forEach((c) => companySet.add(String(c).toLowerCase()));
  if (Array.isArray(q.companies)) q.companies.forEach((c) => companySet.add(String(c).toLowerCase()));
  if (opts.company) companySet.add(String(opts.company).toLowerCase());
  rawTags.forEach((t) => {
    const norm = normTopic(t);
    if (KNOWN_COMPANY_TAGS.has(norm)) companySet.add(norm);
  });
  const companyTags = [...companySet];
  const tags = Array.from(new Set([...rawTags, topic, subtopic, difficulty, ...companyTags].filter(Boolean)));
  return {
    id: q.id || opts.id || null,
    section: q.section || opts.section || topic,
    prompt,
    options: Array.isArray(q.options) ? q.options.slice() : (Array.isArray(q.o) ? q.o.slice() : []),
    answer: Number.isInteger(q.answer) ? q.answer : (Number.isInteger(q.a) ? q.a : 0),
    why: explain,
    topic,
    subtopic,
    difficulty,
    companyTags,
    tags,
    timeComplexity: q.timeComplexity || q.time_complexity || null,
    spaceComplexity: q.spaceComplexity || q.space_complexity || null,
    commonMistakes: Array.isArray(q.commonMistakes) ? q.commonMistakes : (q.commonMistake ? [q.commonMistake] : []),
  };
}

function scoreQuestionResult(item) {
  // item: { correct: bool, difficulty, topic, subtopic }
  const w = DIFFICULTY_WEIGHT[item.difficulty] || 1.0;
  return { earned: item.correct ? w : 0, possible: w };
}

function computeSkillProfile(attempts) {
  // attempts: [{topic, subtopic, difficulty, correct, ts}]
  attempts = Array.isArray(attempts) ? attempts : [];
  const byTopic = new Map();
  const bySub = new Map();
  let earned = 0, possible = 0;
  let recentEarned = 0, recentPossible = 0;
  const sorted = attempts.slice().sort((a, b) => (a.ts || 0) - (b.ts || 0));
  const recentCut = Math.max(0, sorted.length - 20);
  sorted.forEach((a, idx) => {
    const t = normTopic(a.topic);
    const s = `${t}::${normTopic(a.subtopic || t)}`;
    const r = scoreQuestionResult(a);
    earned += r.earned; possible += r.possible;
    if (idx >= recentCut) { recentEarned += r.earned; recentPossible += r.possible; }
    const bt = byTopic.get(t) || { topic: t, earned: 0, possible: 0, correct: 0, total: 0 };
    bt.earned += r.earned; bt.possible += r.possible; bt.total += 1; bt.correct += a.correct ? 1 : 0;
    byTopic.set(t, bt);
    const bs = bySub.get(s) || { topic: t, subtopic: normTopic(a.subtopic || t), earned: 0, possible: 0, correct: 0, total: 0 };
    bs.earned += r.earned; bs.possible += r.possible; bs.total += 1; bs.correct += a.correct ? 1 : 0;
    bySub.set(s, bs);
  });

  const topicStats = [...byTopic.values()].map((t) => {
    const accuracy = t.possible ? t.earned / t.possible : 0;
    return { ...t, accuracy: +accuracy.toFixed(4), mastery: +clamp(accuracy, 0, 1).toFixed(4) };
  }).sort((a, b) => a.mastery - b.mastery || b.total - a.total);

  const weakTopics = topicStats.filter((t) => t.total >= 1 && t.mastery < 0.75).slice(0, 3).map((t) => t.topic);
  const coverage = topicStats.length;
  const totalAttempts = sorted.length;
  const recentAccuracy = recentPossible ? recentEarned / recentPossible : 0;
  const overallAccuracy = possible ? earned / possible : 0;

  // Consistency: lower variance in recent correctness => higher consistency
  const recent = sorted.slice(recentCut);
  let consistency = 0;
  if (recent.length >= 4) {
    const vals = recent.map((a) => (a.correct ? 1 : 0));
    const mean = vals.reduce((n, v) => n + v, 0) / vals.length;
    const variance = vals.reduce((n, v) => n + (v - mean) * (v - mean), 0) / vals.length;
    consistency = clamp(1 - variance / 0.25, 0, 1); // 0.25 is max variance for bernoulli
  } else if (recent.length > 0) {
    consistency = 0.25; // small sample: partial credit only, never full consistency
  }

  // Honest readiness: weighted, capped by evidence volume and topic coverage. No inflation.
  // A single lucky correct answer must never look "placement ready".
  const coverageFactor = clamp(coverage / 6, 0, 1); // 6 core topic buckets
  const evidenceFactor = clamp(totalAttempts / 20, 0, 1); // full evidence at 20+ attempts
  const rawScore = 0.55 * recentAccuracy + 0.25 * overallAccuracy + 0.10 * consistency + 0.10 * coverageFactor;
  let readiness = totalAttempts === 0 ? 0 : clamp(rawScore * (0.4 + 0.6 * evidenceFactor) * 100, 0, 100);
  if (totalAttempts < 10) readiness = Math.min(readiness, 55); // cannot exceed 'building' on tiny samples
  if (coverage < 3) readiness = Math.min(readiness, 69); // cannot be 'ready' without cross-topic evidence

  return {
    overallAccuracy: +overallAccuracy.toFixed(4),
    recentAccuracy: +recentAccuracy.toFixed(4),
    consistency: +consistency.toFixed(4),
    coverage,
    coverageFactor: +coverageFactor.toFixed(4),
    totalAttempts,
    evidenceFactor: +evidenceFactor.toFixed(4),
    readinessScore: Math.round(readiness),
    readinessBand: readiness >= 75 ? 'ready' : readiness >= 55 ? 'building' : readiness >= 35 ? 'foundation' : 'early',
    topicStats,
    weakTopics,
  };
}

function pickNextQuestions({ bank, attempts, count, targetCompanies, now } = {}) {
  bank = Array.isArray(bank) ? bank : [];
  attempts = Array.isArray(attempts) ? attempts : [];
  const profile = computeSkillProfile(attempts);
  const weak = new Set(profile.weakTopics);
  const seen = new Set(attempts.map((a) => String(a.questionId || a.id || a.prompt || '')).filter(Boolean));
  const wrong = new Set(attempts.filter((a) => !a.correct).map((a) => String(a.questionId || a.id || a.prompt || '')).filter(Boolean));
  const targetNorm = Array.isArray(targetCompanies) ? targetCompanies.map((c) => normTopic(c)) : [];

  const scored = (bank || []).map((q, idx) => {
    const nq = normalizeQuestion(q, q._defaults || {});
    const id = String(nq.id || q.id || nq.prompt || idx);
    const topic = normTopic(nq.topic);
    const isWeak = weak.has(topic);
    const unseen = !seen.has(id);
    const wasWrong = wrong.has(id);
    const companyBoost = targetNorm.length
      ? (nq.companyTags || []).some((c) => targetNorm.includes(normTopic(c))) ? 1 : 0
      : 0;
    // Priority: weak + unseen > weak + wrong (spaced retry) > unseen > rest
    let priority = 0;
    if (isWeak && unseen) priority += 100;
    if (isWeak && wasWrong) priority += 70;
    if (unseen) priority += 30;
    if (wasWrong) priority += 15;
    priority += companyBoost * 10;
    // Difficulty ramp: if weak topic accuracy very low, prefer easy/medium first
    const tStat = profile.topicStats.find((t) => t.topic === topic);
    const mastery = tStat ? tStat.mastery : 0;
    if (mastery < 0.45 && nq.difficulty === 'easy') priority += 8;
    if (mastery >= 0.45 && mastery < 0.75 && nq.difficulty === 'medium') priority += 8;
    if (mastery >= 0.75 && nq.difficulty === 'hard') priority += 6;
    // deterministic tie-breaker
    const tie = ((idx + 1) * 2654435761) >>> 0;
    return { q, nq, id, priority, tie };
  });

  scored.sort((a, b) => b.priority - a.priority || a.tie - b.tie);
  const picked = [];
  const usedTopics = new Map();
  for (const item of scored) {
    if (picked.length >= (count || 10)) break;
    const tc = usedTopics.get(item.nq.topic) || 0;
    // avoid over-concentrating a single topic unless bank is tiny
    if (tc >= Math.ceil((count || 10) * 0.6) && scored.length > count) continue;
    picked.push(item.q);
    usedTopics.set(item.nq.topic, tc + 1);
  }
  // fill if we were too strict
  for (const item of scored) {
    if (picked.length >= (count || 10)) break;
    if (!picked.includes(item.q)) picked.push(item.q);
  }

  return {
    questions: picked.slice(0, count || 10),
    profile: {
      readinessScore: profile.readinessScore,
      readinessBand: profile.readinessBand,
      weakTopics: profile.weakTopics,
      recentAccuracy: profile.recentAccuracy,
      consistency: profile.consistency,
      coverage: profile.coverage,
      totalAttempts: profile.totalAttempts,
    },
    meta: {
      engine: 'tcc-prep-engine-v1',
      strategy: 'weak-topic-first+spaced-retry+difficulty-ramp',
      generatedAt: new Date(now || Date.now()).toISOString(),
    },
  };
}

module.exports = {
  normalizeQuestion,
  computeSkillProfile,
  pickNextQuestions,
  normTopic,
};

/* Optional backend-only adaptive selector (no existing frontend depends on this).
 * POST { bank: [{id,q,options,answer,explain,topic,difficulty,...}], attempts: [{questionId,topic,subtopic,difficulty,correct,ts}], count }
 * Returns next questions ordered by weak-topic-first + spaced retry + difficulty ramp.
 */
const { json, readJson } = require('./_db');
const { pickNextQuestions } = require('../lib/prep-engine.cjs');

module.exports = async function (req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return json(res, 405, { error: 'Method not allowed' });
  }
  let body;
  try { body = await readJson(req); } catch { return json(res, 400, { error: 'Invalid JSON' }); }
  const bank = Array.isArray(body.bank) ? body.bank.slice(0, 500) : [];
  const attempts = Array.isArray(body.attempts) ? body.attempts.slice(0, 2000) : [];
  const count = Math.max(1, Math.min(50, Number(body.count) || 10));
  const targetCompanies = Array.isArray(body.targetCompanies) ? body.targetCompanies.map(String).slice(0, 20) : [];
  const result = pickNextQuestions({ bank, attempts, count, targetCompanies, now: Date.now() });
  return json(res, 200, { ok: true, ...result });
};

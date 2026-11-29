/* ─────────────────────────────────────────────────────────────────────────
   tests/companies-v3.test.cjs

   The company section is generated, so the schema is the real trust boundary.
   These tests guard the rules the page builder relies on.
   ───────────────────────────────────────────────────────────────────────── */

const test = require('node:test');
const assert = require('node:assert');

const {
  COMPANIES_V3,
  SOURCE_CATALOG,
  validateCompaniesV3
} = require('../data/companies-v3.js');

test('all 71 records pass validation', () => {
  assert.deepStrictEqual(validateCompaniesV3(), []);
  assert.strictEqual(COMPANIES_V3.length, 71);
});

test('unverified facts cannot carry a source or a date', () => {
  for (const company of COMPANIES_V3) {
    for (const fact of Object.values(company.facts)) {
      assert.strictEqual(fact.status, 'not published', `${company.id} has an unpublished fact`);
      assert.strictEqual(fact.lastVerified, null);
      assert.deepStrictEqual(fact.sources, []);
    }
  }
});

test('published facts would require a known source and an ISO date', () => {
  assert.deepStrictEqual(SOURCE_CATALOG, {});
  const company = COMPANIES_V3[0];
  company.facts.roles.status = 'published';
  const errors = validateCompaniesV3();
  assert.ok(errors.some((error) => error.includes('tcs.roles: published fact needs')));
  company.facts.roles.status = 'not published';
});

test('practice editions stay honest and stable', () => {
  for (const company of COMPANIES_V3) {
    assert.deepStrictEqual(company.practice.years.map((y) => y.year), [2026, 2025, 2024]);
    assert.ok(company.practice.years.every((y) => y.rounds.length > 0));
    assert.ok(company.content.topics.every((topic) => topic.questions > 0));
    assert.ok(company.practice.disclaimer.includes('Unaffiliated'));
  }
});

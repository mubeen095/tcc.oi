/* ─────────────────────────────────────────────────────────────────────────
   scripts/validate-companies-v3.js

   Fails the build when a company record claims a fact without a source and a
   verification date, or when marketing copy slips back into the dataset.
   ───────────────────────────────────────────────────────────────────────── */

'use strict';

const { validateCompaniesV3 } = require('../data/companies-v3.js');

const errors = validateCompaniesV3();
if (errors.length) {
  console.error(`companies-v3 validation failed (${errors.length}):`);
  for (const error of errors) console.error(' -', error);
  process.exit(1);
}
console.log('companies-v3 validation passed');

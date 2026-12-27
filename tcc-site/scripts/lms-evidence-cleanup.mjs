/* ─────────────────────────────────────────────────────────────────────────
   scripts/lms-evidence-cleanup.mjs

   Ops job: deletes private proctoring evidence older than 180 days from R2
   and marks tcc_evidence_objects rows as expired. Run on a cron host with:
     POSTGRES_URL=... R2_ACCOUNT_ID=... R2_ACCESS_KEY_ID=...
     R2_SECRET_ACCESS_KEY=... R2_BUCKET=...
     node scripts/lms-evidence-cleanup.mjs [--dry-run]
   R2 bucket lifecycle rule should also enforce 180-day deletion as backstop.
   ───────────────────────────────────────────────────────────────────────── */

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { sql } = require('@vercel/postgres');
const { presignR2, r2Configured } = require('../lib/r2-presign.cjs');

const RETENTION_DAYS = Number(process.env.TCC_EVIDENCE_RETENTION_DAYS || 180);
const DRY_RUN = process.argv.includes('--dry-run');

async function main() {
  if (!r2Configured()) throw new Error('R2 credentials are required');
  const { rows } = await sql`
    SELECT id, evidence_ref, object_key
    FROM tcc_evidence_objects
    WHERE status <> 'deleted'
      AND (expires_at < NOW() OR created_at < NOW() - ($1::int * INTERVAL '1 day'))
    LIMIT 500
  `;
  console.log(`Evidence objects past ${RETENTION_DAYS}-day retention: ${rows.length}`);
  for (const row of rows) {
    if (DRY_RUN) {
      console.log(`  [dry-run] ${row.evidence_ref} (${row.object_key})`);
      continue;
    }
    const signed = presignR2({ method: 'DELETE', key: row.object_key, expiresSeconds: 60 });
    const res = await fetch(signed.url, { method: 'DELETE' });
    if (!res.ok && res.status !== 404) {
      console.error(`  Failed to delete ${row.evidence_ref}: HTTP ${res.status}`);
      continue;
    }
    await sql`UPDATE tcc_evidence_objects SET status = 'deleted' WHERE id = ${row.id}`;
    console.log(`  deleted ${row.evidence_ref}`);
  }
}

main().catch((e) => {
  console.error('Evidence cleanup failed:', e.message);
  process.exitCode = 1;
});

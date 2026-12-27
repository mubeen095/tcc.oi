/* ─────────────────────────────────────────────────────────────────────────
   scripts/blockchain-anchor.mjs

   Retry worker for pending/failed Base L2 certificate anchors and revocations.
   Run every few minutes on a cron host (or Vercel Cron) with:
     POSTGRES_URL=... CHAIN_ENABLED=1 CHAIN_RPC_URL=...
     CERT_REGISTRY_ADDRESS=... CERT_ISSUER_PRIVATE_KEY=...
     node scripts/blockchain-anchor.mjs
   ───────────────────────────────────────────────────────────────────────── */

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { processPendingAnchors } = require('../api/_chain-store');

try {
  const result = await processPendingAnchors(Number(process.env.CHAIN_BATCH_SIZE || 50));
  console.log('Blockchain anchor queue:', JSON.stringify(result));
  if (result.enabled && !result.ready) {
    console.error('CHAIN_ENABLED=1 but RPC/contract/wallet key is missing or invalid.');
    process.exitCode = 1;
  }
} catch (e) {
  console.error('Blockchain anchor queue failed:', e.message);
  process.exitCode = 1;
}

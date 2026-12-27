# Base L2 On-Chain Certificate Anchoring

Additive verification layer on top of the TCC certificate registry. Certificates are still issued and revoked in `tcc_certificates` (Postgres); a hash of each certificate is anchored to a minimal owner-only contract on **Base L2** so a third party can verify that the record existed and has not been altered.

Students and employers need **no wallet and no crypto**. They scan the QR / open `/verify/?id=TCC-CERT-…`.

## What is on-chain vs off-chain

| On-chain (public) | Off-chain (private, TCC Postgres) |
| --- | --- |
| `certKey = keccak256(public_id)` | recipient name, email, course, score |
| `recordHash = SHA-256(canonical certificate record)` | PDF, proctoring events, evidence URLs |
| `anchoredAt`, `revoked`, `revokedAt` | full audit trail, revocation reason |

Canonical record hash (`tcc-site/lib/cert-hash.cjs`) is computed deterministically over `public_id`, `recipient_name`, `course_name`, `certification_title`, `issuer_name`, `issue_date`, `expiry_date`. Editing any protected field changes the hash; `/verify/` then reports a **mismatch** instead of "verified".

## Contract

`contracts/TccCertificateRegistry.sol` — non-upgradeable, no proxies, no external dependencies, owner set in constructor:

- `anchor(bytes32 certKey, bytes32 recordHash)` — one-time write; reverts on duplicate or zero values
- `revoke(bytes32 certKey)` — owner-only; reverts if unknown or already revoked
- `verify(bytes32 certKey) view returns (bytes32 recordHash, uint64 anchoredAt, bool revoked, uint64 revokedAt)`
- Events: `CertificateAnchored`, `CertificateRevoked`

## Database (additive only)

`scripts/schema-lms.js` (`npm run db:setup:lms`) creates `tcc_blockchain_anchors` with `certificate_id`, `chain_id`, `chain_name`, `contract_address`, `cert_key`, `record_hash`, `anchor_status` / `anchor_tx_hash` / `anchor_block_number` / `anchored_at`, `revoke_status` / `revoke_tx_hash` / `revoke_block_number` / `revoked_at`, `attempts`, `last_error`. No legacy tables are altered.

## Server components

- `api/_chain.js` — `viem` adapter: `chainConfig`, `certKeyFor`, `publicChainInfo`, `readOnChain`, `anchorOnChain`, `revokeOnChain`. Cleanly disabled when `CHAIN_ENABLED` is unset.
- `api/_chain-store.js` — queues anchor rows, attempts inline anchoring/revocation (unless `CHAIN_ANCHOR_INLINE=0`), builds the safe `blockchain` object for `/api/certificates/verify`, and processes the retry queue. Chain errors **never** fail certificate issuance, revocation, or public verification.
- `api/_cert-issue.js`, `api/certificates/admin.js` — call `queueAndAnchor` on issue and `queueAndRevoke` on revoke; responses include `chain_status` (`disabled | pending | anchored`).
- `api/certificates/verify.js` + `public/verify/index.html` — additive `blockchain` block showing network, contract, block, anchor/revoke transaction links, and honest `pending | verified | mismatch | revoked` states. Never exposes the issuer private key or PII.
- `scripts/chain-deploy.mjs` (`npm run chain:deploy`) — compiles and deploys the contract; prints contract address and explorer link (masks nothing sensitive, never prints the key).
- `scripts/blockchain-anchor.mjs` (`npm run chain:anchor`) — cron retry worker for pending/failed anchors and revocations.

## Deployment steps

1. **Fund an issuer wallet** (dedicated, low balance) with a little Base Sepolia ETH from a faucet. Later fund Base mainnet ETH for gas.
2. **Deploy to Base Sepolia first** (`CHAIN_ID=84532`):
   ```sh
   cd tcc-site
   CHAIN_RPC_URL=https://sepolia.base.org \
   DEPLOYER_PRIVATE_KEY=0x... \
   CHAIN_ID=84532 \
   npm run chain:deploy
   ```
3. Run `npm run db:setup:lms` against the target `POSTGRES_URL` (adds the new table).
4. Set server-only env vars (same names in Vercel or VPS `.env`; `.env.deploy.example` has the template):
   ```
   CHAIN_ENABLED=1
   CHAIN_ID=84532
   CHAIN_NAME=base-sepolia
   CHAIN_RPC_URL=https://sepolia.base.org
   CHAIN_EXPLORER_URL=https://sepolia.basescan.org
   CERT_REGISTRY_ADDRESS=0x<deployed contract>
   CERT_ISSUER_PRIVATE_KEY=0x<64 hex chars>
   ```
   Use `CHAIN_ID=8453`, `CHAIN_NAME=base`, `https://mainnet.base.org`, `https://basescan.org` for production.
   For production RPC reliability use Alchemy/QuickNode instead of the public endpoint.
5. Schedule the retry worker (VPS cron every 5 minutes, or Vercel Cron hitting a protected endpoint):
   ```sh
   */5 * * * * cd /opt/tcc-site && POSTGRES_URL=... CHAIN_ENABLED=1 ... npm run chain:anchor
   ```
6. End-to-end test on Sepolia: issue → `/verify/` shows "On-chain proof verified" + Base Sepolia tx → revoke → `/verify/` and contract both report revoked. Then switch to Base mainnet.

## Honest limits

- On-chain proof is only as trustworthy as the TCC issuer wallet (`owner` in the contract). Keep `CERT_ISSUER_PRIVATE_KEY` server-side only; never in browser bundles, git, or chat.
- `/verify/` (Postgres registry) remains authoritative for immediate status. On-chain revocation confirms asynchronously after the transaction; `/verify/` reports the pending state honestly until then.
- Public chain data means anyone can see a `certKey` and `recordHash` pair; names, emails, and scores are never published.
- This is **not** an NFT/SBT or student-wallet credential; there is no wallet login and no token transfer.

## Tests

`tests/blockchain.test.cjs` (part of `npm test`) verifies Solidity compilation + ABI/selector parity with `viem`, canonical hash determinism and tamper detection, config safety (no key leakage), the full pending → failed → retry → confirmed → revoked lifecycle, mismatch handling, public verify page markup, and additive schema safety.

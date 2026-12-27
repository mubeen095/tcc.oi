/* DB state + orchestration for Base L2 certificate anchoring.
 * Chain failures never block certificate issuance or revocation: rows are
 * queued and retried by scripts/blockchain-anchor.mjs. */
'use strict';

const { sql, audit, safeText } = require('./_lms');
const { recordDigest } = require('../lib/cert-hash.cjs');
const {
  chainConfig,
  chainConfigured,
  chainReadyToWrite,
  certKeyFor,
  explorerTxUrl,
  publicChainInfo,
  readOnChain,
  anchorOnChain,
  revokeOnChain,
} = require('./_chain');

function safeError(e) {
  return safeText(String(e && e.message || 'chain operation failed'), 300);
}

async function loadCertByPublicId(publicId) {
  const { rows } = await sql`
    SELECT id, public_id, recipient_name, course_title, certificate_title, issuer_name,
           issue_date, expiry_date, status, verification_hash
    FROM tcc_certificates WHERE public_id = ${publicId} LIMIT 1
  `;
  return rows[0] || null;
}

async function getAnchor(certificateId, chainId) {
  const { rows } = await sql`
    SELECT * FROM tcc_blockchain_anchors
    WHERE certificate_id = ${certificateId} AND chain_id = ${chainId}
    LIMIT 1
  `;
  return rows[0] || null;
}

/**
 * Create a pending anchor row for a certificate when chaining is enabled.
 * Safe to call repeatedly (ON CONFLICT DO NOTHING).
 */
async function enqueueAnchor(cert) {
  const cfg = chainConfig();
  if (!cfg.enabled || !cfg.contract || !cert) return null;
  const certKey = certKeyFor(cert.public_id);
  const recordHash = recordDigest(cert);
  await sql`
    INSERT INTO tcc_blockchain_anchors (
      certificate_id, chain_id, chain_name, contract_address, cert_key, record_hash
    ) VALUES (
      ${cert.id}, ${cfg.chainId}, ${cfg.name}, ${cfg.contract}, ${certKey}, ${recordHash}
    )
    ON CONFLICT (certificate_id, chain_id) DO NOTHING
  `;
  return getAnchor(cert.id, cfg.chainId);
}

async function attemptAnchor(cert, anchorRow = null) {
  if (!chainReadyToWrite()) return { ok: false, reason: 'chain credentials not configured' };
  const cfg = chainConfig();
  const row = anchorRow || await enqueueAnchor(cert);
  if (!row) return { ok: false, reason: 'chain not enabled' };
  try {
    const result = await anchorOnChain(cert.public_id, recordDigest(cert));
    await sql`
      UPDATE tcc_blockchain_anchors
      SET anchor_status = 'confirmed',
          anchor_tx_hash = ${result.hash || row.anchor_tx_hash},
          anchor_block_number = ${result.blockNumber || row.anchor_block_number},
          anchored_at = CASE WHEN ${result.hash || false} THEN NOW() ELSE anchored_at END,
          revoke_status = CASE WHEN ${cert.status === 'revoked'} THEN 'pending' ELSE revoke_status END,
          attempts = attempts + 1,
          last_error = NULL,
          updated_at = NOW()
      WHERE id = ${row.id}
    `;
    await audit({
      actorRole: 'service',
      action: 'certificate.blockchain.anchor',
      targetType: 'certificate',
      targetId: cert.public_id,
      details: { chain: cfg.name, chain_id: cfg.chainId, tx: result.hash || null, block: result.blockNumber || null },
    });
    return { ok: true, ...result };
  } catch (e) {
    await sql`
      UPDATE tcc_blockchain_anchors
      SET anchor_status = 'failed', attempts = attempts + 1, last_error = ${safeError(e)}, updated_at = NOW()
      WHERE id = ${row.id}
    `;
    return { ok: false, reason: safeError(e) };
  }
}

async function attemptRevoke(cert, anchorRow = null) {
  if (!chainReadyToWrite()) return { ok: false, reason: 'chain credentials not configured' };
  const cfg = chainConfig();
  const row = anchorRow || await getAnchor(cert.id, cfg.chainId);
  if (!row || row.anchor_status !== 'confirmed') return { ok: false, reason: 'certificate not anchored' };
  try {
    const result = await revokeOnChain(cert.public_id);
    await sql`
      UPDATE tcc_blockchain_anchors
      SET revoke_status = 'confirmed',
          revoke_tx_hash = ${result.hash || row.revoke_tx_hash},
          revoke_block_number = ${result.blockNumber || row.revoke_block_number},
          revoked_at = CASE WHEN ${result.hash || false} THEN NOW() ELSE revoked_at END,
          attempts = attempts + 1,
          last_error = NULL,
          updated_at = NOW()
      WHERE id = ${row.id}
    `;
    await audit({
      actorRole: 'service',
      action: 'certificate.blockchain.revoke',
      targetType: 'certificate',
      targetId: cert.public_id,
      details: { chain: cfg.name, chain_id: cfg.chainId, tx: result.hash || null, block: result.blockNumber || null },
    });
    return { ok: true, ...result };
  } catch (e) {
    await sql`
      UPDATE tcc_blockchain_anchors
      SET revoke_status = 'failed', attempts = attempts + 1, last_error = ${safeError(e)}, updated_at = NOW()
      WHERE id = ${row.id}
    `;
    return { ok: false, reason: safeError(e) };
  }
}

/** Queue + optionally attempt anchoring right after issuance. Never throws. */
async function queueAndAnchor(cert, { inline = true } = {}) {
  try {
    const row = await enqueueAnchor(cert);
    if (!row) return { ok: false, reason: 'chain disabled' };
    if (inline && cert.status !== 'revoked' && chainReadyToWrite()) return await attemptAnchor(cert, row);
    return { ok: true, queued: true };
  } catch (e) {
    return { ok: false, reason: safeError(e) };
  }
}

/** Queue + optionally attempt on-chain revocation. Never throws. */
async function queueAndRevoke(publicId, { inline = true } = {}) {
  try {
    const cert = await loadCertByPublicId(publicId);
    if (!cert) return { ok: false, reason: 'certificate not found' };
    const cfg = chainConfig();
    if (!cfg.enabled || !cfg.contract) return { ok: false, reason: 'chain disabled' };
    const row = await getAnchor(cert.id, cfg.chainId);
    if (!row || row.anchor_status !== 'confirmed') {
      if (row) {
        await sql`
          UPDATE tcc_blockchain_anchors
          SET anchor_status = CASE WHEN anchor_status = 'pending' THEN 'skipped' ELSE anchor_status END,
              revoke_status = 'not_required', updated_at = NOW()
          WHERE id = ${row.id}
        `;
      }
      return { ok: true, skipped: true };
    }
    await sql`UPDATE tcc_blockchain_anchors SET revoke_status = 'pending', updated_at = NOW() WHERE id = ${row.id}`;
    if (inline && chainReadyToWrite()) return await attemptRevoke(cert, row);
    return { ok: true, queued: true };
  } catch (e) {
    return { ok: false, reason: safeError(e) };
  }
}

function timedReadOnChain(publicId, ms = 1500) {
  return Promise.race([
    readOnChain(publicId),
    new Promise((resolve) => setTimeout(() => resolve({ found: false, configured: true, timeout: true }), ms)),
  ]);
}

/** Safe additive blockchain object for /api/certificates/verify. */
async function blockchainView(cert, { live = false } = {}) {
  const cfg = chainConfig();
  if (!cfg.enabled) return { enabled: false, anchored: false };
  const info = publicChainInfo();
  let anchor = null;
  try { anchor = await getAnchor(cert.id, cfg.chainId); } catch { /* table may not exist yet */ }
  const hash = recordDigest(cert);
  const liveRead = live && chainConfigured() && cert.public_id
    ? await timedReadOnChain(cert.public_id)
    : null;
  const onchain = liveRead && liveRead.found ? liveRead : null;
  const anchored = Boolean(onchain) || Boolean(anchor && anchor.anchor_status === 'confirmed');
  const matched = onchain
    ? String(onchain.recordHash).toLowerCase() === hash.toLowerCase()
    : anchor ? String(anchor.record_hash).toLowerCase() === hash.toLowerCase() : false;
  const onchainRevoked = onchain
    ? onchain.revoked
    : Boolean(anchor && anchor.revoke_status === 'confirmed');
  const proofState = !anchored ? 'pending' : !matched ? 'mismatch' : onchainRevoked ? 'revoked' : 'verified';
  const sameChain = anchor && Number(anchor.chain_id) === Number(cfg.chainId) ? anchor : null;

  return {
    ...info,
    anchored,
    proof_state: proofState,
    cert_key: sameChain ? sameChain.cert_key : certKeyFor(cert.public_id),
    record_hash: hash,
    matched,
    onchain_status: anchored ? (onchainRevoked ? 'revoked' : 'active') : null,
    anchor_tx: sameChain ? sameChain.anchor_tx_hash : null,
    revoke_tx: sameChain ? sameChain.revoke_tx_hash : null,
    block_number: sameChain && sameChain.anchor_block_number ? Number(sameChain.anchor_block_number) : null,
    anchored_at: sameChain ? sameChain.anchored_at : null,
    explorer_url: explorerTxUrl(cfg, sameChain && sameChain.anchor_tx_hash),
    revoke_explorer_url: explorerTxUrl(cfg, sameChain && sameChain.revoke_tx_hash),
    live_checked: Boolean(onchain),
  };
}

/** Retry queue worker used by scripts/blockchain-anchor.mjs. */
async function processPendingAnchors(limit = 50) {
  const cfg = chainConfig();
  if (!cfg.enabled) return { enabled: false, processed: 0 };
  if (!chainReadyToWrite()) return { enabled: true, ready: false, processed: 0 };
  const { rows } = await sql`
    SELECT a.id, a.certificate_id, a.anchor_status, a.revoke_status
    FROM tcc_blockchain_anchors a
    WHERE a.chain_id = ${cfg.chainId}
      AND (a.anchor_status IN ('pending', 'failed') OR a.revoke_status IN ('pending', 'failed'))
    ORDER BY a.updated_at ASC
    LIMIT ${limit}
  `;
  let processed = 0;
  for (const row of rows) {
    const cert = (await sql`
      SELECT id, public_id, recipient_name, course_title, certificate_title, issuer_name,
             issue_date, expiry_date, status, verification_hash
      FROM tcc_certificates WHERE id = ${row.certificate_id} LIMIT 1
    `).rows[0];
    if (!cert) continue;
    if (row.anchor_status !== 'confirmed' && cert.status === 'revoked') {
      await sql`
        UPDATE tcc_blockchain_anchors
        SET anchor_status = 'skipped', revoke_status = 'not_required', updated_at = NOW()
        WHERE id = ${row.id}
      `;
      processed += 1;
      continue;
    }
    if (row.anchor_status !== 'confirmed') {
      await attemptAnchor(cert, row);
      processed += 1;
    } else if (row.revoke_status === 'pending' || row.revoke_status === 'failed') {
      await attemptRevoke(cert, row);
      processed += 1;
    }
  }
  return { enabled: true, ready: true, processed };
}

module.exports = {
  loadCertByPublicId,
  getAnchor,
  enqueueAnchor,
  attemptAnchor,
  attemptRevoke,
  queueAndAnchor,
  queueAndRevoke,
  blockchainView,
  processPendingAnchors,
};

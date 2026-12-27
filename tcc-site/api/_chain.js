/* Base L2 certificate anchoring adapter (server-side only).
 * Uses viem for keccak256 + signed contract calls. Never imports into browser
 * bundles and never exposes CERT_ISSUER_PRIVATE_KEY in API responses. */
'use strict';

const {
  createPublicClient,
  createWalletClient,
  http,
  keccak256,
  stringToHex,
  parseAbi,
} = require('viem');
const { privateKeyToAccount } = require('viem/accounts');
const { base, baseSepolia } = require('viem/chains');

const CHAIN_ABI = parseAbi([
  'function anchor(bytes32 certKey, bytes32 recordHash) external',
  'function revoke(bytes32 certKey) external',
  'function verify(bytes32 certKey) external view returns (bytes32 recordHash, uint64 anchoredAt, bool revoked, uint64 revokedAt)',
]);

function chainConfig(env = process.env) {
  const enabledFlag = String(env.CHAIN_ENABLED || '').toLowerCase();
  const enabled = enabledFlag === '1' || enabledFlag === 'true';
  const chainId = Number(env.CHAIN_ID || 84532);
  const defaultName = chainId === 8453 ? 'base' : chainId === 84532 ? 'base-sepolia' : `chain-${chainId}`;
  const explorer = String(env.CHAIN_EXPLORER_URL || '').trim() ||
    (chainId === 8453 ? 'https://basescan.org' : chainId === 84532 ? 'https://sepolia.basescan.org' : '');
  return {
    enabled,
    chainId,
    name: String(env.CHAIN_NAME || defaultName).trim(),
    rpc: String(env.CHAIN_RPC_URL || '').trim(),
    contract: String(env.CERT_REGISTRY_ADDRESS || '').trim(),
    key: String(env.CERT_ISSUER_PRIVATE_KEY || '').trim(),
    explorer,
  };
}

function chainConfigured(env = process.env) {
  const c = chainConfig(env);
  return c.enabled && Boolean(c.rpc && c.contract && /^0x[0-9a-fA-F]{40}$/.test(c.contract));
}

function chainReadyToWrite(env = process.env) {
  return chainConfigured(env) && /^0x[0-9a-fA-F]{64}$/.test(chainConfig(env).key);
}

function certKeyFor(publicId) {
  return keccak256(stringToHex(String(publicId || '').trim().toUpperCase()));
}

function explorerTxUrl(cfg, hash) {
  if (!cfg.explorer || !hash || !/^0x[0-9a-fA-F]{64}$/.test(hash)) return null;
  return `${cfg.explorer.replace(/\/+$/, '')}/tx/${hash}`;
}

function publicChainInfo(env = process.env) {
  const c = chainConfig(env);
  return {
    enabled: c.enabled,
    configured: chainConfigured(env),
    chain: c.name,
    chain_id: c.chainId,
    contract: c.contract && /^0x[0-9a-fA-F]{40}$/.test(c.contract) ? c.contract : null,
    explorer: c.explorer || null,
  };
}

function evmChain(cfg) {
  if (cfg.chainId === 8453) return base;
  if (cfg.chainId === 84532) return baseSepolia;
  return {
    id: cfg.chainId,
    name: cfg.name,
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    rpcUrls: { default: { http: [cfg.rpc] } },
  };
}

function clients(cfg) {
  const chain = evmChain(cfg);
  const transport = http(cfg.rpc, { timeout: 10_000 });
  const publicClient = createPublicClient({ chain, transport });
  const walletClient = cfg.key && /^0x[0-9a-fA-F]{64}$/.test(cfg.key)
    ? createWalletClient({ chain, transport, account: privateKeyToAccount(cfg.key) })
    : null;
  return { chain, publicClient, walletClient };
}

async function readOnChain(publicId, env = process.env) {
  const cfg = chainConfig(env);
  if (!chainConfigured(env)) return { found: false, configured: false };
  try {
    const { publicClient } = clients(cfg);
    const [recordHash, anchoredAt, revoked, revokedAt] = await publicClient.readContract({
      address: cfg.contract,
      abi: CHAIN_ABI,
      functionName: 'verify',
      args: [certKeyFor(publicId)],
    });
    return {
      found: recordHash !== '0x' + '0'.repeat(64),
      configured: true,
      recordHash,
      anchoredAt: Number(anchoredAt),
      revoked: Boolean(revoked),
      revokedAt: Number(revokedAt),
    };
  } catch (e) {
    return { found: false, configured: true, error: String(e && e.message || 'chain read failed') };
  }
}

async function anchorOnChain(publicId, recordHash, env = process.env) {
  if (!chainReadyToWrite(env)) throw new Error('Base anchoring is not configured (CHAIN_* / CERT_ISSUER_PRIVATE_KEY)');
  const cfg = chainConfig(env);
  const { chain, publicClient, walletClient } = clients(cfg);
  const certKey = certKeyFor(publicId);

  const existing = await readOnChain(publicId, env);
  if (existing.found) {
    if (String(existing.recordHash).toLowerCase() !== String(recordHash).toLowerCase()) {
      throw new Error('On-chain record hash mismatch for certificate');
    }
    return { ok: true, alreadyAnchored: true, hash: null, blockNumber: null };
  }

  const hash = await walletClient.writeContract({
    address: cfg.contract,
    abi: CHAIN_ABI,
    functionName: 'anchor',
    args: [certKey, recordHash],
    chain,
  });
  const receipt = await publicClient.waitForTransactionReceipt({ hash, confirmations: 1, timeout: 60_000 });
  if (receipt.status !== 'success') throw new Error('Anchor transaction reverted');
  return { ok: true, alreadyAnchored: false, hash, blockNumber: Number(receipt.blockNumber) };
}

async function revokeOnChain(publicId, env = process.env) {
  if (!chainReadyToWrite(env)) throw new Error('Base anchoring is not configured (CHAIN_* / CERT_ISSUER_PRIVATE_KEY)');
  const cfg = chainConfig(env);
  const { chain, publicClient, walletClient } = clients(cfg);
  const certKey = certKeyFor(publicId);

  const existing = await readOnChain(publicId, env);
  if (!existing.found) return { ok: true, notAnchored: true, hash: null, blockNumber: null };
  if (existing.revoked) return { ok: true, alreadyRevoked: true, hash: null, blockNumber: null };

  const hash = await walletClient.writeContract({
    address: cfg.contract,
    abi: CHAIN_ABI,
    functionName: 'revoke',
    args: [certKey],
    chain,
  });
  const receipt = await publicClient.waitForTransactionReceipt({ hash, confirmations: 1, timeout: 60_000 });
  if (receipt.status !== 'success') throw new Error('Revoke transaction reverted');
  return { ok: true, alreadyRevoked: false, hash, blockNumber: Number(receipt.blockNumber) };
}

module.exports = {
  CHAIN_ABI,
  chainConfig,
  chainConfigured,
  chainReadyToWrite,
  certKeyFor,
  explorerTxUrl,
  publicChainInfo,
  readOnChain,
  anchorOnChain,
  revokeOnChain,
};

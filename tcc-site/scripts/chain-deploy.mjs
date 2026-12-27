/* ─────────────────────────────────────────────────────────────────────────
   scripts/chain-deploy.mjs

   Compiles contracts/TccCertificateRegistry.sol and deploys it to Base
   (8453) or Base Sepolia (84532). Never prints the deployer private key.

     CHAIN_RPC_URL=... DEPLOYER_PRIVATE_KEY=0x... CHAIN_ID=84532 \
       node scripts/chain-deploy.mjs
   ───────────────────────────────────────────────────────────────────────── */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const solc = require('solc');
const {
  createPublicClient,
  createWalletClient,
  http,
} = require('viem');
const { privateKeyToAccount } = require('viem/accounts');
const { base, baseSepolia } = require('viem/chains');

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = path.join(ROOT, 'contracts/TccCertificateRegistry.sol');

async function main() {
  const rpc = String(process.env.CHAIN_RPC_URL || '').trim();
  const key = String(process.env.DEPLOYER_PRIVATE_KEY || process.env.CERT_ISSUER_PRIVATE_KEY || '').trim();
  const chainId = Number(process.env.CHAIN_ID || 84532);
  if (!rpc) throw new Error('CHAIN_RPC_URL is required');
  if (!/^0x[0-9a-fA-F]{64}$/.test(key)) throw new Error('DEPLOYER_PRIVATE_KEY must be a 0x + 64 hex private key');

  const source = fs.readFileSync(SOURCE, 'utf8');
  const input = {
    language: 'Solidity',
    sources: { 'TccCertificateRegistry.sol': { content: source } },
    settings: { optimizer: { enabled: true, runs: 200 }, outputSelection: { '*': { '*': ['abi', 'evm.bytecode.object'] } } },
  };
  const compiled = JSON.parse(solc.compile(JSON.stringify(input)));
  const errors = (compiled.errors || []).filter((e) => e.severity === 'error');
  if (errors.length) throw new Error(`Solidity compile failed: ${errors.map((e) => e.formattedMessage).join('\n')}`);
  const artifact = compiled.contracts['TccCertificateRegistry.sol'].TccCertificateRegistry;
  const abi = artifact.abi;

  const chain = chainId === 8453 ? base : chainId === 84532 ? baseSepolia : {
    id: chainId,
    name: `chain-${chainId}`,
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    rpcUrls: { default: { http: [rpc] } },
  };
  const transport = http(rpc, { timeout: 20_000 });
  const account = privateKeyToAccount(key);
  const walletClient = createWalletClient({ account, chain, transport });
  const publicClient = createPublicClient({ chain, transport });

  const hash = await walletClient.deployContract({ abi, bytecode: artifact.evm.bytecode.object, args: [] });
  const receipt = await publicClient.waitForTransactionReceipt({ hash, confirmations: 1, timeout: 120_000 });
  if (receipt.status !== 'success' || !receipt.contractAddress) throw new Error('Deployment failed');
  const explorer = process.env.CHAIN_EXPLORER_URL || (chainId === 8453 ? 'https://basescan.org' : 'https://sepolia.basescan.org');
  console.log(JSON.stringify({
    chain_id: chainId,
    chain: chain.name,
    contract_address: receipt.contractAddress,
    deployer: account.address,
    tx_hash: hash,
    block_number: Number(receipt.blockNumber),
    explorer_tx: `${explorer.replace(/\/+$/, '')}/tx/${hash}`,
    next_step: `Set CERT_REGISTRY_ADDRESS=${receipt.contractAddress} and CHAIN_ENABLED=1 on the server`,
  }, null, 2));
}

main().catch((e) => {
  console.error('Contract deploy failed:', e.message);
  process.exitCode = 1;
});

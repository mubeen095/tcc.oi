const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');

const ROOT = path.join(__dirname, '..');
const requireHere = createRequire(__filename);

const CHAIN_ENV = {
  CHAIN_ENABLED: '1',
  CHAIN_ID: '84532',
  CHAIN_NAME: 'base-sepolia',
  CHAIN_RPC_URL: 'https://sepolia.base.org',
  CHAIN_EXPLORER_URL: 'https://sepolia.basescan.org',
  CERT_REGISTRY_ADDRESS: '0x1111111111111111111111111111111111111111',
  CERT_ISSUER_PRIVATE_KEY: '0x' + 'a'.repeat(64),
};

async function withEnv(patch, fn) {
  const prev = {};
  for (const [k, v] of Object.entries(patch)) {
    prev[k] = process.env[k];
    if (v === undefined) delete process.env[k]; else process.env[k] = v;
  }
  try { return await fn(); } finally {
    for (const [k, v] of Object.entries(prev)) {
      if (v === undefined) delete process.env[k]; else process.env[k] = v;
    }
  }
}

function mockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: '',
    setHeader(k, v) { this.headers[k] = v; },
    writeHead(status, headers = {}) { this.statusCode = status; Object.assign(this.headers, headers); },
    end(body) { if (body) this.body = body; },
  };
}

function mockReq(url = '/') {
  return {
    method: 'GET',
    url,
    query: Object.fromEntries(new URL('http://x' + url).searchParams),
    headers: {},
    async *[Symbol.asyncIterator]() {},
  };
}

/** Minimal stateful SQL shim for the anchor table + certificate lookup. */
function makeDb(certRow) {
  const anchors = [];
  let nextId = 1;
  const sql = (strings, ...values) => {
    const text = strings.join('?');
    if (/INSERT INTO tcc_audit_logs/.test(text)) return Promise.resolve({ rows: [] });
    if (/FROM tcc_certificates WHERE public_id/.test(text)) {
      return Promise.resolve({ rows: certRow.public_id === values[0] ? [certRow] : [] });
    }
    if (/FROM tcc_certificates WHERE id/.test(text)) {
      return Promise.resolve({ rows: String(certRow.id) === String(values[0]) ? [certRow] : [] });
    }
    if (/INSERT INTO tcc_blockchain_anchors/.test(text)) {
      if (!anchors.some((a) => a.certificate_id === values[0] && a.chain_id === values[1])) {
        anchors.push({
          id: nextId++,
          certificate_id: values[0],
          chain_id: values[1],
          chain_name: values[2],
          contract_address: values[3],
          cert_key: values[4],
          record_hash: values[5],
          anchor_status: 'pending',
          anchor_tx_hash: null,
          anchor_block_number: null,
          anchored_at: null,
          revoke_status: 'not_required',
          revoke_tx_hash: null,
          revoke_block_number: null,
          revoked_at: null,
          attempts: 0,
          last_error: null,
          updated_at: new Date().toISOString(),
        });
      }
      return Promise.resolve({ rows: [] });
    }
    if (/SELECT \* FROM tcc_blockchain_anchors/.test(text)) {
      return Promise.resolve({ rows: anchors.filter((a) => a.certificate_id === values[0] && a.chain_id === values[1]) });
    }
    if (/SELECT a\.id, a\.certificate_id/.test(text)) {
      return Promise.resolve({ rows: anchors.filter((a) => a.chain_id === values[0] && (a.anchor_status === 'pending' || a.anchor_status === 'failed' || a.revoke_status === 'pending' || a.revoke_status === 'failed')) });
    }
    if (/UPDATE tcc_blockchain_anchors/.test(text)) {
      const row = anchors.find((a) => a.id === values[values.length - 1]);
      if (row) {
        if (/SET anchor_status = 'confirmed'/.test(text)) {
          row.anchor_status = 'confirmed';
          row.anchor_tx_hash = values[0];
          row.anchor_block_number = values[1];
          row.anchored_at = new Date().toISOString();
          if (values[4]) row.revoke_status = 'pending';
          row.last_error = null;
        } else if (/SET anchor_status = 'failed'/.test(text)) {
          row.anchor_status = 'failed';
          row.last_error = values[0];
        } else if (/SET revoke_status = 'confirmed'/.test(text)) {
          row.revoke_status = 'confirmed';
          row.revoke_tx_hash = values[0];
          row.revoke_block_number = values[1];
          row.revoked_at = new Date().toISOString();
          row.last_error = null;
        } else if (/SET revoke_status = 'failed'/.test(text)) {
          row.revoke_status = 'failed';
          row.last_error = values[0];
        } else if (/SET anchor_status = CASE/.test(text)) {
          row.anchor_status = 'skipped';
          row.revoke_status = 'not_required';
        } else if (/SET revoke_status = 'pending'/.test(text)) {
          row.revoke_status = 'pending';
        }
        row.attempts += 1;
        row.updated_at = new Date().toISOString();
      }
      return Promise.resolve({ rows: [] });
    }
    return Promise.resolve({ rows: [] });
  };
  return { sql, anchors };
}

test('Solidity registry compiles and its ABI matches the viem client ABI', () => {
  const solc = requireHere('solc');
  const { getFunctionSelector } = requireHere('viem');
  const { CHAIN_ABI } = requireHere(path.join(ROOT, 'api/_chain.js'));
  const source = fs.readFileSync(path.join(ROOT, 'contracts/TccCertificateRegistry.sol'), 'utf8');
  const input = {
    language: 'Solidity',
    sources: { 'TccCertificateRegistry.sol': { content: source } },
    settings: { optimizer: { enabled: true, runs: 200 }, outputSelection: { '*': { '*': ['abi', 'evm.bytecode.object'] } } },
  };
  const compiled = JSON.parse(solc.compile(JSON.stringify(input)));
  const errors = (compiled.errors || []).filter((e) => e.severity === 'error');
  assert.equal(errors.length, 0, errors.map((e) => e.formattedMessage).join('\n'));
  const artifact = compiled.contracts['TccCertificateRegistry.sol'].TccCertificateRegistry;
  assert.ok(artifact.evm.bytecode.object.length > 100);
  const selectorFor = (fn) => getFunctionSelector(
    `${fn.name}(${(fn.inputs || []).map((input) => input.type).join(',')})`
  );
  const compiledSelectors = new Set(artifact.abi.filter((x) => x.type === 'function').map((x) => selectorFor(x)));
  for (const fn of CHAIN_ABI) {
    assert.ok(compiledSelectors.has(selectorFor(fn)), `missing compiled selector for ${fn.name}`);
  }
  assert.doesNotMatch(source, /string|address\s+public\s+\w+\s*=|mapping\(address/i);
});

test('canonical record hash is deterministic and detects tampering of every protected field', () => {
  const { recordDigest, canonicalRecord } = requireHere(path.join(ROOT, 'lib/cert-hash.cjs'));
  const baseRow = {
    public_id: 'TCC-CERT-ABCD-EFGH-IJKL',
    recipient_name: 'Ada Lovelace',
    course_title: 'AI Engineering',
    certificate_title: 'TCC AI Engineering Certificate',
    issuer_name: 'The Coding Company',
    issue_date: '2026-12-27',
    expiry_date: null,
  };
  const expected = recordDigest(baseRow);
  assert.match(expected, /^0x[0-9a-f]{64}$/);
  assert.equal(recordDigest({ ...baseRow, recipient_name: '  Ada Lovelace  ' }), expected);
  for (const field of ['public_id', 'recipient_name', 'course_title', 'certificate_title', 'issuer_name', 'issue_date', 'expiry_date']) {
    const value = field === 'expiry_date' ? '2027-01-01' : field === 'issue_date' ? '2026-12-28' : 'changed';
    assert.notEqual(recordDigest({ ...baseRow, [field]: value }), expected, `${field} must affect digest`);
  }
  assert.equal(canonicalRecord(baseRow).public_id, baseRow.public_id);
  assert.equal(recordDigest({ ...baseRow, verification_hash: 'ignored', final_score: 99 }), expected);
});

test('chain config helpers stay disabled by default and never leak the private key', async () => {
  const chain = requireHere(path.join(ROOT, 'api/_chain.js'));
  await withEnv({ CHAIN_ENABLED: undefined, CERT_ISSUER_PRIVATE_KEY: undefined }, () => {
    assert.equal(chain.chainConfigured(), false);
    assert.equal(chain.chainReadyToWrite(), false);
    assert.equal(chain.publicChainInfo().enabled, false);
  });
  await withEnv(CHAIN_ENV, () => {
    assert.equal(chain.chainConfigured(), true);
    assert.equal(chain.chainReadyToWrite(), true);
    assert.match(chain.certKeyFor('TCC-CERT-ABCD-EFGH-IJKL'), /^0x[0-9a-f]{64}$/);
    assert.equal(chain.certKeyFor('tcc-cert-abcd-efgh-ijkl'), chain.certKeyFor('TCC-CERT-ABCD-EFGH-IJKL'));
    const tx = '0x' + 'b'.repeat(64);
    assert.equal(chain.explorerTxUrl(chain.chainConfig(), tx), 'https://sepolia.basescan.org/tx/' + tx);
    assert.equal(chain.explorerTxUrl(chain.chainConfig(), 'bad'), null);
    const info = JSON.stringify(chain.publicChainInfo());
    assert.doesNotMatch(info, /a{64}/);
  });
});

test('anchor lifecycle: pending -> confirmed -> revoked, failure retries, tamper shows mismatch', async () => {
  const chainPath = requireHere.resolve(path.join(ROOT, 'api/_chain.js'));
  const chain = requireHere(chainPath);
  const dbModulePath = requireHere.resolve(path.join(ROOT, 'api/_db.js'));
  const pgPath = requireHere.resolve('@vercel/postgres');
  const storePath = requireHere.resolve(path.join(ROOT, 'api/_chain-store.js'));

  const cert = {
    id: 7,
    public_id: 'TCC-CERT-ABCD-EFGH-IJKL',
    recipient_name: 'Grace Hopper',
    course_title: 'Cloud Foundations',
    certificate_title: 'TCC Cloud Foundations Certificate',
    issuer_name: 'The Coding Company',
    issue_date: '2026-12-27',
    expiry_date: null,
    status: 'active',
  };
  const { sql, anchors } = makeDb(cert);
  const digest = requireHere(path.join(ROOT, 'lib/cert-hash.cjs')).recordDigest(cert);
  const chainState = { found: false, recordHash: null, revoked: false, fail: false };

  const previous = {
    chain: requireHere.cache[chainPath],
    db: requireHere.cache[dbModulePath],
    pg: requireHere.cache[pgPath],
    store: requireHere.cache[storePath],
  };

  requireHere.cache[chainPath] = {
    id: chainPath, filename: chainPath, loaded: true,
    exports: {
      ...chain,
      readOnChain: async () => ({ found: chainState.found, configured: true, recordHash: chainState.recordHash, revoked: chainState.revoked }),
      anchorOnChain: async () => {
        if (chainState.fail) throw new Error('RPC temporarily unavailable');
        chainState.found = true;
        chainState.recordHash = digest;
        return { ok: true, alreadyAnchored: false, hash: '0x' + 'c'.repeat(64), blockNumber: 12345678 };
      },
      revokeOnChain: async () => {
        if (chainState.fail) throw new Error('RPC temporarily unavailable');
        chainState.revoked = true;
        return { ok: true, alreadyRevoked: false, hash: '0x' + 'd'.repeat(64), blockNumber: 12345679 };
      },
    },
  };
  requireHere.cache[pgPath] = { id: pgPath, filename: pgPath, loaded: true, exports: { sql } };
  requireHere.cache[dbModulePath] = {
    id: dbModulePath, filename: dbModulePath, loaded: true,
    exports: {
      sql,
      json: (res, status, body) => { res.statusCode = status; res.end(JSON.stringify(body)); },
      readJson: async () => ({}),
      getSessionMember: async () => null,
    },
  };
  delete requireHere.cache[storePath];

  try {
    const store = requireHere(storePath);
    await withEnv(CHAIN_ENV, async () => {
      // Disabled chain: issuance still succeeds cleanly.
      await withEnv({ CHAIN_ENABLED: '0' }, async () => {
        const disabled = await store.queueAndAnchor(cert);
        assert.equal(disabled.reason, 'chain disabled');
        const view = await store.blockchainView(cert);
        assert.equal(view.enabled, false);
        assert.equal(view.anchored, false);
      });

      // Queued anchor (inline disabled) => pending proof.
      const queued = await store.queueAndAnchor(cert, { inline: false });
      assert.equal(queued.ok, true);
      assert.equal(anchors.length, 1);
      assert.equal(anchors[0].anchor_status, 'pending');
      const pendingView = await store.blockchainView(cert);
      assert.equal(pendingView.proof_state, 'pending');
      assert.equal(pendingView.anchored, false);
      assert.equal(pendingView.record_hash, digest);
      assert.equal(pendingView.explorer_url, null);

      // Failure => stays queued for retry, never throws.
      chainState.fail = true;
      const failed = await store.attemptAnchor(cert, anchors[0]);
      assert.equal(failed.ok, false);
      assert.equal(anchors[0].anchor_status, 'failed');
      assert.match(anchors[0].last_error, /RPC temporarily unavailable/);

      chainState.fail = false;
      const worker = await store.processPendingAnchors();
      assert.equal(worker.processed, 1);
      assert.equal(anchors[0].anchor_status, 'confirmed');
      const confirmed = await store.blockchainView(cert, { live: true });
      assert.equal(confirmed.proof_state, 'verified');
      assert.equal(confirmed.matched, true);
      assert.equal(confirmed.block_number, 12345678);
      assert.equal(confirmed.explorer_url, 'https://sepolia.basescan.org/tx/' + '0x' + 'c'.repeat(64));

      // Tampered DB record => mismatch, not "verified".
      const tampered = await store.blockchainView({ ...cert, recipient_name: 'Someone Else' }, { live: true });
      assert.equal(tampered.proof_state, 'mismatch');
      assert.equal(tampered.matched, false);

      // Revocation queues and confirms on-chain.
      cert.status = 'revoked';
      chainState.fail = true;
      const revokeFail = await store.queueAndRevoke(cert.public_id);
      assert.equal(revokeFail.ok, false);
      assert.equal(anchors[0].revoke_status, 'failed');
      chainState.fail = false;
      const revokeDone = await store.processPendingAnchors();
      assert.equal(revokeDone.processed, 1);
      assert.equal(anchors[0].revoke_status, 'confirmed');
      const revokedView = await store.blockchainView(cert, { live: true });
      assert.equal(revokedView.onchain_status, 'revoked');
      assert.equal(revokedView.proof_state, 'revoked');
      assert.ok(revokedView.revoke_explorer_url);
      assert.doesNotMatch(JSON.stringify(revokedView), /a{64}/);
    });
  } finally {
    for (const [k, v] of Object.entries(previous)) {
      if (v) requireHere.cache[k] = v; else delete requireHere.cache[k];
    }
  }
});

test('public verify page renders on-chain proof honestly and contains no secrets', () => {
  const html = fs.readFileSync(path.join(ROOT, 'public/verify/index.html'), 'utf8');
  assert.match(html, /On-chain proof verified/);
  assert.match(html, /Blockchain anchor pending/);
  assert.match(html, /No personal details are stored on-chain/);
  assert.match(html, /data\.blockchain/);
  assert.doesNotMatch(html, /CERT_ISSUER_PRIVATE_KEY|DEPLOYER_PRIVATE_KEY|CHAIN_RPC_URL/i);
});

test('additive blockchain table exists in schema without touching legacy tables', () => {
  const sql = fs.readFileSync(path.join(ROOT, 'scripts/schema-lms.js'), 'utf8');
  const statements = [...sql.matchAll(/sql`([\s\S]*?)`/g)].map((m) => m[1]).join('\n');
  assert.match(statements, /CREATE TABLE IF NOT EXISTS tcc_blockchain_anchors/);
  assert.match(statements, /tcc_chain_anchor_status_idx/);
  assert.doesNotMatch(statements, /\b(DROP|ALTER|TRUNCATE)\b/i);
});

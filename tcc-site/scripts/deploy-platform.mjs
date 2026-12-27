/* ─────────────────────────────────────────────────────────────────────────
   scripts/deploy-platform.mjs

   One-command deployment once credentials exist in tcc-site/.env.deploy
   (gitignored; copy from .env.deploy.example). Never prints secret values.

     node scripts/deploy-platform.mjs --dry-run   # validate + local checks only
     node scripts/deploy-platform.mjs             # commit, push, migrate, deploy

   Moodle VPS provisioning remains in deploy/moodle/README.md because it needs
   DNS/TLS + interactive plugin setup; set MOODLE_VPS_* to copy the stack.
   ───────────────────────────────────────────────────────────────────────── */

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SITE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.join(SITE, '..');
const ENV_FILE = path.join(SITE, '.env.deploy');
const DRY_RUN = process.argv.includes('--dry-run');

function readEnv(file) {
  if (!fs.existsSync(file)) return {};
  const out = {};
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && m[2] && !m[2].startsWith('#')) out[m[1]] = m[2].trim();
  }
  return out;
}

const env = readEnv(ENV_FILE);
const secrets = Object.values(env).filter(Boolean);
const mask = (text) => secrets.reduce((s, v) => s.split(v).join('***'), String(text || ''));

function run(label, cmd, args, opts = {}) {
  console.log(`\n▸ ${label}`);
  const res = spawnSync(cmd, args, {
    cwd: opts.cwd || SITE,
    env: { ...process.env, ...(opts.env || {}) },
    encoding: 'utf8',
    input: opts.input,
    stdio: opts.input !== undefined ? ['pipe', 'pipe', 'pipe'] : ['ignore', 'pipe', 'pipe'],
  });
  if (res.stdout) process.stdout.write(mask(res.stdout));
  if (res.stderr) process.stderr.write(mask(res.stderr));
  if (res.error) throw new Error(`${label}: ${res.error.message}`);
  if (res.status !== 0) throw new Error(`${label}: exit ${res.status}`);
}

function requireVars(names) {
  const missing = names.filter((n) => !env[n]);
  if (missing.length) throw new Error(`Missing in .env.deploy: ${missing.join(', ')}`);
}

try {
  requireVars(['GITHUB_TOKEN', 'POSTGRES_URL', 'VERCEL_TOKEN', 'VERCEL_ORG_ID', 'VERCEL_PROJECT_ID',
    'R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_BUCKET']);

  run('Tests', 'npm', ['test']);
  run('SEO audit', 'node', ['scripts/build-sitemap.mjs']);
  run('SEO audit', 'node', ['scripts/audit-seo.mjs']);
  run('Brand check', 'npm', ['run', 'verify:brand']);

  if (DRY_RUN) {
    console.log('\nDry run OK — credentials present, local validation passed. No commit/push/deploy performed.');
    process.exit(0);
  }

  /* Commit all validated work (preserves pre-existing deletions under public/verify
     and public/cert-plus). */
  run('Git status', 'git', ['status', '--short'], { cwd: REPO });
  run('Git add', 'git', ['add', '-A'], { cwd: REPO });
  const staged = spawnSync('git', ['diff', '--cached', '--quiet'], { cwd: REPO });
  if (staged.status !== 0) {
    run('Git commit', 'git', ['commit', '-m', 'Build TCC LMS, exam, proctoring and certificate verification platform'], { cwd: REPO });
  }

  /* Push with a per-command Authorization header so the remote URL stays unchanged
     and the token is never persisted in .git/config. */
  run('Git push', 'git', [
    '-c', `http.extraheader=AUTHORIZATION: bearer ${env.GITHUB_TOKEN}`,
    'push', 'origin', 'main',
  ], { cwd: REPO });

  const dbEnv = { POSTGRES_URL: env.POSTGRES_URL };
  run('Additive LMS schema migration', 'npm', ['run', 'db:setup:lms'], { env: dbEnv });

  const vercelEnv = {
    VERCEL_TOKEN: env.VERCEL_TOKEN,
    VERCEL_ORG_ID: env.VERCEL_ORG_ID,
    VERCEL_PROJECT_ID: env.VERCEL_PROJECT_ID,
  };
  const serverVars = {
    POSTGRES_URL: env.POSTGRES_URL,
    TCC_LMS_SERVICE_TOKEN: env.TCC_LMS_SERVICE_TOKEN || '',
    TCC_CERT_ISSUER_NAME: env.TCC_CERT_ISSUER_NAME || 'The Coding Company',
    TCC_CERT_VERIFY_BASE_URL: env.TCC_CERT_VERIFY_BASE_URL || 'https://thecodingcompany.io/verify',
    R2_ACCOUNT_ID: env.R2_ACCOUNT_ID,
    R2_ACCESS_KEY_ID: env.R2_ACCESS_KEY_ID,
    R2_SECRET_ACCESS_KEY: env.R2_SECRET_ACCESS_KEY,
    R2_BUCKET: env.R2_BUCKET,
    MOODLE_BASE_URL: env.MOODLE_BASE_URL || '',
    MOODLE_WS_TOKEN: env.MOODLE_WS_TOKEN || '',
    CHAIN_ENABLED: env.CHAIN_ENABLED || '',
    CHAIN_ID: env.CHAIN_ID || '',
    CHAIN_NAME: env.CHAIN_NAME || '',
    CHAIN_RPC_URL: env.CHAIN_RPC_URL || '',
    CHAIN_EXPLORER_URL: env.CHAIN_EXPLORER_URL || '',
    CERT_REGISTRY_ADDRESS: env.CERT_REGISTRY_ADDRESS || '',
    CERT_ISSUER_PRIVATE_KEY: env.CERT_ISSUER_PRIVATE_KEY || '',
  };
  for (const [key, value] of Object.entries(serverVars)) {
    if (!value) continue;
    run(`Vercel env ${key}`, 'vercel', ['env', 'add', key, 'production', '--force'], {
      env: vercelEnv, input: value + '\n',
    });
  }
  run('Vercel production deploy', 'vercel', ['deploy', '--prod', '--yes'], { env: vercelEnv });

  if (env.MOODLE_VPS_HOST && env.MOODLE_VPS_USER && env.MOODLE_VPS_SSH_KEY) {
    const ssh = ['-i', env.MOODLE_VPS_SSH_KEY, '-o', 'StrictHostKeyChecking=accept-new',
      `${env.MOODLE_VPS_USER}@${env.MOODLE_VPS_HOST}`];
    run('Create Moodle stack dir', 'ssh', [...ssh, 'mkdir -p /opt/tcc-moodle']);
    run('Copy Moodle stack to VPS', 'scp', ['-i', env.MOODLE_VPS_SSH_KEY, '-o', 'StrictHostKeyChecking=accept-new',
      '-r', path.join(REPO, 'deploy/moodle') + '/.', `${env.MOODLE_VPS_USER}@${env.MOODLE_VPS_HOST}:/opt/tcc-moodle`]);
    run('Start Moodle stack', 'ssh', [...ssh, 'cd /opt/tcc-moodle && docker compose up -d']);
  }

  console.log('\nDeployment complete. Finish Moodle install + proctoring/CustomCert setup per deploy/moodle/README.md.');
} catch (e) {
  console.error(`\nDeploy stopped: ${mask(e.message)}`);
  console.error('Fill tcc-site/.env.deploy from .env.deploy.example, then rerun.');
  process.exitCode = 1;
}

#!/usr/bin/env node
/** Run the public snapshot collector only when a local snapshot is absent. */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const pages = path.resolve('data/projects-directory/pages.jsonl');
if (fs.existsSync(pages)) {
  console.log('Projects snapshot present; skipping network snapshot.');
  process.exit(0);
}

console.log('Projects snapshot missing; collecting public pages first…');
const result = spawnSync(process.execPath, [path.resolve('scripts/snapshot-open-awesome.mjs')], {
  stdio: 'inherit',
});
process.exit(result.status == null ? 1 : result.status);

#!/usr/bin/env node
/* Remove pictographic emoji from the TCC site.
 *
 *   node scripts/remove-emoji.mjs           # dry run
 *   node scripts/remove-emoji.mjs --apply   # write
 *
 * Scope: deployed page copy. HTML is cleaned site-wide (except the old
 * generated /projects snapshot), together with CERT+ content data and the
 * roadmap assets. Vendor bundles under wp-content are left untouched.
 *
 * Typography (arrows, checks, crosses, © ® ™) is kept. Picture emoji such as
 * Picture emoji are removed; semantic checks become plain ✓ / ✗ marks.
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const {
  HAS_EMOJI_RE,
  stripEmojiTextDetailed,
  stripEscapedEmojiInJs,
} = require('./emoji-utils.cjs');

const ROOT = path.resolve(process.cwd());
const SITE = path.join(ROOT, 'public');
const APPLY = process.argv.includes('--apply');

let changedFiles = 0;
let removed = 0;
const touched = [];

function stripText(text) {
  return stripEmojiTextDetailed(text, { marks: true });
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (path.relative(SITE, p) === 'projects') continue;
      walk(p, out);
    } else {
      out.push(p);
    }
  }
  return out;
}

function cleanFile(file) {
  const before = fs.readFileSync(file, 'utf8');
  if (!HAS_EMOJI_RE.test(before)) return;
  const { text: after, count } = stripText(before);
  if (after === before) return;
  changedFiles++;
  removed += count;
  touched.push([count, path.relative(ROOT, file)]);
  if (APPLY) fs.writeFileSync(file, after);
}

/* 1. Page copy and metadata ------------------------------------------------ */

for (const file of walk(SITE).filter((f) => f.endsWith('.html'))) {
  cleanFile(file);
}

/* The current /projects/ page is tracked separately from its ignored legacy
   snapshot. It should be clean, but include it whenever it exists. */
for (const rel of ['projects/index.html']) {
  const file = path.join(SITE, rel);
  if (fs.existsSync(file)) cleanFile(file);
}

/* 2. CERT+ content data and roadmap assets --------------------------------- */

for (const rel of ['cert-plus/assets', 'roadmaps']) {
  const dir = path.join(SITE, rel);
  if (!fs.existsSync(dir)) continue;
  for (const file of walk(dir).filter((f) => /\.(html|css|js|json)$/.test(f))) {
    cleanFile(file);
  }
}

/* 3. Legacy inline domain data --------------------------------------------- */

const DATA_RE =
  /(<script id="domains-data" type="application\/json">)([\s\S]*?)(<\/script>)/g;

function stripEmojiKeys(value) {
  if (Array.isArray(value)) {
    for (const item of value) stripEmojiKeys(item);
    return;
  }
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      if (key === 'emoji') {
        delete value[key];
        removed++;
      } else {
        stripEmojiKeys(value[key]);
      }
    }
  }
}

for (const file of walk(SITE).filter((f) => f.endsWith('.html'))) {
  const before = fs.readFileSync(file, 'utf8');
  if (!before.includes('id="domains-data"')) continue;
  const after = before.replace(DATA_RE, (match, open, json, close) => {
    let data;
    try {
      data = JSON.parse(json);
    } catch {
      return match;
    }
    stripEmojiKeys(data);
    return open + JSON.stringify(data) + close;
  });
  if (after !== before) {
    changedFiles++;
    touched.push([1, path.relative(ROOT, file) + ' (domain emoji keys)']);
    if (APPLY) fs.writeFileSync(file, after);
  }
}

/* 4. Escaped emoji in the React bundle and other shipped app scripts -------- */

const ASSETS = path.join(SITE, 'assets');
if (fs.existsSync(ASSETS)) {
  const jsFiles = [];
  const collect = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, entry.name);
      if (entry.isDirectory()) collect(p);
      else if (entry.name.endsWith('.js')) jsFiles.push(p);
    }
  };
  collect(ASSETS);
  for (const file of jsFiles) {
    const before = fs.readFileSync(file, 'utf8');
    let after = before;
    if (path.basename(file) === 'index-9c8563fc.js') {
      after = after.replace(
        /,icon:"(?:\p{Extended_Pictographic}|\uFE0F|\u200D)+"/gu,
        () => {
          removed++;
          return '';
        },
      );
    }
    const cleaned = stripEscapedEmojiInJs(after);
    if (cleaned !== after) {
      removed++;
      after = cleaned;
    }
    if (after !== before) {
      changedFiles++;
      touched.push([1, path.relative(ROOT, file) + ' (escaped emoji)']);
      if (APPLY) fs.writeFileSync(file, after);
    }
  }
}

touched.sort((a, b) => b[0] - a[0]);
for (const [n, file] of touched.slice(0, APPLY ? 25 : 40)) {
  console.log(`${String(n).padStart(4)}  ${file}`);
}

console.log(
  `\n${APPLY ? 'applied' : 'dry run'}: ${changedFiles} file(s), ${removed} emoji removed`,
);

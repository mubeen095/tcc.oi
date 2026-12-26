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

const ROOT = path.resolve(process.cwd());
const SITE = path.join(ROOT, 'public');
const APPLY = process.argv.includes('--apply');

let changedFiles = 0;
let removed = 0;
const touched = [];

const ALLOWED = new Set([
  '→', '←', '↑', '↓', '✓', '✗', '✕', '⇄', '↔', '↕', '⇒', '⇐', '↳', '↪', '⟶', '⟵',
  '©', '®', '™',
]);

/* Picture-glyph pieces: base emoji, variation selectors, ZWJ, keycaps,
   regional-indicator flags, skin tones and emoji tag sequences. */
const EMOJI_PIECE_RE =
  /[\p{Extended_Pictographic}\uFE0F\uFE0E\u200D\u20E3\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\u{E0020}-\u{E007E}]/gu;
const HAS_EMOJI_RE =
  /[\p{Extended_Pictographic}\uFE0F\uFE0E\u200D\u20E3\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\u{E0020}-\u{E007E}]/u;

const PLACEHOLDERS = [...ALLOWED].map((ch, i) => [ch, String.fromCodePoint(0xe000 + i)]);
const PLACEHOLDER_TO_CHAR = new Map(PLACEHOLDERS.map(([ch, ph]) => [ph, ch]));

/* Replacements that keep the meaning of a frequent mark without the emoji. */
function normaliseMarks(text) {
  return text
    .replace(/\u2705/g, '✓')
    .replace(/\u2714/g, '✓')
    .replace(/\u274C/g, '✗')
    .replace(/[\u2196\u2197\u2198\u2199\u21A9\u2935]/g, '→');
}

/* Numeric entities for emoji, e.g. &#128640; or &#x1F680;. */
function stripEmojiEntities(text) {
  return text.replace(/&#(x?[0-9a-f]+);/gi, (match, code) => {
    const cp = code[0].toLowerCase() === 'x' ? parseInt(code.slice(1), 16) : parseInt(code, 10);
    if (!Number.isFinite(cp) || cp < 0 || cp > 0x10ffff) return match;
    const ch = String.fromCodePoint(cp);
    if (ALLOWED.has(ch)) return match;
    return EMOJI_PIECE_RE.test(ch) ? '' : match;
  });
}

function stripText(text) {
  let out = stripEmojiEntities(normaliseMarks(text));

  /* Protect typographic marks so their variation selector can be removed
     without losing the base character (e.g. trademark sign with variation selector -> plain ™). */
  for (const [ch, ph] of PLACEHOLDERS) out = out.split(ch).join(ph);

  let count = 0;
  out = out.replace(EMOJI_PIECE_RE, () => {
    count++;
    return '';
  });

  for (const [ph, ch] of PLACEHOLDER_TO_CHAR) out = out.split(ph).join(ch);
  return { text: out, count };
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

/* 4. Dead emoji icon fields in the React bundle ---------------------------- */

const bundle = path.join(SITE, 'assets', 'index-9c8563fc.js');
if (fs.existsSync(bundle)) {
  const before = fs.readFileSync(bundle, 'utf8');
  const after = before.replace(
    /,icon:"(?:\p{Extended_Pictographic}|\uFE0F|\u200D)+"/gu,
    () => {
      removed++;
      return '';
    },
  );
  if (after !== before) {
    changedFiles++;
    touched.push([1, path.relative(ROOT, bundle) + ' (dead icon field)']);
    if (APPLY) fs.writeFileSync(bundle, after);
  }
}

touched.sort((a, b) => b[0] - a[0]);
for (const [n, file] of touched.slice(0, APPLY ? 25 : 40)) {
  console.log(`${String(n).padStart(4)}  ${file}`);
}

console.log(
  `\n${APPLY ? 'applied' : 'dry run'}: ${changedFiles} file(s), ${removed} emoji removed`,
);

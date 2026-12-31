#!/usr/bin/env node
/**
 * inject-design-system.mjs
 *
 * Idempotently wires the live TCC design-system layer into every public HTML
 * page — including the ~200 shell pages (CERT+, verify, careers, enrol,
 * bootcamps, partners) that do not load the theme stylesheet:
 *
 *   1. /assets/css/tcc-design-system.css before </head> (last, so it layers
 *      over the page family's own CSS);
 *   2. /assets/js/tcc-design-system.js deferred before </body>;
 *   3. /assets/css/tcc-gold-theme.css + /assets/js/tcc-gold-theme.js after it,
 *      so the full golden theme is the final layer on every page.
 *
 * Mirrors the route scanner in design/figma-system/build.mjs: skips the legacy
 * projects snapshot, WordPress internals, assets/images and the untouched
 * contact-sheet.html. Safe to re-run; run after every generator in the build.
 *
 * Usage: node scripts/inject-design-system.mjs [--dry-run] [--quiet]
 */

import fs from 'node:fs';
import path from 'node:path';
import theme from './theme-tags.cjs';

const { withSidebarAssets } = theme;

const ROOT = path.resolve('public');
const DRY = process.argv.includes('--dry-run');
const QUIET = process.argv.includes('--quiet');

const SKIP_DIRS = new Set([
  'projects',
  'wp-content',
  'wp-includes',
  'node_modules',
  '.git',
  'assets',
  'images',
]);
const SKIP_FILES = new Set(['contact-sheet.html']);

const CSS_HREF = theme.cssDesign;
const JS_SRC = theme.jsDesign;
const CSS_MARKER = '<!-- TCC design system: tokens, journey rail, reveal and card motion -->';
const JS_MARKER = '<!-- TCC design system: connected-dot rail, reveal and card motion -->';

const GOLD_CSS_HREF = theme.cssGold;
const GOLD_JS_SRC = theme.jsGold;
const GOLD_CSS_MARKER = '<!-- TCC gold theme: complete-site golden palette, course covers, hero motion and live counter -->';
const GOLD_JS_MARKER = '<!-- TCC gold theme: live counter, course filters and gold constellation motion -->';

function walkHtml(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walkHtml(full, acc);
    } else if (entry.name.endsWith('.html') && !SKIP_FILES.has(entry.name)) {
      acc.push(full);
    }
  }
  return acc;
}

const files = walkHtml(ROOT).sort();
const report = { total: files.length, cssAdded: 0, jsAdded: 0, goldCssAdded: 0, goldJsAdded: 0, changed: 0, skipped: 0, missing: [] };

for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  const rel = path.relative(ROOT, file);
  const headClose = html.toLowerCase().indexOf('</head>');
  const bodyClose = html.toLowerCase().lastIndexOf('</body>');

  if (headClose === -1 || bodyClose === -1) {
    report.missing.push(rel);
    continue;
  }

  let next = html;
  let touched = false;

  if (next.includes('/assets/css/tcc-design-system.css')) {
    const updated = next.replace(/\/assets\/css\/tcc-design-system\.css(?:\?v=[^"'\s>]*)?/g, CSS_HREF);
    if (updated !== next) { next = updated; touched = true; }
  }

  if (!next.includes('/assets/css/tcc-design-system.css')) {
    const indent = /\n([ \t]*)<\/head>/i.exec(next);
    const pad = indent ? indent[1] : '';
    const block = `${pad}${CSS_MARKER}\n${pad}<link rel="stylesheet" href="${CSS_HREF}" />\n`;
    const at = next.toLowerCase().indexOf('</head>');
    next = next.slice(0, at) + block + next.slice(at);
    report.cssAdded += 1;
    touched = true;
  }

  if (next.includes('/assets/js/tcc-design-system.js')) {
    const updated = next.replace(/\/assets\/js\/tcc-design-system\.js(?:\?v=[^"'\s>]*)?/g, JS_SRC);
    if (updated !== next) { next = updated; touched = true; }
  }

  if (!next.includes('/assets/js/tcc-design-system.js')) {
    const close = next.toLowerCase().lastIndexOf('</body>');
    const indent = /\n([ \t]*)<\/body>/i.exec(next);
    const pad = indent ? indent[1] : '';
    const block = `${pad}${JS_MARKER}\n${pad}<script src="${JS_SRC}" defer></script>\n`;
    next = next.slice(0, close) + block + next.slice(close);
    report.jsAdded += 1;
    touched = true;
  }

  if (next.includes('/assets/css/tcc-gold-theme.css')) {
    const updated = next.replace(/\/assets\/css\/tcc-gold-theme\.css(?:\?v=[^"'\s>]*)?/g, GOLD_CSS_HREF);
    if (updated !== next) { next = updated; touched = true; }
  }

  if (!next.includes('/assets/css/tcc-gold-theme.css')) {
    const indent = /\n([ \t]*)<\/head>/i.exec(next);
    const pad = indent ? indent[1] : '';
    const block = `${pad}${GOLD_CSS_MARKER}\n${pad}<link rel="stylesheet" href="${GOLD_CSS_HREF}" />\n`;
    const at = next.toLowerCase().indexOf('</head>');
    next = next.slice(0, at) + block + next.slice(at);
    report.goldCssAdded += 1;
    touched = true;
  }

  if (next.includes('/assets/js/tcc-gold-theme.js')) {
    const updated = next.replace(/\/assets\/js\/tcc-gold-theme\.js(?:\?v=[^"'\s>]*)?/g, GOLD_JS_SRC);
    if (updated !== next) { next = updated; touched = true; }
  }

  if (!next.includes('/assets/js/tcc-gold-theme.js')) {
    const close = next.toLowerCase().lastIndexOf('</body>');
    const indent = /\n([ \t]*)<\/body>/i.exec(next);
    const pad = indent ? indent[1] : '';
    const block = `${pad}${GOLD_JS_MARKER}\n${pad}<script src="${GOLD_JS_SRC}" defer></script>\n`;
    next = next.slice(0, close) + block + next.slice(close);
    report.goldJsAdded += 1;
    touched = true;
  }

  const withSidebar = withSidebarAssets(next);
  if (withSidebar !== next) { next = withSidebar; touched = true; }

  if (!touched) {
    report.skipped += 1;
    continue;
  }

  report.changed += 1;
  if (!DRY) fs.writeFileSync(file, next);
}

if (!QUIET || DRY) {
  console.log(`${DRY ? '[dry run] ' : ''}pages: ${report.total}`);
}
console.log(`design system + gold theme wired: ${report.changed} changed, ${report.skipped} already wired (ds css +${report.cssAdded}, ds js +${report.jsAdded}, gold css +${report.goldCssAdded}, gold js +${report.goldJsAdded})`);
if (report.missing.length) {
  console.log(`missing anchors: ${report.missing.length}`);
  for (const entry of report.missing.slice(0, 20)) console.log(`  ${entry}`);
}

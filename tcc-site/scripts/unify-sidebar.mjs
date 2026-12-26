#!/usr/bin/env node
/**
 * unify-sidebar.mjs
 *
 * Replaces every legacy static sidebar inner markup with the canonical
 * scripts/tcc-sidebar.cjs markup (route-derived active state), removes the
 * old inline sidebar-collapse snippet, and wires the shared sidebar CSS/JS as
 * the final head/body assets. React (#root) pages only get the shared assets;
 * public/assets/js/tcc-sidebar.js mounts their canonical fixed rail.
 *
 * Skips public/projects (generated snapshot) and non-sidebar pages.
 * Idempotent. Usage: node scripts/unify-sidebar.mjs [--dry-run]
 */

import fs from 'node:fs';
import path from 'node:path';
import sidebar from './tcc-sidebar.cjs';
import theme from './theme-tags.cjs';

const { sidebarAside } = sidebar;
const { withSidebarAssets } = theme;

const ROOT = path.resolve(import.meta.dirname, '..');
const PUBLIC = path.join(ROOT, 'public');
const DRY = process.argv.includes('--dry-run');

const SKIP_DIRS = new Set([
  'projects',
  'assets',
  'wp-content',
  'wp-includes',
  'images',
  'node_modules',
  '.git',
]);
const SKIP_FILES = new Set(['contact-sheet.html']);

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

function routeFor(file) {
  const rel = path.relative(PUBLIC, file).split(path.sep).join('/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel;
}

const LEGACY_COLLAPSE_RE =
  /(?:[ \t]*\/\/\s*sidebar collapse[^\n]*\r?\n)?[ \t]*function setCollapsed\(c\) \{[\s\S]*?\n[ \t]*setCollapsed\(false\);\r?\n(?:[ \t]*\r?\n)?/g;

function replaceRootSidebar(html, route) {
  const openRe = /<aside\b[^>]*>/gi;
  let match;
  while ((match = openRe.exec(html))) {
    const tag = match[0];
    const classMatch = /\bclass=["']([^"']*)["']/i.exec(tag);
    if (!classMatch) continue;
    const classAttr = classMatch[1].trim();
    const tokens = classAttr.split(/\s+/);
    const isSidebar = tokens.some(
      (t) => t === 'sidebar' || t === 'tcc-sidebar' || t === 'tcc-site-sidebar'
    );
    if (!isSidebar) continue;

    const openEnd = match.index + tag.length;
    const closeAt = html.indexOf('</aside>', openEnd);
    if (closeAt === -1) throw new Error('unclosed sidebar aside');
    const end = closeAt + '</aside>'.length;

    let lineStart = html.lastIndexOf('\n', match.index) + 1;
    let indent = html.slice(lineStart, match.index);
    if (!/^[ \t]*$/.test(indent)) {
      lineStart = match.index;
      indent = '';
    }

    const replacement = sidebarAside({ rootClass: classAttr, route, indent });
    return {
      html: html.slice(0, lineStart) + replacement + html.slice(end),
      changed: html.slice(lineStart, end) !== replacement,
    };
  }
  return { html, changed: false, missing: true };
}

const files = walkHtml(PUBLIC).sort();
const report = {
  scanned: files.length,
  targets: 0,
  staticPages: 0,
  reactPages: 0,
  asideChanged: 0,
  collapseRemoved: 0,
  assetsChanged: 0,
  changed: 0,
  skipped: 0,
  missing: [],
};

for (const file of files) {
  const rel = path.relative(ROOT, file);
  const original = fs.readFileSync(file, 'utf8');
  const hasRoot = /\bid=["']root["']/i.test(original);
  const hasLegacyAside = /<aside\b[^>]*\bclass=["'][^"']*\b(?:sidebar|tcc-sidebar|tcc-site-sidebar)\b[^"']*["']/i.test(
    original
  );
  if (!hasRoot && !hasLegacyAside) {
    report.skipped += 1;
    continue;
  }

  report.targets += 1;
  let next = original;
  let asideChanged = false;
  let collapseRemoved = false;

  if (hasLegacyAside) {
    report.staticPages += 1;
    const replaced = replaceRootSidebar(next, routeFor(file));
    if (replaced.missing) {
      report.missing.push(rel);
      continue;
    }
    next = replaced.html;
    asideChanged = replaced.changed;
  } else {
    report.reactPages += 1;
  }

  const beforeCollapse = next;
  next = next.replace(LEGACY_COLLAPSE_RE, '');
  collapseRemoved = next !== beforeCollapse;
  if (collapseRemoved) report.collapseRemoved += 1;

  const beforeAssets = next;
  next = withSidebarAssets(next);
  const assetsChanged = next !== beforeAssets;

  if (asideChanged) report.asideChanged += 1;
  if (assetsChanged) report.assetsChanged += 1;

  if (next !== original) {
    report.changed += 1;
    if (!DRY) fs.writeFileSync(file, next, 'utf8');
  }
}

console.log(`${DRY ? '[dry run] ' : ''}sidebar unification`);
console.log(
  JSON.stringify(
    {
      scanned: report.scanned,
      targets: report.targets,
      staticPages: report.staticPages,
      reactPages: report.reactPages,
      changed: report.changed,
      asideChanged: report.asideChanged,
      collapseRemoved: report.collapseRemoved,
      assetsChanged: report.assetsChanged,
      skipped: report.skipped,
      missing: report.missing,
    },
    null,
    2
  )
);

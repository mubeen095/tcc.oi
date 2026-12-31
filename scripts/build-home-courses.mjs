#!/usr/bin/env node
/**
 * Renders every published CERT+ credential into the homepage gold course
 * grid from public/assets/gold/courses/manifest.json (written by
 * scripts/build-cert-plus-pages.js). Idempotent via HTML markers.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = path.join(ROOT, 'public');
const HOME = path.join(PUBLIC, 'index.html');
const MANIFEST = path.join(PUBLIC, 'assets/gold/courses/manifest.json');

if (!fs.existsSync(MANIFEST)) {
  console.error('Missing course manifest. Run scripts/build-cert-plus-pages.js first.');
  process.exit(1);
}
const data = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
let html = fs.readFileSync(HOME, 'utf8');

const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugClass = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

function card(c, index) {
  const search = [c.title, c.role, c.domainName, c.level, c.code, c.tagline].join(' ').toLowerCase();
  return `<a class="tcc-course-card" href="${esc(c.href)}" data-course-card data-level="${esc(c.level)}" data-domain="${esc(c.cat)}" data-search="${esc(search)}" style="--course-i:${index}">
  <span class="tcc-course-cover">
    <img src="${esc(c.cover)}" alt="" loading="lazy" decoding="async" width="1200" height="675" />
    <span class="tcc-course-level">${esc(c.level)}</span>
    <span class="tcc-course-code">${esc(c.code)}</span>
  </span>
  <span class="tcc-course-body">
    <span class="tcc-course-domain">${esc(c.domainShort)}</span>
    <span class="tcc-course-title">${esc(c.title)}</span>
    <span class="tcc-course-desc">${esc(c.tagline)}</span>
    <span class="tcc-course-foot">
      <span class="tcc-course-role">${esc(c.role)}</span>
      <span class="tcc-course-link">View credential ${ARROW}</span>
    </span>
  </span>
</a>`;
}

function replaceBlock(source, name, value) {
  const re = new RegExp(`(<!-- tcc-home-${name}:start -->)[\\s\\S]*?(<!-- tcc-home-${name}:end -->)`);
  if (!re.test(source)) throw new Error(`Homepage marker tcc-home-${name} not found`);
  return source.replace(re, `$1\n${value}\n$2`);
}

const levelButtons = ['All levels', ...data.levels].map((lvl, i) =>
  `<button class="tcc-course-chip${i === 0 ? ' is-active' : ''}" type="button" data-tcc-course-level="${lvl === 'All levels' ? 'all' : esc(lvl)}" aria-pressed="${i === 0 ? 'true' : 'false'}">${esc(lvl)}</button>`
).join('');

const domainButtons = [
  `<button class="tcc-course-chip is-active" type="button" data-tcc-course-domain="all" aria-pressed="true">All industries</button>`,
  ...data.domains.map(d => `<button class="tcc-course-chip" type="button" data-tcc-course-domain="${esc(d.slug)}" aria-pressed="false">${esc(d.short)}</button>`)
].join('');

const markers = ['levels', 'domains', 'courses', 'count'];
if (!markers.some((m) => html.includes(`<!-- tcc-home-${m}:start -->`))) {
  console.log('homepage gold courses: skipped (restored homepage has no course grid markers)');
  process.exit(0);
}

const cards = data.courses.map(card).join('\n');

html = replaceBlock(html, 'levels', levelButtons);
html = replaceBlock(html, 'domains', domainButtons);
html = replaceBlock(html, 'courses', cards);
html = replaceBlock(html, 'count', `<strong data-tcc-course-visible>${data.count}</strong> of ${data.count} published credentials`);

fs.writeFileSync(HOME, html, 'utf8');
console.log(`homepage gold courses: ${data.count} cards across ${data.domains.length} domains`);

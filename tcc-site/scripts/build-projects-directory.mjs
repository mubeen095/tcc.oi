#!/usr/bin/env node
/**
 * build-projects-directory.mjs
 *
 * Generates the TCC /projects/ directory from a read-only public-data snapshot
 * in data/projects-directory/. Uses TCC fonts, colours and shell patterns;
 * generated pages never name the upstream catalog or link back to it.
 */

import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { withTheme } = require('./theme-tags.cjs');

const ROOT = path.resolve('public/projects');
const DATA = path.resolve('data/projects-directory');
const SITE = 'https://thecodingcompany.io';

const PAGES_FILE = path.join(DATA, 'pages.jsonl');
const FEEDS_FILE = path.join(DATA, 'feeds.jsonl');
const SITEMAP_FILE = path.join(DATA, 'sitemap.json');
const MANIFEST_FILE = path.join(DATA, 'manifest.json');
const STATIC_FILE = path.join(DATA, 'static-pages.json');

if (!fs.existsSync(PAGES_FILE)) {
  console.error('Missing snapshot. Run: node scripts/snapshot-open-awesome.mjs');
  process.exit(1);
}

const manifest = fs.existsSync(MANIFEST_FILE)
  ? JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf8'))
  : { snapshotDate: new Date().toISOString(), groups: {} };
const sitemap = fs.existsSync(SITEMAP_FILE)
  ? JSON.parse(fs.readFileSync(SITEMAP_FILE, 'utf8'))
  : { paths: [], groups: manifest.groups || {} };
const sitemapPaths = new Set(sitemap.paths || []);
const staticPages = fs.existsSync(STATIC_FILE)
  ? JSON.parse(fs.readFileSync(STATIC_FILE, 'utf8')).pages || {}
  : {};

const snapshotDate = new Date(manifest.snapshotDate || new Date()).toLocaleDateString('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric',
});

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/* Generated copy never carries em dashes, en dashes or numeric ASCII ranges. */
function cleanDashes(value) {
  let text = String(value ?? '')
    .replace(/&mdash;|&#8212;|&#x2014;/gi, '\u2014')
    .replace(/&ndash;|&#8211;|&#x2013;/gi, '\u2013');
  text = text.replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, (match, year, month, day) => {
    const index = Number(month) - 1;
    return MONTHS[index] ? `${Number(day)} ${MONTHS[index]} ${year}` : match;
  });
  text = text.replace(
    /(?<![\w/=&.\-])(\d[\d,]*(?:\.\d+)?[A-Za-z%+]{0,4})\s*[\u2014\u2013-]\s*(\d[\d,]*(?:\.\d+)?[A-Za-z%+]{0,4})(?![\d-])/g,
    '$1 to $2',
  );
  text = text.replace(/\s*[\u2014\u2013]\s*/g, ', ');
  return text
    .replace(/^[ \t]*,+[ \t]*/, '')
    .replace(/[ \t]*,+[ \t]*$/, '')
    .replace(/,\s*([.,;:!?])/g, '$1')
    .replace(/[ \t]{2,}/g, ' ');
}

function esc(value) {
  return cleanDashes(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function attr(value) { return esc(value); }

function cleanText(value) {
  return cleanDashes(String(value || '').replace(/\s+/g, ' ').trim());
}

/* Reject hidden hydration payloads and other non-metadata scraped from source
   pages. A real commit date is short; a script blob is never shown as a fact. */
function cleanStat(value, fallback = 'Not captured') {
  const text = cleanText(value);
  if (!text || /__next_f|\$RS\s*=|\$RS\(|self\.__next/i.test(text) || text.length > 60) return fallback;
  return text;
}

/* The public catalog is a branded TCC surface. Never surface the upstream
   name, repository or redirect prompts, even when snapshot copy contains them. */
function publicCopy(value) {
  return String(value ?? '')
    .replace(/https?:\/\/open-awesome\.com(?:\/[^\s<>"']*)?/gi, '/projects/')
    .replace(/https?:\/\/github\.com\/chenz24\/openawesome(?:\/[^\s<>"']*)?/gi, '/projects/')
    .replace(/public\s+open[\s-]?awesome\s+catalog/gi, 'public catalog')
    .replace(/open[\s-]?awesome(?:'s)?\s+catalog/gi, 'catalog')
    .replace(/open[\s-]?awesome\s+snapshot/gi, 'captured catalog snapshot')
    .replace(/open[\s-]?awesome/gi, 'the catalog')
    .replace(/openawesome/gi, 'the catalog')
    .replace(/\s+, \s+/g, ': ');
}

function fmt(value) {
  const n = Number(value || 0);
  if (!Number.isFinite(n) || n <= 0) return '0';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}m`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(n);
}

function initials(name) {
  const parts = cleanText(name).split(/[\s-]+/).filter((s) => /[A-Za-z0-9]/.test(s));
  return parts.slice(0, 2).map((s) => s[0].toUpperCase()).join('') || '·';
}

/* Filesystem components have a 255-byte ceiling. Long catalog slugs get a
   stable, collision-resistant suffix instead of aborting the build. */
function safeSlug(slug) {
  const value = cleanText(slug).replace(/[^A-Za-z0-9_.-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') || 'record';
  if (Buffer.byteLength(value) <= 200) return value;
  const hash = createHash('sha1').update(String(slug)).digest('hex').slice(0, 10);
  let cut = value.slice(0, 180).replace(/-+$/, '');
  while (cut && Buffer.byteLength(`${cut}-${hash}`) > 220) cut = cut.slice(0, -1);
  return `${cut}-${hash}`;
}

function validRepoUrl(value) {
  try {
    const url = new URL(String(value || ''));
    const parts = url.pathname.split('/').filter(Boolean);
    return url.protocol === 'https:' && url.hostname.toLowerCase() === 'github.com' &&
      parts.length >= 2 && !/^(issues|pulls|topics|search)$/i.test(parts[2] || '') &&
      !/^chenz24\/openawesome$/i.test(parts.slice(0, 2).join('/'));
  } catch { return false; }
}

/* One authored icon set (24px grid, 1.7 stroke) for every Projects surface. */
const ICON_PATHS = {
  arrow: '<path d="M5 12h13M13 6l6 6-6 6"/>',
  external: '<path d="M14 5h5v5M19 5l-8 8"/><path d="M18 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4"/>',
  star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8 6.8 19.6l1-5.8L3.5 9.7l5.9-.8L12 3.5Z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 4 4"/>',
};

function icon(name) {
  return `<svg class="pj-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICON_PATHS[name] || ''}</svg>`;
}

function starBadge(value) {
  const count = fmt(value);
  return `<span class="pj-badge pj-badge-metric" aria-label="${attr(count)} GitHub stars">${icon('star')}<span>${esc(count)}</span></span>`;
}

let SLUG_MAPS = {};

function slugFor(group, slug) {
  return SLUG_MAPS[group]?.get(slug) || safeSlug(slug);
}

function hrefFor(type, slug) {
  const group = type === 'project' ? 'projects' : type;
  return group === 'projects'
    ? `/projects/projects/${slugFor(group, slug)}/`
    : `/projects/${group}/${slugFor(group, slug)}/`;
}

function cleanGenerated(dir = ROOT) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'assets') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) cleanGenerated(full);
    else if (/\.(html|xml|json|txt)$/i.test(entry.name)) fs.unlinkSync(full);
  }
}

const madeDirs = new Set();
const writtenPaths = new Set();
function write(rel, contents) {
  if (rel.endsWith('.html')) {
    const folder = rel === 'index.html' ? '' : rel.replace(/\/index\.html$/, '');
    writtenPaths.add(`/projects/${folder}/`);
  }
  const full = path.join(ROOT, rel);
  const dir = path.dirname(full);
  if (!madeDirs.has(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    madeDirs.add(dir);
  }
  fs.writeFileSync(full, publicCopy(contents));
}

/* ------------------------------ load snapshot ------------------------------ */

const projects = [];
const categories = [];
const awesome = [];
const tags = [];
const stacks = [];
const alternatives = [];
const misc = [];

const lineStream = fs.readFileSync(PAGES_FILE, 'utf8').split('\n');
for (const line of lineStream) {
  if (!line.trim()) continue;
  let r;
  try { r = JSON.parse(line); } catch { continue; }
  /* A new upstream sitemap can remove routes after an earlier capture. Only
     build pages that are in the authoritative sitemap used for this run. */
  if (sitemapPaths.size && !sitemapPaths.has(r.path)) continue;
  const rawStats = r.stats || {};
  const item = {
    path: r.path,
    slug: r.slug,
    title: cleanText(r.title || r.h1 || r.slug),
    h1: cleanText(r.h1 || r.title || r.slug),
    description: cleanText(r.description || r.software?.description || ''),
    canonical: r.canonical || '',
    githubRepo: r.githubRepo || r.software?.codeRepository || '',
    website: r.website || '',
    stats: {
      ...rawStats,
      lastCommit: cleanStat(rawStats.lastCommit, ''),
      created: cleanStat(rawStats.created, ''),
    },
    tags: Array.isArray(r.tags) ? r.tags : [],
    includedLists: Array.isArray(r.includedLists) ? r.includedLists : [],
    relatedProjects: Array.isArray(r.relatedProjects) ? r.relatedProjects : [],
    alternatives: Array.isArray(r.alternatives) ? r.alternatives : [],
    stacks: Array.isArray(r.stacks) ? r.stacks : [],
    categories: Array.isArray(r.categories) ? r.categories : [],
    software: r.software || null,
    breadcrumbs: Array.isArray(r.breadcrumbs) ? r.breadcrumbs : [],
  };
  if (r.path.startsWith('/projects/')) projects.push(item);
  else if (r.path.startsWith('/categories/')) categories.push(item);
  else if (r.path.startsWith('/awesome/')) awesome.push(item);
  else if (r.path.startsWith('/tags/')) tags.push(item);
  else if (r.path.startsWith('/stacks/')) stacks.push(item);
  else if (r.path.startsWith('/alternatives/')) alternatives.push(item);
  else misc.push(item);
}

console.log(`Loaded ${projects.length} projects, ${categories.length} categories, ${awesome.length} lists, ${tags.length} tags, ${stacks.length} stacks, ${alternatives.length} alternatives`);

SLUG_MAPS = {
  projects: new Map(projects.map((p) => [p.slug, safeSlug(p.slug)])),
  categories: new Map(categories.map((c) => [c.slug, safeSlug(c.slug)])),
  awesome: new Map(awesome.map((a) => [a.slug, safeSlug(a.slug)])),
  tags: new Map(tags.map((t) => [t.slug, safeSlug(t.slug)])),
  stacks: new Map(stacks.map((s) => [s.slug, safeSlug(s.slug)])),
  alternatives: new Map(alternatives.map((a) => [a.slug, safeSlug(a.slug)])),
};

const validCategorySlugs = new Set(categories.map((c) => c.slug));
const validTagSlugs = new Set(tags.map((t) => t.slug));
const validStackSlugs = new Set(stacks.map((s) => s.slug));
const validAlternativeSlugs = new Set(alternatives.map((a) => a.slug));

const projectBySlug = new Map(projects.map((p) => [p.slug, p]));
const listBySlug = new Map(awesome.map((a) => [a.slug, a]));
const categoryBySlug = new Map(categories.map((c) => [c.slug, c]));
const tagBySlug = new Map(tags.map((t) => [t.slug, t]));
const stackBySlug = new Map(stacks.map((s) => [s.slug, s]));
const alternativeBySlug = new Map(alternatives.map((a) => [a.slug, a]));

const listProjects = new Map();
const tagProjects = new Map();
const stackProjects = new Map();
const alternativeProjects = new Map();
const categoryLists = new Map();

function pushMapped(map, slug, value) {
  if (!slug || !value) return;
  if (!map.has(slug)) map.set(slug, []);
  const bucket = map.get(slug);
  if (!bucket.some((existing) => existing.slug === value.slug)) bucket.push(value);
}

for (const p of projects) {
  for (const slug of p.includedLists) pushMapped(listProjects, slug, p);
  for (const slug of p.tags) pushMapped(tagProjects, slug, p);
  for (const slug of p.stacks) pushMapped(stackProjects, slug, p);
  for (const slug of p.alternatives) pushMapped(alternativeProjects, slug, p);
}

/* Taxonomy pages render project cards. Their captured card links are the
   authoritative membership list for tags, stacks and alternatives. */
for (const a of awesome) {
  for (const slug of a.relatedProjects) pushMapped(listProjects, a.slug, projectBySlug.get(slug));
  for (const slug of a.categories) pushMapped(categoryLists, slug, a);
}
for (const c of categories) {
  for (const slug of c.includedLists) pushMapped(categoryLists, c.slug, listBySlug.get(slug));
}
for (const [collection, map] of [[tags, tagProjects], [stacks, stackProjects], [alternatives, alternativeProjects]]) {
  for (const item of collection) {
    for (const slug of item.relatedProjects || []) pushMapped(map, item.slug, projectBySlug.get(slug));
  }
}

function displayName(item, fallbackPrefix) {
  if (!item) return fallbackPrefix;
  const raw = cleanText(item.h1 || item.title);
  /* Some captured records expose a relative route as their JSON-LD name.
     A slug-derived label is honest and keeps JSON-LD values absolute-safe. */
  if (!raw || /^\/|^https?:\/\//i.test(raw)) {
    const fromSlug = cleanText(item.slug).replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
    return fromSlug ? fromSlug.charAt(0).toUpperCase() + fromSlug.slice(1) : fallbackPrefix;
  }
  return raw;
}

function descriptionOf(item) {
  const name = displayName(item, 'This record');
  return cleanText(item?.description || item?.software?.description || '') ||
    `No published description was captured for ${name}. Details may have changed since capture.`;
}

/* Upstream meta descriptions are often just a star count. Never invent a
   summary: derive an honest one from captured list membership. */
function projectDescription(p) {
  const direct = cleanText(p.software?.description || '');
  if (direct && !/open-source software project with/i.test(direct)) return direct;
  const meta = cleanText(p.description || '');
  if (meta && !/open-source software project with/i.test(meta)) return meta;
  const names = (p.includedLists || [])
    .map((slug) => displayName(listBySlug.get(slug), slug))
    .filter(Boolean);
  if (names.length) {
    const label = names.slice(0, 3).join(', ');
    return `${displayName(p, p.slug)} is an open-source project indexed from the ${label} awesome list${names.length > 1 ? 's' : ''} in the catalog snapshot captured ${snapshotDate}. No published summary was captured for this project.`;
  }
  return `${displayName(p, p.slug)} is an open-source project in the catalog snapshot captured ${snapshotDate}. No published summary was captured for this project.`;
}

/* Keep meta descriptions useful when a captured summary is only a few words.
   The extra sentence describes the page itself; it does not invent facts. */
function projectMetaDescription(p) {
  const base = clipDescription(projectDescription(p), 120);
  if (base.length >= 40) return base;
  return clipDescription(`${displayName(p, p.slug)}: ${base} Additional record details, links and captured metadata are shown on this page.`, 158);
}

/* ------------------------------ page chrome -------------------------------- */

const NAV = [
  ['/projects/', 'Overview'],
  ['/projects/categories/', 'Categories'],
  ['/projects/awesome/', 'Awesome Lists'],
  ['/projects/tags/', 'Tags'],
  ['/projects/stacks/', 'Stacks'],
  ['/projects/alternatives/', 'Alternatives'],
  ['/projects/self-hosted/', 'Self-Hosted'],
  ['/projects/search/', 'Explore'],
];

function projectSubnav(active = '/projects/') {
  const links = NAV.map(([href, label]) =>
    `<a href="${href}"${href === active ? ' aria-current="page"' : ''}>${esc(label)}</a>`
  ).join('');
  return `<nav class="pj-subnav pj-container" aria-label="Projects sections">${links}</nav>`;
}

function breadcrumbs(items) {
  const html = items.map(([label, href], i) =>
    href
      ? `<a href="${attr(href)}">${esc(label)}</a>${i < items.length - 1 ? '<span aria-hidden="true">/</span>' : ''}`
      : `<span aria-hidden="true" style="color:var(--tcc-ink)">${esc(label)}</span>`
  ).join('');
  return `<nav class="pj-breadcrumb pj-container" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span>${html}</nav>`;
}

function footer() {
  return `<footer class="footer">
    <div class="footer-brand"><a href="/" aria-label="The Coding Company home"><img src="/assets/img/tcc-logo.png" alt="The Coding Company" /></a></div>
    <div class="footer-grid">
      <div class="footer-col">
        <h3>Projects</h3>
        <a href="/projects/">Overview</a><a href="/projects/categories/">Categories</a><a href="/projects/awesome/">Awesome lists</a><a href="/projects/tags/">Tags</a><a href="/projects/stacks/">Stacks</a><a href="/projects/alternatives/">Alternatives</a><a href="/projects/self-hosted/">Self-hosted</a><a href="/projects/search/">Explore</a>
      </div>
      <div class="footer-col">
        <h3>TCC</h3>
        <a href="/bootcamps/">CERT+</a><a href="/prep+/companies/">Prep+ practice</a><a href="/roadmaps/">Roadmaps</a><a href="/domains/">Domains</a><a href="/blog/">Blog &amp; guides</a>
      </div>
      <div class="footer-col">
        <h3>Data</h3>
        <div class="pj-source-note">Captured ${esc(snapshotDate)}. Names and links belong to their maintainers.</div>
      </div>
      <div class="footer-col">
        <h3>Company</h3>
        <a href="/careers/">Careers</a><a href="/verify/">Verify our claims</a><a href="/contact/">Contact us</a><a href="/privacy-policy/">Privacy Policy</a><a href="/terms-of-service/">Terms of use</a>
      </div>
    </div>
    <div class="footer-bottom"><p>&copy; 2022 The Coding Company. All rights reserved.</p><a href="/projects/about/">About this directory</a></div>
  </footer>`;
}

function tccShell(active, crumbs, content) {
  const sideLinks = [
    ['/', 'Home'], ['/bootcamps/', 'CERT+'], ['/prep+/companies/', 'Prep+'],
    ['/projects/', 'Projects'], ['/domains/', 'Domains'], ['/roadmaps/', 'Roadmaps'],
  ].map(([href, label]) => `<a href="${href}" class="sidebar-link${href === '/projects/' ? ' active' : ''}"><span class="label">${esc(label)}</span></a>`).join('');
  const bottomLinks = [
    ['/', 'Home'], ['/bootcamps/', 'CERT+'], ['/prep+/companies/', 'Prep+'],
    ['/projects/', 'Projects'], ['/roadmaps/', 'Roadmaps'],
  ].map(([href, label]) => `<a href="${href}" class="bottom-link${href === '/projects/' ? ' active' : ''}"><span>${esc(label)}</span></a>`).join('');
  return `<a href="#main-content" class="skip-link">Skip to main content</a>
  <div class="app-shell baseline-root" id="app">
    <aside class="sidebar" aria-label="Primary navigation">
      <div class="sidebar-head">
        <a href="/" class="brand-serif sidebar-brand">thecodingcompany</a>
        <button type="button" class="sidebar-mark" title="Expand sidebar" aria-label="Expand sidebar">T</button>
        <button type="button" class="sidebar-toggle" title="Collapse sidebar" aria-label="Collapse sidebar"></button>
      </div>
      <nav class="sidebar-nav">${sideLinks}</nav>
      <div class="sidebar-bottom"><a href="/webinars/" class="sidebar-webinars"><span>Webinars</span></a><a href="/login/" class="btn-login"><span class="btn-login-label">Member Login</span></a></div>
    </aside>
    <main class="main-scroll" id="main-content" tabindex="-1">
      <header class="mobile-header">
        <a href="/" class="brand-serif mobile-brand">thecodingcompany</a>
        <div class="mobile-actions"><a href="/login/" class="mobile-login" aria-label="Login"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></a><button class="mobile-cta" type="button" onclick="window.location.href='/become-a-member/'">Become a member</button></div>
      </header>
      <div class="content-wrap">
        <div class="pj-content">
          ${breadcrumbs(crumbs)}
          ${projectSubnav(active)}
          ${content}
          ${footer()}
        </div>
      </div>
    </main>
    <nav class="bottom-nav" aria-label="Mobile navigation"><div class="bottom-nav-inner">${bottomLinks}</div></nav>
  </div>
  <script>
    (function () {
      function setCollapsed(c) {
        document.body.classList.toggle('sidebar-collapsed', c);
        try { localStorage.setItem('tcc-sidebar', c ? 'collapsed' : 'open'); } catch (e) {}
      }
      var mark = document.querySelector('.sidebar-mark');
      var tog = document.querySelector('.sidebar-toggle');
      if (mark) mark.addEventListener('click', function () { setCollapsed(false); });
      if (tog) tog.addEventListener('click', function () { setCollapsed(true); });
      try { setCollapsed(localStorage.getItem('tcc-sidebar') === 'collapsed'); } catch (e) { setCollapsed(false); }
    })();
  </script>
  <script src="/projects/assets/projects-search.js" defer></script>`;
}

function clip(value, max) {
  const text = cleanText(value);
  return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;
}

function clipDescription(value, max) {
  const text = cleanText(value)
    .replace(/\s*\([.…]{2,}\)\s*/g, ' ')
    .replace(/…/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= max) return text;
  const cut = text.lastIndexOf(' ', max - 1);
  return text.slice(0, cut > 20 ? cut : max).trimEnd();
}

const usedTitles = new Set();
const usedDescriptions = new Set();

function page({ title, description, canonical, active = '/projects/', crumbs = [], body, jsonld = [], type = 'website' }) {
  const canonicalSlug = canonical.split('/').filter(Boolean).pop() || '';
  let desc = clipDescription(description, 158);
  if (usedDescriptions.has(desc)) {
    const qualifier = ` See the ${canonicalSlug || 'catalog'} record.`;
    desc = clipDescription(`${clipDescription(desc, 158 - qualifier.length)}${qualifier}`, 158);
    if (usedDescriptions.has(desc)) {
      const hash = createHash('sha1').update(canonical).digest('base64url').replace(/[^A-Za-z0-9]/g, '').slice(0, 6);
      desc = `${clipDescription(desc, 151)} (${hash})`;
    }
  }
  usedDescriptions.add(desc);
  const rawTitle = cleanText(title);
  const baseTitle = rawTitle.length <= 45
    ? rawTitle
    : `${rawTitle.slice(0, 39).trimEnd()}…${canonicalSlug ? `-${canonicalSlug.slice(0, 4)}` : ''}`;
  let shortTitle = `${clip(baseTitle, 45)} | TCC Projects`;
  if (usedTitles.has(shortTitle)) {
    const suffix = canonicalSlug ? canonicalSlug.slice(0, 14) : 'record';
    shortTitle = `${clip(`${clip(baseTitle, 45 - suffix.length - 2).replace(/…$/, '')}…${suffix}`, 45)} | TCC Projects`;
    if (usedTitles.has(shortTitle)) {
      const hash = createHash('sha1').update(canonical).digest('base64url').replace(/[^A-Za-z0-9]/g, '').slice(0, 6);
      shortTitle = `${clip(`${clip(baseTitle, 38).replace(/…$/, '')}…${hash}`, 45)} | TCC Projects`;
    }
  }
  usedTitles.add(shortTitle);
  /* A captured value beginning with "/" is never an absolute TCC URL. Strip
     that leading slash inside JSON-LD so it cannot be read as a site path. */
  const jsonSafe = (value) => {
    if (Array.isArray(value)) return value.map(jsonSafe);
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, jsonSafe(item)]));
    }
    if (typeof value === 'string' && /^\s*\//.test(value)) return value.replace(/^\s*\/\s*/, '');
    return value;
  };
  const ld = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: 'The Coding Company', alternateName: 'TCC', url: `${SITE}/` },
    { '@context': 'https://schema.org', '@type': 'Organization', name: 'The Coding Company', alternateName: 'TCC', url: `${SITE}/`, logo: `${SITE}/assets/img/tcc-logo.png`, sameAs: ['https://www.linkedin.com/company/112741155/', 'https://www.instagram.com/thecodingcompany.io/', 'https://lms.thecodingcompany.io/'] },
    ...jsonld,
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        ...crumbs.map(([label, href], i) => ({ '@type': 'ListItem', position: i + 2, name: label, item: `${SITE}${href}` })),
      ],
    },
  ];
  const raw = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>${esc(shortTitle)}</title>
  <meta name="description" content="${attr(desc)}" />
  <meta name="robots" content="index,follow" />
  <link rel="canonical" href="${attr(canonical)}" />
  <meta property="og:type" content="${attr(type)}" />
  <meta property="og:title" content="${attr(title)} | Projects | TCC" />
  <meta property="og:description" content="${attr(desc)}" />
  <meta property="og:url" content="${attr(canonical)}" />
  <meta property="og:site_name" content="The Coding Company" />
  <meta property="og:locale" content="en_IN" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:url" content="${attr(canonical)}" />
  <meta name="twitter:title" content="${attr(title)} | Projects | TCC" />
  <meta name="twitter:description" content="${attr(desc)}" />
  <meta name="twitter:image" content="${SITE}/tcc-og.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,300..700;1,6..72,300..700&family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700;800&display=swap" />
  <link rel="stylesheet" href="/projects/assets/projects.css" />
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-PW4XP93899"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });
    gtag('js', new Date());
    gtag('config', 'G-PW4XP93899');
  </script>
  ${ld.map((b) => `<script type="application/ld+json">${JSON.stringify(jsonSafe(b)).replace(/</g, '\\u003c')}</script>`).join('\n  ')}
</head>
<body>
${tccShell(active, crumbs, body)}
</body>
</html>`;
  return withTheme(raw);
}

/* ------------------------------ cards -------------------------------------- */

function projectCard(p) {
  const link = hrefFor('project', p.slug);
  const desc = projectDescription(p);
  const visibleTags = (p.tags || []).filter((t) => validTagSlugs.has(t));
  return `<a class="pj-card" data-pj-card data-pj-type="project" data-pj-grid-item data-stars="${Number(p.stats.stars || 0)}"
      data-pj-search="${attr(`${p.title} ${desc} ${visibleTags.join(' ')} ${p.software?.programmingLanguage || ''}`)}"
      data-pj-categories="${attr((p.categories || []).join('|'))}" data-pj-tags="${attr(visibleTags.join('|'))}" href="${link}">
    <div class="pj-card-top"><span class="pj-card-mark">${esc(initials(p.title))}</span><h3>${esc(p.title)}</h3></div>
    <p>${esc(desc)}</p>
    <div class="pj-card-meta">${starBadge(p.stats.stars)}${p.software?.programmingLanguage ? `<span class="pj-badge">${esc(p.software.programmingLanguage)}</span>` : ''}${p.githubRepo ? `<span class="pj-badge">GitHub ${icon('external')}</span>` : ''}</div>
  </a>`;
}

function genericCard(item, type, extra = '') {
  const link = hrefFor(type, item.slug);
  const name = displayName(item, item.slug);
  const desc = descriptionOf(item);
  return `<a class="pj-card" data-pj-card data-pj-type="${attr(type)}" data-pj-grid-item data-stars="${Number(item.stats?.stars || 0)}"
      data-pj-search="${attr(`${name} ${desc}`)}" href="${link}">
    <div class="pj-card-top"><span class="pj-card-mark">${esc(initials(name))}</span><h3>${esc(name)}</h3></div>
    <p>${esc(desc)}</p>
    <div class="pj-card-meta">${extra ? `<span class="pj-badge pj-badge-meta">${extra}</span>` : ''}<span class="pj-badge">${esc(type)}</span></div>
  </a>`;
}

function section(title, note, cards, link, extraClass = '') {
  return `<section class="pj-section">
    <div class="pj-container">
      <div class="pj-section-head"><div><h2>${title}</h2>${note ? `<div class="pj-section-note">${esc(note)}</div>` : ''}</div>${link ? `<a class="pj-section-link" href="${link}">Browse all ${icon('arrow')}</a>` : ''}</div>
      <div class="pj-grid ${extraClass}">${cards}</div>
    </div>
  </section>`;
}

function filterBar({ categories: catOpts = [], tags: tagOpts = [], withType = false, count = 0, note = '' } = {}) {
  const catSelect = catOpts.length
    ? `<select id="pj-category" aria-label="Filter by category"><option value="">All categories</option>${catOpts.slice(0, 400).map((c) => `<option value="${attr(c.slug)}">${esc(displayName(c, c.slug))}</option>`).join('')}</select>`
    : '';
  const tagSelect = tagOpts.length
    ? `<select id="pj-tag" aria-label="Filter by tag"><option value="">All tags</option>${tagOpts.slice(0, 400).map((t) => `<option value="${attr(t.slug)}">${esc(displayName(t, t.slug))}</option>`).join('')}</select>`
    : '';
  return `<div class="pj-filters">
    <div class="pj-search-field">${icon('search')}<input id="pj-search" type="search" placeholder="Search the snapshot" aria-label="Search the snapshot" autocomplete="off" spellcheck="false" /></div>
    ${withType ? '<select id="pj-type" aria-label="Result type"><option value="">All types</option><option value="project">Projects</option><option value="awesome">Awesome lists</option></select>' : ''}
    ${catSelect}${tagSelect}
    <select id="pj-min-stars" aria-label="Minimum GitHub stars"><option value="0">Any stars</option><option value="1000">1k+ stars</option><option value="10000">10k+ stars</option><option value="50000">50k+ stars</option><option value="100000">100k+ stars</option></select>
    <select id="pj-sort" aria-label="Sort results"><option value="relevance">Relevance</option><option value="stars">Most stars</option></select>
    <button class="pj-clear" id="pj-clear" type="button">Clear filters</button>
    <output class="pj-result-count" id="pj-count" aria-live="polite">${fmt(count)} records in this snapshot</output>
  </div>${note ? `<p class="pj-result-note">${esc(note)}</p>` : ''}`;
}

/* ------------------------------ generators --------------------------------- */

function generateHome() {
  const groups = sitemap.groups || {};
  const topCategories = [...categories].sort((a, b) => (categoryLists.get(b.slug)?.length || 0) - (categoryLists.get(a.slug)?.length || 0)).slice(0, 12);
  const topLists = [...awesome].sort((a, b) => Number(b.stats?.stars || 0) - Number(a.stats?.stars || 0)).slice(0, 8);
  const featured = [...projects].sort((a, b) => Number(b.stats?.stars || 0) - Number(a.stats?.stars || 0)).slice(0, 12);
  const recent = [...projects]
    .sort((a, b) => String(b.software?.dateModified || '').localeCompare(String(a.software?.dateModified || '')))
    .slice(0, 8);

  const body = `<section class="pj-hero">
    <div class="pj-container">
      <h1 class="pj-title">Find the tools.<br /><em>Build the thing.</em></h1>
      <p class="pj-lede">A TCC-designed view of the public catalog: projects, lists, categories, tags, stacks and alternatives, with a captured-at date on every record.</p>
      <dl class="pj-catalog-facts" aria-label="Snapshot contents">
        <div><dt>Projects</dt><dd>${fmt(projects.length)}</dd></div>
        <div><dt>Awesome lists</dt><dd>${fmt(awesome.length)}</dd></div>
        <div><dt>Categories</dt><dd>${fmt(categories.length)}</dd></div>
        <div><dt>Tags</dt><dd>${fmt(tags.length)}</dd></div>
        <div><dt>Captured</dt><dd>${esc(snapshotDate)}</dd></div>
      </dl>
      <div class="pj-actions">
        <a class="pj-btn pj-btn-primary" href="/projects/search/">Explore the catalog ${icon('arrow')}</a>
        <a class="pj-btn" href="/projects/about/">About this directory</a>
      </div>
    </div>
  </section>
  ${section('Browse <em>categories</em>', `${categories.length} topic areas`, topCategories.map((c) => genericCard(c, 'categories', `${fmt(categoryLists.get(c.slug)?.length || 0)} lists`)).join(''), '/projects/categories/', 'pj-grid-3')}
  ${section('Trending <em>awesome lists</em>', `${awesome.length} lists in the snapshot`, topLists.map((a) => genericCard(a, 'awesome', starBadge(a.stats?.stars))).join(''), '/projects/awesome/')}
  ${section('Featured <em>projects</em>', 'Highest-starred records in the snapshot', featured.map(projectCard).join(''), '/projects/search/')}
  ${section('Recently <em>updated records</em>', `Records with the newest captured modification dates in the ${esc(snapshotDate)} snapshot`, recent.map(projectCard).join(''), '/projects/search/')}`;

  write('index.html', page({
    title: 'Open-source project directory',
    description: 'Browse open-source projects, categories, awesome lists, tags, stacks and alternatives from the public catalog snapshot.',
    canonical: `${SITE}/projects/`,
    crumbs: [['Projects', '/projects/']],
    body,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'TCC Projects directory', description: 'Open-source discovery directory' }],
  }));
}

function generateIndex(type, items, heading, lede) {
  const cards = items.map((i) => genericCard(i, type, type === 'awesome' ? starBadge(i.stats?.stars) : '')).join('');
  const body = `<section class="pj-hero">
    <div class="pj-container">
      <h1 class="pj-title">${heading}</h1>
      <p class="pj-lede">${esc(lede)}</p>
    </div>
  </section>
  <section class="pj-section" data-pj-filter-page>
    <div class="pj-container">
      <h2 class="pj-sr-only">Browse records</h2>
      ${filterBar({ count: items.length })}
      <div class="pj-grid pj-grid-3" data-pj-grid>${cards}</div>
    </div>
  </section>`;
  write(`${type}/index.html`, page({
    title: heading.replace(/<[^>]+>/g, ''),
    description: lede,
    canonical: `${SITE}/projects/${type}/`,
    active: `/projects/${type}/`,
    crumbs: [['Projects', '/projects/'], [heading.replace(/<[^>]+>/g, ''), `/projects/${type}/`]],
    body,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: heading.replace(/<[^>]+>/g, ''), description: lede }],
  }));
}

function generateCategoryPages() {
  for (const c of categories) {
    const name = displayName(c, c.slug);
    const children = categories.filter((x) => x.slug !== c.slug && x.slug.startsWith(`${c.slug}-`));
    const lists = categoryLists.get(c.slug) || [];
    const directProjects = projects.filter((p) => (p.categories || []).includes(c.slug)).slice(0, 24);
    const body = `<section class="pj-hero">
      <div class="pj-container">
        <h1 class="pj-title">${esc(name)}</h1>
        <p class="pj-lede">${esc(descriptionOf(c))}</p>
      </div>
    </section>
    ${children.length ? section('Sub<em>categories</em>', `${children.length} child topics`, children.map((x) => genericCard(x, 'categories')).join('')) : ''}
    ${section('Awesome <em>lists</em>', `${lists.length} lists`, lists.slice(0, 48).map((a) => genericCard(a, 'awesome', starBadge(a.stats?.stars))).join(''))}
    ${section('Projects <em>indexed</em>', `${directProjects.length} shown`, directProjects.map(projectCard).join(''))}`;
    const safe = slugFor('categories', c.slug);
    write(`categories/${safe}/index.html`, page({
      title: name,
      description: descriptionOf(c),
      canonical: `${SITE}/projects/categories/${safe}/`,
      active: '/projects/categories/',
      crumbs: [['Projects', '/projects/'], ['Categories', '/projects/categories/'], [name, `/projects/categories/${safe}/`]],
      body,
      jsonld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name, description: descriptionOf(c) }],
    }));
  }
}

function generateAwesomePages() {
  for (const a of awesome) {
    const name = displayName(a, a.slug);
    const listProjectsList = listProjects.get(a.slug) || [];
    const body = `<section class="pj-hero">
      <div class="pj-container">
        <h1 class="pj-title">${esc(name)}</h1>
        <p class="pj-lede">${esc(descriptionOf(a))}</p>
        ${validRepoUrl(a.githubRepo) ? `<div class="pj-actions"><a class="pj-btn pj-btn-primary" href="${attr(a.githubRepo)}" rel="noopener noreferrer">GitHub ${icon('external')}</a></div>` : ''}
      </div>
    </section>
    ${section('Projects in this <em>list</em>', `${listProjectsList.length} indexed records`, listProjectsList.slice(0, 120).map(projectCard).join(''))}
    <section class="pj-section"><div class="pj-container"><div class="pj-note">This page is generated from the public snapshot captured ${esc(snapshotDate)}. Section-level ordering follows the captured catalog where available.</div></div></section>`;
    const safe = slugFor('awesome', a.slug);
    write(`awesome/${safe}/index.html`, page({
      title: name,
      description: descriptionOf(a),
      canonical: `${SITE}/projects/awesome/${safe}/`,
      active: '/projects/awesome/',
      crumbs: [['Projects', '/projects/'], ['Awesome Lists', '/projects/awesome/'], [name, `/projects/awesome/${safe}/`]],
      body,
      jsonld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name, description: descriptionOf(a) }],
    }));
  }
}

function generateProjectPages() {
  for (const p of projects) {
    const name = displayName(p, p.slug);
    const desc = projectDescription(p);
    const s = p.software || {};
    const repo = validRepoUrl(p.githubRepo) ? p.githubRepo : (validRepoUrl(s.codeRepository) ? s.codeRepository : '');
    const related = (p.relatedProjects || []).map((slug) => projectBySlug.get(slug)).filter(Boolean).slice(0, 8);
    const listItems = (p.includedLists || []).map((slug) => listBySlug.get(slug)).filter(Boolean).slice(0, 10);
    const tags = p.tags || [];
    const stats = p.stats || {};
    const body = `<section class="pj-detail">
      <div class="pj-container">
        <div class="pj-detail-hero">
          <div>
            <h1>${esc(name)}</h1>
            <p class="pj-detail-lede">${esc(desc)}</p>
            <p class="pj-record-meta">Open-source project · Snapshot captured ${esc(snapshotDate)}</p>
            <div class="pj-actions">
              ${repo ? `<a class="pj-btn pj-btn-blue" href="${attr(repo)}" rel="noopener noreferrer">GitHub repository ${icon('external')}</a>` : ''}
              ${p.website ? `<a class="pj-btn" href="${attr(p.website)}" rel="noopener noreferrer">Visit website ${icon('external')}</a>` : ''}
            </div>
            ${tags.filter((t) => validTagSlugs.has(t)).length ? `<div class="pj-detail-tags">${tags.filter((t) => validTagSlugs.has(t)).slice(0, 20).map((t) => `<a class="pj-badge" href="${hrefFor('tags', t)}">#${esc(t)}</a>`).join('')}</div>` : ''}
          </div>
          <aside class="pj-panel">
            <h2>Quick stats</h2>
            <div class="pj-stats">
              <div class="pj-stat-line"><span>Stars</span><strong>${esc(fmt(stats.stars))}</strong></div>
              <div class="pj-stat-line"><span>Forks</span><strong>${esc(fmt(stats.forks))}</strong></div>
              <div class="pj-stat-line"><span>Contributors</span><strong>${esc(fmt(stats.contributors))}</strong></div>
              <div class="pj-stat-line"><span>Open issues</span><strong>${esc(fmt(stats.openIssues))}</strong></div>
              <div class="pj-stat-line"><span>Language</span><strong>${esc(s.programmingLanguage || 'Not captured')}</strong></div>
              <div class="pj-stat-line"><span>License</span><strong>${esc(s.license ? String(s.license).split('/').pop() : 'Not captured')}</strong></div>
              <div class="pj-stat-line"><span>Last commit</span><strong>${esc(cleanStat(stats.lastCommit))}</strong></div>
              <div class="pj-stat-line"><span>Created</span><strong>${esc(cleanStat(stats.created || s.dateCreated))}</strong></div>
            </div>
          </aside>
        </div>
        <div class="pj-detail-grid">
          <div class="pj-detail-stack">
            <div class="pj-panel"><h2>Overview</h2><p>${esc(desc)}</p>${p.website || repo ? `<p><a class="pj-section-link" href="${attr(p.website || repo)}" rel="noopener noreferrer">Official link ${icon('external')}</a></p>` : ''}</div>
            ${listItems.length ? `<div class="pj-panel"><h2>Included in</h2><div class="pj-list">${listItems.map((l) => `<a class="pj-list-item" href="${hrefFor('awesome', l.slug)}"><strong>${esc(displayName(l, l.slug))}</strong><span class="pj-list-meta">${starBadge(l.stats?.stars)}</span></a>`).join('')}</div></div>` : ''}
            ${related.length ? section('Related <em>projects</em>', '', related.map(projectCard).join(''), '') : ''}
            <div class="pj-note">Statistics and metadata were captured on ${esc(snapshotDate)}. Live GitHub values may differ.</div>
          </div>
          <aside class="pj-detail-stack">
            ${(p.stacks || []).filter((x) => validStackSlugs.has(x)).length ? `<div class="pj-panel"><h3>Stacks</h3><div class="pj-detail-tags">${p.stacks.filter((x) => validStackSlugs.has(x)).slice(0, 12).map((x) => `<a class="pj-badge" href="${hrefFor('stacks', x)}">${esc(x)}</a>`).join('')}</div></div>` : ''}
            ${(p.alternatives || []).filter((x) => validAlternativeSlugs.has(x)).length ? `<div class="pj-panel"><h3>Alternatives to</h3><div class="pj-detail-tags">${p.alternatives.filter((x) => validAlternativeSlugs.has(x)).slice(0, 12).map((x) => `<a class="pj-badge" href="${hrefFor('alternatives', x)}">${esc(x)}</a>`).join('')}</div></div>` : ''}
          </aside>
        </div>
      </div>
    </section>`;

    const safe = slugFor('projects', p.slug);
    const jsonld = [{
      '@context': 'https://schema.org',
      '@type': 'SoftwareSourceCode',
      name: name,
      description: desc,
      url: `${SITE}/projects/projects/${safe}/`,
      codeRepository: repo || undefined,
      programmingLanguage: s.programmingLanguage || undefined,
      license: s.license || undefined,
      dateCreated: s.dateCreated || undefined,
      dateModified: s.dateModified || undefined,
      keywords: tags.join(', ') || undefined,
    }];

    write(`projects/${safe}/index.html`, page({
      title: name,
      description: projectMetaDescription(p),
      canonical: `${SITE}/projects/projects/${safe}/`,
      active: '/projects/search/',
      crumbs: [['Projects', '/projects/'], ['Projects', '/projects/search/'], [name, `/projects/projects/${safe}/`]],
      body,
      jsonld,
    }));
  }
}

function generateTaxonomyDetail(type, items, projectMap, headingLabel) {
  for (const item of items) {
    const name = displayName(item, item.slug);
    const list = projectMap.get(item.slug) || [];
    const body = `<section class="pj-hero">
      <div class="pj-container">
        <h1 class="pj-title">${esc(name)}</h1>
        <p class="pj-lede">${esc(descriptionOf(item))}</p>
      </div>
    </section>
    ${section('Open-source <em>projects</em>', `${list.length} records`, list.slice(0, 120).map(projectCard).join(''))}
    <section class="pj-section"><div class="pj-container"><div class="pj-note">Compiled from the public snapshot captured ${esc(snapshotDate)}. Records may have changed since capture.</div></div></section>`;
    const safe = slugFor(type, item.slug);
    write(`${type}/${safe}/index.html`, page({
      title: name,
      description: descriptionOf(item),
      canonical: `${SITE}/projects/${type}/${safe}/`,
      active: `/projects/${type}/`,
      crumbs: [['Projects', '/projects/'], [headingLabel, `/projects/${type}/`], [name, `/projects/${type}/${safe}/`]],
      body,
      jsonld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name, description: descriptionOf(item) }],
    }));
  }
}

function generateSelfHosted() {
  const sourcePage = misc.find((m) => m.path === '/self-hosted');
  const sourceSlugs = new Set(sourcePage?.relatedProjects || []);
  const selfHosted = projects
    .filter((p) => sourceSlugs.has(p.slug) || (p.tags || []).some((t) => /self.?hosted/i.test(t)) || (p.includedLists || []).includes('self-hosted'))
    .sort((a, b) => Number(b.stats?.stars || 0) - Number(a.stats?.stars || 0));
  const shown = selfHosted.slice(0, 120);
  const body = `<section class="pj-hero">
    <div class="pj-container">
      <h1 class="pj-title">Own your <em>stack.</em></h1>
      <p class="pj-lede">Open-source software you can run on your own infrastructure, indexed from the public snapshot.</p>
    </div>
  </section>
  ${section('Popular self-hosted <em>projects</em>', `${selfHosted.length} matching records`, shown.map(projectCard).join(''))}`;
  write('self-hosted/index.html', page({
    title: 'Self-hosted open-source software',
    description: 'Discover open-source software you can host on your own servers.',
    canonical: `${SITE}/projects/self-hosted/`,
    active: '/projects/self-hosted/',
    crumbs: [['Projects', '/projects/'], ['Self-Hosted', '/projects/self-hosted/']],
    body,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Self-hosted projects' }],
  }));
}

function generateSearch() {
  const sorted = [...projects].sort((a, b) => Number(b.stats?.stars || 0) - Number(a.stats?.stars || 0));
  const body = `<section class="pj-hero">
    <div class="pj-container">
      <h1 class="pj-title">Search the <em>catalog.</em></h1>
      <p class="pj-lede">Filter projects and awesome lists by type, category, tag and GitHub stars. Filtering runs locally over the captured snapshot.</p>
    </div>
  </section>
  <section class="pj-section" data-pj-filter-page>
    <div class="pj-container">
      <h2 class="pj-sr-only">Search results</h2>
      ${filterBar({
        categories,
        tags: tags.slice(0, 400),
        withType: true,
        count: projects.length + awesome.length,
        note: `Static HTML shows the 240 highest-starred projects. Searching loads the full ${fmt(projects.length + awesome.length)}-record index.`,
      })}
      <div class="pj-grid" data-pj-grid>${sorted.slice(0, 240).map(projectCard).join('')}</div>
    </div>
  </section>`;
  write('search/index.html', page({
    title: 'Explore projects',
    description: 'Search and filter the TCC open-source project directory.',
    canonical: `${SITE}/projects/search/`,
    active: '/projects/search/',
    crumbs: [['Projects', '/projects/'], ['Explore', '/projects/search/']],
    body,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Explore projects' }],
  }));

  const index = [
    ...projects.map((p) => [
      slugFor('projects', p.slug), p.title, projectDescription(p).slice(0, 240), Number(p.stats?.stars || 0),
      p.software?.programmingLanguage || '', (p.categories || []).filter((c) => validCategorySlugs.has(c)).slice(0, 8),
      (p.tags || []).filter((t) => validTagSlugs.has(t)).slice(0, 12), validRepoUrl(p.githubRepo) ? p.githubRepo : '', 'project',
    ]),
    ...awesome.map((a) => [
      slugFor('awesome', a.slug), displayName(a, a.slug), descriptionOf(a).slice(0, 240), Number(a.stats?.stars || 0),
      '', [], [], validRepoUrl(a.githubRepo) ? a.githubRepo : '', 'awesome',
    ]),
  ];
  write('data/search-index.json', JSON.stringify(index));
}

function cdata(value) {
  return `<![CDATA[${String(value || '').replace(/]]>/g, ']]]]><![CDATA[>')}]]>`;
}

function feedItem(project) {
  const link = `${SITE}${hrefFor('project', project.slug)}`;
  return `<item><title>${cdata(project.title)}</title><link>${attr(link)}</link><guid isPermaLink="false">tcc-project:${attr(project.slug)}</guid><description>${cdata(projectDescription(project).slice(0, 500))}</description></item>`;
}

function writeFeed(rel, { title, link, description, items }) {
  const lastBuildDate = new Date(manifest.snapshotDate || Date.now()).toUTCString();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${cdata(title)}</title><link>${attr(link)}</link><description>${cdata(description)}</description><language>en</language><lastBuildDate>${esc(lastBuildDate)}</lastBuildDate><generator>TCC Projects</generator>${items.slice(0, 50).map(feedItem).join('')}</channel></rss>\n`;
  write(rel.replace(/^\//, ''), xml);
}

function generateRss() {
  const recent = [...projects]
    .sort((a, b) => String(b.software?.dateModified || '').localeCompare(String(a.software?.dateModified || '')))
    .slice(0, 50);
  writeFeed('rss.xml', {
    title: 'TCC Projects — recently updated records',
    link: `${SITE}/projects/`,
    description: 'Open-source projects with recent captured modification dates in the TCC Projects snapshot.',
    items: recent,
  });

  for (const c of categories) {
    const listItems = categoryLists.get(c.slug) || [];
    const mapped = [];
    for (const list of listItems) {
      for (const p of listProjects.get(list.slug) || []) pushMapped(new Map([['all', mapped]]), 'all', p);
    }
    const safe = slugFor('categories', c.slug);
    writeFeed(`categories/${safe}/rss.xml`, {
      title: `TCC Projects, ${displayName(c, c.slug)}`,
      link: `${SITE}/projects/categories/${safe}/`,
      description: `Open-source projects listed in the ${displayName(c, c.slug)} category.`,
      items: mapped,
    });
  }

  for (const [group, collection, map, label] of [
    ['awesome', awesome, listProjects, 'awesome list'],
    ['tags', tags, tagProjects, 'tag'],
    ['stacks', stacks, stackProjects, 'stack'],
    ['alternatives', alternatives, alternativeProjects, 'alternative'],
  ]) {
    for (const item of collection) {
      const name = displayName(item, item.slug);
      const safe = slugFor(group, item.slug);
      writeFeed(`${group}/${safe}/rss.xml`, {
        title: `TCC Projects, ${name}`,
        link: `${SITE}/projects/${group}/${safe}/`,
        description: `Open-source projects in the ${name} ${label}.`,
        items: map.get(item.slug) || [],
      });
    }
  }
}

function generateProjectSitemap() {
  const all = [
    '/projects/', '/projects/categories/', '/projects/awesome/', '/projects/tags/',
    '/projects/stacks/', '/projects/alternatives/', '/projects/self-hosted/',
    '/projects/search/',
    ...Object.keys(staticPages).map((slug) => `/projects/${slug}/`),
    ...categories.map((c) => hrefFor('categories', c.slug)),
    ...awesome.map((a) => hrefFor('awesome', a.slug)),
    ...tags.map((t) => hrefFor('tags', t.slug)),
    ...stacks.map((s) => hrefFor('stacks', s.slug)),
    ...alternatives.map((a) => hrefFor('alternatives', a.slug)),
    ...projects.map((p) => hrefFor('project', p.slug)),
  ];
  const uniquePaths = [...new Set(all)];
  const shards = [];
  const size = 15000;
  for (let i = 0; i < uniquePaths.length; i += size) shards.push(uniquePaths.slice(i, i + size));
  shards.forEach((paths, i) => {
    write(`sitemap/${i}.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((p) => `<url><loc>${SITE}${p}</loc></url>`).join('')}</urlset>\n`);
  });
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${shards.map((_, i) => `<sitemap><loc>${SITE}/projects/sitemap/${i}.xml</loc></sitemap>`).join('')}</sitemapindex>\n`);
  write('sitemap-paths.txt', `${uniquePaths.join('\n')}\n`);
}

function generateStaticPages() {
  for (const [slug, data] of Object.entries(staticPages)) {
    const record = misc.find((m) => m.path === `/${slug}`) || {};
    const h1 = cleanText(data.h1 || record.h1 || record.title || slug);
    const lede = cleanText(data.lede || record.description || '');
    const sections = (data.sections || []).map((sectionData) => {
      const paragraphs = (sectionData.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join('');
      const items = (sectionData.items || []).length
        ? `<ul>${sectionData.items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`
        : '';
      return `<div class="pj-panel"><h2>${esc(sectionData.heading)}</h2>${paragraphs}${items}</div>`;
    }).join('');
    const body = `<section class="pj-hero">
      <div class="pj-container">
        <h1 class="pj-title">${esc(h1)}</h1>
        <p class="pj-lede">${esc(lede)}</p>
      </div>
    </section>
    <section class="pj-section"><div class="pj-container pj-detail-stack">${sections}</div></section>`;
    write(`${slug}/index.html`, page({
      title: h1,
      description: lede,
      canonical: `${SITE}/projects/${slug}/`,
      active: '/projects/',
      crumbs: [['Projects', '/projects/'], [h1, `/projects/${slug}/`]],
      body,
      jsonld: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: h1, description: lede }],
    }));
  }
}

function routeForSourcePath(sourcePath) {
  const clean = String(sourcePath || '').replace(/\/+$/, '') || '/';
  if (clean === '/') return '/projects/';
  const parts = clean.split('/').filter(Boolean);
  if (parts.length === 1) return `/projects/${parts[0]}/`;
  const [group, slug] = parts;
  return `/projects/${group}/${slugFor(group, slug)}/`;
}

function validateCoverage() {
  if (process.env.OA_SKIP_COVERAGE === '1') {
    console.log('Coverage check skipped by OA_SKIP_COVERAGE=1.');
    return;
  }
  const expected = new Set(
    (sitemap.paths || [])
      .filter((p) => p !== '/projects/')
      .map(routeForSourcePath)
  );
  const missing = [...expected].filter((pathname) => !writtenPaths.has(pathname));
  if (missing.length) {
    console.error(`Coverage check failed: ${missing.length} of ${expected.size} sitemap URLs are not generated.`);
    console.error(`First missing paths: ${missing.slice(0, 10).join(', ')}`);
    process.exitCode = 1;
    return;
  }
  console.log(`Coverage check: all ${expected.size} sitemap URLs generated.`);
}

function verifyPublicBrand() {
  const banned = /\bopen[\s._-]*awesome\b|\bopenawesome\b|\bopen the source page\b|\bsource record\b|\bsource\s*(?:&amp;|&)\s*attribution\b|\bview source (?:category|list|page)\b|__next_f|\$RS\s*=|self\.__next/i;
  const offenders = [];
  function scan(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) scan(full);
      else if (/\.(html|xml|json|txt|js|css)$/i.test(entry.name) && banned.test(fs.readFileSync(full, 'utf8'))) {
        offenders.push(path.relative(ROOT, full));
      }
    }
  }
  scan(ROOT);
  if (offenders.length) {
    console.error(`Brand check failed in ${offenders.length} generated files.`);
    console.error(`First offenders: ${offenders.slice(0, 10).join(', ')}`);
    process.exitCode = 1;
    return;
  }
  console.log('Brand check: no upstream name or redirect prompt in generated output.');
}

/* ------------------------------ run ---------------------------------------- */

fs.mkdirSync(ROOT, { recursive: true });
cleanGenerated();
console.log('Generating home and index pages…');
generateHome();
generateIndex('categories', categories, 'Browse <em>categories</em>', 'All topic areas in the public catalog snapshot.');
generateIndex('awesome', awesome, 'Awesome <em>lists</em>', 'Curated GitHub awesome lists, structured for browsing.');
generateIndex('tags', tags, 'Browse <em>tags</em>', 'Topics extracted from project metadata and linked records.');
generateIndex('stacks', stacks, 'Tech <em>stacks</em>', 'Technologies used across the indexed project catalog.');
generateIndex('alternatives', alternatives, 'Open-source <em>alternatives</em>', 'Community-maintained replacements for popular products and services.');
generateStaticPages();
generateSelfHosted();
generateSearch();
console.log('Generating taxonomy detail pages…');
generateCategoryPages();
generateAwesomePages();
generateTaxonomyDetail('tags', tags, tagProjects, 'Tag');
generateTaxonomyDetail('stacks', stacks, stackProjects, 'Stack');
generateTaxonomyDetail('alternatives', alternatives, alternativeProjects, 'Alternative');
console.log(`Generating ${projects.length} project detail pages…`);
generateProjectPages();
console.log('Generating RSS and sitemap…');
generateRss();
generateProjectSitemap();
validateCoverage();
verifyPublicBrand();
console.log('Done. Output:', ROOT);

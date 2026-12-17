#!/usr/bin/env node
/**
 * build-projects-compact.mjs
 *
 * Builds the deployable /projects/ directory from a tracked, curated
 * shortlist of public GitHub repositories. The previous generator depended on
 * a 3.4 GB downloaded snapshot that is not in git, so the route deployed 404.
 *
 * Outputs
 *   public/projects/index.html
 *   public/projects/assets/projects-compact.css
 *   public/projects/assets/projects-compact.js
 *   public/projects/sitemap.xml
 *
 * Run with: npm run build:projects
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { withTheme } = require('./theme-tags.cjs');

const ROOT = path.resolve('public/projects');
const ASSETS = path.join(ROOT, 'assets');
const DATA_FILE = path.resolve('scripts/projects-curated.json');
const CSS_SOURCE = path.resolve('scripts/projects-compact.css');
const JS_SOURCE = path.resolve('scripts/projects-compact.js');
const SITE = 'https://thecodingcompany.io';
const REVIEWED_DAY = '15 Dec 2026';

const CATEGORIES = [
  { name: 'AI & Machine Learning', slug: 'ai-machine-learning', short: 'AI & ML', icon: 'ai' },
  { name: 'Web Development', slug: 'web-development', short: 'Web', icon: 'web' },
  { name: 'Data & Analytics', slug: 'data-analytics', short: 'Data', icon: 'data' },
  { name: 'DevOps & Cloud', slug: 'devops-cloud', short: 'DevOps', icon: 'cloud' },
  { name: 'Security', slug: 'security', short: 'Security', icon: 'shield' },
  { name: 'Mobile & Desktop', slug: 'mobile-desktop', short: 'Mobile', icon: 'mobile' },
  { name: 'Design & UX', slug: 'design-ux', short: 'Design', icon: 'pen' },
  { name: 'Developer Tools', slug: 'developer-tools', short: 'Dev tools', icon: 'terminal' },
  { name: 'Databases', slug: 'databases', short: 'Databases', icon: 'database' },
  { name: 'Self-Hosted', slug: 'self-hosted', short: 'Self-hosted', icon: 'server' },
  { name: 'Learning Resources', slug: 'learning-resources', short: 'Learning', icon: 'book' },
  { name: 'Games & Graphics', slug: 'games-graphics', short: 'Games', icon: 'gamepad' },
];

const ICONS = {
  ai: '<path d="M11 3.5 12.7 8l4.5 1.7-4.5 1.7L11 15.9 9.3 11.4 4.8 9.7l4.5-1.7L11 3.5Z"/><path d="m18 14.5.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9.9-2.3Z"/>',
  web: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>',
  data: '<path d="M4 19v-8M9.5 19V5M15 19v-6M20.5 19V8M2.5 19h19"/>',
  cloud: '<path d="M6.5 18a4.5 4.5 0 0 1-.4-9 6 6 0 0 1 11.6 1.2A3.9 3.9 0 0 1 17.5 18h-11Z"/>',
  shield: '<path d="M12 3l7 2.8v5.4c0 4.3-2.9 7.2-7 8.8-4.1-1.6-7-4.5-7-8.8V5.8L12 3Z"/><path d="m9 12 2 2 4-4"/>',
  mobile: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 5.5h3M11 18.5h2"/>',
  pen: '<path d="m12 19 7-7-4-4-7 7-1.5 5.5L12 19Z"/><path d="m14 6 4 4M15 5l2-2a2.1 2.1 0 0 1 3 3l-2 2"/>',
  terminal: '<rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="m6.5 9 3 3-3 3M12.5 15h5"/>',
  database: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6M4 11.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
  server: '<rect x="3" y="3.5" width="18" height="7" rx="2"/><rect x="3" y="13.5" width="18" height="7" rx="2"/><path d="M7 7h.01M7 17h.01M16 7h1M16 17h1"/>',
  book: '<path d="M4 4.5h5.5A2.5 2.5 0 0 1 12 7v13a2.5 2.5 0 0 0-2.5-2.5H4v-13Z"/><path d="M20 4.5h-5.5A2.5 2.5 0 0 0 12 7v13a2.5 2.5 0 0 1 2.5-2.5H20v-13Z"/>',
  gamepad: '<path d="M7.5 6.5h9a5 5 0 0 1 4.9 6l-1 4a3 3 0 0 1-5.1 1.4l-1.8-2.4h-3L8.7 17.9a3 3 0 0 1-5.1-1.4l-1-4a5 5 0 0 1 4.9-6Z"/><path d="M8 10v4M6 12h4M15.5 11h.01M18 13h.01"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M19 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-12A1.5 1.5 0 0 1 4 18.5v-12A1.5 1.5 0 0 1 5.5 5H10"/>',
  arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  star: '<path fill="currentColor" stroke="none" d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8 6.8 19.6l1-5.8L3.5 9.7l5.9-.8L12 3.5Z"/>',
};

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function attr(value) {
  return esc(value).replace(/'/g, '&#39;');
}

function normalizeSearch(value) {
  let text = String(value || '').toLowerCase();
  if (text.normalize) text = text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  return text.replace(/[^a-z0-9]+/g, ' ').trim();
}

function initials(name) {
  const parts = String(name).split(/[^A-Za-z0-9]+/).filter(Boolean);
  if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase();
  return String(parts[0] || '·').slice(0, 2).toUpperCase();
}

function starLabel(stars) {
  const n = Number(stars) || 0;
  if (n >= 1000000) return `${(n / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 10000) return `${Math.round(n / 1000)}k`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(n);
}

/* Upstream README-style copy can carry emoji shortcodes and long editorial
   notes in brackets. Keep the factual summary, drop the decoration. */
function cleanDescription(value) {
  return String(value || '')
    .replace(/:[a-z0-9_+-]+:/gi, ' ')
    .replace(/\s*\[(?:note|update|disclaimer)\b[^\]]*\]/gi, ' ')
    .replace(/\s*\((?:note|update|disclaimer)\b[^)]*\)/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function icon(id, className = 'pj-icon') {
  return `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#pj-i-${id}"></use></svg>`;
}

function sprite() {
  const symbols = Object.entries(ICONS).map(([id, paths]) => {
    const stroke = id === 'star' ? '' : ' fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
    return `<symbol id="pj-i-${id}" viewBox="0 0 24 24"${stroke}>${paths}</symbol>`;
  }).join('');
  return `<svg class="pj-sprite" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><defs>${symbols}</defs></svg>`;
}

const records = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
if (!Array.isArray(records) || records.length < 12) {
  throw new Error('projects-curated.json must contain at least 12 records');
}

const categoryByName = new Map(CATEGORIES.map((category) => [category.name, category]));
const seenRepos = new Set();
const languageCounts = new Map();

for (const record of records) {
  if (!record || typeof record !== 'object') throw new Error('Invalid project record');
  const repo = String(record.repo || '');
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new Error(`Invalid repo: ${repo}`);
  if (seenRepos.has(repo.toLowerCase())) throw new Error(`Duplicate repo: ${repo}`);
  seenRepos.add(repo.toLowerCase());
  if (!/^https:\/\/github\.com\//.test(String(record.url || ''))) throw new Error(`Invalid GitHub URL for ${repo}`);
  if (!categoryByName.has(record.category)) throw new Error(`Unknown category for ${repo}: ${record.category}`);
  if (!record.description || !record.name || !record.owner) throw new Error(`Incomplete record: ${repo}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(record.updated || ''))) throw new Error(`Invalid updated date for ${repo}`);
  const language = record.language || 'Docs';
  languageCounts.set(language, (languageCounts.get(language) || 0) + 1);
}

const categoryCounts = new Map();
for (const record of records) {
  const category = categoryByName.get(record.category);
  categoryCounts.set(category.slug, (categoryCounts.get(category.slug) || 0) + 1);
}

const languages = [...languageCounts.entries()]
  .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  .map(([name, count]) => ({ name, count }));

const ordered = records.slice().sort((a, b) =>
  Number(b.stars) - Number(a.stars) || a.name.localeCompare(b.name)
);

const total = ordered.length;
const categoryCount = CATEGORIES.length;
const languageCount = languages.length;

function categoryOptions() {
  return `<option value="all">All disciplines</option>${CATEGORIES.map((category) =>
    `<option value="${category.slug}">${esc(category.name)} (${categoryCounts.get(category.slug) || 0})</option>`
  ).join('')}`;
}

function languageOptions() {
  return `<option value="">All languages</option>${languages.map((language) =>
    `<option value="${attr(language.name)}">${esc(language.name)} (${language.count})</option>`
  ).join('')}`;
}

function tiles() {
  return CATEGORIES.map((category) => {
    const count = categoryCounts.get(category.slug) || 0;
    return `<button class="pj-tile" type="button" data-pj-tile="${category.slug}" aria-pressed="false">
      <span class="pj-tile-icon">${icon(category.icon)}</span>
      <span class="pj-tile-body"><strong>${esc(category.name)}</strong><small>${count} projects</small></span>
    </button>`;
  }).join('');
}

function cards() {
  return ordered.map((record) => {
    const category = categoryByName.get(record.category);
    const language = record.language || 'Docs';
    const description = record.summary ? cleanDescription(record.summary) : cleanDescription(record.description);
    const search = normalizeSearch([
      record.name,
      record.owner,
      record.repo,
      description,
      language,
      record.category,
      category.short,
      (record.topics || []).join(' '),
      record.license,
    ].join(' '));
    return `<a class="pj-card pj-project-card" href="${attr(record.url)}" target="_blank" rel="noopener noreferrer"
      data-pj-card data-name="${attr(record.name)}" data-category="${category.slug}" data-language="${attr(language)}"
      data-stars="${Number(record.stars) || 0}" data-updated="${attr(record.updated)}" data-search="${attr(search)}">
      <div class="pj-card-top">
        <span class="pj-card-mark" aria-hidden="true">${esc(initials(record.name))}</span>
        <div class="pj-card-title"><h3>${esc(record.name)}</h3><span class="pj-card-owner">by ${esc(record.owner)}</span></div>
        ${icon('external', 'pj-card-ext')}
      </div>
      <p>${esc(description)}</p>
      <div class="pj-card-meta">
        <span class="pj-badge pj-badge-metric" title="${attr((Number(record.stars) || 0).toLocaleString('en-US'))} GitHub stars">${icon('star')}${esc(starLabel(record.stars))}</span>
        <span class="pj-badge">${esc(language)}</span>
        <span class="pj-badge pj-badge-cat">${esc(category.short)}</span>
      </div>
      <span class="pj-sr-only">Opens ${esc(record.owner)}/${esc(record.name)} on GitHub in a new tab.</span>
    </a>`;
  }).join('\n');
}

function breadcrumbs() {
  return `<nav class="pj-breadcrumb pj-container" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/projects/">Projects</a></nav>`;
}

function subnav() {
  return `<nav class="pj-subnav pj-container" aria-label="Projects sections">
    <a href="#catalog" aria-current="page">Directory</a>
    <a href="#categories" class="pj-js-only">Disciplines</a>
    <a href="#about">How we choose</a>
  </nav>`;
}

function footer() {
  return `<footer class="footer">
    <div class="footer-brand"><a href="/" aria-label="The Coding Company home"><img src="/assets/img/tcc-logo.png" alt="The Coding Company" /></a></div>
    <div class="footer-grid">
      <div class="footer-col">
        <h3>Projects</h3>
        <a href="/projects/#catalog">All projects</a><a href="/projects/#categories">Disciplines</a><a href="/projects/#about">How we choose</a><a href="/contact/">Suggest a project</a>
      </div>
      <div class="footer-col">
        <h3>TCC</h3>
        <a href="/cert-plus/">CERT+</a><a href="/prep+/companies/">Prep+ practice</a><a href="/roadmaps/">Roadmaps</a><a href="/domains/">Domains</a><a href="/blog/">Blog &amp; guides</a>
      </div>
      <div class="footer-col">
        <h3>Data</h3>
        <div class="pj-source-note">Curated ${esc(REVIEWED_DAY)}. Stars are rounded and change over time. TCC is not affiliated with the projects listed.</div>
      </div>
      <div class="footer-col">
        <h3>Company</h3>
        <a href="/careers/">Careers</a><a href="/verify/">Verify our claims</a><a href="/contact/">Contact us</a><a href="/privacy-policy/">Privacy Policy</a><a href="/terms-of-service/">Terms of use</a>
      </div>
    </div>
    <div class="footer-bottom"><p>&copy; 2022 The Coding Company. All rights reserved.</p><a href="#about">About this directory</a></div>
  </footer>`;
}

function shell(content) {
  const sideLinks = [
    ['/', 'Home'], ['/cert-plus/', 'CERT+'], ['/prep+/companies/', 'Prep+'],
    ['/projects/', 'Projects'], ['/domains/', 'Domains'], ['/roadmaps/', 'Roadmaps'],
  ].map(([href, label]) =>
    `<a href="${href}" class="sidebar-link${href === '/projects/' ? ' active' : ''}"><span class="label">${esc(label)}</span></a>`
  ).join('');
  const bottomLinks = [
    ['/', 'Home'], ['/cert-plus/', 'CERT+'], ['/prep+/companies/', 'Prep+'],
    ['/projects/', 'Projects'], ['/roadmaps/', 'Roadmaps'],
  ].map(([href, label]) =>
    `<a href="${href}" class="bottom-link${href === '/projects/' ? ' active' : ''}"><span>${esc(label)}</span></a>`
  ).join('');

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
          ${sprite()}
          ${breadcrumbs()}
          ${subnav()}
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
  <script src="/projects/assets/projects-compact.js" defer></script>`;
}

function page({ title, description, canonical, body, jsonld = [] }) {
  const ld = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: 'The Coding Company', alternateName: 'TCC', url: `${SITE}/` },
    { '@context': 'https://schema.org', '@type': 'Organization', name: 'The Coding Company', alternateName: 'TCC', url: `${SITE}/`, logo: `${SITE}/assets/img/tcc-logo.png`, sameAs: ['https://www.linkedin.com/company/112741155/', 'https://www.instagram.com/thecodingcompany.io/', 'https://lms.thecodingcompany.io/'] },
    ...jsonld,
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Projects', item: `${SITE}/projects/` },
      ],
    },
  ];

  const raw = `<!doctype html>
<html lang="en" class="no-js">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <script>document.documentElement.classList.remove('no-js');</script>
  <title>${esc(title)}</title>
  <meta name="description" content="${attr(description)}" />
  <meta name="robots" content="index,follow" />
  <link rel="canonical" href="${attr(canonical)}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${attr(title)}" />
  <meta property="og:description" content="${attr(description)}" />
  <meta property="og:url" content="${attr(canonical)}" />
  <meta property="og:site_name" content="The Coding Company" />
  <meta property="og:locale" content="en_IN" />
  <meta property="og:image" content="${SITE}/tcc-og.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:url" content="${attr(canonical)}" />
  <meta name="twitter:title" content="${attr(title)}" />
  <meta name="twitter:description" content="${attr(description)}" />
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
  ${ld.map((block) => `<script type="application/ld+json">${JSON.stringify(block).replace(/</g, '\\u003c')}</script>`).join('\n  ')}
</head>
<body>
${shell(body)}
</body>
</html>`;

  let html = withTheme(raw);
  html = html.replace('</head>', `  <link rel="stylesheet" href="/projects/assets/projects-compact.css" />\n</head>`);
  return html;
}

const hero = `<section class="pj-hero">
    <div class="pj-container">
      <div class="pj-kicker"><span class="pj-kicker-dot" aria-hidden="true"></span>Curated open source · Reviewed ${esc(REVIEWED_DAY)}</div>
      <h1 class="pj-title">Projects: <em>proof you can show.</em></h1>
      <p class="pj-lede">A curated directory of public repositories you can use to build portfolio work. Pick a project, understand its architecture, run it and be ready to explain the decisions and limits.</p>
      <dl class="pj-catalog-facts" aria-label="Directory facts">
        <div><dt>Projects</dt><dd>${total}</dd></div>
        <div><dt>Disciplines</dt><dd>${categoryCount}</dd></div>
        <div><dt>Languages</dt><dd>${languageCount}</dd></div>
        <div><dt>Reviewed</dt><dd>${esc(REVIEWED_DAY)}</dd></div>
      </dl>
      <div class="pj-actions">
        <a class="pj-btn pj-btn-primary" href="#catalog">Explore projects ${icon('arrow')}</a>
        <a class="pj-btn" href="/cert-plus/">Find your certification</a>
      </div>
    </div>
  </section>`;

const disciplines = `<section class="pj-section" id="categories" aria-labelledby="categories-title">
    <div class="pj-container">
      <div class="pj-section-head">
        <div><h2 id="categories-title">Browse by <em>discipline</em></h2><div class="pj-section-note">${categoryCount} fields, ${total} projects. Choose one to filter the directory.</div></div>
      </div>
      <div class="pj-tile-grid">${tiles()}</div>
    </div>
  </section>`;

const catalog = `<section class="pj-section" id="catalog" aria-labelledby="catalog-title">
    <div class="pj-container">
      <div class="pj-section-head">
        <div><h2 id="catalog-title">All <em>projects</em></h2><div class="pj-section-note">Default order: most starred first. Every card opens the maintainer's repository.</div></div>
      </div>
      <div class="pj-filters pj-directory-toolbar" role="search" aria-label="Filter projects">
        <div class="pj-search-field">${icon('search')}<input id="pj-search" type="search" placeholder="Search ${total} projects" aria-label="Search projects" autocomplete="off" spellcheck="false" /></div>
        <select id="pj-category" aria-label="Filter by discipline">${categoryOptions()}</select>
        <select id="pj-language" aria-label="Filter by language">${languageOptions()}</select>
        <select id="pj-sort" aria-label="Sort projects"><option value="stars">Most starred</option><option value="name">Name A to Z</option><option value="updated">Recently updated</option></select>
        <button class="pj-clear" id="pj-clear" type="button">Reset</button>
      </div>
      <div class="pj-toolbar-status">
        <output class="pj-result-count" id="pj-count" aria-live="polite">Showing all ${total} projects</output>
        <span class="pj-toolbar-hint">Stars rounded · Links open on GitHub</span>
      </div>
      <p class="pj-nojs-note">Search, filters and sorting need JavaScript. All ${total} projects are listed below.</p>
      <div class="pj-grid" id="pj-grid">
        ${cards()}
        <div class="pj-empty" id="pj-empty" hidden>No projects match those filters. <button type="button" data-pj-empty-reset>Reset filters</button></div>
      </div>
    </div>
  </section>`;

const about = `<section class="pj-section" id="about" aria-labelledby="about-title">
    <div class="pj-container">
      <div class="pj-section-head">
        <div><h2 id="about-title">How we <em>choose</em></h2><div class="pj-section-note">A short list, checked by hand, not a crawl of every repository on GitHub.</div></div>
      </div>
      <div class="pj-about-grid">
        <article class="pj-panel pj-about-card"><span class="pj-about-num">01</span><h3>Public and documented</h3><p>Every entry is a public, non-archived repository with a real description and readable documentation. Forks, empty shells and placeholder projects stay out.</p></article>
        <article class="pj-panel pj-about-card"><span class="pj-about-num">02</span><h3>Chosen for usefulness</h3><p>We look for tools and references people actually reach for: a strong README, a clear licence where one applies, and evidence of real-world use.</p></article>
        <article class="pj-panel pj-about-card"><span class="pj-about-num">03</span><h3>No paid placement</h3><p>Nothing here is sponsored or affiliate-linked. Stars, descriptions and links come from the public GitHub API and were checked on ${esc(REVIEWED_DAY)}.</p></article>
      </div>
      <p class="pj-about-note">External repositories are not TCC qualifications and retain their own licences. TCC does not guarantee their maintenance or security.</p>
      <p class="pj-about-note">TCC is independent of the projects listed. Stars are rounded and change over time. Spot a mistake or want to suggest a project? <a href="/contact/">Tell us</a>.</p>
      <div class="pj-actions"><a class="pj-btn" href="/contact/">Suggest a project ${icon('arrow')}</a></div>
    </div>
  </section>`;

const description = 'Explore curated public GitHub repositories to build practical AI, data and software projects for your portfolio. A starting point for evidence you can explain.';
const title = 'Open-Source Projects for Your AI Portfolio | TCC';

const html = page({
  title,
  description,
  canonical: `${SITE}/projects/`,
  body: hero + disciplines + catalog + about,
  jsonld: [{
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Open-Source Projects for Your AI Portfolio | TCC',
    description,
    url: `${SITE}/projects/`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: total,
      itemListElement: ordered.map((record, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: record.repo,
        url: record.url,
      })),
    },
  }],
});

fs.mkdirSync(ASSETS, { recursive: true });
fs.writeFileSync(path.join(ROOT, 'index.html'), html, 'utf8');
fs.copyFileSync(CSS_SOURCE, path.join(ASSETS, 'projects-compact.css'));
fs.copyFileSync(JS_SOURCE, path.join(ASSETS, 'projects-compact.js'));

const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE}/projects/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>
`, 'utf8');
fs.writeFileSync(path.join(ROOT, 'sitemap-paths.txt'), '/projects/\n', 'utf8');

console.log(JSON.stringify({
  projects: total,
  disciplines: categoryCount,
  languages: languageCount,
  page: path.join(ROOT, 'index.html'),
}, null, 2));

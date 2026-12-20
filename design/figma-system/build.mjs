#!/usr/bin/env node
/**
 * build.mjs — scans the live TCC site and produces a self-contained Figma
 * plugin bundle (dist/code.js + dist/ui.html + manifest.json).
 *
 * Everything the plugin draws (routes, cards, headings, copy) comes from the
 * real site output in tcc-site/public, so the Figma file is never lorem ipsum.
 *
 * Usage: node design/figma-system/build.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../..');
const PUBLIC = path.join(REPO, 'tcc-site/public');
const DIST = path.join(HERE, 'dist');

const SKIP_DIRS = new Set(['projects', 'wp-content', 'wp-includes', 'node_modules', '.git', 'assets', 'images']);
const SKIP_FILES = new Set(['contact-sheet.html']);

const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&rsquo;|&lsquo;/g, "'")
    .replace(/&mdash;|&ndash;/g, '—')
    .replace(/&middot;/g, '·')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));

const text = (html = '') =>
  decode(
    html
      .replace(/<(script|style|svg|noscript)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();

const attr = (tag, name) => {
  const m = new RegExp(`${name}\\s*=\\s*"([^"]*)"`, 'i').exec(tag);
  return m ? decode(m[1]) : '';
};

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walk(path.join(dir, entry.name), acc);
    } else if (entry.name.endsWith('.html') && !SKIP_FILES.has(entry.name)) {
      acc.push(path.join(dir, entry.name));
    }
  }
  return acc;
}

function routeFor(file) {
  let rel = path.relative(PUBLIC, file).split(path.sep).join('/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  if (rel.endsWith('.html')) return '/' + rel;
  return '/' + rel;
}

function familyFor(route) {
  const p = route.split('/').filter(Boolean);
  if (!p.length) return { family: 'home', kind: 'home' };
  const top = p[0];
  if (top === 'cert-plus') {
    if (p.length === 1) return { family: 'cert-plus', kind: 'hub' };
    if (p[1] === 'certifications') {
      if (p.length === 2) return { family: 'cert-plus', kind: 'catalogue' };
      if (p.length === 3) return { family: 'cert-plus', kind: 'category' };
      return { family: 'cert-plus', kind: 'credential' };
    }
    if (p[1] === 'blogs') return { family: 'cert-plus', kind: 'cert-guide' };
    if (['about-us', 'business-home', 'roles', 'faq', 'contact'].includes(p[1]))
      return { family: 'cert-plus', kind: p[1] };
    return { family: 'cert-plus', kind: 'page' };
  }
  if (top === 'ai-courses-for') {
    return { family: 'industry', kind: p.length <= 2 ? 'industry-hub' : 'industry-sub' };
  }
  if (top === 'prep+') return { family: 'prep', kind: p[1] || 'hub' };
  if (top === 'roadmaps') return { family: 'roadmaps', kind: p.length === 1 ? 'hub' : 'roadmap' };
  if (top === 'domains') return { family: 'domains', kind: p.length <= 2 ? (p.length === 1 ? 'hub' : 'detail') : 'sub' };
  if (top === 'blog') return { family: 'guides', kind: p.length === 1 ? 'hub' : 'article' };
  if (top === 'verify') return { family: 'verify', kind: p[1] || 'hub' };
  if (['careers', 'gigs', 'worksim', '100-club', 'bootcamps', 'enrol', 'become-a-member', 'cohorts'].includes(top))
    return { family: 'careers', kind: top };
  if (top === 'diagnostic') return { family: 'diagnostic', kind: 'flow' };
  if (['terms-of-service', 'privacy-policy', 'refund-policy', 'contact'].includes(top))
    return { family: 'legal', kind: top };
  return { family: 'other', kind: top };
}

function parsePage(file, route) {
  const html = fs.readFileSync(file, 'utf8');
  const { family, kind } = familyFor(route);
  const titleRaw = text((/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html) || [])[1] || '');
  const title = titleRaw.replace(/\s*[|—–-]\s*TCC\s*$/i, '').replace(/\s*[|—–-]\s*The Coding Company\s*$/i, '').trim() || titleRaw;
  const descTag = (/<meta[^>]*name=["']description["'][^>]*>/i.exec(html) || [''])[0];
  const desc = attr(descTag, 'content');
  const noMain = html.replace(/<(header|nav|footer|aside)[\s\S]*?<\/\1>/gi, ' ');
  const h1m = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
  const h1 = text(h1m ? h1m[1] : '') || title;
  const collect = (re, max) => {
    const out = [];
    for (const m of html.matchAll(re)) {
      const t = text(m[1]);
      if (t && t.length > 2 && t.length < 180 && !out.includes(t)) out.push(t);
      if (out.length >= max) break;
    }
    return out;
  };
  const h2s = collect(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, 12);
  const h3s = collect(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, 14);
  const ctas = [];
  for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const href = attr(m[1], 'href');
    const label = text(m[2]);
    if (!href || !label || label.length > 48) continue;
    if (!/^(\/|#|https:\/\/thecodingcompany\.io)/.test(href)) continue;
    if (ctas.some((c) => c.text === label && c.href === href)) continue;
    if (/^(\/prep\+\/companies\/?|\/roadmaps\/?|\/domains\/?|\/projects\/?)$/.test(href) && ctas.length > 6) continue;
    ctas.push({ text: label, href: href.replace('https://thecodingcompany.io', '') || '/' });
    if (ctas.length >= 10) break;
  }
  const img = (/<img[^>]*src=["']([^"']+)["']/i.exec(html) || [])[1] || '';
  const canonical = attr((/<link[^>]*rel=["']canonical["'][^>]*>/i.exec(html) || [''])[0], 'href');
  const paragraphs = [];
  for (const m of noMain.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)) {
    const t = text(m[1]);
    if (t.length > 45 && !paragraphs.includes(t)) paragraphs.push(t);
    if (paragraphs.length >= 4) break;
  }
  return { route, file: path.relative(PUBLIC, file).split(path.sep).join('/'), family, kind, title, desc, h1, h2s, h3s, ctas, img, canonical, paragraphs };
}

/* ── structured card sources ─────────────────────────────────────────────── */
const COVER_PALETTE = {
  essentials: ['#1B1407', '#090704'],
  business: ['#16130A', '#090704'],
  executive: ['#1C1505', '#0A0803'],
  security: ['#14130B', '#070705'],
  cloud: ['#10140E', '#070806'],
  development: ['#191207', '#080604'],
  specialization: ['#1A1309', '#090704'],
  healthcare: ['#0F1610', '#060907'],
  'data-robotics': ['#12140F', '#070805'],
  'learning-education': ['#1A140A', '#090704'],
  'design-creative': ['#19110E', '#090605'],
  'blockchain-bitcoin': ['#161307', '#080703'],
};

function extractCertCards() {
  const file = path.join(PUBLIC, 'cert-plus/certifications/index.html');
  if (!fs.existsSync(file)) return [];
  const manifestFile = path.join(PUBLIC, 'assets/gold/courses/manifest.json');
  let manifestByHref = {};
  if (fs.existsSync(manifestFile)) {
    try {
      const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
      for (const c of manifest.courses || []) manifestByHref[(c.href || '').replace(/\/$/, '')] = c;
    } catch (e) {}
  }
  const html = fs.readFileSync(file, 'utf8');
  const cards = [];
  for (const m of html.matchAll(/<a class="cp-card"[^>]*>[\s\S]*?<\/a>/g)) {
    const block = m[0];
    const open = block.slice(0, block.indexOf('>') + 1);
    const href = attr(open, 'href');
    const title = text((/<h3[^>]*>([\s\S]*?)<\/h3>/i.exec(block) || [])[1] || '');
    const desc = text((/<p[^>]*>([\s\S]*?)<\/p>/i.exec(block) || [])[1] || '');
    const tag = text((/<span class="cp-card-tag"[^>]*>([\s\S]*?)<\/span>/i.exec(block) || [])[1] || '');
    const levelRaw = text((/<span class="cp-level"[^>]*>([\s\S]*?)<\/span>/i.exec(block) || [])[1] || '');
    const level = attr(open, 'data-level') || levelRaw.replace(/^[^A-Za-z]+/, '');
    const manifest = manifestByHref[(href || '').replace(/\/$/, '')] || {};
    const initials = manifest.initials || text((/<span class="cp-seal-initials"[^>]*>([\s\S]*?)<\/span>/i.exec(block) || [])[1] || '') || title.slice(0, 2).toUpperCase();
    const code = manifest.code || text((/<span class="cp-art-code"[^>]*>([\s\S]*?)<\/span>/i.exec(block) || [])[1] || '');
    const domain = manifest.cat || attr(open, 'data-domain') || '';
    const palette = COVER_PALETTE[domain] || ['#1B1407', '#090704'];
    const toneA = (/--tone-a:\s*([^;"]+)/.exec(block) || [])[1] || '#1a1a1a';
    const toneB = (/--tone-b:\s*([^;"]+)/.exec(block) || [])[1] || '#2a2a2a';
    if (title && href) {
      cards.push({
        href,
        title,
        desc: desc || manifest.tagline || '',
        tag: tag || manifest.domainName || 'CERT+',
        level: level || manifest.level || 'Foundation',
        initials,
        code,
        domain,
        role: manifest.role || '',
        industry: manifest.industry || '',
        cover: manifest.cover || '',
        coverA: palette[0],
        coverB: palette[1],
        toneA: toneA.trim(),
        toneB: toneB.trim(),
      });
    }
  }
  return cards;
}

function extractCategories(routes) {
  return routes
    .filter((r) => r.family === 'cert-plus' && r.kind === 'category')
    .map((r) => {
      const slug = r.route.split('/').filter(Boolean)[2];
      const label = r.h2s[0] && r.h2s[0].length < 30 ? r.h2s[0] : (r.h1 || slug).replace(/^TCC CERT\+ /, '');
      return { href: r.route, slug, title: label, desc: r.desc || r.paragraphs[0] || '' };
    });
}

/* ── build ───────────────────────────────────────────────────────────────── */
const files = walk(PUBLIC).sort();
const routes = files.map((f) => parsePage(f, routeFor(f)));

// drop duplicate dir/index route representations and non-route artefacts
const seen = new Set();
const uniqueRoutes = routes.filter((r) => {
  const key = r.route.replace(/\/+$/, '') || '/';
  if (seen.has(key)) return false;
  seen.add(key);
  return true;
});

const certCards = extractCertCards();
const categories = extractCategories(uniqueRoutes);

const counts = {};
for (const r of uniqueRoutes) counts[r.family] = (counts[r.family] || 0) + 1;

const data = {
  generatedAt: new Date().toISOString(),
  baseUrl: 'https://thecodingcompany.io',
  routeCount: uniqueRoutes.length,
  counts,
  routes: uniqueRoutes,
  certCards,
  categories,
};

fs.mkdirSync(DIST, { recursive: true });
// data/routes.json is the readable build artefact; dist/code.js is self-contained
fs.mkdirSync(path.join(HERE, 'data'), { recursive: true });
fs.writeFileSync(path.join(HERE, 'data/routes.json'), JSON.stringify(data));

const pluginParts = fs
  .readdirSync(path.join(HERE, 'src/plugin'))
  .filter((f) => f.endsWith('.js'))
  .sort()
  .map((f) => fs.readFileSync(path.join(HERE, 'src/plugin', f), 'utf8'));
const pluginSrc = pluginParts.join('\n');
const bundle = `/* AUTO-GENERATED by design/figma-system/build.mjs — do not edit dist/code.js directly. */\nconst DATA = ${JSON.stringify(data)};\n${pluginSrc}`;
fs.writeFileSync(path.join(DIST, 'code.js'), bundle);
const ui = fs
  .readFileSync(path.join(HERE, 'src/ui.html'), 'utf8')
  .replace('__ROUTE_COUNT__', String(data.routeCount))
  .replace('__CARD_COUNT__', String(certCards.length))
  .replace('__CAT_COUNT__', String(categories.length));
fs.writeFileSync(path.join(DIST, 'ui.html'), ui);
const manifest = {
  name: 'TCC Design System Builder',
  id: 'tcc-design-system-builder',
  api: '1.0.0',
  main: 'dist/code.js',
  ui: 'dist/ui.html',
  editorType: ['figma'],
  networkAccess: { allowedDomains: ['none'] },
};
fs.writeFileSync(path.join(HERE, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

console.log(`routes: ${data.routeCount}`, counts);
console.log(`cert cards: ${certCards.length} · categories: ${categories.length}`);
console.log(`wrote dist/code.js (${(bundle.length / 1024).toFixed(0)} KB), manifest.json, data/routes.json`);

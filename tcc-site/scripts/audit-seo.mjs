/* ─────────────────────────────────────────────────────────────────────────
   scripts/audit-seo.mjs

   Validates the technical SEO contract after `npm run build:seo`:

     node scripts/audit-seo.mjs

   Checks canonical/sitemap/social agreement, robots tags, JSON-LD URL hygiene,
   breadcrumb alignment, blog schema accuracy and metadata uniqueness.
   ───────────────────────────────────────────────────────────────────────── */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = path.join(ROOT, 'public');
const SITE = 'https://thecodingcompany.io';

const PRIVATE_PREFIXES = [
  '/admin',
  '/member',
  '/login',
  '/resume',
  '/lms',
  '/100-club/app',
  '/enrol/paid',
  '/worksim/studio',
  '/404.html',
  '/images/tcc/contact-sheet.html',
];

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    /* public/projects is built as a compact single-page directory for deploy;
       ignore legacy snapshot files that exist only locally. */
    if (full === path.join(PUBLIC, 'projects')) {
      const idx = path.join(full, 'index.html');
      if (fs.existsSync(idx)) acc.push(idx);
      continue;
    }
    if (entry.isDirectory()) walk(full, acc);
    else if (entry.name.endsWith('.html')) acc.push(full);
  }
  return acc;
}

function urlFor(file) {
  const rel = path.relative(PUBLIC, file).split(path.sep).join('/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel;
}

const decodeEntities = (s) =>
  String(s)
    .replace(/&(amp|lt|gt|quot|apos|nbsp|rsquo|lsquo|rdquo|ldquo|mdash|ndash|hellip);/g, (m, name) => ({
      amp: '&',
      lt: '<',
      gt: '>',
      quot: '"',
      apos: "'",
      nbsp: ' ',
      rsquo: '’',
      lsquo: '‘',
      rdquo: '”',
      ldquo: '“',
      mdash: '',
      ndash: '',
      hellip: '…',
    })[name])
    .replace(/&#x([0-9a-f]+);/gi, (m, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (m, dec) => String.fromCodePoint(Number(dec)));

function visibleText(fragment) {
  return decodeEntities(
    String(fragment)
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();
}

const attr = (tagContent, name) => tagContent.match(new RegExp(`\\b${name}=["']([^"']*)["']`, 'i'))?.[1] || '';
const metaTag = (html, attrName, key) =>
  html.match(new RegExp(`<meta\\b[^>]*\\b${attrName}=["']${key}["'][^>]*>`, 'i'))?.[0] || '';
const metaContent = (html, attrName, key) => attr(metaTag(html, attrName, key), 'content');

function jsonStrings(value, out = []) {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => jsonStrings(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => jsonStrings(v, out));
  return out;
}

function types(node) {
  const t = node && node['@type'];
  return Array.isArray(t) ? t.map(String) : t ? [String(t)] : [];
}

function resolveLocalHref(href, file) {
  let target = href.split('#')[0].split('?')[0];
  if (!target || /^(https?:)?\/\//i.test(target) || /^(mailto:|tel:|javascript:|data:)/i.test(target)) return null;
  try {
    target = decodeURIComponent(target);
  } catch {}
  const pathname = target.startsWith('/') ? target : new URL(target, 'https://local/' + path.relative(PUBLIC, file)).pathname;
  if (pathname === '/') return path.join(PUBLIC, 'index.html');
  if (pathname.endsWith('/')) return path.join(PUBLIC, pathname, 'index.html');
  return path.join(PUBLIC, pathname);
}

const files = walk(PUBLIC);
const problems = [];
const stats = { pages: files.length, jsonLd: 0, breadcrumbs: 0, articles: 0, sitemapUrls: 0, internalLinks: 0 };
const titles = new Map();
const descriptions = new Map();

const sitemapPath = path.join(PUBLIC, 'sitemap.xml');
const sitemap = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, 'utf8') : '';
const sitemapUrls = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));

/* Projects uses its own sitemap index (declared in robots.txt). Read its
   shard manifest so the audit does not report every Projects URL as orphaned. */
const projectPathsFile = path.join(PUBLIC, 'projects/sitemap-paths.txt');
if (fs.existsSync(projectPathsFile)) {
  for (const line of fs.readFileSync(projectPathsFile, 'utf8').split('\n')) {
    const p = line.trim();
    if (p.startsWith('/')) sitemapUrls.add(SITE + p);
  }
}
stats.sitemapUrls = sitemapUrls.size;

for (const loc of sitemapUrls) {
  let pathname;
  try {
    pathname = new URL(loc).pathname;
  } catch {
    problems.push(`sitemap: invalid URL ${loc}`);
    continue;
  }
  if (!pathname.endsWith('/') && !pathname.endsWith('.html')) {
    problems.push(`sitemap: non-HTML URL ${loc}`);
  }
}

for (const file of files) {
  const url = urlFor(file);
  const rel = path.relative(PUBLIC, file);
  const html = fs.readFileSync(file, 'utf8');
  const expected = SITE + url;
  const isPrivate = PRIVATE_PREFIXES.some((p) => url === p || url.startsWith(p + '/'));
  /* Intentional redirect stubs carry noindex plus a meta refresh. */
  const isRedirect = /<meta[^>]+http-equiv=["']refresh["']/i.test(html);

  const canonicalTag = html.match(/<link\b[^>]*\brel=["']canonical["'][^>]*>/i)?.[0] || '';
  const canonical = attr(canonicalTag, 'href');
  if (canonical !== expected) problems.push(`${rel}: canonical ${canonical || 'missing'} != ${expected}`);

  /* 100 Club stays live as a legacy route, but primary navigation must not
     present it as the current Projects destination. Check the rendered label,
     not one exact anchor spelling, so styled nav/footer links are caught. */
  const legacyNavLinks = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)]
    .filter((m) => /href=["']\/100-club\/?["']/i.test(m[1]))
    .filter((m) => m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() === '100 Club');
  if (!url.startsWith('/100-club') && legacyNavLinks.length) {
    problems.push(`${rel}: primary navigation still labels 100 Club as Projects`);
  }

  const robots = metaContent(html, 'name', 'robots');
  if (!robots) problems.push(`${rel}: missing robots meta`);
  if (isPrivate && robots && !/noindex/i.test(robots)) problems.push(`${rel}: private route is indexable`);
  if (!isPrivate && !isRedirect && robots && /noindex/i.test(robots)) problems.push(`${rel}: indexable route is noindex`);
  if (sitemapUrls.has(expected) && /noindex/i.test(robots)) problems.push(`${rel}: noindex page in sitemap`);
  if (!isPrivate && !/noindex/i.test(robots) && !sitemapUrls.has(expected)) {
    problems.push(`${rel}: indexable page missing from sitemap`);
  }

  for (const [attrName, key] of [['property', 'og:url'], ['name', 'twitter:url']]) {
    const value = metaContent(html, attrName, key);
    if (value !== expected) problems.push(`${rel}: ${key} ${value || 'missing'} != ${expected}`);
  }

  for (const [attrName, key] of [['property', 'og:image'], ['name', 'twitter:image']]) {
    const value = metaContent(html, attrName, key);
    if (!value || !/^https:\/\//.test(value)) {
      problems.push(`${rel}: ${key} is missing or relative`);
      continue;
    }
    if (value.startsWith(SITE)) {
      const local = path.join(PUBLIC, decodeURIComponent(new URL(value).pathname));
      if (!fs.existsSync(local)) problems.push(`${rel}: ${key} does not resolve (${value})`);
    }
  }

  const linkSource = html.replace(/<script\b[\s\S]*?<\/script>/gi, '');
  for (const match of linkSource.matchAll(/\bhref=["']([^"']+)["']/gi)) {
    const local = resolveLocalHref(match[1], file);
    if (!local) continue;
    stats.internalLinks++;
    if (!fs.existsSync(local)) problems.push(`${rel}: broken internal link ${match[1]}`);
  }

  const title = decodeEntities(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '').trim();
  const desc = decodeEntities(metaContent(html, 'name', 'description')).trim();
  if (desc.includes('…')) problems.push(`${rel}: meta description is clipped`);
  if (desc.length > 158) problems.push(`${rel}: meta description is ${desc.length} characters`);
  if (title.length > 60) problems.push(`${rel}: title is ${title.length} characters`);
  if (title && !(isRedirect && /noindex/i.test(robots))) titles.set(title, [...(titles.get(title) || []), rel]);
  if (desc && !(isRedirect && /noindex/i.test(robots))) descriptions.set(desc, [...(descriptions.get(desc) || []), rel]);

  const isArticle =
    url.startsWith('/blog/') && url !== '/blog/' && !url.startsWith('/blog/category/') && url.endsWith('.html');
  const h1 = visibleText(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || '');
  const body = html.match(/<article\b[^>]*class=["'][^"']*\ba-body\b[^"']*["'][^>]*>([\s\S]*?)<\/article>/i);
  const wordCount = body ? visibleText(body[1]).split(/\s+/).filter(Boolean).length : 0;

  let hasBreadcrumb = false;
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  for (const block of blocks) {
    let obj;
    try {
      obj = JSON.parse(block[1]);
    } catch (e) {
      problems.push(`${rel}: invalid JSON-LD, ${e.message}`);
      continue;
    }
    stats.jsonLd++;

    for (const value of jsonStrings(obj)) {
      if (/^https?:\/\/thecodingcompany\.io\/\/+/i.test(value)) {
        problems.push(`${rel}: JSON-LD double slash, ${value}`);
      }
      if (/^\/(?!\/)/.test(value) && !value.startsWith('//')) {
        problems.push(`${rel}: relative JSON-LD URL, ${value}`);
      }
    }

    const nodes = Array.isArray(obj['@graph']) ? obj['@graph'] : [obj];
    for (const node of nodes) {
      const nodeTypes = types(node);
      if (nodeTypes.includes('BreadcrumbList')) {
        hasBreadcrumb = true;
        const items = node.itemListElement;
        if (Array.isArray(items) && items.length) {
          const last = items[items.length - 1];
          if (last && last.item !== expected) problems.push(`${rel}: breadcrumb tail ${last.item || 'missing'} != ${expected}`);
        }
      }
      if (isArticle && nodeTypes.includes('BlogPosting')) {
        stats.articles++;
        if (h1 && node.headline !== h1) problems.push(`${rel}: BlogPosting.headline != visible H1`);
        if (wordCount > 0 && node.wordCount !== wordCount) {
          problems.push(`${rel}: BlogPosting.wordCount ${node.wordCount} != ${wordCount}`);
        }
      }
    }
  }
  if (hasBreadcrumb) stats.breadcrumbs++;
}

for (const [value, paths] of titles) {
  if (paths.length > 1) problems.push(`duplicate title on ${paths.length} pages: ${value}`);
}
for (const [value, paths] of descriptions) {
  if (paths.length > 1) problems.push(`duplicate description on ${paths.length} pages: ${value.slice(0, 70)}…`);
}

console.log('══ SEO audit ══');
console.log(`pages:               ${stats.pages}`);
console.log(`sitemap URLs:        ${stats.sitemapUrls}`);
console.log(`internal links:      ${stats.internalLinks}`);
console.log(`JSON-LD blocks:      ${stats.jsonLd}`);
console.log(`breadcrumbs:         ${stats.breadcrumbs}`);
console.log(`blog articles:       ${stats.articles}`);
console.log(`problems:            ${problems.length}`);
problems.slice(0, 60).forEach((p) => console.log(`  · ${p}`));
if (problems.length > 60) console.log(`  … and ${problems.length - 60} more`);
process.exit(problems.length ? 1 : 0);

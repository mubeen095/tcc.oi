/* ─────────────────────────────────────────────────────────────────────────
   scripts/seo-polish.mjs

   Post-build SEO normalisation. This does not touch markup that affects the
   page as rendered: it only edits head metadata, JSON-LD and a noscript-only
   crawl fallback. No fonts, colours, layout, components or interactions are
   changed.

   Run automatically after `fix-meta` in `npm run build:seo`, or directly:

     node scripts/seo-polish.mjs
   ───────────────────────────────────────────────────────────────────────── */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = path.join(ROOT, 'public');
const SITE = 'https://thecodingcompany.io';
const DEFAULT_IMAGE = `${SITE}/tcc-og.png`;
const DEFAULT_IMAGE_ALT = 'The Coding Company (TCC)';
const SITE_NAME = 'The Coding Company';

const PRIVATE_PREFIXES = [
  '/admin',
  '/member',
  '/login',
  '/100-club/app',
  '/enrol/paid',
  '/worksim/studio',
  '/404.html',
];

const INDEXABLE_ROBOTS = 'index, follow, max-image-preview:large, max-snippet:-1';
const PRIVATE_ROBOTS = 'noindex, nofollow';

const escAttr = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    const rel = full.split(path.sep).join('/');
    if (rel.includes('/public/projects/projects/')) continue; // huge generated snapshot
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

const files = walk(PUBLIC);
const canonicalByUrl = new Map(files.map((file) => [urlFor(file), SITE + urlFor(file)]));
for (const [url, canonical] of [...canonicalByUrl]) {
  if (url !== '/' && url.endsWith('/')) canonicalByUrl.set(url.slice(0, -1), canonical);
}

function insertHead(html, tag) {
  if (html.includes('</head>')) return html.replace('</head>', `    ${tag}\n  </head>`);
  return html + `\n${tag}\n`;
}

function setCanonical(html, canonical) {
  const tag = `<link rel="canonical" href="${escAttr(canonical)}" />`;
  const re = /<link\b[^>]*\brel=["']canonical["'][^>]*>/i;
  return re.test(html) ? html.replace(re, tag) : insertHead(html, tag);
}

function setMeta(html, attr, key, value) {
  const tag = `<meta ${attr}="${key}" content="${escAttr(value)}" />`;
  const re = new RegExp(`<meta\\b[^>]*\\b${attr}=["']${key}["'][^>]*>`, 'i');
  return re.test(html) ? html.replace(re, tag) : insertHead(html, tag);
}

function getMeta(html, attr, key) {
  const re = new RegExp(`<meta\\b[^>]*\\b${attr}=["']${key}["'][^>]*\\bcontent=["']([^"']*)["'][^>]*>|<meta\\b[^>]*\\bcontent=["']([^"']*)["'][^>]*\\b${attr}=["']${key}["'][^>]*>`, 'i');
  const m = html.match(re);
  return m ? (m[1] ?? m[2] ?? '') : '';
}

function getTitle(html) {
  const m = html.match(/<title>([\s\S]*?)<\/title>/i);
  return m ? decodeEntities(m[1]).trim() : '';
}

function existingRobots(html) {
  const tag = html.match(/<meta\b[^>]*\bname=["']robots["'][^>]*>/i);
  if (!tag) return null;
  const content = tag[0].match(/\bcontent=["']([^"']*)["']/i);
  return content ? content[1] : '';
}

function ensureRobots(html, url) {
  const isPrivate = PRIVATE_PREFIXES.some((p) => url === p || url.startsWith(p + '/'));
  const current = existingRobots(html);

  if (current !== null) {
    if (isPrivate && !/noindex/i.test(current)) {
      return html.replace(
        /<meta\b[^>]*\bname=["']robots["'][^>]*>/i,
        `<meta name="robots" content="${PRIVATE_ROBOTS}" />`
      );
    }
    return html;
  }

  return insertHead(html, `<meta name="robots" content="${isPrivate ? PRIVATE_ROBOTS : INDEXABLE_ROBOTS}" />`);
}

function ensureSocialMeta(html, canonical) {
  const title = getMeta(html, 'property', 'og:title') || getTitle(html);
  const desc = getMeta(html, 'name', 'description') || getMeta(html, 'property', 'og:description');
  const image = getMeta(html, 'property', 'og:image') || DEFAULT_IMAGE;
  const type = getMeta(html, 'property', 'og:type') || 'website';

  html = setMeta(html, 'property', 'og:site_name', SITE_NAME);
  if (title) html = setMeta(html, 'property', 'og:title', title);
  if (desc) html = setMeta(html, 'property', 'og:description', desc);
  html = setMeta(html, 'property', 'og:type', type);
  html = setMeta(html, 'property', 'og:url', canonical);
  html = setMeta(html, 'property', 'og:image', image.startsWith('http') ? image : absoluteUrl(image, canonical));
  html = setMeta(html, 'property', 'og:image:alt', getMeta(html, 'property', 'og:image:alt') || DEFAULT_IMAGE_ALT);
  html = setMeta(html, 'property', 'og:locale', getMeta(html, 'property', 'og:locale') || 'en_IN');

  html = setMeta(html, 'name', 'twitter:card', getMeta(html, 'name', 'twitter:card') || 'summary_large_image');
  if (title) html = setMeta(html, 'name', 'twitter:title', getMeta(html, 'name', 'twitter:title') || title);
  if (desc) html = setMeta(html, 'name', 'twitter:description', getMeta(html, 'name', 'twitter:description') || desc);
  html = setMeta(html, 'name', 'twitter:image', getMeta(html, 'name', 'twitter:image') || (image.startsWith('http') ? image : absoluteUrl(image, canonical)));
  html = setMeta(html, 'name', 'twitter:url', canonical);
  return html;
}

function absoluteUrl(value, canonical) {
  let v = String(value || '').trim();
  if (!v) return '';
  if (/^https?:\/\//i.test(v)) {
    v = v.replace(/^https?:\/\/thecodingcompany\.io\/\/+/i, `${SITE}/`);
  } else if (v.startsWith('#')) {
    v = canonical + v;
  } else {
    try {
      v = new URL(v, canonical).href;
    } catch {
      return String(value);
    }
  }
  if (!v.startsWith(SITE)) return v;

  const hashAt = v.indexOf('#');
  const base = hashAt >= 0 ? v.slice(0, hashAt) : v;
  const hash = hashAt >= 0 ? v.slice(hashAt) : '';
  const pathname = base.slice(SITE.length) || '/';
  return (canonicalByUrl.get(pathname) || base) + hash;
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
      mdash: ', ',
      ndash: ', ',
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

function types(node) {
  const t = node && node['@type'];
  return Array.isArray(t) ? t.map(String) : t ? [String(t)] : [];
}

function normalizeJsonValue(value) {
  if (typeof value === 'string') {
    return /^(https?:\/\/|\/|#)/i.test(value) ? absoluteUrl(value, SITE + '/') : value;
  }
  if (Array.isArray(value)) return value.map(normalizeJsonValue);
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) value[key] = normalizeJsonValue(value[key]);
  }
  return value;
}

function graphNodes(obj) {
  return Array.isArray(obj['@graph']) ? obj['@graph'] : [obj];
}

function containsType(obj, type) {
  return graphNodes(obj).some((node) => types(node).includes(type));
}

function alignBreadcrumb(obj, canonical) {
  for (const node of graphNodes(obj)) {
    if (!types(node).includes('BreadcrumbList')) continue;
    const items = node.itemListElement;
    if (Array.isArray(items) && items.length) {
      const last = items[items.length - 1];
      if (last && typeof last === 'object') last.item = canonical;
    }
  }
}

function articleFacts(html) {
  const h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const headline = h1 ? visibleText(h1[1]) : '';
  const body = html.match(/<article\b[^>]*class=["'][^"']*\ba-body\b[^"']*["'][^>]*>([\s\S]*?)<\/article>/i);
  const words = body ? visibleText(body[1]).split(/\s+/).filter(Boolean).length : 0;
  return { headline, wordCount: words };
}

function alignArticle(obj, facts) {
  for (const node of graphNodes(obj)) {
    if (!types(node).includes('BlogPosting')) continue;
    if (facts.headline) node.headline = facts.headline;
    if (facts.wordCount > 0) node.wordCount = facts.wordCount;
  }
}

function jsonScript(obj) {
  return `<script type="application/ld+json">\n    ${JSON.stringify(obj, null, 2).replace(/\n/g, '\n    ')}\n    </script>`;
}

function breadcrumbBlock(url) {
  const items = [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` }];
  if (url === '/roadmaps/') {
    items.push({ '@type': 'ListItem', position: 2, name: 'Roadmaps', item: `${SITE}/roadmaps/` });
  }
  return jsonScript({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items });
}

function labelFromPage(url) {
  const file = files.find((candidate) => urlFor(candidate) === url);
  const source = file ? fs.readFileSync(file, 'utf8') : '';
  const h1 = source.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const label = h1 ? visibleText(h1[1]) : '';
  const slug = url.split('/').filter(Boolean).pop() || 'Home';
  return (label || slug.replace(/-/g, ' ')).replace(/\s+/g, ' ').slice(0, 80);
}

function addDomainFallback(html) {
  if (html.includes('data-seo-domain-fallback')) return html;
  const links = files
    .map((file) => urlFor(file))
    .filter((url) => url.startsWith('/domains/') && url !== '/domains/')
    .sort()
    .map((url) => `      <li><a href="${url}">${escAttr(labelFromPage(url))}</a></li>`)
    .join('\n');
  if (!links) return html;
  const block = `  <noscript data-seo-domain-fallback>\n    <nav aria-label="Domain guides">\n      <p>Domain guides:</p>\n      <ul>\n${links}\n      </ul>\n    </nav>\n  </noscript>\n`;
  return html.includes('</body>') ? html.replace('</body>', `${block}  </body>`) : html + block;
}

const stats = {
  pages: files.length,
  canonicals: 0,
  social: 0,
  robots: 0,
  jsonLd: 0,
  breadcrumbsAdded: 0,
  articles: 0,
  domainFallbacks: 0,
};

for (const file of files) {
  const url = urlFor(file);
  const canonical = canonicalByUrl.get(url);
  let html = fs.readFileSync(file, 'utf8');
  const before = html;

  html = setCanonical(html, canonical);
  html = setMeta(html, 'property', 'og:url', canonical);
  html = setMeta(html, 'name', 'twitter:url', canonical);

  const ogImage = absoluteUrl(
    html.match(/<meta\b[^>]*\bproperty=["']og:image["'][^>]*>/i)?.[0]?.match(/\bcontent=["']([^"']*)["']/i)?.[1] || DEFAULT_IMAGE,
    canonical
  );
  const twitterImage = absoluteUrl(
    html.match(/<meta\b[^>]*\bname=["']twitter:image["'][^>]*>/i)?.[0]?.match(/\bcontent=["']([^"']*)["']/i)?.[1] || ogImage,
    canonical
  );
  html = setMeta(html, 'property', 'og:image', ogImage || DEFAULT_IMAGE);
  html = setMeta(html, 'name', 'twitter:image', twitterImage || DEFAULT_IMAGE);

  const robotsBefore = existingRobots(html);
  html = ensureRobots(html, url);
  if (robotsBefore === null || /noindex/i.test(robotsBefore || '') !== /noindex/i.test(existingRobots(html) || '')) {
    stats.robots++;
  }

  const isArticle =
    url.startsWith('/blog/') && url !== '/blog/' && !url.startsWith('/blog/category/') && url.endsWith('.html');
  const facts = isArticle ? articleFacts(html) : null;
  let hasBreadcrumb = false;

  html = html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi, (full, body) => {
    let obj;
    try {
      obj = JSON.parse(body);
    } catch {
      return full;
    }

    obj = normalizeJsonValue(obj);
    alignBreadcrumb(obj, canonical);
    if (containsType(obj, 'BreadcrumbList')) hasBreadcrumb = true;
    if (facts) alignArticle(obj, facts);
    stats.jsonLd++;
    return jsonScript(obj);
  });

  if (!hasBreadcrumb && (url === '/' || url === '/roadmaps/')) {
    html = insertHead(html, breadcrumbBlock(url));
    stats.breadcrumbsAdded++;
  }

  if (url === '/domains/') {
    html = addDomainFallback(html);
    stats.domainFallbacks++;
  }

  html = html.replace(/[ \t]+$/gm, '');

  if (html !== before) {
    fs.writeFileSync(file, html, 'utf8');
    stats.canonicals++;
    stats.social++;
    if (facts) stats.articles++;
  }
}

console.log(
  `seo polish, ${stats.pages} pages | ${stats.canonicals} rewritten | ${stats.robots} robots tags | ` +
    `${stats.jsonLd} JSON-LD blocks | ${stats.breadcrumbsAdded} breadcrumbs added | ${stats.articles} articles aligned | ` +
    `${stats.domainFallbacks} domain fallback`
);

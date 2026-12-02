#!/usr/bin/env node
/**
 * snapshot-open-awesome.mjs
 *
 * Read-only public-data snapshot of open-awesome.com.
 * Fetches the public sitemap and public HTML pages, then writes normalized
 * JSONL records to data/projects-directory/ for the TCC Projects generator.
 * RSS feeds are generated locally from that snapshot, not fetched upstream.
 * Raw HTML is never written to disk.
 *
 * Resumable: already-recorded paths are skipped on rerun.
 */

import fs from 'node:fs';
import path from 'node:path';
import dns from 'node:dns';

/* The local resolver intermittently loses open-awesome.com. Use public DNS
   only for that host; every other hostname keeps the system resolver. */
dns.setServers(['8.8.8.8', '8.8.4.4']);
const systemLookup = dns.lookup;
dns.lookup = function patchedLookup(hostname, options, callback) {
  if (typeof options === 'function') {
    callback = options;
    options = {};
  }
  if (hostname === 'open-awesome.com' || hostname.endsWith('.open-awesome.com')) {
    return dns.resolve4(hostname, (error, addresses) => {
      if (error || !addresses?.length) return callback(error || new Error(`No DNS for ${hostname}`));
      const address = addresses[0];
      return options && options.all
        ? callback(null, [{ address, family: 4 }])
        : callback(null, address, 4);
    });
  }
  return systemLookup(hostname, options, callback);
};

const BASE = 'https://open-awesome.com';
const OUT = path.resolve('data/projects-directory');
const PAGES_FILE = path.join(OUT, 'pages.jsonl');
const SITEMAP_FILE = path.join(OUT, 'sitemap.json');
const MANIFEST_FILE = path.join(OUT, 'manifest.json');
const CONCURRENCY = Math.max(1, Number(process.env.OA_CONCURRENCY || 64));
const TIMEOUT_MS = Number(process.env.OA_TIMEOUT_MS || 45000);
const USER_AGENT =
  'TCC-Open-Awesome-Educational-Snapshot/1.0 (+https://thecodingcompany.io/; public pages only)';

fs.mkdirSync(OUT, { recursive: true });

function decodeEntities(input = '') {
  return String(input)
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#x27;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

function stripTags(input = '') {
  return decodeEntities(
    String(input)
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function firstMatch(re, text, index = 1) {
  const m = re.exec(text);
  return m ? decodeEntities(m[index] || '') : '';
}

function compactNumber(value) {
  const raw = String(value || '').trim();
  if (!raw) return 0;
  const m = /^([\d,.]+)\s*([kKmM])?/.exec(raw);
  if (!m) return 0;
  const n = Number(m[1].replace(/,/g, ''));
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * (m[2]?.toLowerCase() === 'k' ? 1000 : m[2]?.toLowerCase() === 'm' ? 1_000_000 : 1));
}

function cleanStatsTime(value) {
  const text = String(value || '').replace(/\s+/g, ' ').replace(/[;,]$/, '').trim();
  /* Next.js hydration payloads can sit in hidden DOM nodes. They are not
     visible metadata and must never become a "Last commit" value. */
  if (/__next_f|\$RS\s*=|self\.__next|function\s*\(/i.test(text) || text.length > 60) return '';
  return text;
}

async function fetchText(url, { retries = 5 } = {}) {
  let lastError;
  for (let attempt = 0; attempt < retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: { 'User-Agent': USER_AGENT, Accept: 'text/html,application/xml,application/rss+xml,*/*' },
      });
      clearTimeout(timer);
      if (!res.ok) {
        const retryable = res.status === 429 || res.status >= 500;
        if (!retryable || attempt === retries - 1) throw new Error(`${res.status} ${url}`);
        lastError = new Error(`${res.status} ${url}`);
        await new Promise((r) => setTimeout(r, 500 * 2 ** attempt + Math.random() * 250));
        continue;
      }
      return await res.text();
    } catch (error) {
      clearTimeout(timer);
      lastError = error;
      if (attempt < retries - 1) {
        await new Promise((r) => setTimeout(r, 500 * 2 ** attempt + Math.random() * 250));
      }
    }
  }
  throw lastError;
}

async function pool(items, worker, limit = CONCURRENCY) {
  let cursor = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const item = items[cursor++];
      try {
        await worker(item);
      } catch (error) {
        console.error(`[error] ${item}: ${error.message}`);
      }
    }
  });
  await Promise.all(runners);
}

function loadDone(file, key) {
  const done = new Set();
  if (!fs.existsSync(file)) return done;
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  for (const line of lines) {
    if (!line.trim()) continue;
    try {
      const record = JSON.parse(line);
      if (record[key]) done.add(record[key]);
    } catch {}
  }
  return done;
}

function jsonLdBlocks(html) {
  const blocks = [];
  const re = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/g;
  let m;
  while ((m = re.exec(html))) {
    try {
      const value = JSON.parse(decodeEntities(m[1]));
      if (Array.isArray(value)) blocks.push(...value);
      else blocks.push(value);
    } catch {}
  }
  return blocks;
}

function linksFrom(html) {
  const internal = [];
  const github = [];
  const external = [];
  const re = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/g;
  let m;
  while ((m = re.exec(html))) {
    const href = decodeEntities(m[1]);
    const label = stripTags(m[2]);
    if (href.startsWith('/')) internal.push({ href, label });
    else if (/^https?:\/\//i.test(href)) {
      if (/github\.com/i.test(href)) github.push({ href, label });
      else external.push({ href, label });
    }
  }
  return { internal, github, external };
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

function parsePageRecord(pathname, html) {
  const slug = pathname.split('/').filter(Boolean).pop() || '';
  const jsonld = jsonLdBlocks(html);
  const software = jsonld.find((b) => b?.['@type'] === 'SoftwareSourceCode') || null;
  const breadcrumbs = jsonld.find((b) => b?.['@type'] === 'BreadcrumbList') || null;
  const links = linksFrom(html);

  const title = firstMatch(/<title>([\s\S]*?)<\/title>/i, html).replace(/\s*\|\s*Open Awesome\s*$/, '').trim();
  const h1 = stripTags(firstMatch(/<h1[^>]*>([\s\S]*?)<\/h1>/i, html));
  const metaDescription = decodeEntities(
    firstMatch(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i, html) ||
      firstMatch(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']*)["']/i, html)
  );

  /* The meta description is often generic ("with N GitHub stars"). The
     maintainer-facing summary is rendered in the visible Overview panel. */
  const overviewMatch = /<h2[^>]*>\s*Overview\s*<\/h2>([\s\S]{0,8000}?)(?:<h[23][^>]*>\s*(?:Quick Stats|Links & Resources|Related Projects)\b|<div[^>]*class="[^"]*Community)/i.exec(html);
  const overview = overviewMatch ? stripTags(overviewMatch[1]) : '';
  const description = overview && !/open-source software project with/i.test(overview)
    ? overview.slice(0, 500)
    : stripTags(software?.description || '') || metaDescription;

  const canonical = firstMatch(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/i, html);
  const ogImage = firstMatch(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']*)["']/i, html);

  const internal = links.internal;
  const slugsFor = (prefix) => unique(
    internal
      .filter((l) => l.href.startsWith(prefix))
      .map((l) => decodeURIComponent(l.href.slice(prefix.length)).replace(/\/$/, ''))
  );
  const tags = unique([
    ...(software?.keywords ? String(software.keywords).split(',').map((s) => s.trim()) : []),
    ...slugsFor('/tags/'),
  ]);
  const validRepo = (href) => {
    try {
      const url = new URL(href || '');
      const parts = url.pathname.split('/').filter(Boolean);
      return url.protocol === 'https:' && url.hostname.toLowerCase() === 'github.com' &&
        parts.length >= 2 && !/^(issues|pulls|topics|search)$/i.test(parts[2] || '');
    } catch { return false; }
  };
  const githubRepo = [
    software?.codeRepository,
    ...links.github.map((l) => l.href),
  ].find((href) => validRepo(href) && !/chenz24\/openawesome|issues\/new/i.test(href)) || '';
  const website = links.external.find((l) => /website/i.test(l.label) && !/open-awesome\.com/i.test(l.href))?.href ||
    links.external.find((l) => !/github\.com|open-awesome\.com/i.test(l.href))?.href || '';

  const statsText = (() => {
    const marker = /<h[23][^>]*>\s*Quick Stats\s*<\/h[23]>/i.exec(html);
    const slice = marker ? html.slice(marker.index, marker.index + 9000) : html;
    return stripTags(slice);
  })();
  const statsMatch = /Stars\s+([\d,.]+[kKmM]?)\s+Forks\s+([\d,.]+[kKmM]?)(?:\s+Contributors\s+([\d,.]+[kKmM]?))?(?:\s+Open Issues\s+([\d,.]+[kKmM]?))?(?:\s+Last commit\s+(.+?)(?:\s+Created\b|$))/i.exec(statsText);
  const stats = {
    stars: compactNumber(statsMatch?.[1]),
    forks: compactNumber(statsMatch?.[2]),
    contributors: compactNumber(statsMatch?.[3]),
    openIssues: compactNumber(statsMatch?.[4]),
    lastCommit: cleanStatsTime(statsMatch?.[5]),
    created: '',
  };

  return {
    path: pathname,
    slug,
    title,
    h1,
    description,
    canonical,
    ogImage,
    jsonld,
    breadcrumbs: breadcrumbs?.itemListElement || [],
    software: software
      ? {
          name: software.name || '',
          description: software.description || '',
          url: software.url || '',
          codeRepository: githubRepo || '',
          programmingLanguage: software.programmingLanguage || '',
          license: software.license || '',
          dateCreated: software.dateCreated || '',
          dateModified: software.dateModified || '',
          image: software.image || '',
          author: software.author || null,
        }
      : null,
    githubRepo,
    website,
    stats,
    tags,
    includedLists: slugsFor('/awesome/'),
    relatedProjects: slugsFor('/projects/'),
    alternatives: slugsFor('/alternatives/'),
    stacks: slugsFor('/stacks/'),
    categories: slugsFor('/categories/'),
    fetchedAt: new Date().toISOString(),
  };
}

async function main() {
  const reuseSitemap = process.env.OA_REUSE_SITEMAP === '1' && fs.existsSync(SITEMAP_FILE);
  let paths;
  let groups;
  let priorManifest = {};

  if (reuseSitemap) {
    console.log('[1/3] sitemap (reused from local snapshot)');
    const saved = JSON.parse(fs.readFileSync(SITEMAP_FILE, 'utf8'));
    paths = saved.paths || [];
    groups = saved.groups || {};
    if (fs.existsSync(MANIFEST_FILE)) {
      priorManifest = JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf8'));
    }
  } else {
    console.log('[1/3] sitemap');
    const index = await fetchText(`${BASE}/sitemap.xml`);
    const shardUrls = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decodeEntities(m[1]));
    const allUrls = [];
    for (const shard of shardUrls) {
      const xml = await fetchText(shard);
      allUrls.push(...[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decodeEntities(m[1])));
    }
    paths = unique(allUrls.map((u) => (u.startsWith(BASE) ? u.slice(BASE.length) : u))).filter(Boolean);
    groups = {};
    for (const p of paths) {
      const first = p.split('/').filter(Boolean)[0] || 'home';
      groups[first] = (groups[first] || 0) + 1;
    }
    fs.writeFileSync(SITEMAP_FILE, JSON.stringify({ fetchedAt: new Date().toISOString(), paths, groups }, null, 2));
    const freshManifest = {
      snapshotDate: new Date().toISOString(),
      source: BASE,
      license: 'AGPL-3.0-or-later (Open Awesome software); public data snapshot with attribution',
      sitemapPaths: paths.length,
      groups,
      pageRecords: 0,
      rssFeeds: 'generated locally from the snapshot by build-projects-directory.mjs',
    };
    fs.writeFileSync(MANIFEST_FILE, JSON.stringify(freshManifest, null, 2));
    priorManifest = freshManifest;
  }
  console.log(`  ${paths.length} URLs`, groups);

  const donePages = loadDone(PAGES_FILE, 'path');
  const pagePaths = paths.filter((p) => !donePages.has(p));
  console.log(`[2/3] HTML pages (${pagePaths.length} remaining of ${paths.length})`);
  let pageCount = 0;
  const pageOut = fs.createWriteStream(PAGES_FILE, { flags: donePages.size ? 'a' : 'w' });
  await pool(pagePaths, async (p) => {
    const html = await fetchText(`${BASE}${p}`);
    const record = parsePageRecord(p, html);
    pageOut.write(`${JSON.stringify(record)}\n`);
    pageCount++;
    if (pageCount % 1000 === 0) console.log(`  pages ${pageCount}/${pagePaths.length}`);
  });
  await new Promise((resolve) => pageOut.end(resolve));

  console.log('[3/3] manifest');
  const manifest = {
    snapshotDate: reuseSitemap
      ? (priorManifest.snapshotDate || new Date().toISOString())
      : new Date().toISOString(),
    source: BASE,
    license: 'AGPL-3.0-or-later (Open Awesome software); public data snapshot with attribution',
    sitemapPaths: paths.length,
    groups,
    pageRecords: loadDone(PAGES_FILE, 'path').size,
    rssFeeds: 'generated locally from the snapshot by build-projects-directory.mjs',
  };
  fs.writeFileSync(MANIFEST_FILE, JSON.stringify(manifest, null, 2));
  console.log('[done]', manifest);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

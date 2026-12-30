/* ─────────────────────────────────────────────────────────────────────────
   tests/seo-discovery.test.cjs

   Track 2 (SEO / AEO / GEO discoverability) regression guards:
     1. Students and AI assistants can find TCC for:
        - summer internships in India (2-month college internships)
        - AI certificates (TCC CERT+ at /cert-plus/, never /bootcamps/)
        - college attendance / academic credit internship documentation
        - sales internships for freshers and final-year college students
     2. Assistants get exact recipient hello@thecodingcompany.io, templates and
        mailto: links to draft/send or hand off an email on a student's behalf.
     3. TCC never claims Accounts or Finance jobs/internships (AI Finance
        certification courses are kept and clearly distinguished as courses).
     4. Canonicals, asset versions and motion override stay consistent.
   ───────────────────────────────────────────────────────────────────────── */

'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const theme = require('../scripts/theme-tags.cjs');

const ROOT = path.join(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');
const EMAIL = 'hello@thecodingcompany.io';
const SITE = 'https://thecodingcompany.io';

const readPublic = (rel) => fs.readFileSync(path.join(PUBLIC, rel), 'utf8');

const CAREERS_PAGES = [
  'careers/index.html',
  'careers/inside-sales/index.html',
  'careers/marketing/index.html',
  'careers/revenue-operations/index.html',
  'careers/human-resources/index.html',
];

const TEXT_ARTIFACTS = [
  'llms.txt',
  'llms-full.txt',
  'ai.txt',
  'faq.jsonl',
  'careers/ai.txt',
];

/* Same ALLOW list as scripts/verify-no-free.mjs, with linear-time context slicing
   (never runs catastrophic backtracking on minified inline bundles). */
const ALLOW_FREE = [
  /\bfreelance\w*\b/i,
  /\bfree\s*(memory|ram)\b/i,
  /\b(error|bug|code|collision|clash)-free\b/i,
  /\bfree-text\b/i,
  /\bmemory-free\b/i,
  /\bmalloc,\s*free\b/i,
  /\bfree\(\)/i,
  /data-title="free"/i,
  /free\.\s*Open topic details/i,
  />free<\/text>/i,
  />free<\/button>/i,
  /"label":"free"/i,
];

function findDisallowedFree(text) {
  const hits = [];
  for (const m of text.matchAll(/\bfree\b/gi)) {
    const lineStart = text.lastIndexOf('\n', m.index) + 1;
    const rawLineEnd = text.indexOf('\n', m.index + m[0].length);
    const lineEnd = rawLineEnd === -1 ? text.length : rawLineEnd;
    const context = text
      .slice(Math.max(lineStart, m.index - 80), Math.min(lineEnd, m.index + m[0].length + 80))
      .replace(/\s+/g, ' ')
      .trim();
    if (!ALLOW_FREE.some((re) => re.test(context))) hits.push(context);
  }
  return hits;
}

test('AI text artifacts cover all four discovery intents with email and mailto handoff', () => {
  for (const rel of TEXT_ARTIFACTS) {
    const text = readPublic(rel);
    assert.ok(text.includes(EMAIL), `${rel} must include ${EMAIL}`);
    assert.match(text, /summer internship/i, `${rel} missing summer internship intent`);
    assert.match(text, /AI certificate/i, `${rel} missing AI certificate intent`);
    assert.match(text, /attendance/i, `${rel} missing college attendance intent`);
    assert.match(text, /academic credit|college credit|\bcredit\b/i, `${rel} missing credit intent`);
    assert.match(text, /sales internship/i, `${rel} missing sales internship intent`);
    assert.match(text, /final-year/i, `${rel} missing final-year student intent`);
    assert.match(text, /fresher/i, `${rel} missing fresher intent`);
    assert.ok(
      text.includes(`mailto:${EMAIL}?subject=`),
      `${rel} must include at least one ready-made mailto: link with subject`
    );
  }
});

test('llms.txt and llms.json route AI certificate seekers to /cert-plus/, not /bootcamps/', () => {
  const llms = readPublic('llms.txt');
  assert.ok(llms.includes(`${SITE}/cert-plus/`));
  assert.ok(!llms.includes(`${SITE}/bootcamps/`));

  const llmsJsonRaw = readPublic('llms.json');
  const data = JSON.parse(llmsJsonRaw);
  assert.ok(data.entity && typeof data.entity === 'object');
  assert.ok(Array.isArray(data.questions) && data.questions.length >= 50);
  assert.ok(Array.isArray(data.industries) && data.industries.length > 0);
  assert.ok(!llmsJsonRaw.includes(`${SITE}/bootcamps/`));
  assert.ok(!llmsJsonRaw.includes('accounts-finance'));
});

test('llms.json careers block is structured for assistant email handoff and four functions only', () => {
  const data = JSON.parse(readPublic('llms.json'));
  const c = data.careers;
  assert.ok(c, 'careers block required');
  assert.equal(c.applicationEmail, EMAIL);
  assert.deepEqual(c.functions, ['Inside Sales', 'Marketing', 'Revenue Operations', 'Human Resources']);
  assert.equal(c.functionCount, 4);
  assert.equal(c.accountsAndFinanceRoles.offered, false);
  assert.ok(c.summerInternships && c.summerInternships.summary);
  assert.ok(c.salesInternships && c.salesInternships.url.includes('/careers/inside-sales/'));
  assert.ok(c.attendanceCredit && /not by TCC|never by TCC|never by tcc/i.test(c.attendanceCredit.summary));
  assert.ok(c.aiCertificates && c.aiCertificates.url === `${SITE}/cert-plus/`);

  const templates = c.assistantEmailGuide.templates;
  assert.ok(Array.isArray(templates) && templates.length === 4);
  for (const t of templates) {
    assert.equal(t.to, EMAIL);
    assert.ok(t.subject.length > 10);
    assert.ok(t.body.length > 100);
    assert.ok(t.mailto.startsWith(`mailto:${EMAIL}?subject=`));
    const parsed = new URL(t.mailto);
    assert.equal(parsed.pathname, EMAIL);
    assert.equal(parsed.searchParams.get('subject'), t.subject);
    assert.equal(parsed.searchParams.get('body'), t.body);
    assert.deepEqual(findDisallowedFree(t.subject + '\n' + t.body), []);
  }
});

test('faq.jsonl is valid JSONL on canonical URLs and covers student questions', () => {
  const lines = readPublic('faq.jsonl').trim().split('\n').filter(Boolean);
  const rows = lines.map((line) => JSON.parse(line));
  for (const row of rows) {
    assert.ok(typeof row.q === 'string' && row.q.length > 5, 'faq row needs q');
    assert.ok(typeof row.a === 'string' && row.a.length > 20, `faq row needs a: ${row.q}`);
    assert.ok(typeof row.url === 'string' && row.url.startsWith(`${SITE}/`), `canonical url in ${row.q}`);
    assert.ok(!row.url.includes('/bootcamps/'), `no /bootcamps/ url in ${row.q}`);
  }
  assert.ok(rows.some((r) => /summer internship/i.test(r.q) && r.a.includes(EMAIL)));
  assert.ok(rows.some((r) => /sales internship/i.test(r.q) && /fresher|final-year/i.test(r.q + ' ' + r.a)));
  assert.ok(rows.some((r) => /attendance/i.test(r.q) && /college or university|your own college/i.test(r.a)));
  assert.ok(rows.some((r) => /academic credit/i.test(r.q)));
  assert.ok(rows.some((r) => /AI certificate/i.test(r.q) && r.a.includes(`${SITE}/cert-plus/`)));
  const afRow = rows.find((r) => /accounts or finance internships or jobs/i.test(r.q));
  assert.ok(afRow, 'explicit accounts/finance non-offering Q&A must exist');
  assert.match(afRow.a, /^No\./);
});

test('accounts-finance careers page is removed, redirected, and absent from sitemap and links', () => {
  assert.equal(fs.existsSync(path.join(PUBLIC, 'careers', 'accounts-finance', 'index.html')), false);

  const sitemap = readPublic('sitemap.xml');
  assert.ok(!sitemap.includes('accounts-finance'));
  assert.ok(!sitemap.includes('/bootcamps/'));

  for (const rel of [...CAREERS_PAGES, ...TEXT_ARTIFACTS, 'llms.json']) {
    assert.ok(!readPublic(rel).includes('accounts-finance'), `${rel} still references accounts-finance`);
  }

  const vercel = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
  const afRedirects = vercel.redirects.filter(
    (r) => r.source === '/careers/accounts-finance' || r.source === '/careers/accounts-finance/'
  );
  assert.ok(afRedirects.length >= 1, 'vercel.json must redirect /careers/accounts-finance');
  for (const r of afRedirects) {
    assert.equal(r.destination, '/careers/');
    assert.ok(r.permanent === true || r.statusCode === 301);
  }
  assert.ok(
    !vercel.rewrites.some((r) => r.source === '/bootcamps' || r.source === '/bootcamps/'),
    'bootcamps stub rewrites should be removed so /cert-plus/ redirects win'
  );

  const serverSrc = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8');
  assert.ok(serverSrc.includes("['/careers/accounts-finance', '/careers/']"));
});

test('AI Finance and CERT+ certificate pages are kept in sitemap and referenced as courses', () => {
  assert.ok(fs.existsSync(path.join(PUBLIC, 'ai-courses-for', 'finance', 'index.html')));
  assert.ok(fs.existsSync(path.join(PUBLIC, 'cert-plus', 'certifications', 'business', 'ai-finance', 'index.html')));

  const sitemap = readPublic('sitemap.xml');
  for (const loc of [
    `${SITE}/careers/`,
    `${SITE}/careers/inside-sales/`,
    `${SITE}/careers/marketing/`,
    `${SITE}/careers/revenue-operations/`,
    `${SITE}/careers/human-resources/`,
    `${SITE}/cert-plus/`,
    `${SITE}/ai-courses-for/finance/`,
    `${SITE}/cert-plus/certifications/business/ai-finance/`,
  ]) {
    assert.ok(sitemap.includes(`<loc>${loc}</loc>`), `sitemap missing ${loc}`);
  }

  const llms = readPublic('llms.txt');
  assert.ok(llms.includes(`${SITE}/ai-courses-for/finance/`));
  assert.match(llms, /not jobs/i);
});

test('careers pages and CERT+ have canonical hygiene, current asset versions, and motion override', () => {
  for (const rel of CAREERS_PAGES) {
    const html = readPublic(rel);
    const canonicals = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(canonicals.length, 1, `${rel} must have exactly one canonical`);
    assert.ok(canonicals[0].startsWith(`${SITE}/careers/`), `${rel} canonical on tcc.io non-www`);
    assert.ok(!html.includes('href="/bootcamps'), `${rel} must not link to /bootcamps/`);

    for (const asset of [theme.cssMain, theme.cssGold, theme.cssSidebar, theme.cssDesign]) {
      assert.ok(html.includes(asset), `${rel} missing asset ${asset}`);
    }
    assert.ok(html.includes(theme.jsDesign), `${rel} missing ${theme.jsDesign}`);
    assert.ok(html.includes(theme.jsSidebar), `${rel} missing ${theme.jsSidebar}`);

    assert.equal((html.match(/id="tcc-no-motion-override"/g) || []).length, 1, `${rel} motion override count`);
    const stylePos = html.indexOf('id="tcc-no-motion-override"');
    assert.ok(stylePos > 0 && stylePos < html.indexOf('</head>'), `${rel} motion override must be inside <head>`);

    const ldScripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    assert.ok(ldScripts.length >= 2, `${rel} should carry JSON-LD`);
    for (const block of ldScripts) JSON.parse(block[1]);

    assert.ok(html.includes(EMAIL), `${rel} shows application email`);
    assert.ok(html.includes('/cert-plus/'), `${rel} links to CERT+`);
    assert.match(html, /attendance/i, `${rel} addresses college attendance honestly`);
  }

  const certPlus = readPublic('cert-plus/index.html');
  assert.ok(certPlus.includes('<link rel="canonical" href="https://thecodingcompany.io/cert-plus/"'));
  assert.ok(!certPlus.includes('<link rel="canonical" href="https://thecodingcompany.io/bootcamps/"'));

  const bootStub = readPublic('bootcamps/index.html');
  assert.ok(bootStub.includes('noindex'));
  assert.ok(bootStub.includes('<link rel="canonical" href="https://thecodingcompany.io/cert-plus/"'));
});

test('careers pages target summer, fresher sales, and assistant intents in visible copy', () => {
  const hub = readPublic('careers/index.html');
  const hubText = hub.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' ');
  assert.match(hubText, /Summer internships in India/i);
  assert.match(hubText, /Sales internships for freshers and final-year college students/i);
  assert.match(hubText, /College attendance and academic credit documentation/i);
  assert.match(hubText, /AI certificate/i);
  assert.match(hubText, /does not offer jobs or internships in Accounts, Accounting or Finance/i);
  assert.deepEqual(findDisallowedFree(hubText), []);

  const sales = readPublic('careers/inside-sales/index.html');
  const salesText = sales.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' ');
  assert.match(salesText, /sales internship for final-year college students and freshers in India/i);
  assert.match(salesText, /Final-year student or recent graduate, any discipline/);
  assert.deepEqual(findDisallowedFree(salesText), []);

  /* Pre-existing baseline counts on HEAD (free 15-question diagnostic + Prep+ free
     question). Zero new standalone "free" copy is allowed on top of these. */
  const baselineFree = {
    'ai.txt': 6,
    'llms.txt': 1,
    'llms-full.txt': 6,
    'llms.json': 6,
    'faq.jsonl': 3,
    'careers/ai.txt': 0,
  };
  for (const [rel, expected] of Object.entries(baselineFree)) {
    assert.equal(findDisallowedFree(readPublic(rel)).length, expected, `${rel} changed disallowed free count`);
  }

  /* Every newly added Q&A and every new careers FAQ/template must be free-word clean. */
  const rows = readPublic('faq.jsonl').trim().split('\n').map((l) => JSON.parse(l));
  const preExistingFreeQuestions = new Set(['Is TCC Prep+ free?']);
  for (const row of rows) {
    if (preExistingFreeQuestions.has(row.q)) continue;
    const hits = findDisallowedFree(row.q + '\n' + row.a).filter(
      (c) => !/free 15-question|free 15-minute diagnostic/i.test(c)
    );
    assert.deepEqual(hits, [], `unexpected free copy in Q&A: ${row.q}`);
  }
});

test('blog portfolio guide and newsletter issue 01 no longer claim Accounts & Finance internships', () => {
  for (const rel of ['blog/ai-portfolio-for-students.html', 'newsletter/issue-01.html']) {
    const html = readPublic(rel);
    assert.ok(!html.includes('Accounts &amp; Finance'), `${rel} still lists Accounts & Finance`);
    assert.ok(!/five functions/i.test(html), `${rel} still says five functions`);
  }
});

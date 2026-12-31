/* ─────────────────────────────────────────────────────────────────────────
   tests/assessment-page.test.cjs

   Guards the standalone Assessment landing page and the shared cache
   versions that every static page relies on.
   ───────────────────────────────────────────────────────────────────────── */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const theme = require('../scripts/theme-tags.cjs');

const ROOT = path.join(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');
const assessmentPath = path.join(PUBLIC, 'assessment', 'index.html');
const assessment = fs.readFileSync(assessmentPath, 'utf8');

test('assessment page carries no banned copy and links only to real pages', () => {
  const text = assessment.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' ');
  assert.doesNotMatch(text, /\b(?:free|guvi|discount|reward)\b/i);
  assert.match(assessment, /<meta name="theme-color" content="#[0-9a-f]{6}" \/>/i);

  const hrefs = [...assessment.matchAll(/\shref="(\/[^"#?]*)/g)].map((m) => m[1]);
  assert.ok(hrefs.length > 20);
  for (const href of new Set(hrefs)) {
    const rel = decodeURIComponent(href).replace(/^\/+/, '');
    const target = path.join(PUBLIC, rel);
    const exists =
      fs.existsSync(target) && fs.statSync(target).isFile()
        ? true
        : fs.existsSync(path.join(target, 'index.html'));
    assert.ok(exists, `broken internal link on /assessment/: ${href}`);
  }
});

test('assessment is a top-level route in metadata', () => {
  const sitemap = fs.readFileSync(path.join(PUBLIC, 'sitemap.xml'), 'utf8');
  assert.match(sitemap, /<loc>https:\/\/thecodingcompany\.io\/assessment\/<\/loc>/);

  const graph = JSON.parse(assessment.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const breadcrumb = graph['@graph'].find((node) => node['@type'] === 'BreadcrumbList');
  assert.deepStrictEqual(
    breadcrumb.itemListElement.map((item) => item.name),
    ['Home', 'Assessment']
  );
});

test('shared gold and sidebar asset versions are current in key shells', () => {
  const pages = [
    'index.html',
    'assessment/index.html',
    'cert-plus/index.html',
    'prep+/index.html',
    'domains/ece/index.html',
    'projects/index.html',
    'roadmaps/index.html',
  ];
  for (const rel of pages) {
    const html = fs.readFileSync(path.join(PUBLIC, rel), 'utf8');
    assert.ok(html.includes(theme.cssGold.replace(/^/, '')), `${rel} missing ${theme.cssGold}`);
    if (rel !== 'index.html') {
      assert.ok(html.includes(theme.cssSidebar), `${rel} missing ${theme.cssSidebar}`);
      assert.ok(html.includes(theme.jsSidebar), `${rel} missing ${theme.jsSidebar}`);
    }
  }
});

test('aptitude full paper copy matches its 40 questions', () => {
  const paper = fs.readFileSync(path.join(PUBLIC, 'prep+/mock-tests/aptitude-full/index.html'), 'utf8');
  assert.match(paper, /A 40-question timed paper/);
  assert.match(paper, /"numberOfQuestions": 40/);
  assert.doesNotMatch(paper, /20-question timed paper/);
  assert.match(fs.readFileSync(path.join(ROOT, 'data', 'prep.js'), 'utf8'), /A 40-question timed paper/);
});

test('assessment scroll motion is progressive and reduced-motion safe', () => {
  assert.match(assessment, /prefers-reduced-motion:\s*reduce/);
  assert.match(assessment, /IntersectionObserver/);
  assert.match(assessment, /assess-reveal-pending/);
  assert.match(assessment, /@property --assess-ring-deg/);
  assert.match(assessment, /requestAnimationFrame\(updateParallax\)/);
  assert.match(assessment, /addEventListener\('focusin'/);
  assert.match(assessment, /prefers-reduced-motion:\s*no-preference/);
  assert.match(assessment, /@media print\s*\{/);
  assert.match(assessment, /\.assessment-page \.assess-reveal-pending\s*\{[^}]*opacity:\s*1\s*!important/s);
});

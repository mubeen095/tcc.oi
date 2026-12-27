/* ─────────────────────────────────────────────────────────────────────────
   tests/site-motion.test.cjs

   Guards the site-wide scroll motion layer: shared design-system CSS/JS,
   project motion assets, version wiring, and safety exclusions.
   ───────────────────────────────────────────────────────────────────────── */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const theme = require('../scripts/theme-tags.cjs');

const ROOT = path.join(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');

const dsCss = fs.readFileSync(path.join(PUBLIC, 'assets/css/tcc-design-system.css'), 'utf8');
const dsJs = fs.readFileSync(path.join(PUBLIC, 'assets/js/tcc-design-system.js'), 'utf8');
const projectsCss = fs.readFileSync(path.join(PUBLIC, 'projects/assets/projects.css'), 'utf8');
const projectsSearchJs = fs.readFileSync(path.join(PUBLIC, 'projects/assets/projects-search.js'), 'utf8');
const projectsCompactJs = fs.readFileSync(path.join(PUBLIC, 'projects/assets/projects-compact.js'), 'utf8');

test('design-system motion CSS is progressive and uses translate/scale longhands', () => {
  assert.match(dsCss, /\.tcc-ds-reveal-pending\s*\{[^}]*opacity:\s*0/s);
  assert.match(dsCss, /\.tcc-ds-reveal-pending\s*\{[^}]*translate:\s*0 18px/s);
  assert.match(dsCss, /\.tcc-ds-reveal-pending\s*\{[^}]*scale:\s*0\.985/s);
  assert.match(dsCss, /\.tcc-ds-reveal-in\s*\{[^}]*translate:\s*0 0/s);
  assert.doesNotMatch(dsCss, /\.tcc-ds-reveal-pending\s*\{[^}]*transform:/s);
  assert.match(dsCss, /@media \(prefers-reduced-motion: reduce\)[\s\S]*\.tcc-ds-reveal-pending\s*\{[^}]*opacity:\s*1\s*!important/s);
  assert.match(dsCss, /@media print[\s\S]*\.tcc-ds-reveal-pending,[\s\S]*\.tcc-ds-reveal-in\s*\{[^}]*opacity:\s*1\s*!important/s);
});

test('design-system JS gates motion, skips owned scopes, and handles dynamic content', () => {
  assert.match(dsJs, /IntersectionObserver/);
  assert.match(dsJs, /MutationObserver/);
  assert.match(dsJs, /prefers-reduced-motion/);
  assert.match(dsJs, /focusin/);
  assert.match(dsJs, /pageExcludesMotion/);
  assert.match(dsJs, /\.assessment-page/);
  assert.match(dsJs, /\.pj-content/);
  assert.match(dsJs, /data-tcc-no-motion/);
  assert.match(dsJs, /EXISTING_MOTION_SELECTOR/);
  assert.match(dsJs, /findScroller\(\)/);
  assert.match(dsJs, /refresh/);
  assert.doesNotMatch(dsJs, /items\.length < MIN_STOPS\)\s*return;\s*\n\s*initMotion/);
});

test('project pages use a guarded motion layer and do not rely on shared DS observer', () => {
  assert.match(projectsCss, /\.tcc-pj-reveal-pending/);
  assert.match(projectsCss, /\.tcc-pj-reveal-in/);
  assert.match(projectsCss, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(projectsCss, /@media print/);
  assert.match(projectsCss, /translate:\s*0 16px/);
  assert.doesNotMatch(projectsCss, /\.tcc-pj-reveal-pending\s*\{[^}]*transform:/s);

  for (const [name, src] of [['projects-search.js', projectsSearchJs], ['projects-compact.js', projectsCompactJs]]) {
    assert.match(src, /window\.__tccProjectMotion/, `${name} missing shared motion guard`);
    assert.match(src, /bootProjectMotion\(\);/, `${name} missing boot call`);
    assert.match(src, /IntersectionObserver/, `${name} missing observer`);
    assert.match(src, /MutationObserver/, `${name} missing mutation observer`);
    assert.match(src, /prefers-reduced-motion/, `${name} missing reduced-motion gate`);
  }

  const searchBoot = projectsSearchJs.indexOf('bootProjectMotion();');
  const searchCards = projectsSearchJs.indexOf("var cards = Array.prototype.slice.call(scope.querySelectorAll('[data-pj-card]'));");
  assert.ok(searchBoot > -1 && searchCards > -1 && searchBoot < searchCards, 'project search motion must boot before the cards early-return');
});

test('design-system assets are versioned consistently and non-project pages are bumped', () => {
  assert.equal(theme.cssDesign, '/assets/css/tcc-design-system.css?v=20261227b');
  assert.equal(theme.jsDesign, '/assets/js/tcc-design-system.js?v=20261227b');

  const injector = fs.readFileSync(path.join(ROOT, 'scripts/inject-design-system.mjs'), 'utf8');
  assert.match(injector, /theme\.cssDesign/);
  assert.match(injector, /theme\.jsDesign/);
  assert.match(injector, /replace\(\/\\\/assets\\\/css\\\/tcc-design-system\\\.css/);

  const samplePages = [
    'index.html',
    'cert-plus/index.html',
    'prep+/companies/google/index.html',
    'roadmaps/ai-red-teaming/index.html',
    'domains/cse/index.html',
    'ai-courses-for/healthcare/index.html',
    'verify/index.html',
    'webinars/index.html',
    'learn/index.html',
    'worksim/index.html',
  ];
  for (const rel of samplePages) {
    const html = fs.readFileSync(path.join(PUBLIC, rel), 'utf8');
    assert.ok(html.includes(theme.cssDesign), `${rel} missing ${theme.cssDesign}`);
    assert.ok(html.includes(theme.jsDesign), `${rel} missing ${theme.jsDesign}`);
  }

  const projectsIndex = fs.readFileSync(path.join(PUBLIC, 'projects/index.html'), 'utf8');
  assert.ok(projectsIndex.includes('tcc-design-system.css?v=20261227b'), 'projects/index.html should use bumped DS css version');
  assert.ok(projectsIndex.includes('tcc-design-system.js?v=20261227b'), 'projects/index.html should use bumped DS js version');
});

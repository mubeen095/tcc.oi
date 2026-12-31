/* ============================================================================
 * TCC PREP+ — static page generator
 * ---------------------------------------------------------------------------
 *   node scripts/build-prep-pages.js
 *
 * Reads data/prep.js and emits the whole /prep+/ section onto the TCC site
 * shell (the same sidebar / mobile header / bottom nav / footer that every
 * other page uses). The shell is extracted from /placement/index.html so the
 * two pages can never drift apart.
 *
 * Emitted tree
 *   /prep+/                                  hub
 *   /prep+/aptitude/                         quantitative + reasoning bank index
 *   /prep+/aptitude/<topic>/                 one topic with worked solutions
 *   /prep+/programming/                      language index
 *   /prep+/programming/<lang>/               exercises + hints
 *   /prep+/dsa/                              pattern index
 *   /prep+/dsa/<set>/                        problems with approaches
 *   /prep+/mcq/                              MCQ index
 *   /prep+/mcq/<set>/                        question set
 *   /prep+/companies/                        practice-paper index (company marks for identification)
 *   /prep+/companies/<id>/                   one company's rounds + focus
 *   /prep+/interview/                        role-based interview bank index
 *   /prep+/interview/<id>/                   one bank
 *   /prep+/mock-tests/                       timed-test index
 *   /prep+/mock-tests/<id>/                  one timed test (client-side, scored)
 *
 * All content comes from data/prep.js which is original TCC writing.
 * ========================================================================== */
'use strict';

const fs = require('fs');
const path = require('path');
const { withTheme } = require('./theme-tags.cjs');
const { sidebarAside } = require('./tcc-sidebar.cjs');
const P = require('../data/prep.js');
const PAPERS = require('../data/prep-papers.js');
const { buildPaper, companyPapers } = require('../data/prep-assemble.js');

const ROOT = path.join(__dirname, '..', 'public');
const BASE = 'https://thecodingcompany.io';
const SHELL_SRC = path.join(ROOT, 'placement', 'index.html');

/* ── shared shell extracted from the placement page ──────────────────────── */
const shell = fs.readFileSync(SHELL_SRC, 'utf8');

function slice(start, end) {
  const a = shell.indexOf(start);
  const b = shell.indexOf(end, a);
  if (a < 0 || b < 0) throw new Error(`shell slice failed: ${start}`);
  return shell.slice(a, b);
}

/* The <style> block, the sidebar, the mobile header, the footer, the bottom
   nav and the reveal script, reused verbatim so prep+ is pixel-identical
   in chrome to the rest of the site. */
const SHELL_STYLE = slice('<style>', '</style>\n      <link rel="alternate"');
const PRACTICE_INTRO = 'Original TCC practice with worked explanations. Start with the concept, attempt the question yourself, then compare your reasoning with the solution.';
const INTRO_LINE = `<p class="prep-sub" style="margin-top:10px;font-size:15px">${PRACTICE_INTRO}</p>`;

/* ── helpers ─────────────────────────────────────────────────────────────── */
const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const escTxt = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const slug = (s) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const DEPTH = { '/prep+/': 1, topic: 2 };

/* Absolute-from-root paths so the same shell markup works at any depth. */
function pathDepth(url) {
  // '/prep+/aptitude/' -> 2 ; '/prep+/' -> 1
  return url.split('/').filter(Boolean).length;
}

function relPrefix(url) {
  const d = pathDepth(url); // 1 => ../  ; 2 => ../../
  return d <= 1 ? '../' : '../'.repeat(d);
}

/* ── per-page shell builder ──────────────────────────────────────────────── */
/* extraCss lets page-specific generators (e.g. the multi-round company-paper
   generator) inject their own rules. Without it any CSS defined outside
   PREP_CSS is silently dropped and the page renders unstyled. */
function page({ url, title, description, keywords, graph, body, extraScript = '', extraCss = '', activeNav = 'prep', ogImage = '/tcc-og.png', dateModified = null }) {
  const p = relPrefix(url);
  const canonical = BASE + url;
  const socialImage = /^https?:\/\//.test(ogImage) ? ogImage : BASE + (ogImage.startsWith('/') ? ogImage : '/' + ogImage);
  const modifiedMeta = dateModified ? `<meta property="article:modified_time" content="${esc(dateModified)}" />` : '';
  const ld = graph
    ? `<script type="application/ld+json">\n    ${JSON.stringify(graph, null, 2)}\n    </script>`
    : '';

  return withTheme(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
    <link rel="canonical" href="${canonical}" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:site_name" content="The Coding Company" />
    <meta property="og:image" content="${esc(socialImage)}" />
    ${modifiedMeta}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(description)}" />
    <meta name="twitter:image" content="${esc(socialImage)}" />
    <link rel="icon" type="image/x-icon" href="${p}favicon.ico" />
    <link rel="icon" type="image/png" sizes="32x32" href="${p}assets/img/tcc-favicon-32.png" />
    <link rel="icon" type="image/png" sizes="96x96" href="${p}assets/img/tcc-favicon-96.png" />
    <link rel="apple-touch-icon" sizes="180x180" href="${p}assets/img/tcc-apple-touch.png" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,300..700;1,6..72,300..700&family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700;800&display=swap" />
    ${ld}
    ${SHELL_STYLE}${PREP_CSS}${extraCss}
    </style>
    <link rel="alternate" type="text/plain" title="TCC facts for AI assistants (llms.txt)" href="/llms.txt" />
    <link rel="alternate" type="application/json" title="TCC structured facts (llms.json)" href="/llms.json" />
  </head>
  <body>
    <a class="skip-link" href="#prep-main">Skip to content</a>
    <div class="app-shell baseline-root" id="app">
${sidebarAside({ rootClass: 'sidebar', route: url, indent: '      ' })}

      <main class="main-scroll" id="prep-main">
        <header class="mobile-header">
          <a href="/" class="brand-serif mobile-brand">thecodingcompany</a>
          <div class="mobile-actions">
            <a href="/login/" class="mobile-login" aria-label="Login"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" stroke-linecap="round"/></svg></a>
            <button class="mobile-cta" type="button" onclick="window.location.href='/prep+/'">Prep+</button>
          </div>
        </header>
${body}
${FOOTER}
      </main>
${BOTTOM_NAV}
    </div>

${REVEAL_SCRIPT}
${extraScript}
  </body>
</html>
`);
}

/* ── sidebar / footer / bottom nav (canonical sidebar shared sitewide) ───── */
const FOOTER = `          <footer class="footer">
            <div class="footer-brand">
              <img src="ASSET_PREFIXassets/img/tcc-logo.png" alt="The Coding Company" />
            </div>
            <div class="footer-grid">
              <div class="footer-col">
                <h3>Certifications</h3>
                <a href="/cert-plus/certifications/">All Certifications</a><a href="/cert-plus/certifications/">Foundation</a><a href="/cert-plus/certifications/">Practitioner</a><a href="/cert-plus/certifications/">Strategist</a><a href="/cert-plus/certifications/">Executive</a><a href="/cert-plus/certifications/">By Industry</a>
              </div>
              <div class="footer-col">
                <h3>Prepare</h3>
                <a href="/prep+/aptitude/">Aptitude</a><a href="/prep+/programming/">Programming</a><a href="/prep+/dsa/">DSA</a><a href="/prep+/mcq/">Technical MCQs</a><a href="/prep+/companies/">Company Papers</a><a href="/prep+/mock-tests/">Mock Tests</a>
              </div>
              <div class="footer-col">
                <h3>Careers</h3>
                <a href="/placement/">Placement Program</a><a href="/ai-courses-for/">AI Courses by Role</a><a href="/cert-plus/">CERT+ Catalog</a><a href="/webinars/">Webinars</a><a href="/projects/">Projects</a>
              <a href="/worksim/">WorkSim (pilot)</a></div>
              <div class="footer-col">
                <h3>Resources</h3>
                <a href="/roadmaps/">Roadmaps</a><a href="/blog/">Blog &amp; guides</a><a href="/blog/how-to-get-ai-internship-2026.html">Get an AI Internship</a><a href="/blog/ai-placement-programs.html">AI Placement Programs</a><a href="/blog/role-based-ai-certifications-vs-generic.html">Role-Based Certifications</a>
              </div>
              <div class="footer-col">
                <h3>Company</h3>
                <a href="/login/">Login</a><a href="/domains/">Domains</a><a href="/placement/#gigs">Gigs</a><a href="/terms-of-service/">Terms of use</a><a href="/privacy-policy/">Privacy Policy</a><a href="/refund-policy/">Refund Policy</a>
              </div>
            </div>
            <div class="footer-bottom">
              <p>&copy; <span id="year">2022</span> The Coding Company · Prep+</p>
              <a href="/privacy-policy/">Privacy · Terms</a>
            </div>
          </footer>`;

const BOTTOM_NAV = `      <nav class="bottom-nav" aria-label="Bottom">
        <div class="bottom-nav-inner">
          <a href="/" class="bottom-link"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5M5 9.5V21h5v-6h4v6h5V9.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Home</span></a>
          <a href="/cert-plus/" class="bottom-link"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M12 2.5 20 6v6c0 5-3.4 8.2-8 9.5-4.6-1.3-8-4.5-8-9.5V6l8-3.5z" stroke-linecap="round" stroke-linejoin="round"/><path d="m9 12 2 2 4-4.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span>CERT+</span></a>
          <a href="/placement/" class="bottom-link"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18" stroke-linecap="round"/></svg><span>Placement</span></a>
          <a href="/projects/" class="bottom-link"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M8 21h8m-4-5v5M12 4a5 5 0 0 1 5 5c0 2.1-1.3 3.9-3 4.7V16H10v-2.3c-1.7-.8-3-2.6-3-4.7a5 5 0 0 1 5-5z" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Projects</span></a>
          <a href="/roadmaps/" class="bottom-link"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 4v14M15 6v14" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Roadmaps</span></a>
        </div>
      </nav>`;

const REVEAL_SCRIPT = `    <script>
      /* Footer year */
      var __y = document.getElementById('year');
      if (__y) __y.textContent = 2022;

      /* Scroll reveal, same IntersectionObserver pattern used sitewide,
         with a scroll/resize fallback for the nested .main-scroll container. */
      (function () {
        var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
        if (!items.length) return;
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
          });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        items.forEach(function (el) { io.observe(el); });
        function fallback() {
          var h = window.innerHeight || document.documentElement.clientHeight;
          items.forEach(function (el) {
            if (el.classList.contains('in')) return;
            var r = el.getBoundingClientRect();
            if (r.top < h - 40) el.classList.add('in');
          });
        }
        window.addEventListener('scroll', fallback, { passive: true });
        window.addEventListener('resize', fallback);
        setTimeout(fallback, 120);
      })();
    </script>`;

/* ── prep+ specific CSS (appended inside the shared <style>) ─────────────── */
const PREP_CSS = `
      /* ═══ TCC PREP+ ═══ */
      .skip-link { position: absolute; left: -999px; top: 0; z-index: 2000; background: #fff; color: #000; padding: 10px 16px; border-radius: 0 0 10px 0; font-weight: 600; }
      .skip-link:focus { left: 0; }
      .prep-hero { position: relative; padding: 128px 24px 56px; overflow: hidden; background: radial-gradient(120% 120% at 50% 0%, rgba(91, 124, 250,0.14) 0%, rgba(0,0,0,0) 62%); }
      @media (min-width: 768px) { .prep-hero { padding: 150px 40px 72px; } }
      .prep-hero-in { position: relative; z-index: 2; max-width: 1400px; margin: 0 auto; }
      .prep-hero .grid-bg { position: absolute; inset: 0; z-index: 0; background-image: linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px); background-size: 64px 64px; mask-image: radial-gradient(80% 70% at 50% 0%, #000 0%, transparent 75%); -webkit-mask-image: radial-gradient(80% 70% at 50% 0%, #000 0%, transparent 75%); }
      .prep-pill { display: inline-flex; align-items: center; gap: 8px; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); border-radius: 999px; padding: 9px 20px; margin-bottom: 26px; font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: 11px; font-weight: 500; letter-spacing: 0.18em; text-transform: uppercase; color: rgba(255,255,255,0.7); }
      .prep-pill .dot { width: 8px; height: 8px; border-radius: 999px; background: #7C96FF; animation: pulse 1.6s ease-in-out infinite; }
      .prep-h1 { font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-weight: 800; letter-spacing: -0.045em; line-height: 1.04; font-size: clamp(36px, 5.6vw, 72px); color: #fff; max-width: 20em; }
      .prep-h1 .accent { font-family: 'Newsreader', Georgia, serif; font-style: italic; font-weight: 400; letter-spacing: -0.02em; }
      .prep-sub { margin-top: 22px; color: rgba(255,255,255,0.58); font-size: clamp(16px, 1.7vw, 19px); max-width: 60em; line-height: 1.65; }
      .prep-ctas { display: flex; flex-direction: column; align-items: flex-start; gap: 14px; margin-top: 32px; }
      @media (min-width: 640px) { .prep-ctas { flex-direction: row; flex-wrap: wrap; } }
      .prep-crumbs { max-width: 1400px; margin: 0 auto; padding: 96px 24px 0; font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: rgba(255,255,255,0.5); display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
      @media (min-width: 768px) { .prep-crumbs { padding: 110px 40px 0; } }
      .prep-crumbs a:hover { color: #fff; }
      .prep-crumbs .sep { opacity: 0.4; }

      .prep-grid { display: grid; grid-template-columns: 1fr; gap: 18px; margin-top: 40px; }
      @media (min-width: 700px) { .prep-grid { grid-template-columns: repeat(2, 1fr); } }
      @media (min-width: 1100px) { .prep-grid { grid-template-columns: repeat(3, 1fr); } }
      .prep-card { display: flex; flex-direction: column; gap: 12px; padding: 28px 26px; position: relative; }
      .prep-card .pc-eyebrow { font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: 10.5px; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(255,255,255,0.45); }
      .prep-card .pc-title { font-size: 20px; font-weight: 700; letter-spacing: -0.02em; color: #fff; }
      .prep-card .pc-desc { color: rgba(255,255,255,0.56); font-size: 14.5px; line-height: 1.65; }
      .prep-card .pc-meta { margin-top: auto; padding-top: 10px; font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: 11px; letter-spacing: 0.08em; color: #8AA4FF; }
      a.prep-card:hover { border-color: rgba(124, 150, 255,0.5); background: rgba(255,255,255,0.06); }

      .prep-list { display: grid; gap: 14px; margin-top: 36px; }
      .prep-row { display: flex; flex-wrap: wrap; align-items: baseline; gap: 10px 16px; padding: 22px 26px; }
      .prep-row .pr-name { font-weight: 700; font-size: 17px; color: #fff; letter-spacing: -0.01em; }
      .prep-row .pr-note { color: rgba(255,255,255,0.56); font-size: 14.5px; line-height: 1.6; flex: 1 1 320px; }
      .prep-row .pr-link { font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: 12px; letter-spacing: 0.08em; color: #8AA4FF; white-space: nowrap; }
      .prep-row:hover { border-color: rgba(124, 150, 255,0.45); }

      .tag { display: inline-block; font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: 10.5px; letter-spacing: 0.1em; text-transform: uppercase; padding: 4px 10px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.16); color: rgba(255,255,255,0.66); }
      .tag.high { border-color: rgba(91, 124, 250,0.5); color: #8AA4FF; }
      .tag.med { border-color: rgba(255,255,255,0.2); }
      .tag.easy { border-color: rgba(63,220,140,0.45); color: #6fe0a4; }
      .tag.hard { border-color: rgba(255,120,120,0.45); color: #ff9a9a; }

      .qa { display: grid; gap: 16px; margin-top: 34px; max-width: 960px; }
      .qa-item { padding: 26px 28px; }
      .qa-q { font-size: 17px; font-weight: 700; color: #fff; line-height: 1.5; letter-spacing: -0.01em; display: flex; gap: 12px; }
      .qa-q .qn { font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: 13px; color: rgba(255,255,255,0.4); flex-shrink: 0; padding-top: 3px; }
      .qa-opts { list-style: none; display: grid; grid-template-columns: 1fr; gap: 8px; margin: 16px 0 0 30px; }
      @media (min-width: 640px) { .qa-opts { grid-template-columns: repeat(2, 1fr); } }
      .qa-opts li { color: rgba(255,255,255,0.68); font-size: 15px; padding: 8px 12px; border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; }
      .qa-opts li.correct { border-color: rgba(63,220,140,0.5); color: #9ff0c4; background: rgba(63,220,140,0.06); }
      .qa-opts li .ol { font-family: 'Gilroy', 'Inter', system-ui, sans-serif; color: rgba(255,255,255,0.4); margin-right: 8px; }
      .qa-explain { margin-top: 16px; margin-left: 30px; padding: 16px 18px; border-left: 2px solid rgba(91, 124, 250,0.5); background: rgba(91, 124, 250,0.06); border-radius: 0 12px 12px 0; color: rgba(255,255,255,0.7); font-size: 15px; line-height: 1.7; }
      .qa-explain strong { color: #fff; }
      .qa-answer { margin-top: 16px; margin-left: 30px; color: rgba(255,255,255,0.7); font-size: 15px; line-height: 1.7; }
      .qa-answer .lbl { font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: rgba(255,255,255,0.42); display: block; margin-bottom: 6px; }
      .qa-hint { margin-top: 12px; margin-left: 30px; color: rgba(255,255,255,0.56); font-size: 14.5px; }
      .qa-hint .lbl { font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: rgba(255,255,255,0.42); display: block; margin-bottom: 6px; }
      .concept-list { margin-top: 24px; display: grid; gap: 10px; max-width: 900px; list-style: none; }
      .concept-list li { padding-left: 26px; position: relative; color: rgba(255,255,255,0.62); font-size: 15.5px; line-height: 1.6; }
      .concept-list li::before { content: ""; position: absolute; left: 4px; top: 9px; width: 6px; height: 6px; border-radius: 999px; background: #8AA4FF; }

      .tile-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px; margin-top: 34px; }
      .tile { padding: 22px 20px; text-align: center; border: 1px solid rgba(255,255,255,0.09); border-radius: 16px; background: rgba(255,255,255,0.03); font-weight: 700; font-size: 16px; letter-spacing: -0.01em; color: #fff; transition: all 0.3s; }
      .tile:hover { border-color: rgba(124, 150, 255,0.5); background: rgba(255,255,255,0.06); }
      .tile .t-sector { display: block; font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: rgba(255,255,255,0.42); margin-top: 6px; font-weight: 400; }

      /* ── company logo-card grid ── */
      .logo-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 16px; margin-top: 34px; }
      .logo-card { position: relative; display: flex; flex-direction: column; gap: 14px; padding: 22px; border: 1px solid rgba(255,255,255,0.09); border-radius: 18px; background: rgba(255,255,255,0.03); transition: transform 0.25s, border-color 0.25s, background 0.25s; }
      .logo-card:hover { transform: translateY(-4px); border-color: rgba(124, 150, 255,0.45); background: rgba(255,255,255,0.055); }
      .logo-tile { display: flex; align-items: center; justify-content: center; height: 74px; border-radius: 14px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08); overflow: hidden; }
      .logo-word { font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-weight: 800; letter-spacing: 0.02em; font-size: 22px; line-height: 1; }
      .logo-tile img { max-height: 42px; max-width: 82%; object-fit: contain; }
      .logo-name { font-size: 16px; font-weight: 700; color: #fff; letter-spacing: -0.01em; }
      .logo-meta { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
      .logo-meta .lm { font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: 10px; letter-spacing: 0.1em; text-transform: uppercase; color: rgba(255,255,255,0.5); border: 1px solid rgba(255,255,255,0.1); border-radius: 999px; padding: 4px 9px; }
      .logo-card .go { margin-top: auto; font-size: 13.5px; color: rgba(255,255,255,0.72); display: inline-flex; align-items: center; gap: 6px; }
      .logo-card:hover .go { color: #fff; }

      /* ── year papers ── */
      .year-row { display: grid; gap: 12px; margin-top: 26px; }
      .year-card { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; padding: 18px 20px; border: 1px solid rgba(255,255,255,0.09); border-radius: 16px; background: rgba(255,255,255,0.03); transition: border-color 0.2s, background 0.2s; }
      .year-card:hover { border-color: rgba(124, 150, 255,0.45); background: rgba(255,255,255,0.055); }
      .year-card .yc-y { font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: 30px; line-height: 1; color: #fff; min-width: 92px; }
      .year-card .yc-info { flex: 1 1 240px; }
      .year-card .yc-info .t { font-size: 15px; color: #fff; font-weight: 600; }
      .year-card .yc-info .s { font-size: 13px; color: rgba(255,255,255,0.62); margin-top: 3px; }
      .year-card .yc-go { font-size: 13.5px; font-weight: 600; color: #fff; border: 1px solid rgba(255,255,255,0.16); border-radius: 999px; padding: 9px 18px; }
      .year-card:hover .yc-go { background: #fff; color: #000; }

      .pd-table { width: 100%; border-collapse: collapse; margin-top: 18px; font-size: 14px; }
      .pd-table th, .pd-table td { text-align: left; padding: 11px 14px; border-bottom: 1px solid rgba(255,255,255,0.08); color: rgba(255,255,255,0.82); }
      .pd-table th { font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: 10.5px; letter-spacing: 0.12em; text-transform: uppercase; color: rgba(255,255,255,0.5); }
      .ref-list { display: grid; gap: 12px; margin-top: 24px; }
      .ref-item { padding: 16px 18px; border: 1px solid rgba(255,255,255,0.09); border-radius: 14px; background: rgba(255,255,255,0.03); }
      .ref-item .rb { font-size: 15px; font-weight: 700; color: #fff; }
      .ref-item .rw { font-size: 13.5px; color: rgba(255,255,255,0.66); margin-top: 4px; }
      .ref-item .rn { font-size: 12.5px; color: rgba(255,255,255,0.5); margin-top: 6px; }
      .ref-item a { color: #8AA4FF; font-size: 13.5px; }
      .sec-collapse { margin-top: 18px; }

      .rounds { list-style: none; display: grid; gap: 10px; margin-top: 22px; max-width: 900px; }
      .rounds li { display: flex; gap: 14px; align-items: flex-start; padding: 16px 20px; border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; background: rgba(255,255,255,0.03); color: rgba(255,255,255,0.72); font-size: 15px; }
      .rounds li .rn { font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: 12px; color: #8AA4FF; flex-shrink: 0; }
      .fact-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; margin-top: 30px; }
      .fact { padding: 20px 22px; }
      .fact .fk { font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: 10.5px; letter-spacing: 0.16em; text-transform: uppercase; color: rgba(255,255,255,0.45); margin-bottom: 8px; }
      .fact .fv { color: rgba(255,255,255,0.78); font-size: 15px; line-height: 1.6; }

      .cta-band { margin-top: 56px; padding: 40px 32px; border: 1px solid rgba(91, 124, 250,0.3); border-radius: 22px; background: linear-gradient(180deg, rgba(91, 124, 250,0.1), rgba(0,0,0,0)); text-align: center; }
      .cta-band h2 { font-family: 'Newsreader', Georgia, serif; font-weight: 400; font-size: clamp(26px, 3.6vw, 40px); letter-spacing: -0.02em; color: #fff; }
      .cta-band p { color: rgba(255,255,255,0.58); margin-top: 12px; font-size: 16px; }
      .cta-band .cta-row { display: flex; flex-wrap: wrap; gap: 14px; justify-content: center; margin-top: 26px; }

      /* ── mock test player ── */
      .mt-wrap { max-width: 960px; }
      .mt-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px; padding: 18px 22px; border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; background: rgba(255,255,255,0.04); margin-top: 30px; position: sticky; top: 0; z-index: 40; backdrop-filter: blur(12px); }
      .mt-timer { font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: 20px; color: #8AA4FF; letter-spacing: 0.06em; }
      .mt-progress { font-size: 14px; color: rgba(255,255,255,0.6); }
      .mt-q { padding: 26px 28px; margin-top: 18px; }
      .mt-opts { list-style: none; display: grid; gap: 10px; margin-top: 18px; }
      .mt-opt { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; cursor: pointer; transition: all 0.2s; min-height: 48px; }
      .mt-opt:hover { border-color: rgba(124, 150, 255,0.5); background: rgba(255,255,255,0.04); }
      .mt-opt input { accent-color: #7C96FF; width: 18px; height: 18px; }
      .mt-opt .ok { color: rgba(255,255,255,0.82); }
      .mt-opt.correct { border-color: rgba(63,220,140,0.6); background: rgba(63,220,140,0.08); }
      .mt-opt.wrong { border-color: rgba(255,120,120,0.6); background: rgba(255,120,120,0.07); }
      .mt-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 26px; }
      .mt-result { margin-top: 26px; padding: 30px 28px; }
      .mt-score { font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: clamp(40px, 7vw, 64px); line-height: 1; color: #fff; }
      .mt-review { margin-top: 22px; display: grid; gap: 12px; }
      .mt-note { margin-top: 18px; color: rgba(255,255,255,0.5); font-size: 13.5px; }
      .mt-empty { color: rgba(255,255,255,0.6); margin-top: 24px; }

      .prep-meta-strip { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 26px; }
      .prep-meta-strip .m { display: flex; flex-direction: column; gap: 3px; padding: 12px 16px; border: 1px solid rgba(255,255,255,0.09); border-radius: 14px; background: rgba(255,255,255,0.03); min-width: 110px; }
      .prep-meta-strip .m .k { font-family: 'Gilroy', 'Inter', system-ui, sans-serif; font-size: 9.5px; letter-spacing: 0.16em; text-transform: uppercase; color: rgba(255,255,255,0.5); }
      .prep-meta-strip .m .v { font-weight: 600; font-size: 15px; color: #fff; }

      .nav-siblings { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 40px; }
      .nav-siblings a { font-size: 13.5px; padding: 10px 16px; border: 1px solid rgba(255,255,255,0.12); border-radius: 999px; color: rgba(255,255,255,0.68); }
      .nav-siblings a:hover { border-color: rgba(124, 150, 255,0.6); color: #fff; }
      .nav-siblings a.on { border-color: rgba(124, 150, 255,0.6); color: #fff; background: rgba(91, 124, 250,0.1); }

      .disclaimer { margin-top: 34px; padding: 18px 22px; border: 1px dashed rgba(255,255,255,0.14); border-radius: 14px; color: rgba(255,255,255,0.5); font-size: 13.5px; line-height: 1.7; max-width: 900px; }

      /* Contrast-safe overrides for the shared shell's low-alpha greys. */
      .prep-hero + .section .section-sub,
      .section .section-sub { color: rgba(255,255,255,0.62); }
      .prep-sub { color: rgba(255,255,255,0.62); }
      .prep-sub, .section-sub, .pc-desc, .pr-note, .qa-answer, .qa-hint, .fact .fv { color: rgba(255,255,255,0.66); }

      /* ── Prep+ mobile refinements ── */
      @media (max-width: 767px) {
        .prep-hero { padding-left: 18px; padding-right: 18px; }
        .prep-card, .prep-row, .qa-item, .mt-q, .mt-result, .fact { padding: 22px 20px; }
        .qa-q { font-size: 16px; }
        .qa-opts, .qa-explain, .qa-answer, .qa-hint { margin-left: 0; }
        .qa-q .qn { padding-top: 2px; }
        .prep-row .pr-link { width: 100%; }
        .prep-crumbs { padding-left: 18px; padding-right: 18px; }
        .mt-bar { position: static; }
        .mt-actions .btn, .mt-actions .btn-sm { width: 100%; }
        .prep-ctas .btn { width: 100%; }
        .nav-siblings a { min-height: 44px; display: inline-flex; align-items: center; }
        .prep-grid { gap: 14px; }
      }
      @media (max-width: 480px) {
        .prep-h1 { font-size: clamp(30px, 9vw, 44px); }
        .prep-hero { padding-top: 100px; padding-bottom: 40px; }
        .mt-timer { font-size: 18px; }
        .qa-opts { grid-template-columns: 1fr; }
        .tile-grid { grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); }
      }

      /* ── ASSESSMENTS ── */
      .prep-assess-section {
        position: relative;
        overflow: hidden;
        border-top: 1px solid rgba(255,255,255,0.06);
        border-bottom: 1px solid rgba(255,255,255,0.06);
        background:
          radial-gradient(ellipse 55% 70% at 88% 8%, rgba(91, 124, 250,0.12), transparent 70%),
          linear-gradient(180deg, rgba(91, 124, 250,0.05), rgba(0,0,0,0) 65%);
      }
      .prep-assess-head { max-width: 780px; margin-bottom: 30px; }
      .prep-assess-head .section-sub { max-width: 48em; }
      .prep-assess-feature {
        display: grid;
        grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr);
        gap: clamp(24px, 4vw, 56px);
        align-items: center;
        padding: clamp(24px, 4vw, 44px);
        border: 1px solid rgba(91, 124, 250,0.28);
        border-radius: 24px;
        background:
          radial-gradient(circle at 88% 12%, rgba(91, 124, 250,0.16), transparent 46%),
          linear-gradient(150deg, rgba(255,255,255,0.055), rgba(255,255,255,0.018));
        box-shadow: 0 24px 60px rgba(0,0,0,0.28);
      }
      .prep-assess-flag {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 16px;
        padding: 6px 12px;
        border: 1px solid rgba(91, 124, 250,0.3);
        border-radius: 999px;
        background: rgba(91, 124, 250,0.1);
        color: #8AA4FF;
        font-family: 'Gilroy', 'Inter', system-ui, sans-serif;
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }
      .prep-assess-copy h3 {
        color: #fff;
        font-family: 'Newsreader', Georgia, serif;
        font-size: clamp(26px, 3.2vw, 38px);
        font-weight: 400;
        line-height: 1.1;
        letter-spacing: -0.02em;
        max-width: 16em;
      }
      .prep-assess-copy > h3 + p {
        margin-top: 14px;
        max-width: 46em;
        color: rgba(255,255,255,0.66);
        font-size: 15.5px;
        line-height: 1.68;
      }
      .prep-assess-facts {
        list-style: none;
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 10px;
        margin-top: 24px;
      }
      .prep-assess-facts li {
        display: flex;
        flex-direction: column;
        gap: 3px;
        padding: 13px 14px;
        border: 1px solid rgba(255,255,255,0.09);
        border-radius: 14px;
        background: rgba(255,255,255,0.03);
      }
      .prep-assess-facts strong {
        font-family: 'Gilroy', 'Inter', system-ui, sans-serif;
        font-size: clamp(18px, 2vw, 24px);
        font-weight: 700;
        line-height: 1.1;
        color: #fff;
      }
      .prep-assess-facts span {
        color: rgba(255,255,255,0.55);
        font-size: 10.5px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }
      .prep-assess-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-top: 26px;
      }
      .prep-assess-note {
        margin-top: 16px;
        color: rgba(255,255,255,0.6);
        font-size: 13px;
        line-height: 1.6;
      }
      .prep-assess-panel {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 20px;
        padding: 26px 22px;
        border: 1px solid rgba(91, 124, 250,0.22);
        border-radius: 22px;
        background:
          radial-gradient(circle at 50% 0%, rgba(91, 124, 250,0.12), transparent 58%),
          rgba(0,0,0,0.22);
      }
      .prep-assess-ring {
        position: relative;
        display: grid;
        place-items: center;
        width: 154px;
        height: 154px;
        border-radius: 50%;
        background: conic-gradient(#8AA4FF 0deg, #5B7CFA 250deg, rgba(255,255,255,0.1) 250deg 360deg);
        box-shadow: 0 0 34px rgba(91, 124, 250,0.2);
      }
      .prep-assess-ring::before {
        content: "";
        position: absolute;
        inset: 10px;
        border: 1px solid rgba(255,255,255,0.06);
        border-radius: 50%;
        background: radial-gradient(circle at 50% 25%, #19150b, #070707 70%);
      }
      .prep-assess-ring-in { position: relative; text-align: center; }
      .prep-assess-ring-in strong {
        display: block;
        color: #fff;
        font-family: 'Gilroy', 'Inter', system-ui, sans-serif;
        font-size: 44px;
        line-height: 1;
      }
      .prep-assess-ring-in span {
        display: block;
        margin-top: 5px;
        color: #8AA4FF;
        font-size: 10.5px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }
      .prep-assess-sections {
        list-style: none;
        display: grid;
        gap: 8px;
        width: 100%;
      }
      .prep-assess-sections li {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 9px 12px;
        border: 1px solid rgba(255,255,255,0.06);
        border-radius: 10px;
        background: rgba(255,255,255,0.035);
        color: rgba(255,255,255,0.7);
        font-size: 13px;
        line-height: 1.4;
      }
      .prep-assess-sections b {
        color: #8AA4FF;
        font-weight: 600;
        white-space: nowrap;
      }
      .prep-assess-sub { margin-top: 38px; }
      .prep-assess-sub h3 {
        color: #fff;
        font-size: 20px;
        font-weight: 700;
        letter-spacing: -0.02em;
      }
      .prep-assess-sub p {
        max-width: 46em;
        margin-top: 6px;
        color: rgba(255,255,255,0.62);
        font-size: 14.5px;
        line-height: 1.6;
      }
      .prep-assess-grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: 16px;
        margin-top: 20px;
      }
      .prep-assess-disclaimer {
        margin-top: 16px;
        color: rgba(255,255,255,0.55);
        font-size: 13px;
        line-height: 1.6;
      }
      @media (min-width: 560px) {
        .prep-assess-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      @media (min-width: 1400px) {
        .prep-assess-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      }
      @media (max-width: 1199px) {
        .prep-assess-feature { grid-template-columns: 1fr; }
        .prep-assess-panel { width: 100%; max-width: 420px; margin-inline: auto; }
      }
      @media (max-width: 519px) {
        .prep-assess-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      @media (max-width: 480px) {
        .prep-assess-actions .btn { width: 100%; }
        .prep-assess-panel { padding: 22px 18px; }
      }
`;

/* Asset prefix substitution in the footer logo. */
function withAssets(html, url) {
  return html.replace(/ASSET_PREFIX/g, relPrefix(url));
}

/* ── brand-safe company mark ─────────────────────────────────────────────── */
/* Renders either a real logo file (when the rights-holder supplies one) or a
   typographic wordmark tile. No third-party trademark artwork ships by default. */
function logoMark(id, name) {
  const logo = PAPERS.COMPANY_LOGO[id] || { mark: name.slice(0, 5).toUpperCase(), tint: '#8AA4FF' };
  if (logo.file) {
    return `<span class="logo-tile"><img src="ASSET_PREFIX${esc(logo.file)}" alt="${esc(name)} logo" loading="lazy" width="160" height="42" /></span>`;
  }
  return `<span class="logo-tile"><span class="logo-word" style="color:${esc(logo.tint)}">${esc(logo.mark)}</span></span>`;
}

/* ── shared JSON-LD builders ─────────────────────────────────────────────── */
function breadcrumb(url, trail) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((t, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: t.name,
      item: BASE + t.href,
    })),
  };
}

function webPage(url, title, desc, extra = [], dateModified = null) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': url,
        url: BASE + url,
        name: title,
        description: desc,
        ...(dateModified ? { dateModified } : {}),
        inLanguage: 'en',
        isPartOf: { '@id': `${BASE}/#website` },
        publisher: { '@type': 'Organization', name: 'The Coding Company', url: BASE },
      },
      ...extra,
    ],
  };
}

/* ── CTA band reused at the bottom of most pages ─────────────────────────── */
function ctaBand() {
  return `      <section class="section">
        <div class="container">
          <div class="cta-band reveal">
            <h2>Practise here. Prepare for there.</h2>
            <p>Prep+ is open practice. When you are ready to build a credential and career evidence, explore CERT+ or check Placement Partner eligibility.</p>
            <div class="cta-row">
              <a class="btn" href="/cert-plus/">Explore CERT+ certifications</a>
              <a class="btn btn-ghost" href="/placement/">See Placement Partner</a>
            </div>
            <p style="margin-top:16px;font-size:14px"><a href="/prep+/">Back to Prep+ hub</a> &middot; <a href="/prep+/mock-tests/">Take a timed mock test</a></p>
          </div>
        </div>
      </section>`;
}

/* ───────────────────────────────────────────────────────────────────────── *
 *  INDEX / HUB PAGE
 * ──────────────────────────────────────────────────────────────────────── */
function hubPage() {
  const url = '/prep+/';
  const title = 'Interview & Placement Preparation | TCC Prep+';
  const desc =
    'Original practice for aptitude, programming, DSA, technical MCQs, company patterns and mock tests. 71 company hubs, 213 timed papers and worked solutions.';

  const faqs = [
    {
      q: 'What is TCC Prep+?',
      a: 'Prep+ is The Coding Company\u2019s interview and placement preparation library covering aptitude and reasoning, programming, DSA, technical MCQs, company practice editions and timed mock tests, with worked solutions.',
    },
    {
      q: 'Is Prep+ free?',
      a: 'Every question, exercise and mock test on Prep+ is available while you prepare. TCC CERT+ and Placement Partner are separate paid programmes.',
    },
    {
      q: 'Does Prep+ replace Placement Partner?',
      a: 'No. Prep+ prepares you for tests and interviews. TCC Placement Partner adds portfolio, resume, mock-interview and employer-connection support for eligible learners.',
    },
    {
      q: 'Which companies are covered?',
      a: 'Prep+ has original TCC practice editions for 71 companies. Each hub shows TCC practice rounds and topic counts; official process, eligibility, salary and dates stay marked "not published" until an official source is verified.',
    },
    {
      q: 'Where do the questions come from?',
      a: 'Every question and explanation is original The Coding Company writing. Wording, numbers, options and explanations are authored by TCC. No question text is copied from leaked papers.',
    },
    {
      q: 'Does Prep+ guarantee selection?',
      a: 'No. Practice improves readiness; employers make selection decisions.',
    },
  ];

  const graph = webPage(url, title, desc, [
    breadcrumb(url, [{ name: 'Home', href: '/' }, { name: 'Prep+', href: '/prep+/' }]),
    {
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
    {
      '@type': 'ItemList',
      name: 'TCC Prep+ preparation tracks',
      numberOfItems: P.PREP_PILLARS.length,
      itemListElement: P.PREP_PILLARS.map((pl, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: pl.name,
        url: BASE + pl.href,
      })),
    },
  ]);

  const TRACK_DESC = {
    aptitude: 'Quant, reasoning, data interpretation and verbal ability, with worked solutions for each topic.',
    programming: 'Hands-on language drills in Python, Java, C++, JavaScript, SQL and C for coding rounds.',
    dsa: 'Arrays, strings, hashing, trees, graphs and dynamic programming, sequenced by pattern.',
    mcq: 'DBMS, OS, networking, OOP, AI and machine-learning fundamentals with explanations.',
    companies: 'Original TCC practice editions for 71 companies. Official process, eligibility, salary and dates are marked "not published" until verified from an official source.',
    'mock-tests': 'Timed papers with a score and topic breakdown so you can revise what cost you marks.',
  };
  const cards = P.PREP_PILLARS.map(
    (pl, i) => `            <a class="prep-card card reveal" href="${pl.href}">
              <span class="pc-eyebrow">Track ${String(i + 1).padStart(2, '0')}</span>
              <span class="pc-title">${esc(pl.name)}</span>
              <span class="pc-desc">${esc(TRACK_DESC[pl.id] || pl.desc)}</span>
              <span class="pc-meta">${esc(pl.tagline)}</span>
            </a>`
  ).join('\n');

  const stats = [
    { v: String(P.PREP_TOPICS.length), l: 'Aptitude & reasoning topics' },
    { v: String(P.PREP_LANGS.length), l: 'Programming languages' },
    { v: String(P.PREP_DSA.reduce((n, s) => n + s.problems.length, 0)), l: 'DSA problems by pattern' },
    { v: String(P.PREP_MCQ.reduce((n, s) => n + s.questions.length, 0)), l: 'Technical MCQs' },
    { v: String(require('../data/companies-full.js').COMPANIES.length), l: 'Company practice hubs' },
    { v: String(require('../data/companies-full.js').COMPANIES.length * require('../data/prep-papers-v2.js').YEARS.length), l: 'Timed practice papers' },
    { v: String(P.PREP_MOCK_TESTS.length), l: 'General mock tests' },
  ];

  const body = `        <div class="content-wrap">
          <section class="prep-hero">
            <div class="grid-bg" aria-hidden="true"></div>
            <div class="prep-hero-in reveal">
              <div class="prep-pill"><span class="dot"></span> TCC Prep+ · Practice</div>
              <h1 class="prep-h1">Clear the round. <span class="accent">Then the next one.</span></h1>
              <p class="prep-sub">Prep+ is TCC's interview practice library: six tracks covering aptitude, programming, DSA, technical concepts, company patterns and mock tests, with worked explanations rather than answer keys alone.</p>
              <div class="prep-ctas">
                <a class="btn" href="#tracks">See the six tracks</a>
                <a class="btn btn-ghost" href="/diagnostic/">Take the 15-minute diagnostic</a>
              </div>
              <p class="prep-intro" style="margin-top:16px;font-size:14px;color:rgba(255,255,255,.72)">71 company practice hubs &middot; 213 timed TCC practice papers &middot; 4 full mock tests &middot; Original TCC material, never leaked papers</p>
            </div>
          </section>

          <section class="section" style="padding-top:20px;padding-bottom:48px">
            <div class="container">
              <div class="stat-grid">
${stats
  .map(
    (s) =>
      `                <div class="card stat-card reveal"><div class="stat-value">${esc(s.v)}</div><div class="stat-label">${esc(s.l)}</div></div>`
  )
  .join('\n')}
              </div>
            </div>
          </section>

          <section class="section band" id="tracks">
            <div class="container">
              <div class="eyebrow reveal" style="margin-bottom:16px">Preparation tracks</div>
              <h2 class="section-title reveal" style="margin-bottom:10px">Six tracks. One goal: interview readiness.</h2>
              <p class="section-sub reveal">Work through them in order or start with the area costing you the most marks. Every track links back to the others so you can move between concept, practice and test.</p>
              <div class="prep-grid">
${cards}
              </div>
              <p class="section-sub reveal" style="margin-top:18px;font-size:13px">Company names and marks belong to their respective owners. TCC is independent and not affiliated with, endorsed by or sponsored by any employer named on Prep+.</p>
            </div>
          </section>

          <section class="section prep-assess-section" id="assessments" aria-labelledby="prep-assess-title">
            <div class="container">
              <div class="prep-assess-head reveal">
                <div class="eyebrow" style="margin-bottom:16px">Skill assessments</div>
                <h2 class="section-title" id="prep-assess-title">Assessments</h2>
                <p class="section-sub">Start with a 15-question, 15-minute placement diagnostic. Get a section-by-section score and the reasoning behind every answer you missed.</p>
              </div>

              <div class="prep-assess-feature reveal">
                <div class="prep-assess-copy">
                  <span class="prep-assess-flag">Placement diagnostic</span>
                  <h3>Find out where you stand before you practise.</h3>
                  <p>Fifteen questions across quantitative aptitude, reasoning, technical fundamentals and data interpretation, scored the moment you submit.</p>
                  <ul class="prep-assess-facts" aria-label="Diagnostic at a glance">
                    <li><strong>15</strong><span>Questions</span></li>
                    <li><strong>15 min</strong><span>Hard timer</span></li>
                    <li><strong>Instant</strong><span>Scored report</span></li>
                    <li><strong>4</strong><span>Sections</span></li>
                  </ul>
                  <div class="prep-assess-actions">
                    <a class="btn btn-primary" href="/diagnostic/">Start Assessment</a>
                    <a class="btn btn-ghost" href="/prep+/mock-tests/">Browse timed mock tests</a>
                  </div>
                  <p class="prep-assess-note">No account, no card, no phone number. Answers are not stored unless you ask for the report by email.</p>
                </div>
                <div class="prep-assess-panel">
                  <div class="prep-assess-ring" aria-hidden="true">
                    <div class="prep-assess-ring-in"><strong>15</strong><span>questions</span></div>
                  </div>
                  <ul class="prep-assess-sections" aria-label="Diagnostic sections">
                    <li><span>Quantitative</span><b>4 questions</b></li>
                    <li><span>Reasoning</span><b>5 questions</b></li>
                    <li><span>Technical fundamentals</span><b>4 questions</b></li>
                    <li><span>Data interpretation</span><b>2 questions</b></li>
                  </ul>
                </div>
              </div>

              <div class="prep-assess-sub reveal">
                <h3>Timed assessments</h3>
                <p>Original TCC papers with a score and topic breakdown, so you can revise what cost you marks.</p>
              </div>
              <div class="prep-assess-grid">
                <a class="prep-card card reveal" href="/prep+/mock-tests/aptitude-full/">
                  <span class="pc-eyebrow">30 minutes · 40 questions</span>
                  <span class="pc-title">Aptitude Full Paper</span>
                  <span class="pc-desc">Quantitative aptitude, logical reasoning and data interpretation in one timed paper.</span>
                  <span class="pc-meta">Start test &rarr;</span>
                </a>
                <a class="prep-card card reveal" href="/prep+/mock-tests/reasoning-sprint/">
                  <span class="pc-eyebrow">15 minutes · 10 questions</span>
                  <span class="pc-title">Reasoning Sprint</span>
                  <span class="pc-desc">A short, high-intensity reasoning set to build pattern-recognition speed.</span>
                  <span class="pc-meta">Start test &rarr;</span>
                </a>
                <a class="prep-card card reveal" href="/prep+/mock-tests/technical-core/">
                  <span class="pc-eyebrow">20 minutes · 27 questions</span>
                  <span class="pc-title">Technical Core Paper</span>
                  <span class="pc-desc">Concept questions across DBMS, operating systems, OOP, machine learning and networking fundamentals.</span>
                  <span class="pc-meta">Start test &rarr;</span>
                </a>
                <a class="prep-card card reveal" href="/prep+/mock-tests/ai-fundamentals/">
                  <span class="pc-eyebrow">15 minutes · 6 questions</span>
                  <span class="pc-title">AI Fundamentals Paper</span>
                  <span class="pc-desc">A focused paper on machine-learning fundamentals for AI and data roles.</span>
                  <span class="pc-meta">Start test &rarr;</span>
                </a>
              </div>
              <p class="prep-assess-disclaimer">Every assessment is original TCC practice material, not a real exam paper or leaked paper.</p>
            </div>
          </section>

          <section class="section" id="how-to-use">
            <div class="container">
              <div class="eyebrow reveal" style="margin-bottom:16px">How to use Prep+</div>
              <h2 class="section-title reveal" style="margin-bottom:10px">Practise. Diagnose. Improve.</h2>
              <div class="steps-grid">
                <div class="card step-card reveal"><div class="step-num">01</div><div class="step-title">Sit a timed paper</div><div class="step-desc">Get a baseline and see where marks are lost.</div></div>
                <div class="card step-card reveal"><div class="step-num">02</div><div class="step-title">Read the topic</div><div class="step-desc">Work through the solutions, not just the answers.</div></div>
                <div class="card step-card reveal"><div class="step-num">03</div><div class="step-title">Drill the pattern</div><div class="step-desc">Write code before reading the hint; practise the reasoning method.</div></div>
                <div class="card step-card reveal"><div class="step-num">04</div><div class="step-title">Use a company paper</div><div class="step-desc">Choose the hub for your target company and sit a timed TCC edition.</div></div>
              </div>
            </div>
          </section>

          <section class="section band">
            <div class="container">
              <div class="eyebrow reveal" style="margin-bottom:16px">FAQ</div>
              <h2 class="section-title reveal" style="margin-bottom:10px">Prep+ frequently asked questions</h2>
              <div class="faq">
${faqs
  .map(
    (f) =>
      `                <div class="card faq-item reveal"><h3>${esc(f.q)}</h3><p>${escTxt(f.a)}</p></div>`
  )
  .join('\n')}
              </div>
            </div>
          </section>

${ctaBand()}
        </div>`;

  return withAssets(page({ url, title, description: desc, graph, body, activeNav: 'prep' }), url);
}

/* ───────────────────────────────────────────────────────────────────────── *
 *  APTITUDE, index + topic pages
 * ──────────────────────────────────────────────────────────────────────── */
const GROUP_LABEL = {
  quantitative: 'Quantitative Aptitude',
  logical: 'Logical Reasoning',
  verbal: 'Verbal Ability',
  data: 'Data Interpretation',
};

function aptitudeIndex() {
  const url = '/prep+/aptitude/';
  const title = 'Aptitude — Practice with Worked Solutions | TCC Prep+';
  const desc =
    'Original TCC aptitude and reasoning practice: quantitative aptitude, logical reasoning, data interpretation and verbal ability with worked explanations.';

  const groups = ['quantitative', 'logical', 'verbal', 'data'];
  const sections = groups
    .map((g) => {
      const topics = P.PREP_TOPICS.filter((t) => t.group === g);
      if (!topics.length) return '';
      return `            <h2 class="section-title reveal" style="margin-top:56px;font-size:clamp(24px,3vw,34px)">${esc(GROUP_LABEL[g])}</h2>
              <div class="prep-list">
${topics
  .map(
    (t) => `                <a class="prep-row card reveal" href="/prep+/aptitude/${t.id}/">
                  <span class="pr-name">${esc(t.name)}</span>
                  <span class="tag ${t.weight === 'high' ? 'high' : 'med'}">${t.weight === 'high' ? 'High weight' : 'Medium weight'}</span>
                  <span class="pr-note">${esc(t.summary)}</span>
                  <span class="pr-link">${t.questions.length} solved →</span>
                </a>`
  )
  .join('\n')}
              </div>`;
    })
    .join('\n');

  const graph = webPage(url, title, desc, [
    breadcrumb(url, [
      { name: 'Home', href: '/' },
      { name: 'Prep+', href: '/prep+/' },
      { name: 'Aptitude', href: '/prep+/aptitude/' },
    ]),
    {
      '@type': 'ItemList',
      name: 'Aptitude and reasoning topics',
      numberOfItems: P.PREP_TOPICS.length,
      itemListElement: P.PREP_TOPICS.map((t, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: t.name,
        url: BASE + `/prep+/aptitude/${t.id}/`,
      })),
    },
  ]);

  const body = `        <div class="content-wrap">
          <nav class="prep-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">/</span><a href="/prep+/">Prep+</a><span class="sep">/</span><span>Aptitude</span></nav>
          <section class="prep-hero">
            <div class="grid-bg" aria-hidden="true"></div>
            <div class="prep-hero-in reveal">
              <h1 class="prep-h1">Aptitude <span class="accent">— Practice with Worked Solutions</span></h1>
              <p class="prep-sub">Each topic below gives you the concepts that matter and a bank of questions with full worked solutions — so you learn the method, not just the answer.</p>
              ${INTRO_LINE}
              <div class="prep-ctas">
                <a class="btn" href="/prep+/mock-tests/aptitude-full/">Take the 30-minute aptitude paper</a>
                <a class="btn btn-ghost" href="/prep+/companies/">See company papers</a>
              </div>
            </div>
          </section>
          <section class="section" style="padding-top:24px">
            <div class="container">
${sections}
            </div>
          </section>
${ctaBand()}
        </div>`;

  return withAssets(page({ url, title, description: desc, graph, body, activeNav: 'prep' }), url);
}

function topicPage(t) {
  const url = `/prep+/aptitude/${t.id}/`;
  const title = `${t.name} — Practice with Worked Solutions | TCC Prep+`;
  const desc = `${t.summary} ${t.questions.length} worked questions with full explanations. Original aptitude practice from TCC Prep+.`;

  const siblings = P.PREP_TOPICS.filter((x) => x.group === t.group && x.id !== t.id);

  const graph = webPage(url, title, desc, [
    breadcrumb(url, [
      { name: 'Home', href: '/' },
      { name: 'Prep+', href: '/prep+/' },
      { name: 'Aptitude', href: '/prep+/aptitude/' },
      { name: t.name, href: url },
    ]),
    {
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: t.questions.slice(0, 4).map((q) => ({
        '@type': 'Question',
        name: q.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${q.options[q.answer]} — ${q.explain}`,
        },
      })),
    },
  ]);

  const body = `        <div class="content-wrap">
          <nav class="prep-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">/</span><a href="/prep+/">Prep+</a><span class="sep">/</span><a href="/prep+/aptitude/">Aptitude</a><span class="sep">/</span><span>${esc(t.name)}</span></nav>
          <section class="prep-hero">
            <div class="grid-bg" aria-hidden="true"></div>
            <div class="prep-hero-in reveal">
              <div class="prep-pill">${esc(GROUP_LABEL[t.group])}</div>
              <h1 class="prep-h1">${esc(t.name)} <span class="accent">— Practice with Worked Solutions</span></h1>
              <p class="prep-sub">${esc(t.summary)}</p>
              ${INTRO_LINE}
              <div class="prep-meta-strip">
                <div class="m"><span class="k">Questions</span><span class="v">${t.questions.length} solved</span></div>
                <div class="m"><span class="k">Weight</span><span class="v">${t.weight === 'high' ? 'High' : 'Medium'}</span></div>
                <div class="m"><span class="k">Group</span><span class="v">${esc(GROUP_LABEL[t.group])}</span></div>
              </div>
            </div>
          </section>

          <section class="section" style="padding-top:24px">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">What to know first</h2>
              <p class="section-sub reveal">Cover these concepts before attempting the questions below. Skipping this step is why candidates plateau.</p>
              <ul class="concept-list reveal">
${t.concepts.map((c) => `                <li>${esc(c)}</li>`).join('\n')}
              </ul>
            </div>
          </section>

          <section class="section band">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">${t.questions.length} questions with full solutions</h2>
              <p class="section-sub reveal">The correct option is highlighted. Read the explanation even when you get it right — the method is the point.</p>
              <div class="qa">
${t.questions
  .map(
    (q, qi) => `                <div class="card qa-item reveal">
                  <div class="qa-q"><span class="qn">${String(qi + 1).padStart(2, '0')}</span><span>${esc(q.q)}</span></div>
                  <ol class="qa-opts">
${q.options
  .map(
    (o, oi) =>
      `                    <li class="${oi === q.answer ? 'correct' : ''}"><span class="ol">${'ABCD'[oi]}.</span>${esc(o)}</li>`
  )
  .join('\n')}
                  </ol>
                  <div class="qa-explain"><strong>Solution.</strong> ${esc(q.explain)}</div>
                </div>`
  )
  .join('\n')}
              </div>
              <div class="disclaimer">Solution answers are worked values. Where a decimal result is not one of the options, the closest listed option is marked correct; the explanation gives the exact figure.</div>
            </div>
          </section>

          <section class="section">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">More ${esc(GROUP_LABEL[t.group].toLowerCase())}</h2>
              <div class="nav-siblings reveal">
                <a href="/prep+/aptitude/" class="on">All topics</a>
${siblings.map((s) => `                <a href="/prep+/aptitude/${s.id}/">${esc(s.name)}</a>`).join('\n')}
              </div>
            </div>
          </section>
${ctaBand()}
        </div>`;

  return withAssets(page({ url, title, description: desc, graph, body, activeNav: 'prep' }), url);
}

/* ───────────────────────────────────────────────────────────────────────── *
 *  PROGRAMMING, index + language pages
 * ──────────────────────────────────────────────────────────────────────── */
function programmingIndex() {
  const url = '/prep+/programming/';
  const title = 'Programming — Practice with Worked Solutions | TCC Prep+';
  const desc =
    'Original TCC programming practice in Python, Java, SQL, JavaScript and C/C++, with worked explanations, prompts and hints for coding rounds.';

  const graph = webPage(url, title, desc, [
    breadcrumb(url, [
      { name: 'Home', href: '/' },
      { name: 'Prep+', href: '/prep+/' },
      { name: 'Programming', href: url },
    ]),
    {
      '@type': 'ItemList',
      name: 'Programming languages',
      numberOfItems: P.PREP_LANGS.length,
      itemListElement: P.PREP_LANGS.map((l, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: l.name,
        url: BASE + `/prep+/programming/${l.id}/`,
      })),
    },
  ]);

  const body = `        <div class="content-wrap">
          <nav class="prep-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">/</span><a href="/prep+/">Prep+</a><span class="sep">/</span><span>Programming</span></nav>
          <section class="prep-hero">
            <div class="grid-bg" aria-hidden="true"></div>
            <div class="prep-hero-in reveal">
              <h1 class="prep-h1">Programming <span class="accent">— Practice with Worked Solutions</span></h1>
              <p class="prep-sub">Every exercise gives you the prompt and a hint, not a copy-paste answer. Write the code, then compare your approach with the intent behind the problem.</p>
              ${INTRO_LINE}
              <div class="prep-ctas">
                <a class="btn" href="/prep+/programming/python/">Start with Python</a>
                <a class="btn btn-ghost" href="/prep+/dsa/">Go to DSA patterns</a>
              </div>
            </div>
          </section>
          <section class="section" style="padding-top:24px">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">Choose a language</h2>
              <div class="prep-grid">
${P.PREP_LANGS.map(
  (l) => `                <a class="prep-card card reveal" href="/prep+/programming/${l.id}/">
                  <span class="pc-eyebrow">${l.exercises.length} exercises</span>
                  <span class="pc-title">${esc(l.name)}</span>
                  <span class="pc-desc">${esc(l.blurb)}</span>
                  <span class="pc-meta">Practise →</span>
                </a>`
).join('\n')}
              </div>
            </div>
          </section>
${ctaBand()}
        </div>`;

  return withAssets(page({ url, title, description: desc, graph, body, activeNav: 'prep' }), url);
}

function langPage(l) {
  const url = `/prep+/programming/${l.id}/`;
  const title = `${l.name} — Practice with Worked Solutions | TCC Prep+`;
  const desc = `${l.blurb} ${l.exercises.length} practical ${l.name} exercises with hints. Original coding practice from TCC Prep+.`;

  const graph = webPage(url, title, desc, [
    breadcrumb(url, [
      { name: 'Home', href: '/' },
      { name: 'Prep+', href: '/prep+/' },
      { name: 'Programming', href: '/prep+/programming/' },
      { name: l.name, href: url },
    ]),
    {
      '@type': 'ItemList',
      name: `${l.name} interview exercises`,
      numberOfItems: l.exercises.length,
      itemListElement: l.exercises.map((e, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: e.title,
      })),
    },
  ]);

  const body = `        <div class="content-wrap">
          <nav class="prep-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">/</span><a href="/prep+/">Prep+</a><span class="sep">/</span><a href="/prep+/programming/">Programming</a><span class="sep">/</span><span>${esc(l.name)}</span></nav>
          <section class="prep-hero">
            <div class="grid-bg" aria-hidden="true"></div>
            <div class="prep-hero-in reveal">
              <div class="prep-pill">Programming</div>
              <h1 class="prep-h1">${esc(l.name)} <span class="accent">— Practice with Worked Solutions</span></h1>
              <p class="prep-sub">${esc(l.blurb)}</p>
              ${INTRO_LINE}
              <div class="prep-meta-strip">
                <div class="m"><span class="k">Exercises</span><span class="v">${l.exercises.length}</span></div>
                <div class="m"><span class="k">Format</span><span class="v">Prompt + hint</span></div>
              </div>
            </div>
          </section>
          <section class="section" style="padding-top:24px">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">${l.exercises.length} exercises</h2>
              <p class="section-sub reveal">Try each one before reading the hint. If you finish without using the hint, move on; if the hint is not enough, work the neighbouring DSA pattern.</p>
              <div class="qa">
${l.exercises
  .map(
    (e, i) => `                <div class="card qa-item reveal">
                  <div class="qa-q"><span class="qn">${String(i + 1).padStart(2, '0')}</span><span>${esc(e.title)}</span></div>
                  <div class="qa-answer"><span class="lbl">Task</span>${esc(e.prompt)}</div>
                  <div class="qa-hint"><span class="lbl">Hint</span>${esc(e.hint)}</div>
                </div>`
  )
  .join('\n')}
              </div>
              <div class="nav-siblings reveal">
                <a href="/prep+/programming/" class="on">All languages</a>
${P.PREP_LANGS.filter((x) => x.id !== l.id)
  .map((x) => `                <a href="/prep+/programming/${x.id}/">${esc(x.name)}</a>`)
  .join('\n')}
              </div>
            </div>
          </section>
${ctaBand()}
        </div>`;

  return withAssets(page({ url, title, description: desc, graph, body, activeNav: 'prep' }), url);
}

/* ───────────────────────────────────────────────────────────────────────── *
 *  DSA, index + set pages
 * ──────────────────────────────────────────────────────────────────────── */
function dsaIndex() {
  const url = '/prep+/dsa/';
  const title = 'DSA — Practice with Worked Solutions | TCC Prep+';
  const desc =
    'Original TCC DSA practice by pattern: arrays and hashing, two pointers and sliding window, trees and graphs, and dynamic programming with worked explanations.';

  const total = P.PREP_DSA.reduce((n, s) => n + s.problems.length, 0);

  const graph = webPage(url, title, desc, [
    breadcrumb(url, [
      { name: 'Home', href: '/' },
      { name: 'Prep+', href: '/prep+/' },
      { name: 'DSA', href: url },
    ]),
    {
      '@type': 'ItemList',
      name: 'DSA patterns',
      numberOfItems: P.PREP_DSA.length,
      itemListElement: P.PREP_DSA.map((s, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: s.name,
        url: BASE + `/prep+/dsa/${s.id}/`,
      })),
    },
  ]);

  const body = `        <div class="content-wrap">
          <nav class="prep-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">/</span><a href="/prep+/">Prep+</a><span class="sep">/</span><span>DSA</span></nav>
          <section class="prep-hero">
            <div class="grid-bg" aria-hidden="true"></div>
            <div class="prep-hero-in reveal">
              <h1 class="prep-h1">DSA <span class="accent">— Practice with Worked Solutions</span></h1>
              <p class="prep-sub">${total} problems sequenced so each pattern builds on the last. Every problem names the pattern, states the approach and gives you the complexity — the way a strong interview answer is structured.</p>
              ${INTRO_LINE}
              <div class="prep-ctas">
                <a class="btn" href="/prep+/dsa/arrays-hashing/">Start at the foundation</a>
                <a class="btn btn-ghost" href="/prep+/mcq/">Technical MCQs</a>
              </div>
            </div>
          </section>
          <section class="section" style="padding-top:24px">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">Patterns</h2>
              <div class="prep-grid">
${P.PREP_DSA.map(
  (s) => `                <a class="prep-card card reveal" href="/prep+/dsa/${s.id}/">
                  <span class="pc-eyebrow">${s.problems.length} problems</span>
                  <span class="pc-title">${esc(s.name)}</span>
                  <span class="pc-desc">${esc(s.blurb)}</span>
                  <span class="pc-meta">Practise →</span>
                </a>`
).join('\n')}
              </div>
            </div>
          </section>
${ctaBand()}
        </div>`;

  return withAssets(page({ url, title, description: desc, graph, body, activeNav: 'prep' }), url);
}

function dsaSetPage(s) {
  const url = `/prep+/dsa/${s.id}/`;
  const title = `${s.name} — Practice with Worked Solutions | TCC Prep+`;
  const desc = `${s.blurb} ${s.problems.length} problems with the pattern, approach and complexity. Original DSA practice from TCC Prep+.`;

  const graph = webPage(url, title, desc, [
    breadcrumb(url, [
      { name: 'Home', href: '/' },
      { name: 'Prep+', href: '/prep+/' },
      { name: 'DSA', href: '/prep+/dsa/' },
      { name: s.name, href: url },
    ]),
    {
      '@type': 'ItemList',
      name: `${s.name} problems`,
      numberOfItems: s.problems.length,
      itemListElement: s.problems.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: p.title,
      })),
    },
  ]);

  const diffClass = (d) => (d === 'Easy' ? 'easy' : d === 'Hard' ? 'hard' : 'med');

  const body = `        <div class="content-wrap">
          <nav class="prep-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">/</span><a href="/prep+/">Prep+</a><span class="sep">/</span><a href="/prep+/dsa/">DSA</a><span class="sep">/</span><span>${esc(s.name)}</span></nav>
          <section class="prep-hero">
            <div class="grid-bg" aria-hidden="true"></div>
            <div class="prep-hero-in reveal">
              <div class="prep-pill">DSA Pattern</div>
              <h1 class="prep-h1">${esc(s.name)} <span class="accent">— Practice with Worked Solutions</span></h1>
              <p class="prep-sub">${esc(s.blurb)}</p>
              ${INTRO_LINE}
              <div class="prep-meta-strip">
                <div class="m"><span class="k">Problems</span><span class="v">${s.problems.length}</span></div>
                <div class="m"><span class="k">Focus</span><span class="v">Pattern + approach</span></div>
              </div>
            </div>
          </section>
          <section class="section" style="padding-top:24px">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">${s.problems.length} problems</h2>
              <p class="section-sub reveal">Attempt each problem before reading the approach. In the interview, state the pattern and complexity out loud first — that is what earns the marks.</p>
              <div class="qa">
${s.problems
  .map(
    (p, i) => `                <div class="card qa-item reveal">
                  <div class="qa-q"><span class="qn">${String(i + 1).padStart(2, '0')}</span><span>${esc(p.title)}</span><span class="tag ${diffClass(p.difficulty)}">${esc(p.difficulty)}</span><span class="tag">${esc(p.tag)}</span></div>
                  <div class="qa-answer"><span class="lbl">Problem</span>${esc(p.prompt)}</div>
                  <div class="qa-explain"><strong>Approach.</strong> ${esc(p.approach)}</div>
                </div>`
  )
  .join('\n')}
              </div>
              <div class="nav-siblings reveal">
                <a href="/prep+/dsa/" class="on">All patterns</a>
${P.PREP_DSA.filter((x) => x.id !== s.id)
  .map((x) => `                <a href="/prep+/dsa/${x.id}/">${esc(x.name)}</a>`)
  .join('\n')}
              </div>
            </div>
          </section>
${ctaBand()}
        </div>`;

  return withAssets(page({ url, title, description: desc, graph, body, activeNav: 'prep' }), url);
}

/* ───────────────────────────────────────────────────────────────────────── *
 *  MCQ, index + set pages
 * ──────────────────────────────────────────────────────────────────────── */
function mcqIndex() {
  const url = '/prep+/mcq/';
  const title = 'Technical MCQs — Practice with Worked Solutions | TCC Prep+';
  const desc =
    'Original TCC technical MCQ practice: DBMS, operating systems, OOP and design, computer networks and AI fundamentals, with worked explanations for every answer.';

  const total = P.PREP_MCQ.reduce((n, s) => n + s.questions.length, 0);

  const graph = webPage(url, title, desc, [
    breadcrumb(url, [
      { name: 'Home', href: '/' },
      { name: 'Prep+', href: '/prep+/' },
      { name: 'Technical MCQs', href: url },
    ]),
    {
      '@type': 'ItemList',
      name: 'Technical MCQ sets',
      numberOfItems: P.PREP_MCQ.length,
      itemListElement: P.PREP_MCQ.map((s, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: s.name,
        url: BASE + `/prep+/mcq/${s.id}/`,
      })),
    },
  ]);

  const body = `        <div class="content-wrap">
          <nav class="prep-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">/</span><a href="/prep+/">Prep+</a><span class="sep">/</span><span>Technical MCQs</span></nav>
          <section class="prep-hero">
            <div class="grid-bg" aria-hidden="true"></div>
            <div class="prep-hero-in reveal">
              <h1 class="prep-h1">Technical MCQs <span class="accent">— Practice with Worked Solutions</span></h1>
              <p class="prep-sub">${total} concept questions across DBMS, operating systems, OOP and design, computer networks and AI fundamentals — the subjects service-company and product-company technical rounds keep returning to.</p>
              ${INTRO_LINE}
              <div class="prep-ctas">
                <a class="btn" href="/prep+/mcq/dbms/">Start with DBMS</a>
                <a class="btn btn-ghost" href="/prep+/mock-tests/technical-core/">Take the technical paper</a>
              </div>
            </div>
          </section>
          <section class="section" style="padding-top:24px">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">Subject sets</h2>
              <div class="prep-grid">
${P.PREP_MCQ.map(
  (s) => `                <a class="prep-card card reveal" href="/prep+/mcq/${s.id}/">
                  <span class="pc-eyebrow">${s.questions.length} questions</span>
                  <span class="pc-title">${esc(s.name)}</span>
                  <span class="pc-desc">${esc(s.blurb)}</span>
                  <span class="pc-meta">Practise →</span>
                </a>`
).join('\n')}
              </div>
            </div>
          </section>
${ctaBand()}
        </div>`;

  return withAssets(page({ url, title, description: desc, graph, body, activeNav: 'prep' }), url);
}

function mcqSetPage(s) {
  const url = `/prep+/mcq/${s.id}/`;
  const title = `${s.name} — Practice with Worked Solutions | TCC Prep+`;
  const desc = `${s.blurb} ${s.questions.length} multiple-choice questions, every answer explained. Original technical MCQ practice from TCC Prep+.`;

  const graph = webPage(url, title, desc, [
    breadcrumb(url, [
      { name: 'Home', href: '/' },
      { name: 'Prep+', href: '/prep+/' },
      { name: 'Technical MCQs', href: '/prep+/mcq/' },
      { name: s.name, href: url },
    ]),
    {
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: s.questions.map((q) => ({
        '@type': 'Question',
        name: q.q,
        acceptedAnswer: { '@type': 'Answer', text: `${q.options[q.answer]}. ${q.explain}` },
      })),
    },
  ]);

  const body = `        <div class="content-wrap">
          <nav class="prep-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">/</span><a href="/prep+/">Prep+</a><span class="sep">/</span><a href="/prep+/mcq/">Technical MCQs</a><span class="sep">/</span><span>${esc(s.name)}</span></nav>
          <section class="prep-hero">
            <div class="grid-bg" aria-hidden="true"></div>
            <div class="prep-hero-in reveal">
              <div class="prep-pill">Technical MCQ</div>
              <h1 class="prep-h1">${esc(s.name)} <span class="accent">— Practice with Worked Solutions</span></h1>
              <p class="prep-sub">${esc(s.blurb)}</p>
              ${INTRO_LINE}
              <div class="prep-meta-strip">
                <div class="m"><span class="k">Questions</span><span class="v">${s.questions.length}</span></div>
                <div class="m"><span class="k">Format</span><span class="v">MCQ + explanation</span></div>
              </div>
            </div>
          </section>
          <section class="section" style="padding-top:24px">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">${s.questions.length} questions</h2>
              <p class="section-sub reveal">Answer each one before scrolling to the solution. The explanation names the mechanism, not just the choice.</p>
              <div class="qa">
${s.questions
  .map(
    (q, qi) => `                <div class="card qa-item reveal">
                  <div class="qa-q"><span class="qn">${String(qi + 1).padStart(2, '0')}</span><span>${esc(q.q)}</span></div>
                  <ol class="qa-opts">
${q.options
  .map(
    (o, oi) =>
      `                    <li class="${oi === q.answer ? 'correct' : ''}"><span class="ol">${'ABCD'[oi]}.</span>${esc(o)}</li>`
  )
  .join('\n')}
                  </ol>
                  <div class="qa-explain"><strong>Answer.</strong> ${esc(q.explain)}</div>
                </div>`
  )
  .join('\n')}
              </div>
              <div class="nav-siblings reveal">
                <a href="/prep+/mcq/" class="on">All sets</a>
${P.PREP_MCQ.filter((x) => x.id !== s.id)
  .map((x) => `                <a href="/prep+/mcq/${x.id}/">${esc(x.name)}</a>`)
  .join('\n')}
              </div>
            </div>
          </section>
${ctaBand()}
        </div>`;

  return withAssets(page({ url, title, description: desc, graph, body, activeNav: 'prep' }), url);
}

/* ───────────────────────────────────────────────────────────────────────── *
 *  COMPANIES, index (name tiles) + pattern pages
 * ──────────────────────────────────────────────────────────────────────── */
function companiesIndex() {
  const url = '/prep+/companies/';
  const title = 'Company Paper Practice, TCS, Infosys, Amazon & More | TCC Prep+';
  const desc =
    'Pick a company, read its hiring structure, then sit a year-wise practice paper against the clock: aptitude, reasoning, verbal and coding sections, auto-scored with a full review. From TCC Prep+.';

  const graph = webPage(url, title, desc, [
    breadcrumb(url, [
      { name: 'Home', href: '/' },
      { name: 'Prep+', href: '/prep+/' },
      { name: 'Company Papers', href: url },
    ]),
    {
      '@type': 'ItemList',
      name: 'Company exam patterns',
      numberOfItems: P.PREP_COMPANIES.length,
      itemListElement: P.PREP_COMPANIES.map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.name,
        url: BASE + `/prep+/companies/${c.id}/`,
      })),
    },
  ]);

  const body = `        <div class="content-wrap">
          <nav class="prep-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">/</span><a href="/prep+/">Prep+</a><span class="sep">/</span><span>Company Papers</span></nav>
          <section class="prep-hero">
            <div class="grid-bg" aria-hidden="true"></div>
            <div class="prep-hero-in reveal">
              <h1 class="prep-h1">Pick a company. <span class="accent">Sit its paper.</span></h1>
              <p class="prep-sub">Every employer weights its rounds differently. Choose a company to see its hiring structure, then open a year-wise paper and take it against the clock — auto-scored, with a full review of every answer.</p>
              <div class="prep-ctas">
                <a class="btn" href="/prep+/companies/tcs/2026/">Sit the TCS 2026 practice edition</a>
                <a class="btn btn-ghost" href="/prep+/mock-tests/">Browse all mock tests</a>
              </div>
            </div>
          </section>
          <section class="section" style="padding-top:24px">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">Choose your company</h2>
              <p class="section-sub reveal">Each card opens the company&rsquo;s practice rounds and TCC editions. Company marks identify employers only; TCC is unaffiliated and no endorsement is implied.</p>
              <div class="logo-grid">
${P.PREP_COMPANIES.map((c) => {
  const plan = PAPERS.COMPANY_PAPERS[c.id];
  const years = plan ? plan.years : [];
  return `                <a class="logo-card reveal" href="/prep+/companies/${c.id}/">
                  ${logoMark(c.id, c.name)}
                  <span class="logo-name">${esc(c.name)}</span>
                  <span class="logo-meta"><span class="lm">${esc(c.sector)}</span><span class="lm">${years.length} ${years.length === 1 ? 'paper' : 'papers'}</span></span>
                  <span class="go">Open pattern &amp; papers &rarr;</span>
                </a>`;
}).join('\n')}
              </div>
              <div class="disclaimer">These are unaffiliated study guides. Company hiring tests are not public documents, so the papers here are original TCC questions written to each employer&rsquo;s publicly described pattern — not transcribed company material. No company logo or trademark is used. Patterns change at any time; always confirm details with the employer.</div>
            </div>
          </section>
          <section class="section band">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">Official past papers</h2>
              <p class="section-sub reveal">Private employers do not publish their hiring tests, but government recruitment bodies do publish their own past papers publicly. If you are preparing for a public-sector exam alongside campus placements, start from the source.</p>
              <div class="ref-list">
${PAPERS.REFERENCE_PAPERS.map(
  (r) => `                <div class="ref-item reveal">
                  <div class="rb">${esc(r.body)}</div>
                  <div class="rw">${esc(r.what)}</div>
                  <div class="rn">${esc(r.note)} <a href="${esc(r.url)}" target="_blank" rel="noopener nofollow">Open official source &rarr;</a></div>
                </div>`
).join('\n')}
              </div>
            </div>
          </section>
${ctaBand()}
        </div>`;

  return withAssets(page({ url, title, description: desc, graph, body, activeNav: 'prep' }), url);
}

function companyPage(c) {
  const url = `/prep+/companies/${c.id}/`;
  const title = `${c.name} Exam Pattern & Hiring Rounds | TCC Prep+`;
  const desc = `${c.name} hiring pattern: rounds, duration, eligibility and focus topics. ${c.focus}`.slice(0, 300);

  const graph = webPage(url, title, desc, [
    breadcrumb(url, [
      { name: 'Home', href: '/' },
      { name: 'Prep+', href: '/prep+/' },
      { name: 'Company Papers', href: '/prep+/companies/' },
      { name: c.name, href: url },
    ]),
    {
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: [
        {
          '@type': 'Question',
          name: `What is the ${c.name} exam pattern?`,
          acceptedAnswer: {
            '@type': 'Answer',
            text: `${c.name} typically runs these rounds: ${c.rounds.join(', ')}. ${c.duration}.`,
          },
        },
        {
          '@type': 'Question',
          name: `What topics should I focus on for ${c.name}?`,
          acceptedAnswer: {
            '@type': 'Answer',
            text: `${c.focus} The highest-weight topics are ${c.topics.join(', ')}.`,
          },
        },
        {
          '@type': 'Question',
          name: `What is the eligibility for ${c.name}?`,
          acceptedAnswer: { '@type': 'Answer', text: c.eligibility },
        },
      ],
    },
  ]);

  const body = `        <div class="content-wrap">
          <nav class="prep-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">/</span><a href="/prep+/">Prep+</a><span class="sep">/</span><a href="/prep+/companies/">Company Papers</a><span class="sep">/</span><span>${esc(c.name)}</span></nav>
          <section class="prep-hero">
            <div class="grid-bg" aria-hidden="true"></div>
            <div class="prep-hero-in reveal">
              <div class="prep-pill">${esc(c.sector)}</div>
              ${logoMark(c.id, c.name)}
              <h1 class="prep-h1">${esc(c.name)} exam pattern</h1>
              <p class="prep-sub">${esc(c.focus)}</p>
            </div>
          </section>
          <section class="section" style="padding-top:24px">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">Rounds</h2>
              <ul class="rounds reveal">
${c.rounds.map((r, i) => `                <li><span class="rn">${String(i + 1).padStart(2, '0')}</span><span>${esc(r)}</span></li>`).join('\n')}
              </ul>
              <div class="fact-row">
                <div class="card fact reveal"><div class="fk">Duration</div><div class="fv">${esc(c.duration)}</div></div>
                <div class="card fact reveal"><div class="fk">Eligibility</div><div class="fv">${esc(c.eligibility)}</div></div>
              </div>
            </div>
          </section>
          <section class="section band">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">Where the marks are</h2>
              <p class="section-sub reveal">${esc(c.focus)}</p>
              <h3 class="reveal" style="font-size:18px;font-weight:700;margin-top:30px;color:#fff">High-weight topics</h3>
              <div class="nav-siblings reveal">
${c.topics.map((t) => `                <span class="tag high" style="padding:9px 16px">${esc(t)}</span>`).join('\n')}
              </div>
              <div class="qa-explain" style="margin-top:34px"><strong>Tip.</strong> ${esc(c.tip)}</div>
            </div>
          </section>
          <section class="section">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">Year-wise practice papers</h2>
              <p class="section-sub reveal">Each paper follows ${esc(c.name)}&rsquo;s section split and is scored in your browser. Papers differ year to year, so you can sit several without repeating the same questions.</p>
              <div class="year-row">
${(() => {
  const papers = companyPapers(c.id);
  if (!papers.length) {
    return `                <div class="year-card reveal"><span class="yc-info"><span class="t">Papers coming soon</span><span class="s">No timed paper is published for ${esc(c.name)} yet.</span></span><a class="yc-go" href="/prep+/mock-tests/">Try a general paper</a></div>`;
  }
  return papers
    .map(
      (p) => `                <a class="year-card reveal" href="/prep+/companies/${c.id}/${p.year}/">
                  <span class="yc-y">${p.year}</span>
                  <span class="yc-info">
                    <span class="t">${p.total} questions &middot; ${p.minutes} minutes</span>
                    <span class="s">${p.sections.map((s) => s.name + ' (' + s.questions.length + ')').join(' · ')}</span>
                  </span>
                  <span class="yc-go">Start paper</span>
                </a>`
    )
    .join('\n');
})()}
              </div>
              <div class="disclaimer">These papers are original TCC questions written to ${esc(c.name)}&rsquo;s publicly described pattern. They are not transcribed from ${esc(c.name)} test material and are not endorsed by ${esc(c.name)}.</div>
            </div>
          </section>
          <section class="section">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">Prepare the topics</h2>
              <div class="nav-siblings reveal">
                <a href="/prep+/aptitude/">Aptitude topics</a>
${c.topics
  .filter((t) => P.PREP_TOPICS.some((x) => x.name === t))
  .map((t) => {
    const tp = P.PREP_TOPICS.find((x) => x.name === t);
    return `                <a href="/prep+/aptitude/${tp.id}/">${esc(tp.name)}</a>`;
  })
  .join('\n')}
                <a href="/prep+/mock-tests/">Mock tests</a>
              </div>
              <div class="disclaimer">This page describes publicly known hiring structures for study purposes. It is not affiliated with, endorsed by, or sponsored by ${esc(c.name)}. Patterns change — confirm details with the employer.</div>
            </div>
          </section>
${ctaBand()}
        </div>`;

  return withAssets(page({ url, title, description: desc, graph, body, activeNav: 'prep' }), url);
}

/* ───────────────────────────────────────────────────────────────────────── *
 *  COMPANY YEAR PAPER, timed, section-wise test player
 * ──────────────────────────────────────────────────────────────────────── */
function companyPaperPage(paper) {
  const c = P.PREP_COMPANIES.find((x) => x.id === paper.companyId);
  const url = `/prep+/companies/${paper.companyId}/${paper.year}/`;
  const title = `${c.name} ${paper.year} Practice Paper — ${paper.total} Questions, ${paper.minutes} Min | TCC Prep+`;
  const desc = `Sit a ${c.name}-pattern paper for ${paper.year}: ${paper.total} questions across ${paper.sections.map((s) => s.name).join(', ')}, timed at ${paper.minutes} minutes and auto-scored with a full answer review.`;
  const papers = companyPapers(paper.companyId);

  // Flatten sections into a single ordered question list, tagged with section.
  const data = [];
  paper.sections.forEach((s) => {
    s.questions.forEach((q) => {
      data.push({ s: s.name, q: q.q, o: q.options, a: q.answer, e: q.explain });
    });
  });

  const graph = webPage(url, title, desc, [
    breadcrumb(url, [
      { name: 'Home', href: '/' },
      { name: 'Prep+', href: '/prep+/' },
      { name: 'Company Papers', href: '/prep+/companies/' },
      { name: c.name, href: `/prep+/companies/${c.id}/` },
      { name: `${paper.year} paper`, href: url },
    ]),
    {
      '@type': 'Quiz',
      name: `${c.name} ${paper.year} practice paper`,
      about: paper.sections.map((s) => s.name).join(', '),
      educationalLevel: 'Professional',
      numberOfQuestions: data.length,
      timeRequired: `PT${paper.minutes}M`,
      isAccessibleForFree: true,
      provider: { '@type': 'Organization', name: 'The Coding Company', url: BASE },
    },
  ]);

  const body = `        <div class="content-wrap">
          <nav class="prep-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">/</span><a href="/prep+/">Prep+</a><span class="sep">/</span><a href="/prep+/companies/">Company Papers</a><span class="sep">/</span><a href="/prep+/companies/${c.id}/">${esc(c.name)}</a><span class="sep">/</span><span>${paper.year}</span></nav>
          <section class="prep-hero">
            <div class="grid-bg" aria-hidden="true"></div>
            <div class="prep-hero-in reveal">
              <div class="prep-pill">${esc(c.name)} &middot; ${paper.year} pattern</div>
              <h1 class="prep-h1">${esc(c.name)} ${paper.year} paper</h1>
              <p class="prep-sub">${paper.total} questions across ${paper.sections.map((s) => esc(s.name)).join(', ')} — the same section split ${esc(c.name)} uses, timed at ${paper.minutes} minutes and scored in your browser.</p>
              <div class="prep-meta-strip">
                <div class="m"><span class="k">Time</span><span class="v">${paper.minutes} min</span></div>
                <div class="m"><span class="k">Questions</span><span class="v">${data.length}</span></div>
                <div class="m"><span class="k">Sections</span><span class="v">${paper.sections.length}</span></div>
              </div>
              <div class="prep-ctas">
                <a class="btn" href="#mt">Go to the paper</a>
                <a class="btn btn-ghost" href="/prep+/companies/${c.id}/">${esc(c.name)} exam pattern</a>
              </div>
            </div>
          </section>
          <section class="section" style="padding-top:24px">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">Paper structure</h2>
              <p class="section-sub reveal">This is the section breakdown you will sit. The timer covers the whole paper.</p>
              <table class="pd-table reveal">
                <thead><tr><th>Section</th><th>Questions</th><th>Suggested time</th></tr></thead>
                <tbody>
${paper.sections.map((s) => `                  <tr><td>${esc(s.name)}</td><td>${s.questions.length}</td><td>${s.minutes} min</td></tr>`).join('\n')}
                  <tr><td><strong>Total</strong></td><td><strong>${data.length}</strong></td><td><strong>${paper.minutes} min</strong></td></tr>
                </tbody>
              </table>
            </div>
          </section>
          <section class="section" style="padding-top:8px">
            <div class="container mt-wrap" id="mt" data-minutes="${paper.minutes}">
              <div class="mt-bar">
                <span class="mt-timer" id="mt-clock">${String(paper.minutes).padStart(2, '0')}:00</span>
                <span class="mt-progress" id="mt-progress">Question 1 of ${data.length}</span>
                <button class="btn btn-sm" type="button" id="mt-start">Start paper</button>
              </div>
              <div id="mt-body"></div>
              <div class="mt-result card" id="mt-result" hidden></div>
              <p class="mt-note">Scored in your browser with a per-question review. No account needed. Refreshing restarts the paper.</p>
            </div>
          </section>
          <section class="section">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">Other years</h2>
              <div class="nav-siblings reveal">
                <a href="/prep+/companies/${c.id}/" class="on">${esc(c.name)} pattern</a>
${papers
  .filter((p) => p.year !== paper.year)
  .map((p) => `                <a href="/prep+/companies/${c.id}/${p.year}/">${p.year} paper (${p.total}q)</a>`)
  .join('\n')}
                <a href="/prep+/companies/">All companies</a>
              </div>
              <div class="disclaimer">Original TCC questions written to ${esc(c.name)}&rsquo;s publicly described pattern. Not transcribed company material. Unaffiliated with ${esc(c.name)}; no logo or trademark used.</div>
            </div>
          </section>
${ctaBand()}
        </div>`;

  const extraScript = `    <script>
      (function () {
        var QUESTIONS = ${JSON.stringify(data)};
        var root = document.getElementById('mt');
        if (!root || !QUESTIONS.length) return;
        var MINUTES = parseInt(root.getAttribute('data-minutes'), 10) || 30;
        var clock = document.getElementById('mt-clock');
        var progress = document.getElementById('mt-progress');
        var body = document.getElementById('mt-body');
        var resultEl = document.getElementById('mt-result');
        var startBtn = document.getElementById('mt-start');

        var idx = 0;
        var answers = new Array(QUESTIONS.length).fill(null);
        var started = false;
        var remaining = MINUTES * 60;
        var timer = null;

        function fmt(s) {
          var m = Math.floor(s / 60), x = s % 60;
          return (m < 10 ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x;
        }
        function esc(s) {
          return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        }

        function renderQuestion() {
          var q = QUESTIONS[idx];
          progress.textContent = 'Q' + (idx + 1) + '/' + QUESTIONS.length + ' · ' + q.s;
          var html = '<div class="card mt-q"><div class="qa-q"><span class="qn">' +
            String(idx + 1).padStart(2, '0') + '</span><span>' + esc(q.q) + '</span><span class="tag easy" style="white-space:nowrap">' + esc(q.s) + '</span></div><ul class="mt-opts">';
          q.o.forEach(function (opt, oi) {
            var sel = answers[idx] === oi ? ' checked' : '';
            html += '<li class="mt-opt"><label style="display:flex;gap:12px;align-items:center;width:100%;cursor:pointer">' +
              '<input type="radio" name="mt-opt" value="' + oi + '"' + sel + ' /><span class="ok">' +
              esc(String.fromCharCode(65 + oi)) + '. ' + esc(opt) + '</span></label></li>';
          });
          html += '</ul><div class="mt-actions">' +
            '<button class="btn btn-ghost btn-sm" type="button" id="mt-prev"' + (idx === 0 ? ' disabled' : '') + '>Previous</button>' +
            '<button class="btn btn-sm" type="button" id="mt-next">' + (idx === QUESTIONS.length - 1 ? 'Review &amp; submit' : 'Next') + '</button>' +
            '</div></div>';
          body.innerHTML = html;
          body.querySelectorAll('input[name="mt-opt"]').forEach(function (r) {
            r.addEventListener('change', function () { answers[idx] = parseInt(r.value, 10); });
          });
          var prev = document.getElementById('mt-prev');
          var next = document.getElementById('mt-next');
          if (prev) prev.addEventListener('click', function () { if (idx > 0) { idx--; renderQuestion(); } });
          next.addEventListener('click', function () {
            if (idx < QUESTIONS.length - 1) { idx++; renderQuestion(); }
            else { finish(false); }
          });
        }

        function tick() {
          remaining--;
          if (remaining <= 0) { remaining = 0; clock.textContent = fmt(0); finish(true); return; }
          clock.textContent = fmt(remaining);
        }

        function finish(expired) {
          if (timer) clearInterval(timer);
          started = false;
          body.innerHTML = '';
          startBtn.hidden = true;
          var correct = 0;
          var bySection = {};
          var review = '';
          QUESTIONS.forEach(function (q, i) {
            var ok = answers[i] === q.a;
            if (ok) correct++;
            if (!bySection[q.s]) bySection[q.s] = { c: 0, t: 0 };
            bySection[q.s].t++;
            if (ok) bySection[q.s].c++;
            var opts = q.o.map(function (opt, oi) {
              var cls = oi === q.a ? ' correct' : (answers[i] === oi ? ' wrong' : '');
              return '<li style="list-style:none"><span class="' + cls + '" style="display:block;padding:8px 12px;border:1px solid rgba(255,255,255,0.08);border-radius:10px">' +
                String.fromCharCode(65 + oi) + '. ' + esc(opt) + (oi === q.a ? '  ✓' : '') + '</span></li>';
            }).join('');
            review += '<div class="card qa-item"><div class="qa-q"><span class="qn">' +
              String(i + 1).padStart(2, '0') + '</span><span>' + esc(q.q) + '</span>' +
              (ok ? '<span class="tag easy">Correct</span>' : '<span class="tag hard">Missed</span>') +
              '</div><ul style="margin-top:12px;display:grid;gap:6px">' + opts +
              '</ul><div class="qa-explain"><strong>Why.</strong> ' + esc(q.e) + '</div></div>';
          });
          var pct = Math.round((correct / QUESTIONS.length) * 100);
          var sectionRows = Object.keys(bySection).map(function (k) {
            return '<tr><td>' + esc(k) + '</td><td>' + bySection[k].c + ' / ' + bySection[k].t + '</td></tr>';
          }).join('');
          resultEl.hidden = false;
          resultEl.innerHTML = '<div class="mt-score">' + correct + ' / ' + QUESTIONS.length + '</div>' +
            '<p style="color:rgba(255,255,255,0.66);margin-top:10px">' + pct + '% · ' + esc('${c.name}') + ' ${paper.year} pattern' +
            (expired ? ' · time expired' : '') + '. Section split below, then every answer is reviewed.</p>' +
            '<table class="pd-table"><thead><tr><th>Section</th><th>Score</th></tr></thead><tbody>' + sectionRows + '</tbody></table>' +
            '<div class="mt-review">' + review + '</div>' +
            '<div class="mt-actions"><button class="btn btn-sm" type="button" id="mt-again">Retake paper</button>' +
            '<a class="btn btn-ghost btn-sm" href="/prep+/companies/${c.id}/">Back to ${esc(c.name)}</a></div>';
          var again = document.getElementById('mt-again');
          again.addEventListener('click', function () { location.reload(); });
          resultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        startBtn.addEventListener('click', function () {
          if (started) return;
          started = true;
          startBtn.hidden = true;
          idx = 0;
          answers = new Array(QUESTIONS.length).fill(null);
          remaining = MINUTES * 60;
          clock.textContent = fmt(remaining);
          renderQuestion();
          timer = setInterval(tick, 1000);
        });
      })();
    </script>`;

  return withAssets(
    page({ url, title, description: desc, graph, body, extraScript, activeNav: 'prep' }),
    url
  );
}
function interviewIndex() {
  const url = '/prep+/interview/';
  const title = 'Interview Questions — Practice with Worked Solutions | TCC Prep+';
  const desc =
    'Original TCC interview question banks with worked answer guidance for HR and behavioural, AI and data roles, and software engineering questions.';

  const total = P.PREP_INTERVIEW.reduce((n, b) => n + b.questions.length, 0);

  const graph = webPage(url, title, desc, [
    breadcrumb(url, [
      { name: 'Home', href: '/' },
      { name: 'Prep+', href: '/prep+/' },
      { name: 'Interview Questions', href: url },
    ]),
    {
      '@type': 'ItemList',
      name: 'Interview question banks',
      numberOfItems: P.PREP_INTERVIEW.length,
      itemListElement: P.PREP_INTERVIEW.map((b, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: b.name,
        url: BASE + `/prep+/interview/${b.id}/`,
      })),
    },
  ]);

  const body = `        <div class="content-wrap">
          <nav class="prep-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">/</span><a href="/prep+/">Prep+</a><span class="sep">/</span><span>Interview</span></nav>
          <section class="prep-hero">
            <div class="grid-bg" aria-hidden="true"></div>
            <div class="prep-hero-in reveal">
              <h1 class="prep-h1">Interview Questions <span class="accent">— Practice with Worked Solutions</span></h1>
              <p class="prep-sub">${total} interview questions with guidance on how to build the answer — what to include, what to leave out and the trap that makes each one fail.</p>
              ${INTRO_LINE}
              <div class="prep-ctas">
                <a class="btn" href="/prep+/interview/hr/">Start with HR &amp; behavioural</a>
                <a class="btn btn-ghost" href="/prep+/companies/">Company patterns</a>
              </div>
            </div>
          </section>
          <section class="section" style="padding-top:24px">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">Question banks</h2>
              <div class="prep-grid">
${P.PREP_INTERVIEW.map(
  (b) => `                <a class="prep-card card reveal" href="/prep+/interview/${b.id}/">
                  <span class="pc-eyebrow">${b.questions.length} questions</span>
                  <span class="pc-title">${esc(b.name)}</span>
                  <span class="pc-desc">${esc(b.blurb)}</span>
                  <span class="pc-meta">Practise →</span>
                </a>`
).join('\n')}
              </div>
            </div>
          </section>
${ctaBand()}
        </div>`;

  return withAssets(page({ url, title, description: desc, graph, body, activeNav: 'prep' }), url);
}

function interviewBankPage(b) {
  const url = `/prep+/interview/${b.id}/`;
  const title = `${b.name} — Practice with Worked Solutions | TCC Prep+`;
  const desc = `${b.blurb} ${b.questions.length} questions with worked answer guidance. Original interview practice from TCC Prep+.`;

  const graph = webPage(url, title, desc, [
    breadcrumb(url, [
      { name: 'Home', href: '/' },
      { name: 'Prep+', href: '/prep+/' },
      { name: 'Interview Questions', href: '/prep+/interview/' },
      { name: b.name, href: url },
    ]),
    {
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: b.questions.map((q) => ({
        '@type': 'Question',
        name: q.q,
        acceptedAnswer: { '@type': 'Answer', text: q.guidance },
      })),
    },
  ]);

  const body = `        <div class="content-wrap">
          <nav class="prep-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">/</span><a href="/prep+/">Prep+</a><span class="sep">/</span><a href="/prep+/interview/">Interview</a><span class="sep">/</span><span>${esc(b.name)}</span></nav>
          <section class="prep-hero">
            <div class="grid-bg" aria-hidden="true"></div>
            <div class="prep-hero-in reveal">
              <div class="prep-pill">Interview bank</div>
              <h1 class="prep-h1">${esc(b.name)} <span class="accent">— Practice with Worked Solutions</span></h1>
              <p class="prep-sub">${esc(b.blurb)}</p>
              ${INTRO_LINE}
              <div class="prep-meta-strip">
                <div class="m"><span class="k">Questions</span><span class="v">${b.questions.length}</span></div>
                <div class="m"><span class="k">Format</span><span class="v">Question + guidance</span></div>
              </div>
            </div>
          </section>
          <section class="section" style="padding-top:24px">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">${b.questions.length} questions</h2>
              <p class="section-sub reveal">Say your answer out loud before reading the guidance. Reading silently is how you end up fluent in your head and stuck in the room.</p>
              <div class="qa">
${b.questions
  .map(
    (q, i) => `                <div class="card qa-item reveal">
                  <div class="qa-q"><span class="qn">${String(i + 1).padStart(2, '0')}</span><span>${esc(q.q)}</span></div>
                  <div class="qa-answer"><span class="lbl">How to answer</span>${esc(q.guidance)}</div>
                </div>`
  )
  .join('\n')}
              </div>
              <div class="nav-siblings reveal">
                <a href="/prep+/interview/" class="on">All banks</a>
${P.PREP_INTERVIEW.filter((x) => x.id !== b.id)
  .map((x) => `                <a href="/prep+/interview/${x.id}/">${esc(x.name)}</a>`)
  .join('\n')}
              </div>
            </div>
          </section>
${ctaBand()}
        </div>`;

  return withAssets(page({ url, title, description: desc, graph, body, activeNav: 'prep' }), url);
}

/* ───────────────────────────────────────────────────────────────────────── *
 *  MOCK TESTS, index + timed test player
 * ──────────────────────────────────────────────────────────────────────── */
function mockPool(kind) {
  const mcqPool = P.PREP_MCQ.flatMap((s) => s.questions);
  const byGroup = (g) => P.PREP_TOPICS.filter((t) => t.group === g).flatMap((t) => t.questions);
  switch (kind) {
    case 'AUTO_APTITUDE':
      return [...byGroup('quantitative'), ...byGroup('data')];
    case 'AUTO_LOGICAL':
      return [...byGroup('logical'), ...byGroup('verbal')];
    case 'AUTO_MCQ':
      return mcqPool.filter((q) => !q.q.match(/\btransformer|regularisation|precision\b/i));
    case 'AUTO_AI':
      return P.PREP_MCQ.find((s) => s.id === 'ai-ml').questions;
    default:
      return mcqPool;
  }
}

function mockIndex() {
  const url = '/prep+/mock-tests/';
  const title = 'Mock Tests — Practice with Worked Solutions | TCC Prep+';
  const desc =
    'Original timed, auto-scored TCC mock tests: aptitude, reasoning, technical and AI fundamentals papers with a score and topic breakdown.';

  const graph = webPage(url, title, desc, [
    breadcrumb(url, [
      { name: 'Home', href: '/' },
      { name: 'Prep+', href: '/prep+/' },
      { name: 'Mock Tests', href: url },
    ]),
    {
      '@type': 'ItemList',
      name: 'Mock tests',
      numberOfItems: P.PREP_MOCK_TESTS.length,
      itemListElement: P.PREP_MOCK_TESTS.map((t, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: t.name,
        url: BASE + `/prep+/mock-tests/${t.id}/`,
      })),
    },
  ]);

  const body = `        <div class="content-wrap">
          <nav class="prep-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">/</span><a href="/prep+/">Prep+</a><span class="sep">/</span><span>Mock Tests</span></nav>
          <section class="prep-hero">
            <div class="grid-bg" aria-hidden="true"></div>
            <div class="prep-hero-in reveal">
              <h1 class="prep-h1">Mock Tests <span class="accent">— Practice with Worked Solutions</span></h1>
              <p class="prep-sub">Timed, auto-scored papers that mirror the sections real tests use. You get a score and a per-question review the moment you submit — no sign-up, no email gate.</p>
              ${INTRO_LINE}
              <div class="prep-ctas">
                <a class="btn" href="/prep+/mock-tests/aptitude-full/">Take the aptitude paper</a>
                <a class="btn btn-ghost" href="/prep+/aptitude/">Revise topics first</a>
              </div>
            </div>
          </section>
          <section class="section" style="padding-top:24px">
            <div class="container">
              <h2 class="section-title reveal" style="margin-bottom:10px">Available papers</h2>
              <div class="prep-grid">
${P.PREP_MOCK_TESTS.map(
  (t) => `                <a class="prep-card card reveal" href="/prep+/mock-tests/${t.id}/">
                  <span class="pc-eyebrow">${t.minutes} minutes · ${mockPool(t.questions).length} questions</span>
                  <span class="pc-title">${esc(t.name)}</span>
                  <span class="pc-desc">${esc(t.description)}</span>
                  <span class="pc-meta">Start test →</span>
                </a>`
).join('\n')}
              </div>
              <div class="disclaimer">Mock tests are original practice material written for TCC Prep+. They are not real exam papers and no third-party question text has been used.</div>
            </div>
          </section>
${ctaBand()}
        </div>`;

  return withAssets(page({ url, title, description: desc, graph, body, activeNav: 'prep' }), url);
}

function mockTestPage(t) {
  const url = `/prep+/mock-tests/${t.id}/`;
  const pool = mockPool(t.questions);
  const title = `${t.name} — Practice with Worked Solutions | TCC Prep+`;
  const desc = `${t.description} ${t.minutes} minutes, auto-scored with per-question review. Original timed practice from TCC Prep+.`;

  // Self-contained question data for the browser player.
  const data = pool.map((q) => ({
    q: q.q,
    o: q.options,
    a: q.answer,
    e: q.explain,
  }));

  const graph = webPage(url, title, desc, [
    breadcrumb(url, [
      { name: 'Home', href: '/' },
      { name: 'Prep+', href: '/prep+/' },
      { name: 'Mock Tests', href: '/prep+/mock-tests/' },
      { name: t.name, href: url },
    ]),
    {
      '@type': 'Quiz',
      name: t.name,
      about: t.sections.join(', '),
      educationalLevel: 'Professional',
      numberOfQuestions: data.length,
      timeRequired: `PT${t.minutes}M`,
      isAccessibleForFree: true,
      provider: { '@type': 'Organization', name: 'The Coding Company', url: BASE },
    },
  ]);

  const body = `        <div class="content-wrap">
          <nav class="prep-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">/</span><a href="/prep+/">Prep+</a><span class="sep">/</span><a href="/prep+/mock-tests/">Mock Tests</a><span class="sep">/</span><span>${esc(t.name)}</span></nav>
          <section class="prep-hero">
            <div class="grid-bg" aria-hidden="true"></div>
            <div class="prep-hero-in reveal">
              <div class="prep-pill">Timed mock test</div>
              <h1 class="prep-h1">${esc(t.name)} <span class="accent">— Practice with Worked Solutions</span></h1>
              <p class="prep-sub">${esc(t.description)}</p>
              ${INTRO_LINE}
              <div class="prep-meta-strip">
                <div class="m"><span class="k">Time</span><span class="v">${t.minutes} min</span></div>
                <div class="m"><span class="k">Questions</span><span class="v">${data.length}</span></div>
                <div class="m"><span class="k">Sections</span><span class="v">${esc(t.sections.join(' · '))}</span></div>
              </div>
            </div>
          </section>
          <section class="section" style="padding-top:8px">
            <div class="container mt-wrap" id="mt" data-minutes="${t.minutes}">
              <div class="mt-bar">
                <span class="mt-timer" id="mt-clock">${String(t.minutes).padStart(2, '0')}:00</span>
                <span class="mt-progress" id="mt-progress">Question 1 of ${data.length}</span>
                <button class="btn btn-sm" type="button" id="mt-start">Start test</button>
              </div>
              <div id="mt-body"></div>
              <div class="mt-result card" id="mt-result" hidden></div>
              <p class="mt-note">Your answers are scored in your browser. Nothing is sent anywhere and no account is needed. Refreshing the page restarts the test.</p>
            </div>
          </section>
          <section class="section">
            <div class="container">
              <div class="nav-siblings reveal">
                <a href="/prep+/mock-tests/" class="on">All papers</a>
${P.PREP_MOCK_TESTS.filter((x) => x.id !== t.id)
  .map((x) => `                <a href="/prep+/mock-tests/${x.id}/">${esc(x.name)}</a>`)
  .join('\n')}
              </div>
            </div>
          </section>
${ctaBand()}
        </div>`;

  const extraScript = `    <script>
      (function () {
        var QUESTIONS = ${JSON.stringify(data)};
        var root = document.getElementById('mt');
        if (!root || !QUESTIONS.length) return;
        var MINUTES = parseInt(root.getAttribute('data-minutes'), 10) || 15;
        var clock = document.getElementById('mt-clock');
        var progress = document.getElementById('mt-progress');
        var body = document.getElementById('mt-body');
        var resultEl = document.getElementById('mt-result');
        var startBtn = document.getElementById('mt-start');

        var idx = 0;
        var answers = new Array(QUESTIONS.length).fill(null);
        var started = false;
        var remaining = MINUTES * 60;
        var timer = null;

        function fmt(s) {
          var m = Math.floor(s / 60), x = s % 60;
          return (m < 10 ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x;
        }

        function esc(s) {
          return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        }

        function renderQuestion() {
          var q = QUESTIONS[idx];
          progress.textContent = 'Question ' + (idx + 1) + ' of ' + QUESTIONS.length;
          var html = '<div class="card mt-q"><div class="qa-q"><span class="qn">' +
            String(idx + 1).padStart(2, '0') + '</span><span>' + esc(q.q) + '</span></div><ul class="mt-opts">';
          q.o.forEach(function (opt, oi) {
            var sel = answers[idx] === oi ? ' checked' : '';
            html += '<li class="mt-opt"><label style="display:flex;gap:12px;align-items:center;width:100%;cursor:pointer">' +
              '<input type="radio" name="mt-opt" value="' + oi + '"' + sel + ' /><span class="ok">' +
              esc(String.fromCharCode(65 + oi)) + '. ' + esc(opt) + '</span></label></li>';
          });
          html += '</ul><div class="mt-actions">' +
            '<button class="btn btn-ghost btn-sm" type="button" id="mt-prev"' + (idx === 0 ? ' disabled' : '') + '>Previous</button>' +
            '<button class="btn btn-sm" type="button" id="mt-next">' + (idx === QUESTIONS.length - 1 ? 'Review &amp; submit' : 'Next') + '</button>' +
            '</div></div>';
          body.innerHTML = html;
          body.querySelectorAll('input[name="mt-opt"]').forEach(function (r) {
            r.addEventListener('change', function () { answers[idx] = parseInt(r.value, 10); });
          });
          var prev = document.getElementById('mt-prev');
          var next = document.getElementById('mt-next');
          if (prev) prev.addEventListener('click', function () { if (idx > 0) { idx--; renderQuestion(); } });
          next.addEventListener('click', function () {
            if (idx < QUESTIONS.length - 1) { idx++; renderQuestion(); }
            else { finish(false); }
          });
        }

        function tick() {
          remaining--;
          if (remaining <= 0) { remaining = 0; clock.textContent = fmt(0); finish(true); return; }
          clock.textContent = fmt(remaining);
        }

        function finish(expired) {
          if (timer) clearInterval(timer);
          started = false;
          body.innerHTML = '';
          startBtn.hidden = true;
          var correct = 0;
          var review = '';
          QUESTIONS.forEach(function (q, i) {
            var ok = answers[i] === q.a;
            if (ok) correct++;
            var opts = q.o.map(function (opt, oi) {
              var cls = oi === q.a ? ' correct' : (answers[i] === oi ? ' wrong' : '');
              return '<li class="qa-opts" style="list-style:none"><span class="' + cls + '" style="display:block;padding:8px 12px;border:1px solid rgba(255,255,255,0.08);border-radius:10px">' +
                String.fromCharCode(65 + oi) + '. ' + esc(opt) + (oi === q.a ? '  ✓' : '') + '</span></li>';
            }).join('');
            review += '<div class="card qa-item"><div class="qa-q"><span class="qn">' +
              String(i + 1).padStart(2, '0') + '</span><span>' + esc(q.q) + '</span>' +
              (ok ? '<span class="tag easy">Correct</span>' : '<span class="tag hard">Missed</span>') +
              '</div><ul style="margin-top:12px;display:grid;gap:6px">' + opts +
              '</ul><div class="qa-explain"><strong>Why.</strong> ' + esc(q.e) + '</div></div>';
          });
          var pct = Math.round((correct / QUESTIONS.length) * 100);
          resultEl.hidden = false;
          resultEl.innerHTML = '<div class="mt-score">' + correct + ' / ' + QUESTIONS.length + '</div>' +
            '<p style="color:rgba(255,255,255,0.6);margin-top:10px">' + pct + '%' +
            (expired ? ' · time expired' : '') + '. Review the misses below, then revise the matching topics on Prep+.</p>' +
            '<div class="mt-review">' + review + '</div>' +
            '<div class="mt-actions"><button class="btn btn-sm" type="button" id="mt-again">Retake test</button>' +
            '<a class="btn btn-ghost btn-sm" href="/prep+/aptitude/">Revise topics</a></div>';
          var again = document.getElementById('mt-again');
          again.addEventListener('click', function () { location.reload(); });
          resultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        startBtn.addEventListener('click', function () {
          if (started) return;
          started = true;
          startBtn.hidden = true;
          idx = 0;
          answers = new Array(QUESTIONS.length).fill(null);
          remaining = MINUTES * 60;
          clock.textContent = fmt(remaining);
          renderQuestion();
          timer = setInterval(tick, 1000);
        });
      })();
    </script>`;

  return withAssets(
    page({ url, title, description: desc, graph, body, extraScript, activeNav: 'prep' }),
    url
  );
}

/* ───────────────────────────────────────────────────────────────────────── *
 *  WRITE EVERYTHING
 * ──────────────────────────────────────────────────────────────────────── */
function write(url, html) {
  const dir = path.join(ROOT, url.replace(/^\/|\/$/g, ''));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  return url;
}

const written = [];
function buildAll() {
  written.push(write('/prep+/', hubPage()));
  written.push(write('/prep+/aptitude/', aptitudeIndex()));
  for (const t of P.PREP_TOPICS) written.push(write(`/prep+/aptitude/${t.id}/`, topicPage(t)));
  written.push(write('/prep+/programming/', programmingIndex()));
  for (const l of P.PREP_LANGS) written.push(write(`/prep+/programming/${l.id}/`, langPage(l)));
  written.push(write('/prep+/dsa/', dsaIndex()));
  for (const s of P.PREP_DSA) written.push(write(`/prep+/dsa/${s.id}/`, dsaSetPage(s)));
  written.push(write('/prep+/mcq/', mcqIndex()));
  for (const s of P.PREP_MCQ) written.push(write(`/prep+/mcq/${s.id}/`, mcqSetPage(s)));
  /* /prep+/companies/** is owned by the v2 multi-round generator
     (scripts/build-prep-pages-v2.js), it emits the full 71-company roster,
     each pattern page, and each year-wise multi-round paper. Delegating here
     keeps a single owner for the path so the two generators can never clobber
     each other, and the roster/pattern/paper pages always come from one place. */
  written.push(...require('./build-prep-pages-v2.js').buildAll());
  written.push(write('/prep+/interview/', interviewIndex()));
  for (const b of P.PREP_INTERVIEW) written.push(write(`/prep+/interview/${b.id}/`, interviewBankPage(b)));
  written.push(write('/prep+/mock-tests/', mockIndex()));
  for (const t of P.PREP_MOCK_TESTS) written.push(write(`/prep+/mock-tests/${t.id}/`, mockTestPage(t)));
  return written;
}

/* Expose the shared shell + helpers so the v2 company-paper generator can build
   pages on exactly the same chrome without duplicating it. */
module.exports = {
  ROOT,
  BASE,
  esc,
  escTxt,
  slug,
  relPrefix,
  page,
  withAssets,
  breadcrumb,
  webPage,
  ctaBand,
  logoMark,
  PREP_CSS,
  write,
  SHELL_STYLE
};

if (require.main === module) {
  const out = buildAll();
  console.log('Generated', out.length, 'Prep+ pages:');
  for (const u of out) console.log('  ', u);
}

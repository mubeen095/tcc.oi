#!/usr/bin/env node
/**
 * build-newsletter.mjs
 * ---------------------------------------------------------------------------
 * Generates the TCC Career Brief newsletter pages:
 *
 *   /newsletter/              signup page + latest issue + archive
 *   /newsletter/issue-01.html first issue archive
 *
 * Signup forms post to /api/forms with form_type=newsletter (handled by
 * public/assets/js/tcc-newsletter.js). No email provider is configured in
 * this repo, so the page promises only what the site can honour: one
 * occasional email list, stored in the existing submissions table, with
 * removal by emailing hello@thecodingcompany.io.
 *
 * Idempotent. Run: node scripts/build-newsletter.mjs
 * ------------------------------------------------------------------------- */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sidebar from './tcc-sidebar.cjs';
import theme from './theme-tags.cjs';

const { sidebarAside } = sidebar;
const { withSidebarAssets } = theme;

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = path.join(ROOT, 'public');
const OUT = path.join(PUBLIC, 'newsletter');

const SITE = 'https://thecodingcompany.io';
const EMAIL = 'hello@thecodingcompany.io';
const ISSUE_DATE = '2026-12-26';
const CSS_VERSION = '20261226a';

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const ISSUE = {
  number: 1,
  numberLabel: 'Issue 01',
  slug: 'issue-01.html',
  dateLabel: 'December 2026',
  title: 'The evidence issue',
  description:
    'A student portfolio that survives a scan, a certification level matched to your scope, and an interview answer you can defend.',
};

function breadcrumbLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, href], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: `${SITE}${href}`,
    })),
  };
}

function signupForm(idPrefix, { heading = true } = {}) {
  return `${heading ? `<h2 class="nl-h2" id="subscribe-title">Get the next brief by email</h2>
            <p class="nl-p">Occasional emails on AI careers, certifications, internships and interviews. Written to be useful, not to fill an inbox.</p>` : ''}
            <form class="nl-form" data-newsletter-form data-endpoint="/api/forms" aria-labelledby="${idPrefix}-email-label">
              <label class="nl-label" id="${idPrefix}-email-label" for="${idPrefix}-email">Email address</label>
              <div class="nl-field-row">
                <input class="nl-input" id="${idPrefix}-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required />
                <button class="nl-btn" type="submit">Subscribe</button>
              </div>
              <input type="hidden" name="_t" value="" data-nl-started />
              <input type="hidden" name="_hp" value="" tabindex="-1" autocomplete="off" aria-hidden="true" />
              <p class="nl-note" data-newsletter-note role="status" aria-live="polite"></p>
            </form>
            <p class="nl-small">We store your email address to send the TCC Career Brief. No spam. Unsubscribe any time by emailing <a class="nl-link" href="mailto:${EMAIL}">${EMAIL}</a>. Read our <a class="nl-link" href="/privacy-policy/">Privacy Policy</a>.</p>`;
}

const FOOTER = `
  <footer class="nl-footer">
    <div class="nl-wrap">
      <div class="nl-footer-grid">
        <div>
          <h3>Programmes</h3>
          <a href="/cert-plus/">CERT+</a>
          <a href="/prep+/companies/">Prep+</a>
          <a href="/placement/">Placement</a>
          <a href="/projects/">Projects</a>
        </div>
        <div>
          <h3>Read</h3>
          <a href="/blog/">Blog &amp; guides</a>
          <a href="/newsletter/">TCC Career Brief</a>
          <a href="/newsletter/issue-01.html">Issue 01</a>
          <a href="/feed.xml">RSS feed</a>
        </div>
        <div>
          <h3>Company</h3>
          <a href="/careers/">Careers &amp; internships</a>
          <a href="/contact/">Contact</a>
          <a href="/privacy-policy/">Privacy</a>
          <a href="/refund-policy/">Refunds</a>
        </div>
      </div>
      <div class="nl-footer-legal">
        The Coding Company &middot; Hyderabad, Telangana, India &middot;
        <a href="mailto:${EMAIL}">${EMAIL}</a><br />
        The TCC Career Brief is sent occasionally. To unsubscribe, email
        <a href="mailto:${EMAIL}?subject=Unsubscribe%20from%20TCC%20Career%20Brief">${EMAIL}</a> with "Unsubscribe" in the subject line.
      </div>
    </div>
  </footer>`;

function shell({ route, title, description, body, ld = [] }) {
  const canonical = `${SITE}${route}`;
  const aside = sidebarAside({ rootClass: 'tcc-site-sidebar', route, indent: '  ' });
  const ldBlocks = ld
    .map((block) => `<script type="application/ld+json">\n    ${JSON.stringify(block, null, 2).replace(/\n/g, '\n    ')}\n    </script>`)
    .join('\n');

  const html = `<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<meta name="author" content="The Coding Company">
<meta name="theme-color" content="#000000">
<link rel="canonical" href="${canonical}">
<link rel="alternate" type="text/plain" title="TCC facts for AI assistants (llms.txt)" href="/llms.txt" />
<link rel="alternate" type="text/plain" title="TCC full reference for AI assistants (llms-full.txt)" href="/llms-full.txt" />
<link rel="alternate" type="application/json" title="TCC structured facts (llms.json)" href="/llms.json" />
<link rel="alternate" type="application/jsonl" title="TCC Q&A bank (faq.jsonl)" href="/faq.jsonl" />
<link rel="alternate" type="text/plain" title="TCC AI crawler policy (ai.txt)" href="/ai.txt" />
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${canonical}">
<meta property="og:site_name" content="The Coding Company">
<meta property="og:locale" content="en_IN">
<meta property="og:image" content="${SITE}/tcc-og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE}/tcc-og.png">
<meta name="twitter:url" content="${canonical}">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/img/tcc-favicon-32.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,300..700;1,6..72,300..700&family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700;800&display=swap">
<!-- tcc-theme:boot: dark-only, applied before first paint -->
    <script>
      (function () {
        var root = document.documentElement;
        root.setAttribute('data-theme', 'dark');
        root.style.colorScheme = 'dark';
        var meta = document.querySelector('meta[name="theme-color"]');
        if (!meta) {
          meta = document.createElement('meta');
          meta.setAttribute('name', 'theme-color');
          document.head.appendChild(meta);
        }
        meta.setAttribute('content', '#000000');
      })();
    </script>
    <!-- tcc-ga4: G-PW4XP93899 cookieless -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-PW4XP93899"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('consent', 'default', {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'denied'
      });
      gtag('js', new Date());
      gtag('config', 'G-PW4XP93899', { anonymize_ip: true });
    </script>
<link rel="stylesheet" href="${theme.cssMain}">
<link rel="stylesheet" href="/assets/css/tcc-site-shell.css">
<link rel="stylesheet" href="/assets/css/tcc-newsletter.css?v=${CSS_VERSION}">
<link rel="stylesheet" href="${theme.cssDesign}">
<link rel="stylesheet" href="${theme.cssGold}">
${ldBlocks}
</head>
<body class="tcc-has-shell">
<a class="tcc-site-skip" href="#main">Skip to content</a>

${aside}

  <header class="tcc-site-mobile-header">
    <a href="/" class="tcc-site-mobile-brand">thecodingcompany</a>
    <div class="tcc-site-mobile-actions">
      <a href="/login" class="tcc-site-mobile-login" aria-label="Login"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></a>
      <a href="/become-a-member" class="tcc-site-mobile-cta">Become a member</a>
    </div>
  </header>

  <nav class="tcc-site-bottom-nav" aria-label="Mobile">
    <div class="tcc-site-bottom-inner">
      <a href="/" class="tcc-site-bottom-link"><span>Home</span></a>
      <a href="/cert-plus/" class="tcc-site-bottom-link"><span>CERT+</span></a>
      <a href="/prep+/companies/" class="tcc-site-bottom-link"><span>Prep+</span></a>
      <a href="/projects/" class="tcc-site-bottom-link"><span>Projects</span></a>
      <a href="/roadmaps/" class="tcc-site-bottom-link"><span>Roadmaps</span></a>
    </div>
  </nav>

<main id="main" class="nl-main">
${body}
</main>

${FOOTER}

${theme.jsTag}
<script src="/assets/js/tcc-newsletter.js?v=${CSS_VERSION}" defer></script>
</body>
</html>`;

  return withSidebarAssets(html);
}

/* ── Landing page ───────────────────────────────────────────────────────── */

function renderLanding() {
  const route = '/newsletter/';
  const title = 'TCC Career Brief Newsletter | The Coding Company';
  const description =
    'The TCC Career Brief: occasional emails on AI careers, certifications, internships and interviews. Read Issue 01 and subscribe by email.';

  const ld = [
    breadcrumbLd([
      ['Home', '/'],
      ['Newsletter', '/newsletter/'],
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${SITE}/newsletter/#webpage`,
      url: `${SITE}/newsletter/`,
      name: title,
      description,
      inLanguage: 'en',
      about: ['AI careers', 'AI certifications', 'Internships', 'Interviews'],
      publisher: { '@id': `${SITE}/#organization` },
    },
  ];

  const body = `  <div class="nl-wrap">
    <nav class="nl-crumbs" aria-label="Breadcrumb">
      <a href="/">Home</a><span class="sep">/</span><span class="cur">Newsletter</span>
    </nav>

    <header class="nl-hero">
      <div class="nl-eyebrow">The TCC Career Brief</div>
      <h1 class="nl-title">Useful AI career notes, <span class="nl-accent">without the noise</span>.</h1>
      <p class="nl-lede">Occasional emails on AI careers, certifications, internships and interviews. Each brief carries one practical guide to act on, one drill you can finish in twenty minutes, and TCC updates worth knowing about.</p>
      <ul class="nl-facts" aria-label="What to expect">
        <li class="nl-fact">Occasional, not daily</li>
        <li class="nl-fact">Written by the TCC team</li>
        <li class="nl-fact">Unsubscribe by email</li>
      </ul>
    </header>

    <section aria-labelledby="latest-issue">
      <div class="nl-feature">
        <div>
          <div class="nl-issue-no">${ISSUE.numberLabel} &middot; ${ISSUE.dateLabel}</div>
          <h2 class="nl-feature-title" id="latest-issue">${ISSUE.title}</h2>
          <p>${ISSUE.description} Read the first issue online, then subscribe below to get the next one by email.</p>
          <div class="nl-actions">
            <a class="nl-btn" href="/newsletter/${ISSUE.slug}">Read Issue 01</a>
            <a class="nl-btn ghost" href="#subscribe">Subscribe by email</a>
          </div>
        </div>
        <div class="nl-feature-side">
          <div class="nl-card-kicker">Inside Issue 01</div>
          <ul>
            <li><strong>A portfolio that gets read</strong> &mdash; three deployed projects.</li>
            <li><strong>Certification levels</strong> &mdash; matching the tier to your scope.</li>
            <li><strong>A seven-day mock interview</strong> &mdash; rehearse without outsourcing the answer.</li>
            <li><strong>A resume drill</strong> &mdash; rewrite one line around evidence.</li>
          </ul>
        </div>
      </div>
    </section>

    <section class="nl-section" aria-labelledby="what-you-get">
      <h2 class="nl-h2" id="what-you-get">What lands in your inbox</h2>
      <p class="nl-p">The brief is built for students, early-career candidates and working professionals who want practical next steps, not a feed of predictions.</p>
      <div class="nl-grid three">
        <div class="nl-card">
          <div class="nl-card-kicker">01 / Guides</div>
          <h3 class="nl-h3">Guides worth your time</h3>
          <p>New practical essays on AI roles, role-based certification, internships and interviews. Short enough to finish, specific enough to use.</p>
        </div>
        <div class="nl-card">
          <div class="nl-card-kicker">02 / Practice</div>
          <h3 class="nl-h3">One drill you can finish</h3>
          <p>A resume line to rewrite, a portfolio check or a mock interview prompt. One small exercise, not a syllabus.</p>
        </div>
        <div class="nl-card">
          <div class="nl-card-kicker">03 / Updates</div>
          <h3 class="nl-h3">TCC news, only when real</h3>
          <p>Internships, new guides and programme updates when there is something concrete to share. No countdown timers or invented urgency.</p>
        </div>
      </div>
    </section>

    <section class="nl-subscribe" id="subscribe" aria-labelledby="subscribe-title">
      <div class="nl-eyebrow">Subscribe</div>
      ${signupForm('nl')}
    </section>

    <section class="nl-section" aria-labelledby="archive">
      <h2 class="nl-h2" id="archive">Issue archive</h2>
      <div class="nl-grid two">
        <a class="nl-card" href="/newsletter/${ISSUE.slug}" style="text-decoration:none">
          <div class="nl-card-kicker">${ISSUE.numberLabel} &middot; ${ISSUE.dateLabel}</div>
          <h3 class="nl-h3">${ISSUE.title}</h3>
          <p>${ISSUE.description}</p>
        </a>
        <div class="nl-card">
          <div class="nl-card-kicker">Prefer a feed?</div>
          <h3 class="nl-h3">Follow the blog by RSS</h3>
          <p>Every new guide is also published on the blog and in the RSS feed. <a class="nl-link" href="/feed.xml">Subscribe to /feed.xml</a> or browse <a class="nl-link" href="/blog/">all guides</a>.</p>
        </div>
      </div>
    </section>
  </div>`;

  return shell({ route, title, description, body, ld });
}

/* ── Issue 01 ───────────────────────────────────────────────────────────── */

function renderIssue() {
  const route = `/newsletter/${ISSUE.slug}`;
  const title = `The TCC Career Brief, Issue 01: ${ISSUE.title} | TCC`;
  const description = ISSUE.description;

  const ld = [
    breadcrumbLd([
      ['Home', '/'],
      ['Newsletter', '/newsletter/'],
      ['Issue 01', route],
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      '@id': `${SITE}${route}#article`,
      headline: `The TCC Career Brief, Issue 01: ${ISSUE.title}`,
      description,
      datePublished: ISSUE_DATE,
      dateModified: ISSUE_DATE,
      inLanguage: 'en',
      author: { '@id': `${SITE}/#organization` },
      publisher: { '@id': `${SITE}/#organization` },
      mainEntityOfPage: { '@id': `${SITE}${route}` },
      isPartOf: { '@id': `${SITE}/newsletter/#webpage` },
    },
  ];

  const body = `  <div class="nl-wrap narrow">
    <nav class="nl-crumbs" aria-label="Breadcrumb">
      <a href="/">Home</a><span class="sep">/</span><a href="/newsletter/">Newsletter</a><span class="sep">/</span><span class="cur">Issue 01</span>
    </nav>

    <header class="nl-hero compact nl-issue-head">
      <div class="nl-eyebrow">The TCC Career Brief</div>
      <h1 class="nl-title">The <span class="nl-accent">evidence</span> issue.</h1>
      <p class="nl-lede">${ISSUE.description} Read it here, then forward it to someone who is preparing for the next hiring cycle.</p>
      <div class="nl-issue-meta">
        <span>${ISSUE.numberLabel}</span><span class="dot" aria-hidden="true"></span>
        <span>${ISSUE.dateLabel}</span><span class="dot" aria-hidden="true"></span>
        <span>From the TCC team</span>
      </div>
    </header>

    <section class="nl-story" id="note">
      <div class="nl-story-kicker">A note from TCC</div>
      <h2>Make one piece of work easy to see.</h2>
      <p>Hiring cycles change. What travels between them is evidence: a project someone can open, a credential that names the scope of work you can own, and an interview answer backed by something you actually did.</p>
      <p>This issue collects three habits for the months ahead: a student portfolio a reviewer can scan, a certification level matched to your current scope, and a mock interview routine that surfaces weak answers before an interviewer does. Pick one and start there.</p>
    </section>

    <section class="nl-story" id="portfolio">
      <div class="nl-story-kicker">01 / Build</div>
      <h2>A portfolio that survives a 30-second scan</h2>
      <p>A resume says you have heard of a tool. A portfolio shows what you did with it. Three deployed projects are usually enough: a small workflow tool for a real task, a document question-answering tool with honest evaluation, and one shipped project with a live link and setup steps.</p>
      <p>The write-up matters as much as the build. Give each project a short case study: problem, what you built, one decision, one failure, and how to check it. If you used an AI assistant to write code, say which parts and what you tested yourself.</p>
      <p><a class="nl-link" href="/blog/ai-portfolio-for-students.html">Read the full guide: AI Portfolio for Students</a></p>
    </section>

    <section class="nl-story" id="certification">
      <div class="nl-story-kicker">02 / Choose</div>
      <h2>Match the certification level to your scope</h2>
      <p>A certification is only useful if its level matches the decisions you actually make. TCC CERT+ uses the same four tiers across its role-based certifications:</p>
      <ul>
        <li><strong>Foundation</strong> &mdash; use AI safely on core tasks, with no prior AI or coding background assumed.</li>
        <li><strong>Practitioner</strong> &mdash; build repeatable AI workflows with measurement and checks.</li>
        <li><strong>Strategist</strong> &mdash; design AI adoption for a team, including evaluation and risk.</li>
        <li><strong>Executive</strong> &mdash; make AI strategy, governance and investment decisions.</li>
      </ul>
      <p>Choose the level where your evidence is already close, then use the assessment to find the gap. Picking too high produces a rejected artifact; picking too low wastes time.</p>
      <p><a class="nl-link" href="/blog/ai-certification-levels-explained.html">Read the full guide: AI Certification Levels Explained</a></p>
    </section>

    <section class="nl-story" id="interview">
      <div class="nl-story-kicker">03 / Rehearse</div>
      <h2>A seven-day mock interview routine</h2>
      <p>Most mock interview practice is too gentle: you read questions, think about answers, and never meet a follow-up. An AI assistant becomes useful when you ask it to interview you one question at a time, wait for your answer, and push back on vague examples.</p>
      <p>Spend the week on one thing a day: an evidence inventory, a project walkthrough, role questions, behavioural stories, AI-use judgement, one unbroken mock, then a review that fixes your weakest answer. Score structure, evidence, judgement and honesty; fix the lowest line first.</p>
      <p><a class="nl-link" href="/blog/ai-mock-interview-practice.html">Read the full guide: AI Mock Interview Practice</a></p>
    </section>

    <section class="nl-story" id="drill">
      <div class="nl-story-kicker">The drill / Twenty minutes</div>
      <h2>Rewrite one resume line around evidence</h2>
      <p>Open your resume and pick the vaguest line that mentions AI. Rewrite it so a reviewer can tell what you built, who it was for and how you checked it. Example only, replace it with your real work:</p>
      <div class="nl-compare">
        <div class="before">
          <div class="tagline">Before</div>
          <p>"Used AI tools to summarise documents."</p>
        </div>
        <div class="after">
          <div class="tagline">After</div>
          <p>"Built a document Q&amp;A tool for a college office that answers questions from a handbook and shows the source passage. Tested it on ten questions, including three it could not answer, and added a 'not found' fallback."</p>
        </div>
      </div>
      <p>The second version names a user, an artifact, a test and a limitation. It invites a question the candidate can answer. If you cannot fill in those details for a line, replace the line with work you can describe.</p>
    </section>

    <section class="nl-story" id="internships">
      <div class="nl-story-kicker">Career move</div>
      <h2>Internships at TCC are open by email</h2>
      <p>TCC accepts applications for <strong>2-month college internships and other internships</strong> (including summer internship windows) across four functions: Inside Sales, Marketing, Revenue Operations, and Human Resources. TCC does not offer Accounts or Finance jobs or internships.</p>
      <div class="nl-steps">
        <div class="nl-step"><div class="num">01</div><div class="body"><strong>Email <a class="nl-link" href="mailto:${EMAIL}">${EMAIL}</a></strong>Put the function and the word "Internship" in the subject line.</div></div>
        <div class="nl-step"><div class="num">02</div><div class="body"><strong>Attach your CV and one proof of work</strong>Send one link or file that shows something you built, wrote or ran.</div></div>
        <div class="nl-step"><div class="num">03</div><div class="body"><strong>Say which internship fits</strong>Tell us whether you are applying for the 2-month college internship or another internship.</div></div>
      </div>
      <p>Final-year students and freshers can apply for Intern roles, including sales internships in Inside Sales. Full-time levels are listed as general applications / talent pool unless a role is explicitly open on its function page. See <a class="nl-link" href="/careers/">careers and internships at TCC</a> for all four functions.</p>
    </section>

    <section class="nl-story" id="whats-new">
      <div class="nl-story-kicker">New on the blog</div>
      <h2>Three guides to read next</h2>
      <ul>
        <li><a class="nl-link" href="/blog/ai-portfolio-for-students.html">AI Portfolio for Students: 3 Projects That Get Interviews</a></li>
        <li><a class="nl-link" href="/blog/ai-certification-levels-explained.html">AI Certification Levels: Foundation to Executive, Explained</a></li>
        <li><a class="nl-link" href="/blog/ai-mock-interview-practice.html">AI Mock Interview Practice: A 7-Day Plan That Works</a></li>
      </ul>
      <div class="nl-callout">
        <div class="nl-callout-label">One question to carry into the new year</div>
        <p>What can I show someone that proves I can do this work? Start there, and the course, credential or interview preparation has a clear job to do.</p>
      </div>
    </section>

    <section class="nl-subscribe" id="subscribe" aria-labelledby="subscribe-title">
      <div class="nl-eyebrow">Subscribe</div>
      ${signupForm('nl-issue')}
    </section>

    <p class="nl-back"><a class="nl-link" href="/newsletter/">&larr; Back to all TCC Career Brief issues</a></p>

    <div class="nl-signoff">
      You are reading Issue 01 of the TCC Career Brief. To stop receiving these emails, write to
      <a href="mailto:${EMAIL}?subject=Unsubscribe%20from%20TCC%20Career%20Brief">${EMAIL}</a> with "Unsubscribe" in the subject line.
      The Coding Company, Hyderabad, Telangana, India.
    </div>
  </div>`;

  return shell({ route, title, description, body, ld });
}

/* ── Write ──────────────────────────────────────────────────────────────── */

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'index.html'), renderLanding(), 'utf8');
fs.writeFileSync(path.join(OUT, ISSUE.slug), renderIssue(), 'utf8');
console.log('  ✓ newsletter/index.html');
console.log(`  ✓ newsletter/${ISSUE.slug}`);

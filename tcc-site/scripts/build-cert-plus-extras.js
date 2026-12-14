#!/usr/bin/env node
/**
 * Builds the remaining TCC CERT+ programme, tool and resource templates:
 *   /business-home/ /ai-score/ /ai-score-tool/ /token/ /quality-assurance-certification/
 *   /vendor-microsoft/ /ai-certs-labs/ /ai-military/ /aict-program/ /mobile-app/
 *   /integrations/ /roi/ /become-an-authorized-partner/ /recertification-request-form/
 *   /courses/ (+ 12 course pages), /board-member/ (+ profiles), /role/ (8 role guides),
 *   /jobs/ and /tag/ (+ topic archives)
 *
 * Also syncs the shared header/footer across existing CERT+ pages and rebuilds
 * the CERT+ sitemap from the files on disk.
 *
 * Content is TCC-owned. Re-run: node scripts/build-cert-plus-extras.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const C = require('./cert-plus-extras-components');
const D = require('./cert-plus-extras-data');
const A = require('./cert-plus-extras-pages-a');
const B = require('./cert-plus-extras-pages-b');

const ROOT = path.resolve(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');
const CP = path.join(PUBLIC, 'cert-plus');

function write(rel, html) {
  const file = path.join(CP, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html, 'utf8');
}

/* ------------------------------------------------------------------ courses */

function coursesIndex() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Courses', '/cert-plus/courses/']],
      eyebrow: 'CERT+ courses',
      title: 'Short courses. <em>Role-shaped outcomes.</em>',
      lede: 'Twelve applied courses across the CERT+ domains. Each one ends with a capstone, a review log and a clear path into certification.',
      actions: C.actions(
        C.btn('Browse certifications', '/cert-plus/certifications/'),
        C.btn('See the labs', '/cert-plus/ai-certs-labs/', 'outline')
      ),
      art: C.sealArt('CRS', 'Practitioner', ['<strong>12</strong> courses', '<strong>Applied</strong> capstones', 'Labs included'])
    }) +
    C.section(
      C.headBlock('Catalogue', 'Pick the course that matches <em>the work.</em>', 'Every course is a short, guided path. Certification is the assessed step that follows.') +
      C.cards(D.COURSES.map(function (c) {
        return {
          kicker: c.level + ' · ' + c.hours,
          title: c.title,
          text: c.lede,
          href: '/cert-plus/courses/' + c.slug + '/',
          link: 'View course'
        };
      }), 3)
    ) +
    C.section(
      C.headBlock('Format', 'How a CERT+ course <em>works.</em>', 'No passive video marathon. Every module ends with something you apply.') +
      C.steps([
        ['Five modules', 'Orientation, workflow, tool craft, review and a capstone. Each module is short enough to finish in a sitting.'],
        ['One applied workflow', 'You bring a real task from your role. The course gives you the method, the review loop and the feedback.'],
        ['A capstone artifact', 'The final submission is a documented workflow with prompts, review notes and a measured result.'],
        ['A path to certification', 'The course prepares you for the matching certification. The exam is separate and independently assessed.']
      ]),
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Course to credential',
      title: 'Learn the workflow. <em>Prove the capability.</em>',
      text: 'Use a course to build the skill, then sit the assessment that turns it into a verifiable credential.',
      primary: ['Browse certifications', '/cert-plus/certifications/'],
      secondary: ['See the certification process', '/cert-plus/certification-process/']
    });

  return C.shell({
    title: 'CERT+ Courses | Applied AI Courses by Role | TCC CERT+',
    description: 'Twelve applied AI courses across business, development, security, healthcare, data and creative roles. Five modules, labs, a capstone and a path to certification.',
    canonical: C.BASE + '/cert-plus/courses/',
    body: body,
    active: 'Resources'
  });
}

function coursePage(course) {
  const certHref = '/cert-plus/certifications/' + course.cat + '/' + course.slug + '/';
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title + ' Course',
    description: course.lede,
    provider: { '@id': 'https://thecodingcompany.io/#organization' },
    url: C.BASE + '/cert-plus/courses/' + course.slug + '/',
    timeRequired: 'PT' + (parseInt(course.hours, 10) || 6) + 'H',
    educationalLevel: course.level
  };
  const extraHead = '\n  <script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, '\\u003c') + '</script>';

  const modules = D.COURSE_MODULES.map(function (m, i) {
    const title = i === 0 ? 'Orientation: AI in ' + course.domain.replace(/^AI /, '') : m[0] === 'The workflow' ? 'The ' + course.workflow + ' workflow' : m[0];
    return '<details class="cp-module"' + (i === 0 ? ' open' : '') + '><summary><span class="cp-module-num"></span>' + C.esc(title) + '</summary><div class="cp-module-body">' + m[1] + '</div></details>';
  }).join('');

  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Courses', '/cert-plus/courses/'], [course.title, '/cert-plus/courses/' + course.slug + '/']],
      eyebrow: 'Course · ' + course.level,
      title: course.title + ' <em>course.</em>',
      lede: course.lede,
      actions: C.actions(
        C.btn('Get the certification', certHref),
        C.btn('Talk to our team', '/cert-plus/contact-us/', 'outline')
      ),
      art: C.sealArt(course.initials, course.level, ['<strong>' + course.hours + '</strong> guided', '5 modules', 'Capstone included'])
    }) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">Outcomes</span><h2 class="cp-h2">What you will be able <em>to do.</em></h2><ul class="x-list">' +
      course.outcomes.map(function (o) { return '<li>' + o + '</li>'; }).join('') +
      '</ul></div><div class="x-panel"><span class="x-kicker">At a glance</span>' +
      '<div class="x-bio-facts" style="border-top:0;padding-top:0"><div><span>Level</span><strong>' + course.level + '</strong></div><div><span>Duration</span><strong>' + course.hours + '</strong></div><div><span>Format</span><strong>Self-paced + labs</strong></div><div><span>Assessment</span><strong>Capstone + certification exam</strong></div><div><span>Domain</span><strong>' + course.domain + '</strong></div></div>' +
      '<div class="cp-actions"><a class="btn btn-primary" href="' + certHref + '">View certification</a></div></div></div>'
    ) +
    C.section(
      C.headBlock('Curriculum', 'Five modules, <em>one workflow.</em>', 'The course is built around the work you already do, not a fictional case study.') +
      '<div style="max-width:900px;margin-inline:auto">' + modules + '</div>',
      { cream: true }
    ) +
    C.section(
      C.headBlock('Assessment', 'How the course is <em>assessed.</em>', 'Completion is not the same as capability. The course includes practice; certification is the independent check.') +
      C.cards([
        { icon: 'flow', title: 'Lab review', text: 'A reviewer checks your lab artifact against a rubric and gives written feedback. You can revise once.' },
        { icon: 'doc', title: 'Capstone', text: 'You document a real workflow: context, prompt system, review log and measured result.' },
        { icon: 'badge', title: 'Certification exam', text: 'The matching certification is a separate, proctored assessment against a published blueprint.' }
      ], 3)
    ) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">Next step</span><h2 class="cp-h2">Turn the course into a <em>credential.</em></h2><p class="cp-sub" style="margin-bottom:20px">The course prepares you for the ' + course.title + ' certification at ' + course.level + ' level. The exam tests applied judgement, not recall.</p><div class="cp-actions"><a class="btn btn-primary" href="' + certHref + '">View the certification</a><a class="btn btn-primary-outline" href="/cert-plus/courses/">All courses</a></div></div>' +
      '<div class="x-panel"><span class="x-kicker">Included</span><ul class="x-list x-list--tight"><li>Five guided modules</li><li>Applied lab brief and rubric</li><li>Capstone template and review</li><li>Exam blueprint overview</li><li>Access to the learner community</li></ul></div></div>',
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Keep going',
      title: 'Build the skill, then <em>prove it.</em>',
      text: 'If you already do this work, skip ahead to the certification blueprint. If you are new to the domain, start with the course.',
      primary: ['Get certified', certHref],
      secondary: ['Browse all courses', '/cert-plus/courses/']
    });

  return C.shell({
    title: course.title + ' Course | ' + course.hours + ' | TCC CERT+',
    description: course.lede + ' A ' + course.hours + ' applied course with five modules, a lab and a capstone.',
    canonical: C.BASE + '/cert-plus/courses/' + course.slug + '/',
    body: body,
    active: 'Resources',
    extraHead: extraHead
  });
}

/* ------------------------------------------------------------------ board */

function boardIndex() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Governance', '/cert-plus/board-member/']],
      eyebrow: 'Governance',
      title: 'How CERT+ is <em>governed.</em>',
      lede: 'Standards are not set by a marketing team. Role maps, assessment quality, employer input and public claims each sit with a named body.',
      actions: C.actions(
        C.btn('See quality assurance', '/cert-plus/quality-assurance-certification/'),
        C.btn('Meet the team', '/cert-plus/our-team/', 'outline')
      ),
      art: C.sealArt('GOV', 'Strategist', ['<strong>Named</strong> bodies', 'Documented decisions', 'Public standards'])
    }) +
    C.section(
      C.headBlock('The bodies', 'Six bodies, <em>clear mandates.</em>', 'Each body has a defined scope and a published route into the certification process.') +
      '<div class="x-grid x-grid--3">' + D.BOARDS.map(function (b) {
        return '<a class="x-card" href="/cert-plus/board-member/' + b.slug + '/"><div class="x-avatar" style="width:68px;height:68px;font-size:23px;margin-bottom:16px">' + b.initials + '</div><span class="x-kicker">' + C.esc(b.focus) + '</span><h3>' + C.esc(b.name) + '</h3><p>' + C.esc(b.bio[0]) + '</p><span class="x-link">Read the mandate ' + C.ARROW + '</span></a>';
      }).join('') + '</div>'
    ) +
    C.section(
      C.headBlock('How it works', 'A decision is <em>documented.</em>', 'Governance is only real if you can see who decided, what changed and why.') +
      C.steps([
        ['A question is raised', 'A role change, an item dispute, a claim or a partner issue enters through a documented route.'],
        ['The owning body reviews it', 'The body with the mandate reviews the evidence and records a decision.'],
        ['The decision is published', 'Changes to standards, claims or processes are reflected in the relevant public page.']
      ]),
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Ask a governance question',
      title: 'Standards should be <em>inspectable.</em>',
      text: 'If you need the mandate, the decision log or the assessment standard behind a claim, ask us.',
      primary: ['Contact the team', '/cert-plus/contact-us/'],
      secondary: ['Quality assurance', '/cert-plus/quality-assurance-certification/']
    });

  return C.shell({
    title: 'CERT+ Governance & Standards Bodies | TCC CERT+',
    description: 'The bodies that govern CERT+: curriculum, assessment, industry input, partner delivery and ethics. Clear mandates and documented decisions.',
    canonical: C.BASE + '/cert-plus/board-member/',
    body: body,
    active: ''
  });
}

function boardProfile(b) {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Governance', '/cert-plus/board-member/'], [b.name, '/cert-plus/board-member/' + b.slug + '/']],
      eyebrow: b.focus,
      title: C.esc(b.name),
      lede: b.role
    }) +
    C.section(
      '<div class="x-profile"><div class="x-profile-side"><div class="x-avatar">' + b.initials + '</div><div class="x-bio-facts">' +
      b.facts.map(function (f) { return '<div><span>' + C.esc(f[0]) + '</span><strong>' + C.esc(f[1]) + '</strong></div>'; }).join('') +
      '</div></div><div><span class="x-kicker">' + C.esc(b.role) + '</span>' +
      b.bio.map(function (p) { return '<p>' + C.esc(p) + '</p>'; }).join('') +
      '<h3>Areas of focus</h3><ul class="x-list"><li>Review the evidence behind a standard or claim.</li><li>Record a decision and the reasoning behind it.</li><li>Escalate edge cases to the full governance group.</li><li>Publish changes where they affect learners or partners.</li></ul>' +
      '<h3>Related</h3><div class="x-tags">' + b.links.map(function (l) { return '<a class="x-tag x-tag--gold" href="' + l[1] + '">' + C.esc(l[0]) + '</a>'; }).join('') + '</div>' +
      '</div></div>'
    ) +
    C.section(
      C.headBlock('How this body works', 'Mandate, cadence, <em>record.</em>', 'A governance body is only useful if its work is visible.') +
      C.cards([
        { icon: 'doc', title: 'Written mandate', text: 'Scope, decision rights and escalation routes are documented, not inferred from a job title.' },
        { icon: 'users', title: 'Regular review', text: 'The body meets on a published cadence and reviews a standing agenda plus escalated cases.' },
        { icon: 'eye', title: 'Public trace', text: 'Changes to standards, claims or processes are reflected on the relevant public page.' }
      ], 3),
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Raise a question',
      title: 'Ask the body that <em>owns it.</em>',
      text: 'If you are a learner, employer, partner or regulator with a question about this mandate, contact the team and we will route it.',
      primary: ['Contact the team', '/cert-plus/contact-us/'],
      secondary: ['All governance bodies', '/cert-plus/board-member/']
    });

  return C.shell({
    title: b.name + ' | CERT+ Governance | TCC CERT+',
    description: b.role + '. ' + b.bio[0],
    canonical: C.BASE + '/cert-plus/board-member/' + b.slug + '/',
    body: body,
    active: ''
  });
}

/* ------------------------------------------------------------------ roles */

function rolePage(r) {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Role Guides', '/cert-plus/roles/'], [r.title, '/cert-plus/role/' + r.slug + '/']],
      eyebrow: 'Role guide',
      title: 'AI skills for <em>' + C.esc(r.title) + '.</em>',
      lede: r.lede,
      actions: C.actions(
        C.btn('See the track', r.trackHref),
        C.btn('Find your level', '/cert-plus/ai-score-tool/', 'outline')
      ),
      art: C.sealArt(r.initials, 'Practitioner', ['<strong>' + C.esc(r.track) + '</strong>', '4 levels', 'Verifiable credential'])
    }) +
    C.section(
      C.headBlock('What changes', 'The work is changing <em>under the title.</em>', 'The role does not disappear. The expectations around it do.') +
      C.cards(r.changes.map(function (c) {
        return { icon: 'spark', title: c[0], text: c[1] };
      }), 3)
    ) +
    C.section(
      C.headBlock('Recommended path', 'Three certifications that <em>fit.</em>', 'Start at the level that matches the work you do now, not the title you want next.') +
      C.cards(r.certs.map(function (c) {
        return { kicker: c[1], title: c[0], text: 'A role-mapped credential for ' + r.title + ' at ' + c[1] + ' level.', href: c[2], link: 'View certification' };
      }), 3),
      { cream: true }
    ) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">Evidence</span><h2 class="cp-h2">Skills you can <em>prove.</em></h2><ul class="x-list">' + r.skills.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul><div class="cp-actions"><a class="btn btn-primary" href="' + r.trackHref + '">Explore ' + C.esc(r.track) + '</a></div></div>' +
      '<div class="x-panel"><span class="x-kicker">Where it leads</span><ul class="x-list x-list--tight">' + r.leads.map(function (l) { return '<li><strong>' + l[0] + '.</strong> ' + l[1] + '</li>'; }).join('') + '</ul>' + C.note('Titles vary by organisation. Use the role guide to map the work, then check the certification blueprint for the assessed outcomes.') + '</div></div>'
    ) +
    C.section(
      C.headBlock('Start here', 'New to AI? <em>Start with the foundation.</em>', 'The foundation track gives you the shared language every role guide assumes.') +
      C.cards([
        { kicker: 'Foundation', icon: 'book', title: 'AI Foundation', text: 'Concepts, prompting, safe use and one repeatable workflow. The baseline for every role.', href: '/cert-plus/certifications/essentials/ai-foundation/', link: 'Start the foundation' },
        { kicker: 'Self-check', icon: 'chart', title: 'AI readiness score', text: 'Ten questions across five dimensions. Get a recommended level and domain.', href: '/cert-plus/ai-score-tool/', link: 'Take the score' },
        { kicker: 'Portfolio', icon: 'layers', title: 'Build proof of work', text: 'Turn a lab or capstone into an artifact an employer can inspect.', href: '/cert-plus/blogs/build-a-proof-of-work-portfolio/', link: 'Read the guide' }
      ], 3),
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Pick a level',
      title: 'Do not study for a title. <em>Study for the work.</em>',
      text: 'Choose the certification that matches the tasks you actually do, then build the evidence around it.',
      primary: ['Browse certifications', '/cert-plus/certifications/'],
      secondary: ['See all role guides', '/cert-plus/roles/']
    });

  return C.shell({
    title: 'AI Skills for ' + r.title + ' | Role Guide | TCC CERT+',
    description: 'What changes for ' + r.title + ' in the AI era, the skills to prove and the CERT+ certifications that map to the role.',
    canonical: C.BASE + '/cert-plus/role/' + r.slug + '/',
    body: body,
    active: 'Role Tracks'
  });
}

/* ------------------------------------------------------------------ jobs */

function jobsIndex() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Jobs', '/cert-plus/jobs/']],
      eyebrow: 'Careers',
      title: 'Build the <em>certification company.</em>',
      lede: 'Small team, high standards, real ownership. We hire people who can build the thing, not just describe it.',
      actions: C.actions(
        C.btn('See all openings', '#openings'),
        C.btn('Life at TCC', '/cert-plus/careers/', 'outline')
      ),
      art: C.sealArt('TCC', 'Executive', ['<strong>6</strong> open roles', 'Hybrid / remote', 'Ownership from day one'])
    }) +
    C.section(
      '<div id="openings">' + C.headBlock('Openings', 'Six roles, <em>open now.</em>', 'If none fit, write to us anyway. We keep good conversations on file.') + D.JOBS.map(function (j) {
        return '<div class="x-job"><div><h3><a href="' + j[1] + '">' + j[0] + '</a></h3><div class="x-job-meta"><span>' + j[2] + '</span><span>' + j[3] + '</span><span>' + j[4] + '</span></div></div><a class="btn btn-primary-outline" href="' + j[1] + '">View role</a></div>';
      }).join('') + '</div>'
    ) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">How we hire</span><h2 class="cp-h2">A short process, <em>a real decision.</em></h2><ul class="x-list"><li>Application review by the person who owns the role.</li><li>One practical conversation about your work.</li><li>A paid or scoped exercise where one is needed.</li><li>References and a clear offer. No endless loop.</li></ul></div><div class="x-panel x-panel--dark"><span class="x-kicker">What we value</span><p class="x-quote">“Show the work. Explain the trade-off. Ship the thing.”</p><p class="x-quote-by">TCC · hiring principle</p></div></div>',
      { cream: true }
    ) +
    C.ctaBand({
      label: 'No matching role?',
      title: 'Tell us what you <em>want to build.</em>',
      text: 'We read every note. Include the problem you want to work on and a link to something you have made.',
      primary: ['Write to us', 'mailto:' + C.EMAIL + '?subject=Careers%20at%20TCC'],
      secondary: ['See careers', '/cert-plus/careers/']
    });

  return C.shell({
    title: 'Jobs at TCC CERT+ | Open Roles',
    description: 'Open roles at The Coding Company. Build certification, assessment and partner infrastructure with a small, high-standards team.',
    canonical: C.BASE + '/cert-plus/jobs/',
    body: body,
    active: ''
  });
}

/* ------------------------------------------------------------------ tags */

function tagIndex() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Topics', '/cert-plus/tag/']],
      eyebrow: 'Topics',
      title: 'Browse by <em>topic.</em>',
      lede: 'Guides, news and certifications grouped by the question you are trying to answer.',
      actions: ''
    }) +
    C.section(
      C.headBlock('Topics', 'Seven ways in.', 'Each topic collects the relevant articles, news and certification tracks.') +
      C.cards(D.TAGS.map(function (t) {
        return {
          kicker: (t.posts.length + t.certs.length) + ' resources',
          title: t.name,
          text: t.desc,
          href: '/cert-plus/tag/' + t.slug + '/',
          link: 'Browse topic'
        };
      }), 3)
    ) +
    C.ctaBand({
      label: 'Looking for something else?',
      title: 'Search the <em>catalogue.</em>',
      text: 'The certification directory filters by domain, level and role. If you cannot find a fit, ask us.',
      primary: ['Browse certifications', '/cert-plus/certifications/'],
      secondary: ['Contact the team', '/cert-plus/contact-us/']
    });

  return C.shell({
    title: 'Topics | AI Certification Guides & News | TCC CERT+',
    description: 'Browse CERT+ articles, news and certifications by topic: certification, careers, marketing, finance, healthcare, leadership, trading and Web3.',
    canonical: C.BASE + '/cert-plus/tag/',
    body: body,
    active: 'Resources'
  });
}

function tagPage(t) {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Topics', '/cert-plus/tag/'], [t.name, '/cert-plus/tag/' + t.slug + '/']],
      eyebrow: 'Topic',
      title: C.esc(t.name),
      lede: t.desc,
      actions: ''
    }) +
    C.section(
      C.headBlock('Reading', 'Guides and <em>news.</em>', 'Start with the context, then choose a track.') +
      C.cards(t.posts.map(function (p) {
        return { kicker: 'Article', title: p[0], text: 'A CERT+ guide on ' + t.name.toLowerCase() + '.', href: p[1], link: 'Read' };
      }), 2)
    ) +
    C.section(
      C.headBlock('Certifications', 'Tracks that <em>fit.</em>', 'The assessed path for this topic.') +
      C.cards(t.certs.map(function (c) {
        return { kicker: c[1], title: c[0], text: 'A role-based credential in this topic area.', href: c[2], link: 'View certification' };
      }), 3),
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Keep exploring',
      title: 'Find the track that <em>matches your work.</em>',
      text: 'Use the directory filters or take the readiness score to narrow it down.',
      primary: ['Browse certifications', '/cert-plus/certifications/'],
      secondary: ['Take the score', '/cert-plus/ai-score-tool/']
    });

  return C.shell({
    title: t.name + ' | TCC CERT+',
    description: t.desc,
    canonical: C.BASE + '/cert-plus/tag/' + t.slug + '/',
    body: body,
    active: 'Resources'
  });
}

/* ------------------------------------------------------------------ write */

const standalone = {
  'business-home': A.businessHome(),
  'ai-score': A.aiScore(),
  'ai-score-tool': A.aiScoreTool(),
  'token': A.tokenPage(),
  'quality-assurance-certification': A.qualityPage(),
  'vendor-microsoft': A.vendorPage(),
  'ai-certs-labs': B.labsPage(),
  'ai-military': B.militaryPage(),
  'aict-program': B.aictPage(),
  'mobile-app': B.mobilePage(),
  'integrations': B.integrationsPage(),
  'roi': B.roiPage(),
  'become-an-authorized-partner': B.partnerPage(),
  'recertification-request-form': B.recertFormPage()
};

Object.keys(standalone).forEach(function (slug) {
  write(path.join(slug, 'index.html'), standalone[slug]);
});
write('terms-and-conditions/index.html', B.termsAlias());

write('courses/index.html', coursesIndex());
D.COURSES.forEach(function (c) {
  write(path.join('courses', c.slug, 'index.html'), coursePage(c));
});

write('board-member/index.html', boardIndex());
D.BOARDS.forEach(function (b) {
  write(path.join('board-member', b.slug, 'index.html'), boardProfile(b));
});

D.ROLES.forEach(function (r) {
  write(path.join('role', r.slug, 'index.html'), rolePage(r));
});

write('jobs/index.html', jobsIndex());

write('tag/index.html', tagIndex());
D.TAGS.forEach(function (t) {
  write(path.join('tag', t.slug, 'index.html'), tagPage(t));
});

/* ------------------------------------------------------ sync shared chrome */

function walk(dir) {
  const out = [];
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (ent) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push.apply(out, walk(full));
    else if (ent.name.endsWith('.html')) out.push(full);
  });
  return out;
}

const FOOTER_RE = /<footer class="site-footer">[\s\S]*?<\/footer>/;
let footers = 0;
let navs = 0;

walk(CP).forEach(function (file) {
  const rel = path.relative(CP, file).replace(/\\/g, '/');
  if (rel === 'index.html' || rel === '404.html' || rel === 'terms-and-conditions/index.html') return;
  let html = fs.readFileSync(file, 'utf8');
  let changed = false;

  if (FOOTER_RE.test(html)) {
    html = html.replace(FOOTER_RE, C.footer());
    footers++;
    changed = true;
  }

  // Keep the primary nav and mobile drawer in sync with the new AI Score entry.
  html = html.replace(/(<header class="site-header">[\s\S]*?)<\/header>/, function (m, inner) {
    if (inner.indexOf('>AI Score</a>') !== -1) return m;
    const next = inner.replace(/(<a href="[^"]*authorized-partners\/"[^>]*>Partners<\/a>)/, '$1\n        <a href="/cert-plus/ai-score/">AI Score</a>');
    if (next !== inner) { navs++; changed = true; }
    return next + '</header>';
  });

  html = html.replace(/(<div class="mobile-drawer"[^>]*>[\s\S]*?)<\/div>/, function (m, inner) {
    if (inner.indexOf('>AI Score</a>') !== -1) return m;
    return m.replace(/(<a href="[^"]*authorized-partners\/">Partners<\/a>)/, '$1\n    <a href="/cert-plus/ai-score/">AI Score</a>');
  });

  if (changed) fs.writeFileSync(file, html, 'utf8');
});

/* ---------------------------------------------------------------- sitemap */

const urls = new Set([C.BASE + '/cert-plus/']);
walk(CP).forEach(function (file) {
  const rel = path.relative(CP, file).replace(/\\/g, '/');
  if (!rel.endsWith('index.html')) return;
  if (rel === 'index.html') return;
  if (rel === 'terms-and-conditions/index.html') return;
  const dir = rel.slice(0, -'index.html'.length).replace(/\/$/, '');
  urls.add(C.BASE + '/cert-plus/' + dir + '/');
});
const sorted = Array.from(urls).sort();
const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  sorted.map(function (u) { return '  <url><loc>' + u + '</loc></url>'; }).join('\n') +
  '\n</urlset>\n';
fs.writeFileSync(path.join(CP, 'sitemap.xml'), xml, 'utf8');

console.log('Standalone pages:', Object.keys(standalone).length + 1, '(including terms alias)');
console.log('Courses:', D.COURSES.length + 1, 'pages');
console.log('Governance:', D.BOARDS.length + 1, 'pages');
console.log('Role guides:', D.ROLES.length);
console.log('Tag pages:', D.TAGS.length + 1);
console.log('Jobs:', 1);
console.log('Footers synced:', footers, '| navs synced:', navs);
console.log('Sitemap URLs:', sorted.length);

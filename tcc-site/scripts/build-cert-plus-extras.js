#!/usr/bin/env node
/**
 * Builds the TCC-owned CERT+ pages (everything outside /cert-plus/certifications/)
 * and removes legacy clone pages that are not part of the TCC CERT+ site.
 *
 * Run after scripts/build-cert-plus-pages.js:
 *   node scripts/build-cert-plus-pages.js
 *   node scripts/build-cert-plus-extras.js
 *
 * Original sitemap routes that no longer have a TCC page are kept as noindex
 * redirect stubs so old links resolve to a relevant, honest destination.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const C = require('./cert-plus-extras-components');
const D = require('./cert-plus-extras-data');

const ROOT = path.resolve(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');
const CP = path.join(PUBLIC, 'cert-plus');

const REAL_URLS = new Set([C.BASE + '/cert-plus/']);

function write(rel, html) {
  const file = path.join(CP, rel, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html, 'utf8');
}

function writeReal(rel, html) {
  write(rel, html);
  REAL_URLS.add(C.BASE + '/cert-plus/' + rel.replace(/\\/g, '/') + '/');
}

function jsonLd(obj) {
  return '\n  <script type="application/ld+json">' + JSON.stringify(obj).replace(/</g, '\\u003c') + '</script>';
}

/* ------------------------------------------------------------------ redirect stubs */

function redirectPage(target, label) {
  const title = 'Page moved | TCC CERT+';
  const description = (label || 'This page') + ' has moved to ' + target + ' on The Coding Company website.';
  const body =
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">Page moved</span>' +
      '<h1 class="cp-title">This page has <em>moved.</em></h1>' +
      '<p class="cp-lede">' + C.esc(label || 'This page') + ' has been consolidated into the current TCC website. You are being redirected to the replacement page.</p>' +
      '<div class="cp-actions"><a class="btn btn-primary" href="' + target + '">Continue to the current page</a><a class="btn btn-primary-outline" href="/cert-plus/">Back to CERT+</a></div></div>' +
      '<div class="x-panel"><span class="x-kicker">Why this changed</span><p style="font-size:15px;line-height:1.75;color:var(--cp-muted);margin:0">TCC CERT+ now publishes only current, TCC-owned information. Legacy programme, partner and news pages that could not be verified were consolidated rather than left online with inaccurate claims.</p></div></div>'
    );
  return C.shell({
    title: title,
    description: description,
    canonical: C.BASE + target,
    body: body,
    active: '',
    noindex: true,
    extraHead: '\n  <meta http-equiv="refresh" content="0;url=' + C.esc(target) + '" />'
  });
}

/* ------------------------------------------------------------------ courses */

function coursesIndex() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Courses', '/cert-plus/courses/']],
      eyebrow: 'CERT+ short courses',
      title: 'Short courses. <em>Role-shaped outcomes.</em>',
      lede: 'Twelve applied courses across the CERT+ domains. Each one ends with a capstone, a review log and a clear path into certification.',
      actions: C.actions(
        C.btn('Browse certifications', '/cert-plus/certifications/'),
        C.btn('See the assessment standard', '/cert-plus/certifications/', 'outline')
      ),
      art: C.sealArt('CRS', 'Practitioner', ['<strong>12</strong> short courses', '<strong>4</strong> levels', 'Capstone-led'])
    }) +
    C.callout('Course hours shown are indicative study estimates and are being reviewed for accuracy. A short course is a learning resource; certification is a separate assessed step.') +
    C.section(
      C.headBlock('Catalogue', 'Pick the course that matches <em>the work.</em>', 'Every course is a short, guided path. Certification is the assessed step that follows.') +
      C.cards(D.COURSES.map(function (c) {
        return {
          kicker: c.level + ' · ' + c.hours + ' (indicative)',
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
      secondary: ['See the assessment standard', '/cert-plus/certifications/']
    });

  return C.shell({
    title: 'CERT+ Short Courses | Applied AI by Role | TCC',
    description: 'Twelve applied AI short courses across CERT+ domains. Each course ends with a practical capstone that leads toward a role-based credential.',
    canonical: C.BASE + '/cert-plus/courses/',
    body: body,
    active: 'Courses'
  });
}

function coursePage(course) {
  const certHref = '/cert-plus/certifications/' + course.cat + '/' + course.slug + '/';
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title + ' Short Course',
    description: course.lede,
    provider: { '@id': 'https://thecodingcompany.io/#organization' },
    url: C.BASE + '/cert-plus/courses/' + course.slug + '/',
    educationalLevel: course.level
  };
  const extraHead = jsonLd(ld);

  const modules = D.COURSE_MODULES.map(function (m, i) {
    const title = i === 0 ? 'Orientation: AI in ' + course.domain.replace(/^AI /, '') : m[0] === 'The workflow' ? 'The ' + course.workflow + ' workflow' : m[0];
    return '<details class="cp-module"' + (i === 0 ? ' open' : '') + '><summary><span class="cp-module-num"></span>' + C.esc(title) + '</summary><div class="cp-module-body">' + m[1] + '</div></details>';
  }).join('');

  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Courses', '/cert-plus/courses/'], [course.title, '/cert-plus/courses/' + course.slug + '/']],
      eyebrow: 'Short course · ' + course.level,
      title: course.title + ' <em>course.</em>',
      lede: course.lede,
      actions: C.actions(
        C.btn('View the related certification', certHref),
        C.btn('Talk to the CERT+ team', '/contact/', 'outline')
      ),
      art: C.sealArt(course.initials, course.level, ['<strong>' + course.hours + '</strong> indicative', '5 modules', 'Capstone-led'])
    }) +
    C.callout('This short course is a learning resource. To earn a TCC CERT+ credential, you must sit the relevant certification assessment against the published rubric.') +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">Outcomes</span><h2 class="cp-h2">What you will be able <em>to do.</em></h2><ul class="x-list">' +
      course.outcomes.map(function (o) { return '<li>' + C.esc(o) + '</li>'; }).join('') +
      '</ul></div><div class="x-panel"><span class="x-kicker">At a glance</span>' +
      '<div class="x-bio-facts" style="border-top:0;padding-top:0"><div><span>Level</span><strong>' + C.esc(course.level) + '</strong></div><div><span>Indicative study</span><strong>' + C.esc(course.hours) + '</strong></div><div><span>Format</span><strong>Applied study and capstone</strong></div><div><span>Assessment</span><strong>Short course capstone; separate CERT+ assessment for the credential</strong></div><div><span>Domain</span><strong>' + C.esc(course.domain) + '</strong></div></div>' +
      '<div class="cp-actions"><a class="btn btn-primary" href="' + certHref + '">View related certification</a></div></div></div>'
    ) +
    C.section(
      C.headBlock('Curriculum', 'Five modules, <em>one workflow.</em>', 'The course is built around the work you already do, not a fictional case study.') +
      '<div style="max-width:900px;margin-inline:auto">' + modules + '</div>',
      { cream: true }
    ) +
    C.section(
      C.headBlock('Learning and assessment', 'Practice is not the <em>same as certification.</em>', 'The course builds capability. The credential is the independent check.') +
      C.cards([
        { icon: 'flow', title: 'Applied practice', text: 'Work through a task from your own role and keep a review log of what you changed and why.' },
        { icon: 'doc', title: 'Capstone artifact', text: 'Document a real workflow: context, prompt system, review notes and the result you measured.' },
        { icon: 'badge', title: 'Certification assessment', text: 'The related TCC CERT+ assessment is separate. It is marked against the published rubric and pass standard.' }
      ], 3)
    ) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">Next step</span><h2 class="cp-h2">Turn the course into a <em>credential.</em></h2><p class="cp-sub" style="margin-bottom:20px">The course prepares you for the ' + C.esc(course.title) + ' certification at ' + C.esc(course.level) + ' level. Read what is assessed before you sit it.</p><div class="cp-actions"><a class="btn btn-primary" href="' + certHref + '">View the certification</a><a class="btn btn-primary-outline" href="/assessment/">See assessment format</a></div></div>' +
      '<div class="x-panel"><span class="x-kicker">What you work through</span><ul class="x-list x-list--tight"><li>Five guided modules</li><li>One applied workflow from your role</li><li>Capstone template and review notes</li><li>Assessment blueprint overview</li><li>Link to the published marking rubric</li></ul></div></div>',
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Keep going',
      title: 'Build the skill, then <em>prove it.</em>',
      text: 'If you already do this work, check the certification standard. If you are new to the domain, start with the course.',
      primary: ['View the related certification', certHref],
      secondary: ['Browse all courses', '/cert-plus/courses/']
    });

  return C.shell({
    title: course.title + ' Short Course | TCC CERT+',
    description: course.lede + ' Indicative study: ' + course.hours + '. Five modules and a capstone; certification is a separate assessment.',
    canonical: C.BASE + '/cert-plus/courses/' + course.slug + '/',
    body: body,
    active: 'Courses',
    extraHead: extraHead
  });
}

/* ------------------------------------------------------------------ role guides */

function rolesIndex() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Role Guides', '/cert-plus/roles/']],
      eyebrow: 'Role guides',
      title: 'AI capability, mapped to <em>real roles.</em>',
      lede: 'Eight practical role guides showing how AI is changing the work, which capabilities matter and which CERT+ tracks build them. These are capability guides, not job guarantees.',
      actions: C.actions(
        C.btn('Browse all certifications', '/cert-plus/certifications/'),
        C.btn('Take the diagnostic', '/diagnostic/', 'outline')
      ),
      art: C.sealArt('RL', 'Practitioner', ['<strong>8</strong> role guides', '262 validated roles', '4 levels'])
    }) +
    C.section(
      C.headBlock('Role guides', 'Find the guide closest to <em>your work.</em>', 'Each guide links to role-based credentials, the skills to build and the assessment standard behind them.') +
      C.cards(D.ROLES.map(function (r) {
        return { kicker: r.track, title: r.title, text: r.lede, href: '/cert-plus/role/' + r.slug + '/', link: 'Read role guide' };
      }), 3)
    ) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">Full catalogue</span><h2 class="cp-h2">Looking beyond these <em>eight guides?</em></h2><p class="cp-sub" style="margin-bottom:20px">TCC CERT+ maps 262 validated job roles across 32 industries and four levels, with 70+ role-based certifications. Browse the catalogue or start with your industry.</p><div class="cp-actions"><a class="btn btn-primary" href="/cert-plus/certifications/">Open the catalogue</a><a class="btn btn-primary-outline" href="/ai-courses-for/">Browse by industry</a></div></div>' +
      '<div class="x-panel"><span class="x-kicker">Independent credential</span><p style="font-size:15px;line-height:1.75;color:var(--cp-muted);margin:0 0 12px">TCC CERT+ is an industry credential issued by The Coding Company. It is not a government licence, university degree or regulated professional qualification.</p>' + C.note('These role guides describe capability expectations. Employers make hiring decisions.') + '</div></div>',
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Choose a level',
      title: 'Do not study for a title. <em>Study for the work.</em>',
      text: 'Pick the credential that matches the tasks you actually do, then build evidence around it.',
      primary: ['Browse certifications', '/cert-plus/certifications/'],
      secondary: ['Take the diagnostic', '/diagnostic/']
    });
  return C.shell({
    title: 'AI Role Guides | Capability by Job Role | TCC CERT+',
    description: 'Practical role guides for AI capability in engineering, data, design, HR and security roles, with links to TCC CERT+ credentials and assessment standards.',
    canonical: C.BASE + '/cert-plus/roles/',
    body: body,
    active: 'Role Guides'
  });
}

function rolePage(r) {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Role Guides', '/cert-plus/roles/'], [r.title, '/cert-plus/role/' + r.slug + '/']],
      eyebrow: 'Role guide',
      title: '<span>' + C.esc(r.title) + ':</span> AI capability for <em>the work.</em>',
      lede: r.lede,
      actions: C.actions(
        C.btn('See the track', r.trackHref),
        C.btn('Take the diagnostic', '/diagnostic/', 'outline')
      ),
      art: C.sealArt(r.initials, 'Practitioner', ['<strong>' + C.esc(r.track) + '</strong>', '4 levels', 'Role-based credential'])
    }) +
    C.section(
      C.headBlock('What changes', 'The work is changing <em>under the title.</em>', 'The role does not disappear. The expectations around it do.') +
      C.cards(r.changes.map(function (c) {
        return { icon: 'spark', title: c[0], text: c[1] };
      }), 3)
    ) +
    C.section(
      C.headBlock('Related credentials', 'Credentials that <em>fit.</em>', 'Start at the level that matches the work you do now, not the title you want next.') +
      C.cards(r.certs.map(function (c) {
        return { kicker: c[1], title: c[0], text: 'A role-mapped TCC CERT+ credential at ' + c[1] + ' level.', href: c[2], link: 'View certification' };
      }), 3),
      { cream: true }
    ) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">Evidence</span><h2 class="cp-h2">Skills you can <em>prove.</em></h2><ul class="x-list">' + r.skills.map(function (s) { return '<li>' + C.esc(s) + '</li>'; }).join('') + '</ul><div class="cp-actions"><a class="btn btn-primary" href="' + r.trackHref + '">Explore ' + C.esc(r.track) + '</a></div></div>' +
      '<div class="x-panel"><span class="x-kicker">Where it leads</span><ul class="x-list x-list--tight">' + r.leads.map(function (l) { return '<li><strong>' + C.esc(l[0]) + '.</strong> ' + C.esc(l[1]) + '</li>'; }).join('') + '</ul>' + C.note('Titles vary by organisation. These are capability guides, not job guarantees. Use the role guide to map the work, then check the certification blueprint for the assessed outcomes.') + '</div></div>'
    ) +
    C.section(
      C.headBlock('Start here', 'New to AI? <em>Start with the foundation.</em>', 'The foundation track gives you the shared language every role guide assumes.') +
      C.cards([
        { kicker: 'Foundation', icon: 'book', title: 'AI Foundation', text: 'Concepts, prompting, safe use and one repeatable workflow. The baseline for every role.', href: '/cert-plus/certifications/essentials/ai-foundation/', link: 'Start the foundation' },
        { kicker: 'Diagnostic', icon: 'chart', title: 'Placement diagnostic', text: 'Fifteen questions in fifteen minutes with a scored report and worked explanations.', href: '/diagnostic/', link: 'Take the diagnostic' },
        { kicker: 'Standard', icon: 'badge', title: 'How assessments are marked', text: 'Read the rubric, pass rule and review checks used for TCC CERT+ assessments.', href: '/cert-plus/certifications/', link: 'Read the rubric' }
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
    title: r.title + ' AI Certification Guide | TCC CERT+',
    description: 'How AI changes the ' + r.title + ' role, which capabilities matter and which TCC CERT+ tracks build them. Explore related credentials and assessment standards.',
    canonical: C.BASE + '/cert-plus/role/' + r.slug + '/',
    body: body,
    active: 'Role Guides'
  });
}

/* ------------------------------------------------------------------ guides */

const GUIDES = [
  {
    slug: 'ai-skills-for-finance',
    title: 'AI for finance teams: where to start',
    dek: 'High-leverage workflows for analysts, controllers and finance leaders adopting AI with review and judgement.',
    kicker: 'Finance',
    sections: [
      ['Start with the work, not the tool', 'Finance teams already have a clear advantage with AI: the work is structured, the evidence matters and errors are expensive. That makes finance a good place to begin — provided you start with a real workflow rather than a generic prompt library. Pick one recurring task such as variance commentary, supplier reconciliation or forecast challenge. Write down the inputs, the decision it supports and the review step that must stay human.'],
      ['Where AI helps first', 'Three areas are sensible starting points. First, drafting and explaining: turning a model or dataset into a first-pass narrative that an analyst checks. Second, challenging assumptions: asking a model to list risks, missing drivers or alternative scenarios for a forecast. Third, summarising evidence: condensing contracts, policies or close notes while preserving links to the source.'],
      ['Controls come before scale', 'Do not put confidential ledgers, personal data or unpublished price-sensitive information into a tool without an approved data rule. Keep a review log for every AI-assisted output that leaves the team. The analyst or controller remains accountable for the number, the disclosure and the recommendation.'],
      ['What to prove', 'The capability that matters is not “uses AI”. It is the ability to scope an analysis, verify an output, explain a limitation and document a decision. Those are the behaviours a role-based credential should assess through a practical artifact, not a multiple-choice quiz alone.'],
      ['How CERT+ maps to finance roles', 'TCC CERT+ includes role tracks for finance and executive roles, each offered across Foundation, Practitioner, Strategist and Executive levels. Start with AI Foundation if the team needs a shared baseline; look at AI Finance for applied analyst workflows and AI CFO for executive-level value and risk decisions. Every credential is an industry credential from The Coding Company, not a government licence or job guarantee.']
    ],
    links: [
      ['AI Finance credential', '/cert-plus/certifications/business/ai-finance/'],
      ['AI CFO credential', '/cert-plus/certifications/executive/ai-cfo/'],
      ['AI Foundation credential', '/cert-plus/certifications/essentials/ai-foundation/'],
      ['Marking rubric', '/cert-plus/certifications/']
    ]
  },
  {
    slug: 'ai-skills-for-marketers',
    title: 'The AI skills every marketer needs',
    dek: 'From briefs to campaigns to measurement — the practical AI stack for modern marketing teams.',
    kicker: 'Marketing',
    sections: [
      ['More drafts is not the goal', 'AI makes it cheap to produce copy, concepts and variants. The constraint moves to judgement: knowing which brief is worth answering, which claim is defensible and which output fits the brand. Marketers who use AI well spend less time on first drafts and more time on positioning, review and measurement.'],
      ['A practical workflow', 'Start with a real campaign brief. Use AI to expand angles, map audience objections and draft channel variants. Keep a human review loop for claims, legal risk, tone and accessibility. Record which prompts and source inputs produced the approved version so the team can repeat what worked.'],
      ['Brand-safe prompting', 'Build a small guardrail kit: tone rules, banned claims, approved proof points and examples of good and bad output. Test the kit against a previous campaign before trusting it on a live one. AI should widen the search for ideas, not outsource the decision about what the brand stands for.'],
      ['What to prove in a portfolio', 'Show one campaign from brief to result. Include the research question, two rejected directions, the approved output, the review notes and what you would change next time. That evidence demonstrates judgement better than a generic certificate of completion.'],
      ['Where CERT+ fits', 'Look at AI Marketing for applied campaign workflows and AI Creative Director for leading AI-assisted creative teams. If AI tools are new to you, begin with AI Foundation. Read how assessment works before choosing a level.']
    ],
    links: [
      ['AI Marketing credential', '/cert-plus/certifications/business/ai-marketing/'],
      ['AI Creative Director credential', '/cert-plus/certifications/design-creative/ai-creative-director/'],
      ['AI Design credential', '/cert-plus/certifications/design-creative/ai-design/'],
      ['How assessments are marked', '/assessment/']
    ]
  },
  {
    slug: 'build-a-proof-of-work-portfolio',
    title: 'Build a proof-of-work portfolio with AI',
    dek: 'Show the decisions, trade-offs and review checks behind the output — not just a gallery of screenshots.',
    kicker: 'Portfolio',
    sections: [
      ['Proof of work means evidence of thinking', 'A portfolio that lists tools and shows polished screenshots is easy to fake and hard to interview against. A stronger portfolio shows the problem, your role, the constraints, what you tried, what failed and how you checked the result. The work should be inspectable by someone who was not in the room.'],
      ['Choose two or three real tasks', 'Pick tasks from your job, internship or a realistic practice brief. For each, write a one-page case note: context and constraints, what you built or changed, the AI-assisted part, the human judgement, and the result or lesson. Keep links to artifacts that can be opened without a login.'],
      ['Be explicit about AI contribution', 'State where AI helped and where you made the decision. If a model generated a draft, explain how you verified it. If you used a prompt system, include the prompts and the review checklist. Disclosure is not a weakness; it shows professional judgement.'],
      ['Keep it short and reviewable', 'A reviewer should understand one case in two minutes. Lead with the outcome, keep the evidence near the claim, and remove anything you cannot explain in an interview. Two strong cases are better than six shallow ones.'],
      ['Use a role-based standard', 'A TCC CERT+ role artifact is designed around this idea: a documented workflow, a review log and a measured result marked against a published rubric. You can read the rubric and graded samples before you start.']
    ],
    links: [
      ['Role-based AI certifications', '/cert-plus/blogs/role-based-ai-certifications/'],
      ['Graded sample answers', '/cert-plus/certifications/'],
      ['Marking rubric', '/cert-plus/certifications/'],
      ['Explore certifications', '/cert-plus/certifications/']
    ]
  },
  {
    slug: 'foundation-to-executive',
    title: 'From Foundation to Executive: the CERT+ ladder',
    dek: 'What changes between the four CERT+ levels — and how to choose the one that matches your work now.',
    kicker: 'Levels',
    sections: [
      ['Four levels, one standard of proof', 'Every TCC CERT+ certification is offered at four levels: Foundation, Practitioner, Strategist and Executive. The catalogue covers 70+ role-based certifications across 32 industries. The levels describe increasing responsibility, not just increasing tool skill.'],
      ['Foundation: practical AI literacy', 'Foundation covers the shared language of AI at work: what models can and cannot do, safe use, prompting fundamentals and one repeatable workflow. It suits anyone who needs to use AI responsibly and does not assume a technical background. Assessment is closed-book.'],
      ['Practitioner: applied role workflows', 'Practitioner asks you to apply AI to the real tasks of your role and produce an artifact a colleague or reviewer could inspect. Assessment allows AI tools with required disclosure; you are marked on verification and judgement, not on whether you used a tool.'],
      ['Strategist: design and adoption', 'Strategist is for people who design initiatives, lead adoption or own systems and risk in a domain. Expect to work on trade-offs across teams, governance and measurement. The assessment includes a written case response and a defence of your decisions.'],
      ['Executive: direction and assurance', 'Executive is for leaders who set direction, allocate investment and govern AI risk. Assessment uses a decision memo addressed to a stakeholder and reviewed by a panel. The focus is judgment under uncertainty, not operational detail.']
    ],
    links: [
      ['All certifications', '/cert-plus/certifications/'],
      ['Assessment format by level', '/assessment/'],
      ['How assessments are marked', '/cert-plus/certifications/'],
      ['Take the diagnostic', '/diagnostic/']
    ]
  },
  {
    slug: 'how-to-choose-ai-certification',
    title: 'How to choose the right AI certification',
    dek: 'A practical framework for judging any AI credential before you spend time or money on it.',
    kicker: 'Choosing',
    sections: [
      ['Start with the role, not the certificate', 'The right question is not “which AI course is most popular?” It is “what work do I need to be able to do, and what evidence would convince someone I can do it?” A role-based credential names the job context, the level and the capabilities assessed.'],
      ['Check what is assessed', 'Look for a published rubric, pass standard and sample answers at different quality levels. A credential that only checks attendance or video completion tells an employer very little. TCC publishes its marking rubric, assessment format and graded samples on the Verify pages.'],
      ['Check the claim boundaries', 'Be cautious of job guarantees, government-recognition claims, vague salary promises or partner logos with no stated scope. An honest provider says what it is not, how outcomes will be reported and when it has no outcomes yet.'],
      ['Match the level to your current work', 'Foundation is for practical AI literacy. Practitioner is for applied workflows in a specific role. Strategist is for designing initiatives and leading adoption. Executive is for direction, governance and investment. Starting too high usually means weaker evidence; starting too low wastes time.'],
      ['Use a small test before committing', 'Sit a free diagnostic or sample assessment. Read the refund policy and check what support is included in writing. If the provider cannot answer basic questions about assessment, avoid paying.']
    ],
    links: [
      ['Verify our claims', '/outcomes/'],
      ['What we do not claim', '/outcomes/'],
      ['Refund Policy', '/refund-policy/'],
      ['Explore CERT+ credentials', '/cert-plus/certifications/']
    ]
  },
  {
    slug: 'role-based-ai-certifications',
    title: 'Why role-based AI certifications matter',
    dek: 'Generic AI courses teach tools. Role-based certifications prove capability for the job you actually do.',
    kicker: 'Role-based learning',
    sections: [
      ['AI is changing what “qualified” looks like', 'Most job descriptions now mention AI, but the work differs by role. A finance analyst needs forecasting and control workflows; a security analyst needs threat triage and AI risk controls; a product designer needs prototyping and review judgement. A generic “AI for everyone” course cannot evidence all three.'],
      ['From tool knowledge to role capability', 'Role-based learning starts with the tasks, decisions and limits of a specific job. It asks what a competent person should be able to do, what trade-offs they should explain and what artifact would show their work. That makes assessment more concrete and feedback more useful.'],
      ['Why the level matters', 'Two people in the same role may need different depth. Foundation proves shared literacy; Practitioner proves applied workflows; Strategist proves ability to design initiatives and lead adoption; Executive proves judgement on direction, investment and governance. A credential that states its level is easier to interpret than a single generic badge.'],
      ['How TCC CERT+ is structured', 'TCC CERT+ maps 70+ role-based AI certifications across 32 industries, each offered at four levels. Each credential is designed around the role, a level and a published assessment standard. Credential validity is three years; renewal terms are confirmed separately.'],
      ['Read the evidence before you choose', 'Any credential is only useful if you can explain what it assessed and who stands behind it. TCC is an independent education company. TCC CERT+ is an industry credential issued by The Coding Company, not a government licence or regulated qualification, and it does not guarantee a job.']
    ],
    links: [
      ['Browse the catalogue', '/cert-plus/certifications/'],
      ['AI courses by industry', '/ai-courses-for/'],
      ['How assessments are marked', '/cert-plus/certifications/'],
      ['Assessment format', '/assessment/']
    ]
  }
];

function guidesIndex() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Guides', '/cert-plus/blogs/']],
      eyebrow: 'CERT+ guides',
      title: 'Practical guides for role-based <em>AI learning.</em>',
      lede: 'Six short guides on choosing a credential, building evidence and applying AI in specific functions. Each guide links to relevant role tracks and the assessment standard.',
      actions: C.actions(
        C.btn('Browse certifications', '/cert-plus/certifications/'),
        C.btn('Read the rubric', '/cert-plus/certifications/', 'outline')
      )
    }) +
    C.section(
      C.headBlock('All guides', 'Six questions, answered <em>practically.</em>') +
      C.cards(GUIDES.map(function (g) {
        return { kicker: g.kicker, title: g.title, text: g.dek, href: '/cert-plus/blogs/' + g.slug + '/', link: 'Read the guide' };
      }), 3)
    ) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">More from TCC</span><h2 class="cp-h2">Longer guides on the <em>TCC Blog.</em></h2><p class="cp-sub" style="margin-bottom:20px">The main TCC blog covers AI careers, internships, interviews and placement with practical, role-first writing.</p><div class="cp-actions"><a class="btn btn-primary" href="/blog/">Open the TCC Blog</a><a class="btn btn-primary-outline" href="/outcomes/">Verify our claims</a></div></div>' +
      '<div class="x-panel"><span class="x-kicker">Independent learning</span><p style="font-size:15px;line-height:1.75;color:var(--cp-muted);margin:0">TCC CERT+ is an industry credential from The Coding Company. It is not a government licence or regulated qualification, and it does not guarantee employment.</p></div></div>',
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Put it into practice',
      title: 'Find the credential that matches <em>your role.</em>',
      text: 'Browse 70+ role-based AI certifications across 32 industries, or take the free diagnostic to see where to start.',
      primary: ['Find your certification', '/cert-plus/certifications/'],
      secondary: ['Take the diagnostic', '/diagnostic/']
    });
  return C.shell({
    title: 'CERT+ Guides | Role-Based AI Learning | TCC CERT+',
    description: 'Six practical guides on choosing an AI certification, building proof of work and applying AI in finance, marketing and other roles.',
    canonical: C.BASE + '/cert-plus/blogs/',
    body: body,
    active: 'Guides'
  });
}

function guidePage(g) {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: g.title,
    description: g.dek,
    publisher: { '@id': 'https://thecodingcompany.io/#organization' },
    mainEntityOfPage: C.BASE + '/cert-plus/blogs/' + g.slug + '/'
  };
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Guides', '/cert-plus/blogs/'], [g.title, '/cert-plus/blogs/' + g.slug + '/']],
      eyebrow: 'CERT+ guide · ' + g.kicker,
      title: C.esc(g.title),
      lede: g.dek
    }) +
    C.section(
      '<div class="x-split"><article class="cp-prose" style="max-width:760px">' +
      g.sections.map(function (s) { return '<h2>' + C.esc(s[0]) + '</h2><p>' + C.esc(s[1]) + '</p>'; }).join('') +
      '<p class="x-note">Last reviewed: December 2026. This is general guidance, not legal, financial or employment advice. Employers set their own hiring criteria.</p>' +
      '</article><aside class="x-panel"><span class="x-kicker">Related next steps</span><ul class="x-list x-list--tight">' +
      g.links.map(function (l) { return '<li><a href="' + l[1] + '">' + C.esc(l[0]) + '</a></li>'; }).join('') +
      '</ul><div class="cp-actions" style="margin-top:18px"><a class="btn btn-primary" href="/cert-plus/certifications/">Find your certification</a></div></aside></div>'
    ) +
    C.ctaBand({
      label: 'Next step',
      title: 'Turn the reading into <em>evidence.</em>',
      text: 'Take the diagnostic or find the TCC CERT+ credential for your role.',
      primary: ['Find your certification', '/cert-plus/certifications/'],
      secondary: ['Take the diagnostic', '/diagnostic/']
    });
  return C.shell({
    title: g.title + ' | TCC CERT+ Guide',
    description: g.dek,
    canonical: C.BASE + '/cert-plus/blogs/' + g.slug + '/',
    body: body,
    active: 'Guides',
    extraHead: jsonLd(ld)
  });
}

/* ------------------------------------------------------------------ topics */

function tagIndex() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Topics', '/cert-plus/tag/']],
      eyebrow: 'Topics',
      title: 'Browse by <em>topic.</em>',
      lede: 'Guides and certifications grouped by the question you are trying to answer.',
      actions: ''
    }) +
    C.section(
      C.headBlock('Topics', 'Seven ways in.', 'Each topic collects relevant guides and certification tracks.') +
      C.cards(D.TAGS.map(function (t) {
        const count = (t.posts ? t.posts.length : 0) + (t.certs ? t.certs.length : 0);
        return {
          kicker: count + ' resources',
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
      secondary: ['Contact the team', '/contact/']
    });
  return C.shell({
    title: 'Topics | AI Certification Guides | TCC CERT+',
    description: 'Browse CERT+ guides and certifications by topic: AI certification, careers, marketing, finance, healthcare, leadership and Web3.',
    canonical: C.BASE + '/cert-plus/tag/',
    body: body,
    active: 'Guides'
  });
}

function safeGuidePosts(tag) {
  const allowed = new Set(GUIDES.map(function (g) { return '/cert-plus/blogs/' + g.slug + '/'; }));
  return (tag.posts || []).filter(function (p) { return allowed.has(p[1]); });
}

function tagPage(t) {
  const posts = safeGuidePosts(t);
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Topics', '/cert-plus/tag/'], [t.name, '/cert-plus/tag/' + t.slug + '/']],
      eyebrow: 'Topic',
      title: C.esc(t.name),
      lede: t.desc,
      actions: ''
    }) +
    C.section(
      C.headBlock('Reading', 'Guides for this <em>topic.</em>', 'Start with the context, then choose a track.') +
      (posts.length
        ? C.cards(posts.map(function (p) {
            return { kicker: 'Guide', title: p[0], text: 'A practical CERT+ guide on ' + t.name.toLowerCase() + '.', href: p[1], link: 'Read' };
          }), 2)
        : '<p class="cp-sub">Start with <a href="/cert-plus/blogs/how-to-choose-ai-certification/">How to choose the right AI certification</a> or browse <a href="/cert-plus/blogs/">all CERT+ guides</a>.</p>')
    ) +
    C.section(
      C.headBlock('Certifications', 'Tracks that <em>fit.</em>', 'Role-based credentials in this topic area.') +
      C.cards(t.certs.map(function (c) {
        return { kicker: c[1], title: c[0], text: 'A role-based TCC CERT+ credential in this topic area.', href: c[2], link: 'View certification' };
      }), 3),
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Keep exploring',
      title: 'Find the track that <em>matches your work.</em>',
      text: 'Use the directory filters or take the free diagnostic to narrow it down.',
      primary: ['Browse certifications', '/cert-plus/certifications/'],
      secondary: ['Take the diagnostic', '/diagnostic/']
    });
  return C.shell({
    title: t.name + ' | TCC CERT+',
    description: t.desc,
    canonical: C.BASE + '/cert-plus/tag/' + t.slug + '/',
    body: body,
    active: 'Guides'
  });
}

/* ------------------------------------------------------------------ standards pages */

function standardsPage() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Standards', '/cert-plus/board-member/']],
      eyebrow: 'Standards and review',
      title: 'How CERT+ maintains its <em>standard.</em>',
      lede: 'CERT+ publishes how assessments are designed, marked and reviewed, and who is accountable for them. We do not publish advisory-body titles or member names unless the people and mandates are verified and approved for publication.',
      actions: C.actions(
        C.btn('Read the marking rubric', '/cert-plus/certifications/'),
        C.btn('Who writes the papers', '/cert-plus/about-us/', 'outline')
      ),
      art: C.sealArt('STD', 'Strategist', ['<strong>Published</strong> rubric', 'Documented review', 'Public non-claims'])
    }) +
    C.section(
      C.headBlock('How the standard is kept', 'Design, marking and <em>public claims.</em>') +
      C.cards([
        { icon: 'doc', title: 'Assessment design', text: 'Items are drafted from documented role tasks, reviewed for ambiguity and checked against the published rubric.' },
        { icon: 'scale', title: 'Marking quality', text: 'Marking is blind to candidate identity. A sample is double-marked and discrepancies above the threshold are resolved by a third reviewer.' },
        { icon: 'eye', title: 'Public claims', text: 'Rubric, assessment format, stats rules and non-claims are published on the Verify pages before numbers are reported.' },
        { icon: 'users', title: 'People', text: 'Named team members or instructors are published only when their role, biography and consent are verified. No advisory boards or councils are listed without confirmed membership and mandate.' }
      ], 4)
    ) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">Accountability</span><h2 class="cp-h2">No claims without a <em>link.</em></h2><p class="cp-sub" style="margin-bottom:20px">If a statement about assessment or outcomes cannot be traced to something you can read, treat it as marketing rather than fact.</p><ul class="x-list"><li><a href="/cert-plus/certifications/">Marking rubric and pass rule</a></li><li><a href="/assessment/">Assessment format by level</a></li><li><a href="/cert-plus/certifications/">Graded sample answers</a></li><li><a href="/cert-plus/about-us/">Who writes the papers</a></li><li><a href="/outcomes/">What we do not claim</a></li></ul></div>' +
      '<div class="x-panel x-panel--dark"><span class="x-kicker">Known gaps</span><p class="x-quote">“We do not publish advisory boards, founder biographies or outcome percentages until the underlying facts are verified and approved.”</p><p class="x-quote-by">TCC CERT+ · publication rule</p></div></div>',
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Inspect the standard',
      title: 'Read the rule before you <em>enrol.</em>',
      text: 'The rubric, assessment format and non-claims are published so you can judge the credential for yourself.',
      primary: ['Read the rubric', '/cert-plus/certifications/'],
      secondary: ['See assessment format', '/assessment/']
    });
  return C.shell({
    title: 'CERT+ Standards & Assessment Review | TCC CERT+',
    description: 'How TCC CERT+ designs assessments, checks marking quality and keeps public claims verifiable. No unverified advisory bodies or names.',
    canonical: C.BASE + '/cert-plus/board-member/',
    body: body,
    active: 'About'
  });
}

function aboutPage() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['About', '/cert-plus/about-us/']],
      eyebrow: 'About TCC CERT+',
      title: 'Role-based AI credentials from an <em>independent education company.</em>',
      lede: 'The Coding Company (TCC) is an independent AI education and career-readiness company based in Hyderabad, India. TCC CERT+ maps AI capability to real job roles, levels and a published assessment standard.',
      actions: C.actions(
        C.btn('Explore certifications', '/cert-plus/certifications/'),
        C.btn('Verify our claims', '/outcomes/', 'outline')
      ),
      art: C.sealArt('TCC', 'Executive', ['<strong>70+</strong> credentials', '262 job roles', '32 industries'])
    }) +
    C.section(
      C.headBlock('What CERT+ is', 'One catalogue, four <em>levels.</em>')
      + C.statRow([['70+', 'Role-based certifications'], ['3 yr', 'Credential validity'], ['32', 'Industries'], ['4', 'Levels per role']]) +
      '<p class="cp-sub" style="margin-top:24px">Every certification is offered at four levels: Foundation, Practitioner, Strategist and Executive. A credential is designed to be shareable and verifiable, with a three-year validity. Renewal terms are confirmed separately.</p>'
    ) +
    C.section(
      C.headBlock('What CERT+ is not', 'Clear <em>boundaries.</em>') +
      C.cards([
        { icon: 'shield', title: 'Not a government licence', text: 'TCC CERT+ is an industry credential issued by The Coding Company. It is not a government licence, university degree or regulated professional qualification.' },
        { icon: 'badge', title: 'Not a job guarantee', text: 'A credential provides evidence of capability. Employers make their own hiring decisions. TCC does not guarantee a job, internship or salary.' },
        { icon: 'doc', title: 'Not a hidden standard', text: 'The marking rubric, assessment format and pass rule are published. Read them before you commit time or money.' }
      ], 3),
      { cream: true }
    ) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">How the standard is maintained</span><h2 class="cp-h2">Assessment design, marking and <em>public claims.</em></h2><p class="cp-sub" style="margin-bottom:20px">CERT+ publishes how assessments are designed, marked and reviewed, and who is accountable for them. We do not publish advisory-body titles or member names unless the people and mandates are verified and approved.</p><div class="cp-actions"><a class="btn btn-primary" href="/cert-plus/board-member/">Read the standards page</a><a class="btn btn-primary-outline" href="/cert-plus/about-us/">Who writes the papers</a></div></div>' +
      '<div class="x-panel"><span class="x-kicker">Contact</span><p style="font-size:15px;line-height:1.75;color:var(--cp-muted);margin:0 0 12px">Questions about a credential, an assessment or a team programme? A person reads every message and replies within two working days, Monday to Saturday.</p><ul class="x-list x-list--tight"><li><a href="mailto:hello@thecodingcompany.io">hello@thecodingcompany.io</a></li><li><a href="/contact/">Contact page</a></li><li><a href="/partners/">Partner scope</a></li></ul></div></div>'
    ) +
    C.ctaBand({
      label: 'Start with the work',
      title: 'Find the credential for <em>your role.</em>',
      text: 'Browse the catalogue by role and level, or take the free diagnostic to see where to start.',
      primary: ['Browse certifications', '/cert-plus/certifications/'],
      secondary: ['Take the diagnostic', '/diagnostic/']
    });
  return C.shell({
    title: 'About TCC CERT+ | Role-Based AI Credentials | TCC',
    description: 'TCC CERT+ is an independent industry credential from The Coding Company: 70+ role-based certifications across 32 industries and four levels.',
    canonical: C.BASE + '/cert-plus/about-us/',
    body: body,
    active: 'About'
  });
}

/* ------------------------------------------------------------------ business */

function businessHome() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['For Business', '/cert-plus/business-home/']],
      eyebrow: 'CERT+ for business',
      title: 'AI capability for teams, <em>mapped to roles.</em>',
      lede: 'Use TCC CERT+ to map roles to credentials, assess current capability and give learners a verifiable record. Commercial scope is confirmed in writing.',
      actions: C.actions(
        C.btn('Talk to the CERT+ team', '/contact/'),
        C.btn('Explore the catalogue', '/cert-plus/certifications/', 'outline')
      ),
      art: C.sealArt('B2B', 'Executive', ['<strong>Role-mapped</strong> tracks', '<strong>Assessed</strong> capability', 'Verifiable record'])
    }) +
    C.section(
      C.statRow([['70+', 'Role-based certifications', true], ['3 yr', 'Credential validity', true], ['32', 'Industries', true], ['4', 'Levels per role']]) +
      '<p class="cp-note" style="text-align:center">Every credential maps to a role, a level and a published assessment standard.</p>'
    ) +
    C.section(
      C.headBlock('A practical structure', 'Four parts, <em>one conversation.</em>', 'Use the whole loop or start where the gap is sharpest. There are no published client logos or outcome claims here because those require written permission and verified evidence.') +
      C.cards([
        { kicker: '01 · Role mapping', icon: 'target', title: 'Map roles to credentials', text: 'Start with your job architecture. Match role families to CERT+ tracks and levels so people study for the work they actually do.' },
        { kicker: '02 · Diagnostic', icon: 'chart', title: 'Find the baseline', text: 'Use the ten-question AI readiness self-assessment to start a conversation about fluency, workflow, governance, data and leadership. It is a planning aid, not a certification.' },
        { kicker: '03 · Assessment and verification', icon: 'badge', title: 'Assess against the rubric', text: 'Each credential ends in an assessment against a published rubric, with a role artifact and judgement criteria. Credentials are designed to be shareable and verifiable.' },
        { kicker: '04 · Partnership conversation', icon: 'users', title: 'Confirm scope in writing', text: 'Delivery shape, fees, timelines and any integration are confirmed in writing for your organisation. No partnership, accreditation or endorsement is implied by this page.' }
      ], 4),
      { cream: true }
    ) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">How we work with teams</span><h2 class="cp-h2">Built around the roles <em>you already have.</em></h2><p class="cp-sub" style="margin-bottom:22px">We start with your roles and the outcomes you need, then recommend tracks and levels. Commercial scope is confirmed in writing before any commitment.</p><ul class="x-list"><li>Role maps for the functions in scope.</li><li>Level guidance so Foundation, Practitioner, Strategist and Executive cohorts are not mixed by accident.</li><li>Published assessment standards you can share with L&amp;D, risk and the business.</li><li>Clear boundaries: CERT+ is an industry credential, not a government qualification or job guarantee.</li><li>No invented client names, case studies or outcome numbers.</li></ul></div>' +
      '<div class="x-panel x-panel--dark"><span class="x-kicker">The principle</span><p class="x-quote">“The unit of AI capability is not the course. It is the role.”</p><p class="x-quote-by">TCC CERT+ · programme principle</p><div class="x-divider" style="background:rgba(255,255,255,.16)"></div><ul class="x-list x-list--tight" style="margin-top:4px"><li>One shared language across functions.</li><li>One published assessment standard.</li><li>One verifiable record design.</li></ul></div></div>'
    ) +
    C.section(
      C.headBlock('Explore first', 'Read the standard before you <em>talk to us.</em>') +
      C.cards([
        { icon: 'chart', title: 'AI readiness self-check', text: 'Ten questions across five dimensions, scored in the browser. A discussion starter, not a certification.', href: '/cert-plus/ai-score/', link: 'Open the self-check' },
        { icon: 'scale', title: 'ROI planning model', text: 'A conservative calculator for time value and payback. Adjust the inputs; the output is an estimate, not a forecast.', href: '/cert-plus/roi/', link: 'Use the calculator' },
        { icon: 'shield', title: 'Verify our claims', text: 'Rubric, assessment format, graded samples, stats rules and non-claims, all in one place.', href: '/outcomes/', link: 'Read the evidence' }
      ], 3),
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Start with one role',
      title: 'Make AI capability <em>visible.</em>',
      text: 'Tell us the role family and the outcome you need. We will confirm scope and next steps in writing.',
      primary: ['Talk to our team', '/contact/'],
      secondary: ['See the assessment standard', '/cert-plus/certifications/']
    });
  return C.shell({
    title: 'CERT+ for Business | Role-Based AI Capability | TCC',
    description: 'Map roles to TCC CERT+ credentials, assess current capability and give learners a verifiable record. Commercial scope is confirmed in writing.',
    canonical: C.BASE + '/cert-plus/business-home/',
    body: body,
    active: 'For Business'
  });
}

/* ------------------------------------------------------------------ self-check */

function readinessOverview() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['AI Readiness Check', '/cert-plus/ai-score/']],
      eyebrow: 'AI readiness check',
      title: 'A quick AI readiness check <em>for teams.</em>',
      lede: 'A ten-question planning self-assessment across fluency, workflow, governance, data and leadership. It produces a discussion summary and a suggested starting level — not a certification or psychometric test.',
      actions: C.actions(
        C.btn('Take the 10-question self-check', '/cert-plus/ai-score-tool/'),
        C.btn('See the dimensions', '#dimensions', 'outline')
      ),
      art: C.sealArt('AS', 'Strategist', ['<strong>5</strong> dimensions', '<strong>10</strong> questions', 'No sign-up'])
    }) +
    C.section(
      C.headBlock('The dimensions', 'Five things that shape <em>whether AI sticks.</em>', 'Each dimension is scored from your answers, then rolled into one readiness percentage for discussion.') +
      '<div id="dimensions"></div>' +
      C.cards([
        { icon: 'book', title: 'Fluency', text: 'Can people explain what a model does, where it fails and how to prompt and review it consistently?' },
        { icon: 'flow', title: 'Workflow', text: 'Is AI built into recurring work, or does it depend on one enthusiastic person running experiments?' },
        { icon: 'scale', title: 'Governance', text: 'Are data, review and escalation rules clear enough that people can move without waiting for permission?' },
        { icon: 'layers', title: 'Data & tools', text: 'Is the data usable and are the tools approved, supported and evaluated against a standard?' },
        { icon: 'target', title: 'Leadership', text: 'Can leaders name the priorities, the owners and the protected time for capability building?' }
      ], 3),
      { cream: true }
    ) +
    C.section(
      C.headBlock('How the check works', 'Straightforward by <em>design.</em>', 'The value is in the conversation it starts, not a precise score.') +
      C.steps([
        ['Answer ten questions', 'Rate your team from “not yet” to “consistently”. Answer what is true now, not what the roadmap says.'],
        ['Get a discussion summary', 'Your answers roll into one score and five dimension scores, so you can see where the constraint is.'],
        ['Pick a starting point', 'The tool suggests a certification level and domain. Treat it as a planning prompt, not a verdict.']
      ])
    ) +
    C.section(
      C.headBlock('What it is not', 'Clear <em>limits.</em>') +
      C.cards([
        { icon: 'shield', title: 'Not a certification', text: 'The self-check does not award a credential or prove capability. TCC CERT+ assessments are separate and marked against a published rubric.' },
        { icon: 'scale', title: 'Not a psychometric test', text: 'It is a directional planning tool, not a validated psychometric instrument. Do not use it to rank individuals or make employment decisions.' },
        { icon: 'eye', title: 'Not a data collection form', text: 'The self-check runs in your browser. No email or sign-up is required.' }
      ], 3),
      { cream: true }
    ) +
    C.section(
      C.headBlock('FAQ', 'Questions about the <em>check.</em>') +
      C.faq([
        ['Is this a validated assessment?', 'No. It is a directional self-check designed to start a useful conversation. The certification assessments are the assessed part of the system.'],
        ['Do I need to enter an email?', 'No. The score runs entirely in your browser. If you want a team review, you can contact us separately.'],
        ['Can I use it to compare teams?', 'You can, but be careful. A team with a harder use case may score lower on workflow while doing more sophisticated work. Read the dimensions alongside the number.'],
        ['What should we do after the score?', 'Start with the lowest dimension. If governance is the constraint, training alone will not fix it. If fluency is the constraint, start with Foundation.'],
        ['Does a high score mean we are done?', 'No. It means the foundations are in place. The next question is whether AI is creating measurable value, which needs a different assessment.']
      ])
    ) +
    C.ctaBand({
      label: 'Three minutes',
      title: 'Find the constraint <em>before</em> you buy a programme.',
      text: 'Take the self-check, then use the result to decide whether you need foundation training, a role track or a governance fix.',
      primary: ['Take the self-check', '/cert-plus/ai-score-tool/'],
      secondary: ['Talk to the CERT+ team', '/contact/']
    });
  return C.shell({
    title: 'AI Readiness Check for Teams | TCC CERT+',
    description: 'A 10-question planning self-assessment across fluency, workflow, governance, data and leadership. Produces a discussion summary, not a certification.',
    canonical: C.BASE + '/cert-plus/ai-score/',
    body: body,
    active: 'For Business'
  });
}

function readinessTool() {
  const groups = [];
  const seen = {};
  D.SCORE_QUESTIONS.forEach(function (q, idx) {
    if (!seen[q.dim]) { seen[q.dim] = []; groups.push([q.dim, q.dimLabel, seen[q.dim]]); }
    seen[q.dim].push([idx + 1, q.q]);
  });

  function scale(n) {
    const labels = { 1: 'Not yet', 2: 'Rarely', 3: 'Sometimes', 4: 'Often', 5: 'Consistently' };
    return [1, 2, 3, 4, 5].map(function (v) {
      return '<label><input type="radio" name="q' + n + '" value="' + v + '" required /><span><b>' + v + '</b>' + labels[v] + '</span></label>';
    }).join('');
  }

  const form = '<form class="x-quiz-form" id="scoreForm" novalidate>' +
    groups.map(function (g) {
      return '<fieldset class="x-group"><legend>' + C.esc(g[1]) + '</legend>' + g[2].map(function (q) {
        return '<div class="x-q"><p id="q' + q[0] + '-label">' + q[1] + '</p><div class="x-scale" role="radiogroup" aria-labelledby="q' + q[0] + '-label">' +
          scale(q[0]) + '</div></div>';
      }).join('') + '</fieldset>';
    }).join('') +
    '<div class="x-field x-field--full" style="margin-top:22px"><label for="scoreDomain">Which function are you closest to? <span>(optional)</span></label><select id="scoreDomain" name="domain">' +
    D.DOMAIN_OPTIONS.map(function (o) { return '<option value="' + o[0] + '">' + C.esc(o[1]) + '</option>'; }).join('') +
    '</select></div>' +
    '<div class="x-field x-field--full"><button class="btn btn-primary" type="submit">See my score</button><p class="x-status-msg" id="scoreMsg" role="status"></p><p class="x-hint">No email required. Your answers stay in this browser.</p></div>' +
    '</form>';

  const dims = [
    ['fluency', 'Fluency'], ['workflow', 'Workflow'], ['governance', 'Governance'], ['data', 'Data & tools'], ['leadership', 'Leadership']
  ];
  const result = '<aside class="x-result" aria-live="polite">' +
    '<div id="scoreEmpty" class="x-result-empty"><strong style="display:block;color:var(--cp-ink);font-size:15px;margin-bottom:6px">Your score appears here.</strong>Answer all ten questions, then choose your function to get a starting point.</div>' +
    '<div id="scoreResult" hidden>' +
    '<h3>Your readiness</h3><p class="x-hint">Directional planning self-check</p>' +
    '<div class="x-dial" id="scoreDial"><div class="x-dial-inner"><strong id="scoreValue">0</strong><span>out of 100</span></div></div>' +
    '<p class="x-band" id="scoreBand">—</p>' +
    '<p class="x-result-copy" id="scoreCopy"></p>' +
    '<div class="x-dims">' + dims.map(function (d) {
      return '<div><div class="x-dim-row"><span>' + d[1] + '</span><span data-dim-val="' + d[0] + '">0%</span></div><div class="x-bar"><i data-dim-bar="' + d[0] + '"></i></div></div>';
    }).join('') + '</div>' +
    '<div id="scoreRec"></div>' +
    '<div class="x-result-actions"><button class="btn btn-primary-outline" type="button" id="retakeScore">Retake the check</button></div>' +
    '</div></aside>';

  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['AI Readiness Check', '/cert-plus/ai-score/'], ['Self-check', '/cert-plus/ai-score-tool/']],
      eyebrow: '3-minute self-check',
      title: 'Where is your team <em>today?</em>',
      lede: 'Answer what is true now, not what the roadmap says. The result gives a readiness band, five dimension scores and a suggested starting point.'
    }) +
    C.section('<div class="x-quiz">' + form + result + '</div>') +
    C.section(
      C.headBlock('Reading the result', 'Use the constraint, <em>not the number.</em>', 'The total is a conversation starter. The dimension scores tell you what to discuss next.') +
      C.cards([
        { icon: 'target', title: 'Start where you are', text: 'A low foundation score does not mean the team is behind. It means shared language and safe-use rules are the fastest lever.' },
        { icon: 'flow', title: 'Fix the constraint first', text: 'If governance is the lowest dimension, more training will not help. Fix the rules, then train against them.' },
        { icon: 'users', title: 'Compare perspectives', text: 'Run the check with a practitioner, a manager and a risk owner. The gap between their scores is usually the real finding.' }
      ], 3),
      { cream: true }
    ) +
    C.callout('This is a directional planning self-check, not a validated psychometric instrument or a certification. Do not use it to rank individuals or make employment decisions.') +
    C.section(
      C.headBlock('FAQ', 'Questions about the <em>tool.</em>') +
      C.faq([
        ['Do you store my answers?', 'No. The score is calculated in your browser and is not transmitted to TCC.'],
        ['Why ten questions?', 'It is long enough to separate five dimensions and short enough to finish in a meeting. It is a planning aid, not a certification assessment.'],
        ['What if I cannot answer a question?', 'Answer from your own experience and mark the middle option. If you genuinely do not know, that is a finding: the team may not have visibility.'],
        ['Can I share the result?', 'Yes. Take a screenshot or write down the score and dimension values. The tool does not create a shareable report.']
      ])
    ) +
    C.ctaBand({
      label: 'Team view',
      title: 'Turn the score into a <em>plan.</em>',
      text: 'If you want a facilitated team review, a role map and a recommended starting point, talk to us. Commercial scope is confirmed in writing.',
      primary: ['Talk to the CERT+ team', '/contact/'],
      secondary: ['See the readiness dimensions', '/cert-plus/ai-score/']
    });

  return C.shell({
    title: 'AI Readiness Self-Check | 10 Questions | TCC CERT+',
    description: 'Score your team’s AI readiness across fluency, workflow, governance, data and leadership. A planning self-check, not a certification or psychometric test.',
    canonical: C.BASE + '/cert-plus/ai-score-tool/',
    body: body,
    active: 'For Business'
  });
}

/* ------------------------------------------------------------------ ROI */

function roiPage() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['ROI Calculator', '/cert-plus/roi/']],
      eyebrow: 'ROI planning model',
      title: 'A conservative planning model, <em>not a forecast.</em>',
      lede: 'Adjust the inputs to your organisation; the output is an estimate of time value and payback, not a guarantee. Default numbers are illustrative only and are not TCC pricing.',
      actions: C.actions(
        C.btn('Use the calculator', '#calculator'),
        C.btn('See the team programme', '/cert-plus/business-home/', 'outline')
      ),
      art: C.sealArt('ROI', 'Strategist', ['<strong>Editable</strong> assumptions', 'No sign-up', 'Conservative model'])
    }) +
    C.section(
      '<div class="x-roi" id="calculator"><form class="x-roi-form" id="roiForm">' +
      '<div><span class="x-kicker">Your inputs</span><h2 class="cp-h2" style="font-size:26px;margin:0">Model a cohort.</h2></div>' +
      '<div class="x-field"><label for="roiEmployees">People in the cohort</label><input id="roiEmployees" name="employees" type="number" min="1" step="1" value="250" /></div>' +
      '<div class="x-field"><label for="roiSalary">Average annual salary (₹)</label><input id="roiSalary" name="salary" type="number" min="0" step="10000" value="900000" /></div>' +
      '<div class="x-field"><label for="roiHours">Hours saved per person, per week</label><input id="roiHours" name="hours" type="number" min="0" step="0.5" value="3.5" /></div>' +
      '<div class="x-field"><label for="roiAdoption">Adoption rate (%)</label><input id="roiAdoption" name="adoption" type="number" min="0" max="100" step="5" value="60" /></div>' +
      '<div class="x-field"><label for="roiCost">Programme cost per learner (₹)</label><input id="roiCost" name="cost" type="number" min="0" step="1000" value="0" /></div>' +
      '<p class="x-hint">All inputs are editable. The model uses a 2,080-hour working year and does not count revenue upside.</p>' +
      '</form>' +
      '<div class="x-roi-out" aria-live="polite"><span class="x-kicker">Estimated annual value</span><div class="x-roi-num" id="roiValue">₹0</div><p>Time saved × loaded hourly cost × adoption. Before programme cost.</p>' +
      '<div class="x-roi-grid"><div><span>Hours returned</span><strong id="roiHoursOut">0 hours</strong></div><div><span>Programme cost</span><strong id="roiCostOut">₹0</strong></div><div><span>Net value</span><strong id="roiNet">₹0</strong></div><div><span>ROI</span><strong id="roiRoi">0%</strong></div><div><span>Payback</span><strong id="roiPayback">—</strong></div></div>' +
      '<p style="margin-top:18px">A directional model, not a forecast. Use it to frame a conversation, then validate the assumptions with the team that owns the workflow.</p></div></div>',
      { cream: true }
    ) +
    C.section(
      C.headBlock('Assumptions', 'What the model <em>does and does not count.</em>', 'The fastest way to ruin an ROI conversation is to overstate the benefit.') +
      C.cards([
        { icon: 'chart', title: 'Time saved only', text: 'The model counts hours returned to the business. It does not assume those hours convert into revenue or headcount reduction.' },
        { icon: 'users', title: 'Adoption discount', text: 'Only the share of the cohort that changes behaviour counts. A 100% completion rate is not a 100% adoption rate.' },
        { icon: 'scale', title: 'Programme cost', text: 'The per-learner cost is an input, not a quote. It should include delivery, assessment and manager time if you want a full picture.' }
      ], 3)
    ) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">Beyond the number</span><h2 class="cp-h2">What the model <em>leaves out.</em></h2><ul class="x-list"><li>Quality improvements that do not show up as hours saved.</li><li>Risk reduction and faster cycle time, which need their own measures.</li><li>Training time and manager review time, unless you add them to the per-learner cost.</li><li>Differences in adoption between teams and roles.</li></ul></div>' +
      '<div class="x-panel"><span class="x-kicker">How to use this</span><p style="font-size:15px;line-height:1.75;color:var(--cp-muted);margin:0 0 12px">Run three scenarios: a conservative case, your expected case and a stretch case. Show all three. A single precise number invites challenge; a range starts a useful discussion.</p>' + C.note('This tool does not publish or imply a TCC programme price. Commercial scope is confirmed in writing.') + '</div></div>',
      { cream: true }
    ) +
    C.ctaBand({
      label: 'From model to plan',
      title: 'Make the business case <em>defensible.</em>',
      text: 'Bring your assumptions. We will pressure-test the model and confirm scope in writing for the roles you need to change.',
      primary: ['Talk to the CERT+ team', '/contact/'],
      secondary: ['See the readiness check', '/cert-plus/ai-score/']
    });
  return C.shell({
    title: 'AI Training ROI Calculator | TCC CERT+',
    description: 'A conservative planning model for time value and payback. Adjust the assumptions; the output is an estimate, not a forecast or guarantee.',
    canonical: C.BASE + '/cert-plus/roi/',
    body: body,
    active: 'For Business'
  });
}

/* ------------------------------------------------------------------ quality, labs, token */

function qualityPage() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Quality Assurance', '/cert-plus/quality-assurance-certification/']],
      eyebrow: 'Assessment quality',
      title: 'Quality assurance in <em>CERT+ assessment.</em>',
      lede: 'How assessment items are designed, marked and reviewed so a credential means the same thing wherever it is earned. TCC does not claim ISO 17024 or any external accreditation.',
      actions: C.actions(
        C.btn('Read the marking rubric', '/cert-plus/certifications/'),
        C.btn('See assessment format', '/assessment/', 'outline')
      ),
      art: C.sealArt('QA', 'Strategist', ['<strong>Published</strong> rubric', 'Blind marking', 'Review checks'])
    }) +
    C.section(
      C.headBlock('How quality is maintained', 'Three checks, <em>published openly.</em>') +
      C.cards([
        { icon: 'doc', title: 'Assessment design', text: 'Items are drafted from documented role tasks, checked for ambiguity and mapped to the published rubric before use.' },
        { icon: 'scale', title: 'Marking quality', text: 'Marking is blind to candidate identity. A sample is double-marked and discrepancies above the threshold are resolved by a third reviewer.' },
        { icon: 'eye', title: 'Public reporting', text: 'Rubric, format, stats rules and non-claims are published on Verify. We publish no placement percentage until a cohort completes a full cycle.' }
      ], 3)
    ) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">Read the rules</span><h2 class="cp-h2">The standard is <em>inspectable.</em></h2><ul class="x-list"><li><a href="/cert-plus/certifications/">Marking rubric, weights and pass rule</a></li><li><a href="/assessment/">Assessment format by level and retake rules</a></li><li><a href="/cert-plus/certifications/">Graded sample answers at three quality levels</a></li><li><a href="/cert-plus/about-us/">Who writes the papers</a></li><li><a href="/outcomes/">What we do not claim</a></li></ul></div>' +
      '<div class="x-panel"><span class="x-kicker">Boundary</span><p style="font-size:15px;line-height:1.75;color:var(--cp-muted);margin:0 0 12px">TCC CERT+ is an industry credential issued by The Coding Company. It is not a government licence or regulated professional qualification. We do not claim accreditation we do not hold.</p><div class="cp-actions"><a class="btn btn-primary" href="/outcomes/">Verify our claims</a></div></div></div>',
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Read before you enrol',
      title: 'Judge the standard for <em>yourself.</em>',
      text: 'The rubric and assessment format are published before you pay.',
      primary: ['Read the rubric', '/cert-plus/certifications/'],
      secondary: ['See assessment format', '/assessment/']
    });
  return C.shell({
    title: 'Assessment Quality Assurance | CERT+ | TCC',
    description: 'How TCC CERT+ designs, marks and reviews assessments against a published rubric. No unverified accreditation claims.',
    canonical: C.BASE + '/cert-plus/quality-assurance-certification/',
    body: body,
    active: 'About'
  });
}

function labsPage() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['CERT+ Labs', '/cert-plus/ai-certs-labs/']],
      eyebrow: 'CERT+ Labs',
      title: 'Supervised practice that <em>produces evidence.</em>',
      lede: 'CERT+ Labs are applied practice activities designed to build role-relevant evidence. They are learning practice, not separately accredited qualifications.',
      actions: C.actions(
        C.btn('Browse certifications', '/cert-plus/certifications/'),
        C.btn('Read the rubric', '/cert-plus/certifications/', 'outline')
      ),
      art: C.sealArt('LAB', 'Practitioner', ['<strong>4</strong> lab types', 'Applied practice', 'Not a separate qualification'])
    }) +
    C.section(
      C.headBlock('Lab types', 'Four ways to practise <em>the work.</em>', 'Labs are practice — assessment for a credential is separate and marked against the published rubric.') +
      C.cards([
        { icon: 'book', title: 'Prompt labs', text: 'Write, test and review prompts against a simple rubric. Keep a log of what changed and why.' },
        { icon: 'flow', title: 'Agent labs', text: 'Design a small task with clear tool boundaries, failure handling and human review points.' },
        { icon: 'chart', title: 'Evaluation labs', text: 'Build a small evaluation set, score outputs and explain where the measure could mislead.' },
        { icon: 'shield', title: 'Governance labs', text: 'Draft a use rule, risk note or review checklist for a realistic role scenario.' }
      ], 4)
    ) +
    C.callout('CERT+ Labs are learning practice. Completing a lab does not award a credential and does not create a separately accredited qualification. To earn a TCC CERT+ credential, sit the relevant certification assessment.')
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">How labs fit</span><h2 class="cp-h2">Practice, then <em>assessment.</em></h2><p class="cp-sub" style="margin-bottom:20px">Use labs to build a role artifact you can inspect, explain and improve. The credential assessment asks you to show judgement and trade-offs, not just output.</p><div class="cp-actions"><a class="btn btn-primary" href="/cert-plus/categories/">Browse the catalogue</a><a class="btn btn-primary-outline" href="/cert-plus/certifications/">See graded samples</a></div></div>' +
      '<div class="x-panel"><span class="x-kicker">Boundary</span><p style="font-size:15px;line-height:1.75;color:var(--cp-muted);margin:0">TCC CERT+ Labs are not a separately accredited qualification. TCC is an independent education company and does not guarantee employment.</p></div></div>',
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Find the credential',
      title: 'Turn practice into <em>proof.</em>',
      text: 'Browse role-based credentials or take the diagnostic to choose a starting level.',
      primary: ['Browse certifications', '/cert-plus/certifications/'],
      secondary: ['Take the diagnostic', '/diagnostic/']
    });
  return C.shell({
    title: 'CERT+ Labs | Supervised AI Practice | TCC CERT+',
    description: 'CERT+ Labs are applied practice activities across prompt, agent, evaluation and governance work. Learning practice, not a separately accredited qualification.',
    canonical: C.BASE + '/cert-plus/ai-certs-labs/',
    body: body,
    active: ''
  });
}

function tokenPage() {
  const card = C.credentialCard({
    level: 'SAMPLE',
    title: 'Sample Credential Record',
    role: 'SAMPLE — NOT AN ISSUED CREDENTIAL',
    code: 'SAMPLE-0000',
    date: 'Sample only'
  });
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Credential Record', '/cert-plus/token/']],
      eyebrow: 'Verifiable credential record',
      title: 'What a CERT+ credential record is <em>designed to show.</em>',
      lede: 'A TCC CERT+ credential is designed to be shareable and verifiable. This page explains the record structure. The sample below is illustrative and is not an issued credential.',
      actions: C.actions(
        C.btn('Verify our claims', '/outcomes/'),
        C.btn('Credential validity', '/cert-plus/recertification/', 'outline')
      ),
      art: C.sealArt('VR', 'Practitioner', ['<strong>Role</strong> named', 'Level named', '3-year validity'])
    }) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">What the record shows</span><h2 class="cp-h2">A credential is more than <em>a badge image.</em></h2><ul class="x-list"><li>The holder and the credential title.</li><li>The role, level and assessment standard.</li><li>Issue date and three-year validity period.</li><li>A record identifier designed for verification.</li><li>A status field that reflects the current record.</li></ul>' +
      '<div class="cp-actions"><a class="btn btn-primary" href="/cert-plus/certifications/">Read the marking rubric</a></div></div>' +
      '<div class="x-panel"><span class="x-kicker">Sample — not an issued credential</span>' + card + C.note('This record is a layout illustration. It does not represent a real person, result or verification lookup.') + '</div></div>'
    ) +
    C.section(
      C.headBlock('Claims we avoid', 'No unverified <em>token or blockchain claims.</em>', 'A credential record does not need hype to be useful.') +
      C.cards([
        { icon: 'shield', title: 'No blockchain claim', text: 'We do not claim a blockchain, token standard or wallet integration unless it is actually implemented and documented.' },
        { icon: 'badge', title: 'No fake verification lookup', text: 'This page does not pretend to be a live verification portal. It describes the record design and links to our published standards.' },
        { icon: 'debt' in C.ICONS ? 'debt' : 'doc', title: 'Renewal terms confirmed separately', text: 'Credentials are designed to be valid for three years. Renewal and recertification terms are confirmed separately in writing.' }
      ], 3),
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Read before you share',
      title: 'What we claim, and <em>what we do not.</em>',
      text: 'Inspect the rubric, assessment format and non-claims behind every TCC CERT+ credential.',
      primary: ['Verify our claims', '/outcomes/'],
      secondary: ['Read what we do not claim', '/outcomes/']
    });
  return C.shell({
    title: 'Verifiable Credential Record | TCC CERT+',
    description: 'What a TCC CERT+ credential record is designed to show: holder, role, level, validity and status. Sample clearly marked; no unverified token claims.',
    canonical: C.BASE + '/cert-plus/token/',
    body: body,
    active: 'About'
  });
}

/* ------------------------------------------------------------------ credential policies */

function recertPage() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Credential Validity', '/cert-plus/recertification/']],
      eyebrow: 'Validity and renewal',
      title: 'Credential validity and <em>renewal.</em>',
      lede: 'TCC CERT+ credentials are designed to be valid for three years from issue. Renewal terms are confirmed separately and in writing before any payment is taken.',
      actions: C.actions(
        C.btn('Request a credential review', '/cert-plus/recertification-request-form/'),
        C.btn('Contact the team', '/contact/', 'outline')
      )
    }) +
    C.section(
      C.headBlock('What is published today', 'Three years, <em>confirmed separately.</em>') +
      C.cards([
        { icon: 'badge', title: 'Validity period', text: 'A TCC CERT+ credential is valid for three years from the date of issue.' },
        { icon: 'doc', title: 'Renewal terms', text: 'Renewal requirements, any fee and the evidence required are confirmed separately for each credential and published before renewal is due.' },
        { icon: 'users', title: 'Manual review', text: 'Requests about a lapsed credential, a name change or a record question are reviewed by a person. Any fee is confirmed in writing before processing.' }
      ], 3)
    ) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">Need to contact us?</span><h2 class="cp-h2">Use the <em>request form.</em></h2><p class="cp-sub" style="margin-bottom:20px">For a credential record question, a lapsed credential or a name change, send the details through the request form. We aim to respond within five working days.</p><div class="cp-actions"><a class="btn btn-primary" href="/cert-plus/recertification-request-form/">Open the request form</a><a class="btn btn-primary-outline" href="/outcomes/">What we do not claim</a></div></div>' +
      '<div class="x-panel"><span class="x-kicker">Boundary</span><p style="font-size:15px;line-height:1.75;color:var(--cp-muted);margin:0">TCC CERT+ is an industry credential, not a government licence or regulated qualification. Renewal does not guarantee a job or promotion.</p></div></div>',
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Keep your record current',
      title: 'Questions about a <em>credential?</em>',
      text: 'Send the request form or contact the team. We confirm any terms in writing.',
      primary: ['Request a review', '/cert-plus/recertification-request-form/'],
      secondary: ['Contact us', '/contact/']
    });
  return C.shell({
    title: 'Credential Validity & Renewal | TCC CERT+',
    description: 'TCC CERT+ credentials are designed to be valid for three years. Renewal terms are confirmed separately in writing before any payment.',
    canonical: C.BASE + '/cert-plus/recertification/',
    body: body,
    active: 'About'
  });
}

function reattemptPage() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Retake Policy', '/cert-plus/re-attempt/']],
      eyebrow: 'Retake and re-attempt',
      title: 'Retake and re-attempt <em>policy.</em>',
      lede: 'The published CERT+ assessment rules include one retake within 30 days. The higher score stands and both attempts remain visible to the candidate.',
      actions: C.actions(
        C.btn('Read assessment format', '/assessment/'),
        C.btn('Read the marking rubric', '/cert-plus/certifications/', 'outline')
      )
    }) +
    C.section(
      C.headBlock('The published rule', 'One retake within <em>30 days.</em>') +
      C.cards([
        { icon: 'doc', title: 'Eligibility', text: 'A candidate who does not meet the pass standard may retake the assessment once within 30 days.' },
        { icon: 'chart', title: 'Scoring', text: 'The higher score stands. Both attempts remain visible to the candidate.' },
        { icon: 'scale', title: 'Feedback', text: 'Results are reported against the rubric criteria so you know which criterion to improve.' },
        { icon: 'shield', title: 'Integrity', text: 'A result may be invalidated where a candidate cannot explain their artifact, does not disclose permitted AI use or submits work with multiple authors.' }
      ], 4)
    ) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">Before you book</span><h2 class="cp-h2">Check the <em>format.</em></h2><p class="cp-sub" style="margin-bottom:20px">Duration, format, AI-tool rules and marking differ by level. Read the published assessment format before booking a retake.</p><div class="cp-actions"><a class="btn btn-primary" href="/assessment/">Assessment format by level</a><a class="btn btn-primary-outline" href="/contact/">Talk to the team</a></div></div>' +
      '<div class="x-panel"><span class="x-kicker">Fee and scheduling</span><p style="font-size:15px;line-height:1.75;color:var(--cp-muted);margin:0">Any retake fee and scheduling terms are confirmed in writing before you book. We do not publish an unconfirmed fee here.</p></div></div>',
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Read the rules',
      title: 'Know the standard <em>before you sit it.</em>',
      text: 'The rubric, pass mark and invalidation rules are published in full.',
      primary: ['See assessment format', '/assessment/'],
      secondary: ['Read the rubric', '/cert-plus/certifications/']
    });
  return C.shell({
    title: 'Retake & Re-attempt Policy | TCC CERT+',
    description: 'CERT+ assessment retake rules: one retake within 30 days, the higher score stands, and both attempts remain visible to the candidate.',
    canonical: C.BASE + '/cert-plus/re-attempt/',
    body: body,
    active: 'About'
  });
}

function recertFormPage() {
  const certOptions = ['AI Foundation', 'AI for Everyone', 'AI Executive Fundamentals', 'AI Marketing', 'AI Sales', 'AI Finance', 'AI Human Resources', 'AI Legal', 'AI Developer', 'AI Security Practitioner', 'AI Cloud', 'AI Data', 'AI Healthcare Practitioner', 'AI Doctor', 'AI Nurse', 'Other (listed in details)'];
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Credential Validity', '/cert-plus/recertification/'], ['Request Form', '/cert-plus/recertification-request-form/']],
      eyebrow: 'Credential request',
      title: 'Request a <em>credential review.</em>',
      lede: 'Use this form for a question about a credential record, a lapsed credential or a name change. We review every request manually. Any fee or renewal requirement is confirmed in writing before processing.',
      actions: ''
    }) +
    C.section(
      '<div class="x-split"><div>' +
      '<form class="x-form" data-mailto data-to="' + C.EMAIL + '" data-subject="CERT+ credential request">' +
      '<div class="x-field"><label for="r-name">Full name</label><input id="r-name" name="name" autocomplete="name" required /></div>' +
      '<div class="x-field"><label for="r-email">Email used for your credential</label><input id="r-email" name="email" type="email" autocomplete="email" required /></div>' +
      '<div class="x-field"><label for="r-id">Credential ID <span>(if known)</span></label><input id="r-id" name="credential_id" placeholder="e.g. AF-101-XXXX" /></div>' +
      '<div class="x-field"><label for="r-cert">Certification</label><select id="r-cert" name="certification" required><option value="">Select a certification</option>' + certOptions.map(function (c) { return '<option>' + C.esc(c) + '</option>'; }).join('') + '</select></div>' +
      '<div class="x-field"><label for="r-date">Assessment date <span>(if known)</span></label><input id="r-date" name="assessment_date" type="date" /></div>' +
      '<div class="x-field"><label for="r-reason">Reason for the request</label><select id="r-reason" name="reason" required><option value="">Select a reason</option><option>Credential renewal question</option><option>Name change</option><option>Replacement record question</option><option>Disputed result / appeal</option><option>Verification question</option><option>Other</option></select></div>' +
      '<div class="x-field x-field--full"><label for="r-details">Details</label><textarea id="r-details" name="details" placeholder="Tell us what changed and what outcome you need." required></textarea></div>' +
      '<div class="x-field x-field--full"><button class="btn btn-primary" type="submit">Send request</button><p class="x-status-msg" role="status"></p><p class="x-hint">This opens your email app with the details you entered. If nothing opens, email <a href="mailto:' + C.EMAIL + '">' + C.EMAIL + '</a>. Do not include sensitive identity documents by email unless we ask for them.</p></div>' +
      '</form></div>' +
      '<div><div class="x-panel"><span class="x-kicker">Before you start</span><h3 style="font-size:18px;margin:0 0 12px">Useful details</h3><ul class="x-list x-list--tight"><li>Your credential ID if you have it.</li><li>The email you used when you enrolled.</li><li>The certification title and approximate assessment date.</li><li>A clear description of what you need.</li></ul></div>' +
      '<div class="x-panel" style="margin-top:18px"><span class="x-kicker">What happens next</span><ul class="x-list x-list--tight"><li>We locate the record and confirm the holder.</li><li>We explain the requirement or correction that applies.</li><li>Any fee or renewal requirement is confirmed in writing before processing.</li></ul></div>' +
      '<div class="x-panel" style="margin-top:18px"><span class="x-kicker">Related</span><ul class="x-list x-list--tight"><li><a href="/cert-plus/recertification/">Credential validity and renewal</a></li><li><a href="/cert-plus/re-attempt/">Retake policy</a></li><li><a href="/outcomes/">What we do not claim</a></li></ul></div></div></div>'
    ) +
    C.section(
      C.headBlock('FAQ', 'Questions about <em>requests.</em>') +
      C.faq([
        ['What if I cannot find my credential ID?', 'Use the email you enrolled with and tell us the certification and approximate date. We will try to locate the record.'],
        ['Does a name change require a new assessment?', 'A documented name change updates the record where the evidence is accepted. We will tell you what evidence is needed.'],
        ['Is there a fee?', 'Any administrative or renewal fee is confirmed in writing before processing. We do not publish an unconfirmed fee.'],
        ['How long does it take?', 'We aim to respond within five working days. Complex appeals or missing evidence take longer.']
      ]),
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Need the policy first?',
      title: 'Read the <em>validity rule.</em>',
      text: 'The credential validity page explains the three-year validity and what is confirmed separately.',
      primary: ['Credential validity', '/cert-plus/recertification/'],
      secondary: ['Retake policy', '/cert-plus/re-attempt/']
    });
  return C.shell({
    title: 'Credential Review Request Form | TCC CERT+',
    description: 'Request a TCC CERT+ credential review for a renewal question, name change, record question or verification query.',
    canonical: C.BASE + '/cert-plus/recertification-request-form/',
    body: body,
    active: 'About'
  });
}

/* ------------------------------------------------------------------ insights */

function insightsPage() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Insights', '/cert-plus/insights/']],
      eyebrow: 'CERT+ insights',
      title: 'Practical thinking on role-based <em>AI capability.</em>',
      lede: 'Short reads on choosing a credential, building evidence and applying AI in real roles — drawn from the CERT+ guides and the TCC Blog.',
      actions: C.actions(
        C.btn('Read all CERT+ guides', '/cert-plus/blogs/'),
        C.btn('Open the TCC Blog', '/blog/', 'outline')
      )
    }) +
    C.section(
      C.headBlock('Start here', 'Guides for <em>practical decisions.</em>') +
      C.cards(GUIDES.map(function (g) {
        return { kicker: g.kicker, title: g.title, text: g.dek, href: '/cert-plus/blogs/' + g.slug + '/', link: 'Read the guide' };
      }), 3)
    ) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">More from TCC</span><h2 class="cp-h2">Career guides and <em>placement context.</em></h2><p class="cp-sub" style="margin-bottom:20px">The TCC Blog covers AI internships, placement programmes, interviews and role transitions. The Verify pages publish the rules behind our assessment claims.</p><div class="cp-actions"><a class="btn btn-primary" href="/blog/">Open the TCC Blog</a><a class="btn btn-primary-outline" href="/outcomes/">Verify our claims</a></div></div>' +
      '<div class="x-panel"><span class="x-kicker">No invented news</span><p style="font-size:15px;line-height:1.75;color:var(--cp-muted);margin:0">We do not publish launch announcements, community milestones or enterprise case studies unless the facts and permissions are verified. When there is something real to report, it will appear here and on the TCC Blog.</p></div></div>',
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Put it to work',
      title: 'Choose the credential for <em>your role.</em>',
      text: 'Browse the catalogue or take the diagnostic to find a starting point.',
      primary: ['Browse certifications', '/cert-plus/certifications/'],
      secondary: ['Take the diagnostic', '/diagnostic/']
    });
  return C.shell({
    title: 'Insights | Role-Based AI Capability | TCC CERT+',
    description: 'Practical CERT+ insights on role-based AI learning, choosing a credential and building evidence of capability.',
    canonical: C.BASE + '/cert-plus/insights/',
    body: body,
    active: 'Guides'
  });
}

/* ------------------------------------------------------------------ hub */

function hubPage() {
  const dataSrc = fs.readFileSync(path.join(PUBLIC, 'certs-data.js'), 'utf8');
  const vctx = { console };
  vm.createContext(vctx);
  vm.runInContext(dataSrc, vctx, { filename: 'certs-data.js' });
  const CERT = vctx.CERT;
  const industries = CERT.industries || [];
  const roleTracks = industries.reduce(function (n, ind) { return n + (ind.roles ? ind.roles.length : 0); }, 0);
  const quick = [
    { title: 'TCC CERT+', text: 'Role-based AI certifications across 32 industries and four levels. Prove capability for the work you do.', href: '/cert-plus/certifications/', link: 'Find your certification', kicker: 'Credential' },
    { title: 'Prep+', text: 'Six practice tracks, 71 company hubs and 213 timed TCC papers with worked solutions.', href: '/prep+/companies/', link: 'Open Prep+', kicker: 'Practice' },
    { title: 'TCC Diagnostic', text: '15 questions in 15 minutes, scored instantly with explanations.', href: '/diagnostic/', link: 'Take the diagnostic', kicker: 'Free baseline' },
    { title: 'TCC Placement Partner', text: 'Portfolio, resume and interview support for eligible learners. Not a job guarantee.', href: '/placement/', link: 'Check eligibility', kicker: 'Career support' },
    { title: 'Projects & Gigs', text: 'Build a portfolio from curated public projects and apply for paid short-term work with clear scope.', href: '/projects/', link: 'Explore Projects', kicker: 'Proof of work' },
    { title: '100 Club', text: 'A build-first toolkit and playbook for campus E-Cells.', href: '/100-club/', link: 'Apply for the toolkit', kicker: 'Campus' }
  ];
  const resources = [
    ['Role-based certifications vs generic certificates', '/blog/role-based-ai-certifications-vs-generic.html', 'Why role and level matter more than another generic certificate.'],
    ['How to get an AI internship', '/blog/how-to-get-ai-internship-2026.html', 'A step-by-step route from skills and portfolio to outreach and interviews.'],
    ['How to read a job description', '/blog/how-to-read-a-job-description.html', 'Decode the three tiers of requirement and map your evidence to them.'],
    ['How to work with AI', '/blog/how-to-work-with-ai.html', 'A practical workflow for using AI on real work with review and judgement.'],
    ['AI tools in interviews', '/blog/ai-tools-in-interviews.html', 'What is allowed, what gets candidates rejected and how to disclose tool use.'],
    ['Placement Partner overview', '/placement/', 'How structured placement support works for eligible learners.'],
    ['Projects', '/projects/', 'Curated public repositories you can use to build portfolio work.'],
    ['WorkSim (pilot)', '/worksim/', 'Practise scoping, building and explaining AI work tasks in the browser.'],
    ['Verify our claims', '/outcomes/', 'The rubric, assessment format, graded samples and non-claims behind CERT+.']
  ];
  const industryCards = industries.map(function (ind) {
    const dir = path.join(PUBLIC, 'ai-courses-for', ind.id);
    const href = fs.existsSync(path.join(dir, 'index.html')) ? '/ai-courses-for/' + ind.id + '/' : '/cert-plus/certifications/';
    const count = ind.roles ? ind.roles.length : 0;
    return { kicker: count + ' role ' + (count === 1 ? 'track' : 'tracks') + ' in this industry', title: ind.name, text: 'Explore credentials mapped to roles in ' + ind.name.toLowerCase() + '.', href: href, link: 'View industry' };
  });
  const body =
    C.pageHero({
      eyebrow: 'TCC CERT+',
      title: 'Every role is becoming an AI role. <em>Prove yours with a real credential.</em>',
      lede: 'TCC CERT+ maps 70+ role-based AI certifications across 32 industries and four levels — Foundation, Practitioner, Strategist and Executive. Start with the role you have, or the one you want next.',
      actions: C.actions(
        C.btn('Explore all certifications', '/cert-plus/certifications/'),
        C.btn('Talk to the CERT+ team', '/contact/', 'outline')
      ),
      art: C.sealArt('CERT+', 'Executive', ['<strong>70+</strong> credentials', '262 job roles', '32 industries', '4 levels'])
    }) +
    C.section(
      C.statRow([['70+', 'Role-based certifications'], ['3 yr', 'Credential validity'], ['32', 'Industries'], ['4', 'Levels per role']]) +
      C.note('Industry credentials issued by The Coding Company. Not a government licence or regulated qualification.')
    ) +
    C.section(
      C.headBlock('Who it is for', 'Built for learners, teams and <em>training partners.</em>', 'Use CERT+ to structure your own AI development, map AI upskilling across a team, or add a role-based credential catalogue to your training offering. Every credential is tied to a job role, a level and a published assessment standard.') +
      C.cards([
        { icon: 'book', title: 'Learners and professionals', text: 'Find the certification that matches the work you do or want to do next, and start at the level that fits your experience.' },
        { icon: 'users', title: 'Teams and managers', text: 'Map AI upskilling to roles, set a shared standard and give learners a verifiable record.' },
        { icon: 'building', title: 'Training partners', text: 'Discuss adding role-based credentials to your programmes. Commercial scope is confirmed in writing.' }
      ], 3),
      { cream: true }
    ) +
    C.section(
      C.headBlock('Find your role', 'Find your role. <em>See your credential.</em>', 'TCC CERT+ covers 70+ role-based AI certifications across 32 industries. Each role has four levels, so you can start at the level that matches your experience and move up as your responsibilities grow.') +
      C.cards([
        { icon: 'target', title: 'Search by job title', text: 'Type the role you have or want. We map common titles to the closest validated role.', href: '/cert-plus/certifications/', link: 'Search the catalogue' },
        { icon: 'layers', title: 'Choose your level', text: 'Foundation for practical AI literacy; Practitioner for applied role workflows; Strategist for initiative design and adoption; Executive for strategy and governance.' },
        { icon: 'shield', title: 'Check the standard', text: 'Read what is assessed, how marks are earned and what invalidates a result before you enrol.', href: '/cert-plus/certifications/', link: 'Read the rubric' }
      ], 3) +
      C.callout('Not sure which level fits? <a href="/diagnostic/">Take the 15-minute diagnostic</a>.')
    ) +
    C.section(
      C.headBlock('How CERT+ works', 'From role to evidence in <em>three steps.</em>', 'A clear path from the job you do to a credential you can defend.') +
      C.steps([
        ['Choose your role and level', 'Start with the job you do or want. Each role has four levels, from Foundation to Executive.'],
        ['Learn and build', 'Work through applied learning and produce a role-relevant artifact that a colleague or reviewer could inspect.'],
        ['Assess and verify', 'Sit the level-specific assessment against the published rubric. If you pass, your credential is designed to be verifiable and valid for three years.']
      ]),
      { cream: true }
    ) +
    C.section(
      C.headBlock('Catalogue preview', '262 role tracks. 32 industries. <em>Four levels.</em>', 'Role-based credentials built for the work people actually do. Browse by industry or search the full catalogue.') +
      C.cards(industryCards, 4) +
      '<div class="cp-actions" style="margin-top:22px"><a class="btn btn-primary" href="/cert-plus/certifications/">Open the full catalogue</a></div>'
    ) +
    C.section(
      C.headBlock('Proof', 'Proof you can check. <em>Not claims you have to trust.</em>', 'CERT+ is built around a published assessment standard. You can inspect the rubric, assessment format and graded examples before you pay.') +
      C.cards([
        { icon: 'badge', title: 'A credential designed to resolve', text: 'Every credential maps to a role, a level and a verification design. Employers can check the claim rather than read a badge image.', href: '/outcomes/', link: 'See how verification works' },
        { icon: 'chart', title: 'A diagnostic, not a guess', text: 'The 15-minute diagnostic gives a baseline and points to a relevant pathway.', href: '/diagnostic/', link: 'Take the diagnostic' },
        { icon: 'flow', title: 'Practice that mirrors the round', text: 'Prep+ adds original company-style practice, aptitude, coding, DSA and technical drills.', href: '/prep+/', link: 'Open Prep+' },
        { icon: 'users', title: 'Support through the offer', text: 'Placement Partner adds portfolio, resume and interview support for eligible learners. Outcomes are counted in the open.', href: '/placement/', link: 'Explore Placement Partner' }
      ], 4),
      { cream: true }
    ) +
    C.section(
      C.headBlock('Resources', 'Guides and <em>practical next steps.</em>') +
      C.cards(resources.map(function (r) { return { kicker: 'Guide', title: r[0], text: r[2], href: r[1], link: 'Read more' }; }), 3) +
      '<div class="cp-actions" style="margin-top:22px"><a class="btn btn-primary-outline" href="/cert-plus/blogs/">Read all CERT+ guides</a><a class="btn btn-primary-outline" href="/cert-plus/courses/">Explore short courses</a></div>'
    ) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">Business and partners</span><h2 class="cp-h2">Bring CERT+ to your team or <em>classroom.</em></h2><p class="cp-sub" style="margin-bottom:20px">Use CERT+ to structure AI upskilling across a workforce, or discuss adding role-based credentials to your training programmes. Commercial scope is confirmed in writing; no partnership, accreditation or endorsement is implied by this page.</p><div class="cp-actions"><a class="btn btn-primary" href="/cert-plus/business-home/">Explore CERT+ for business</a><a class="btn btn-primary-outline" href="/contact/">Talk to the CERT+ team</a></div></div><div class="x-panel"><span class="x-kicker">CERT+ at a glance</span><ul class="x-list x-list--tight"><li>70+ role-based certifications</li><li>262 validated job roles across 32 industries</li><li>Four levels: Foundation, Practitioner, Strategist, Executive</li><li><a href="/cert-plus/certifications/">Browse the catalogue</a></li><li><a href="/cert-plus/certifications/">Read the marking rubric</a></li></ul></div></div>',
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Find your credential',
      title: 'AI capability, <em>made provable.</em>',
      text: 'Start with the role you have or the one you want next. CERT+ is a TCC programme.',
      primary: ['Explore all certifications', '/cert-plus/certifications/'],
      secondary: ['Take the diagnostic', '/diagnostic/']
    });
  return C.shell({
    title: 'TCC CERT+ | Role-Based AI Certifications',
    description: '70+ role-based AI certifications across 32 industries and four levels. Explore TCC CERT+ and see how capability is assessed and verified.',
    canonical: C.BASE + '/cert-plus/',
    body: body,
    active: ''
  });
}

/* ------------------------------------------------------------------ generate */

// Remove legacy clone pages while preserving assets, the hand-written hub and the
// certifications tree generated by build-cert-plus-pages.js.
const KEEP = new Set(['assets', 'certifications', 'index.html', 'sitemap.xml', 'robots.txt', '404.html']);
for (const entry of fs.readdirSync(CP)) {
  if (KEEP.has(entry)) continue;
  fs.rmSync(path.join(CP, entry), { recursive: true, force: true });
}

writeReal('courses', coursesIndex());
D.COURSES.forEach(function (c) { writeReal('courses/' + c.slug, coursePage(c)); });

writeReal('roles', rolesIndex());
D.ROLES.forEach(function (r) { writeReal('role/' + r.slug, rolePage(r)); });

writeReal('blogs', guidesIndex());
GUIDES.forEach(function (g) { writeReal('blogs/' + g.slug, guidePage(g)); });

writeReal('tag', tagIndex());
D.TAGS.forEach(function (t) { writeReal('tag/' + t.slug, tagPage(t)); });

writeReal('board-member', standardsPage());
writeReal('about-us', aboutPage());
writeReal('business-home', businessHome());
writeReal('ai-score', readinessOverview());
writeReal('ai-score-tool', readinessTool());
writeReal('roi', roiPage());
writeReal('quality-assurance-certification', qualityPage());
writeReal('ai-certs-labs', labsPage());
writeReal('token', tokenPage());
writeReal('recertification', recertPage());
writeReal('re-attempt', reattemptPage());
writeReal('recertification-request-form', recertFormPage());
writeReal('insights', insightsPage());

fs.writeFileSync(path.join(CP, 'index.html'), hubPage(), 'utf8');

/* ------------------------------------------------------ noindex redirect stubs */

const REDIRECTS = {
  'affiliate-partner': ['/partners/', 'CERT+ affiliate partnerships'],
  'association-partner': ['/partners/', 'CERT+ association partnerships'],
  'authorized-academic-partner': ['/partners/', 'CERT+ academic partnerships'],
  'authorized-partners': ['/partners/', 'CERT+ partner directory'],
  'authorized-training-partner': ['/partners/', 'CERT+ training partnerships'],
  'become-an-authorized-partner': ['/cert-plus/business-home/', 'Become a CERT+ partner'],
  'become-a-trainer': ['/cert-plus/business-home/', 'Trainer programme'],
  'find-a-training-partner': ['/cert-plus/business-home/', 'Training partner directory'],
  'aict-advisory-board': ['/cert-plus/about-us/', 'AICT advisory board'],
  'aict-program': ['/cert-plus/business-home/', 'AICT trainer programme'],
  'ai-military': ['/cert-plus/', 'Military and veterans pathway'],
  'business-advisory-board': ['/cert-plus/about-us/', 'Business advisory board'],
  'partner-advisory-board': ['/cert-plus/about-us/', 'Partner advisory board'],
  'partner-home': ['/partners/', 'Partner home'],
  'vendor-microsoft': ['/outcomes/', 'Vendor certification mapping'],
  'mobile-app': ['/cert-plus/', 'CERT+ mobile app'],
  'integrations': ['/cert-plus/business-home/', 'CERT+ integrations'],
  'role-based-solution': ['/cert-plus/', 'Role-based solution'],
  'certification-process': ['/assessment/', 'Certification process'],
  'compliance-and-polices': ['/outcomes/', 'Compliance and policies'],
  'data-security-privacy': ['/privacy-policy/', 'Data security and privacy'],
  'gdpr-compliance': ['/privacy-policy/', 'Data protection'],
  'privacy-policy': ['/privacy-policy/', 'CERT+ privacy policy'],
  'terms': ['/terms-of-service/', 'CERT+ terms'],
  'terms-and-conditions': ['/terms-of-service/', 'CERT+ terms and conditions'],
  'trademarks': ['/terms-of-service/', 'Trademarks'],
  'testimonials': ['/outcomes/', 'CERT+ testimonials'],
  'contact-us': ['/contact/', 'Contact CERT+'],
  'our-team': ['/cert-plus/about-us/', 'Our team'],
  'careers': ['/careers/', 'Careers at TCC'],
  'jobs': ['/careers/', 'Jobs at TCC'],
  'roadmap': ['/roadmaps/', 'CERT+ roadmap'],
  'events': ['/webinars/', 'TCC events and webinars'],
  'press-release': ['/blog/', 'TCC press releases'],
  'news': ['/blog/', 'CERT+ news'],
  'publications': ['/blog/', 'TCC publications'],
  'case-studies': ['/outcomes/', 'CERT+ case studies']
};

const REDIRECT_CHILDREN = {
  'board-member': {
    sub: ['assessment-board', 'curriculum-council', 'ethics-and-standards-council', 'industry-advisory-council', 'mubeen-masudi', 'partner-advisory-council'],
    target: '/cert-plus/board-member/'
  },
  'careers': {
    sub: ['ai-curriculum-designer', 'community-manager', 'full-stack-engineer', 'growth-marketer', 'partnerships-lead', 'program-coordinator'],
    target: '/careers/'
  },
  'case-studies': {
    sub: ['case-study-campus', 'case-study-career', 'case-study-enterprise'],
    target: '/outcomes/'
  },
  'news': {
    sub: ['campus-program', 'cert-plus-launch', 'community-milestone', 'enterprise-rollout', 'new-tracks', 'partner-ecosystem'],
    target: '/blog/'
  }
};

Object.keys(REDIRECTS).forEach(function (slug) {
  const r = REDIRECTS[slug];
  write(slug, redirectPage(r[0], r[1]));
});

Object.keys(REDIRECT_CHILDREN).forEach(function (parent) {
  const spec = REDIRECT_CHILDREN[parent];
  if (REDIRECTS[parent]) {
    const r = REDIRECTS[parent];
    write(parent, redirectPage(r[0], r[1]));
  }
  spec.sub.forEach(function (child) {
    const target = child === 'mubeen-masudi' ? '/cert-plus/about-us/' : spec.target;
    const label = parent.replace(/-/g, ' ');
    write(path.join(parent, child), redirectPage(target, label));
  });
});

/* ---------------------------------------------------------------- sitemap */

function walkCerts(dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push.apply(out, walkCerts(full));
    else if (ent.name === 'index.html') out.push(full);
  }
  return out;
}

const certDir = path.join(CP, 'certifications');
if (fs.existsSync(certDir)) {
  walkCerts(certDir).forEach(function (file) {
    const rel = path.relative(CP, file).replace(/\\/g, '/');
    const dir = rel.slice(0, -'index.html'.length).replace(/\/$/, '');
    REAL_URLS.add(C.BASE + '/cert-plus/' + (dir ? dir + '/' : ''));
  });
}
const sorted = Array.from(REAL_URLS).sort();
fs.writeFileSync(path.join(CP, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  sorted.map(function (u) { return '  <url><loc>' + u + '</loc></url>'; }).join('\n') +
  '\n</urlset>\n', 'utf8');

console.log('CERT+ courses:', D.COURSES.length + 1, '| role guides:', D.ROLES.length + 1, '| guides:', GUIDES.length + 1);
console.log('CERT+ topic pages:', D.TAGS.length + 1, '| standalone real pages: 13 | redirect stubs:', Object.keys(REDIRECTS).length + 20);
console.log('CERT+ sitemap URLs:', sorted.length);

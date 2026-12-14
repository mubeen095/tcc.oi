'use strict';
/* Standalone CERT+ pages, part A. */

const C = require('./cert-plus-extras-components');
const D = require('./cert-plus-extras-data');

function businessHome() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['For Business', '/cert-plus/business-home/']],
      eyebrow: 'CERT+ for business',
      title: 'AI capability, <em>visible across the business.</em>',
      lede: 'Assess, train and certify teams by role — so AI adoption shows up in the work, not just in a pilot deck.',
      actions: C.actions(
        C.btn('Talk to our team', '/cert-plus/contact-us/'),
        C.btn('Explore the catalogue', '/cert-plus/certifications/', 'outline')
      ),
      art: C.sealArt('B2B', 'Executive', ['<strong>Role-mapped</strong> tracks', '<strong>Assessed</strong> capability', 'Verifiable proof'])
    }) +
    C.section('<div class="reveal">' + C.statRow([['1048', 'Role-based certifications', true], ['32', 'Industries mapped', true], ['262', 'Roles covered', true], ['4', 'Levels per role', true]]) + '</div>') +
    C.section(
      C.headBlock('The problem', 'The gap is capability, <em>not access.</em>', 'Most teams already have AI tools. Far fewer have a shared standard for using them well.') +
      C.cards([
        { icon: 'flow', title: 'Tools without a method', text: 'Access is not the bottleneck anymore. Teams need a repeatable way to decide where AI belongs, who reviews it and what good looks like.' },
        { icon: 'target', title: 'Pilots without proof', text: 'A demo can impress a room. A credential shows the work survived assessment, review and a real role context.' },
        { icon: 'book', title: 'Training without a target', text: 'Generic AI training gives everyone the same course. Role-based certification gives each function the skill it actually uses.' }
      ], 3)
    ) +
    C.section(
      C.headBlock('The system', 'A capability system, <em>not a course library.</em>', 'Four steps, one operating loop. Use the whole loop or start where the gap is sharpest.') +
      C.cards([
        { kicker: '01 · Assess', icon: 'chart', title: 'Find the real baseline', text: 'Measure fluency, workflow, governance, data and leadership before you buy another licence or launch another pilot.' },
        { kicker: '02 · Train', icon: 'book', title: 'Build against the role', text: 'Short, applied courses with labs and a capstone. People practise the workflow they will actually own.' },
        { kicker: '03 · Certify', icon: 'badge', title: 'Assess what changed', text: 'A proctored exam tests applied judgement, not recall. Every result is reviewed against a published blueprint.' },
        { kicker: '04 · Verify', icon: 'shield', title: 'Make capability checkable', text: 'Employers and partners can verify a credential record instead of taking a CV at its word.' }
      ], 4),
      { cream: true }
    ) +
    C.section(
      '<div class="x-split">' +
      '<div><span class="cp-eyebrow">Built for your org</span><h2 class="cp-h2">Built around the roles <em>you already have.</em></h2>' +
      '<p class="cp-sub" style="margin-bottom:22px">We start with your job architecture, not our catalogue. Role families are mapped to tracks, levels and outcomes that match the work.</p>' +
      '<ul class="x-list">' +
      '<li>Role maps for every function in scope, including regulated and technical roles.</li>' +
      '<li>Level placement so foundation, practitioner and strategist cohorts are not mixed by accident.</li>' +
      '<li>Assessment blueprints you can share with L&amp;D, audit and the business.</li>' +
      '<li>Reporting that shows completion, capability and verification — not just attendance.</li>' +
      '<li>A delivery model that works with your LMS, SSO and partner network.</li>' +
      '</ul></div>' +
      '<div class="x-panel x-panel--dark"><span class="x-kicker">The principle</span>' +
      '<p class="x-quote">“The unit of AI capability is not the course. It is the role.”</p>' +
      '<p class="x-quote-by">TCC CERT+ · programme principle</p>' +
      '<div class="x-divider" style="background:rgba(255,255,255,.16)"></div>' +
      '<ul class="x-list x-list--tight" style="margin-top:4px"><li>One shared language across functions.</li><li>One assessment standard across levels.</li><li>One verification record per person.</li></ul>' +
      '</div></div>'
    ) +
    C.section(
      C.headBlock('Rollout', 'How a team rollout <em>actually works.</em>', 'A typical enterprise start takes six to eight weeks from role map to first cohort result.') +
      C.steps([
        ['Scope the roles', 'Pick one or two role families with a live AI use case. Define what good performance looks like before choosing a track.'],
        ['Baseline the capability', 'Run the AI readiness score with the cohort and their managers. Use the result to set the starting level, not to rank people.'],
        ['Run the cohort', 'Blend self-paced courses, live labs and a role-specific capstone. Managers get a review guide, not a dashboard nobody opens.'],
        ['Certify and verify', 'Participants sit the proctored assessment. Results and credentials are issued as verifiable records your systems can check.']
      ]),
      { cream: true }
    ) +
    C.section(
      C.headBlock('Delivery', 'Choose the shape that <em>fits.</em>', 'Every engagement is scoped manually. No seats are sold without a role map.') +
      '<div class="x-tiers">' +
      '<div class="x-tier"><span class="x-kicker">Cohort</span><h3>One role family</h3><p>For a focused team that needs a credible baseline and a first certification cohort.</p><ul class="x-list x-list--tight"><li>8–25 learners</li><li>6–8 week programme</li><li>One role track plus foundation</li><li>Manager review guide</li></ul><a class="btn btn-primary-outline" href="/cert-plus/contact-us/">Scope a cohort</a></div>' +
      '<div class="x-tier x-tier--featured"><span class="x-kicker">Academy</span><h3>Multiple functions</h3><p>For organisations rolling AI capability across several role families and quarters.</p><ul class="x-list x-list--tight"><li>25–250 learners</li><li>Custom role map</li><li>Quarterly cohorts</li><li>Assessment and verification reporting</li><li>Train-the-trainer option</li></ul><a class="btn btn-primary" href="/cert-plus/contact-us/">Talk to our team</a></div>' +
      '<div class="x-tier"><span class="x-kicker">Enterprise</span><h3>Custom programme</h3><p>For regulated or distributed organisations that need custom standards and integration.</p><ul class="x-list x-list--tight"><li>Custom tracks and levels</li><li>SSO and API verification</li><li>Assessment governance</li><li>Partner delivery in multiple markets</li></ul><a class="btn btn-primary-outline" href="/cert-plus/contact-us/">Design a programme</a></div>' +
      '</div>'
    ) +
    C.section(
      C.headBlock('Evidence', 'Proof, <em>not promises.</em>', 'Start with the teams that have already run the loop.') +
      C.cards([
        { kicker: 'Case study', icon: 'building', title: 'Team rollout at scale', text: 'How a cross-functional cohort moved from scattered AI experiments to a shared standard and a verified baseline.', href: '/cert-plus/case-studies/case-study-enterprise/', link: 'Read the case study' },
        { kicker: 'Case study', icon: 'users', title: 'From club to credential', text: 'A campus programme that turned builder energy into role-based certification and a portfolio employers can inspect.', href: '/cert-plus/case-studies/case-study-campus/', link: 'Read the case study' },
        { kicker: 'Case study', icon: 'spark', title: 'The career switch', text: 'How one professional used a role track, a capstone and a credential to move into an AI-adjacent role.', href: '/cert-plus/case-studies/case-study-career/', link: 'Read the case study' }
      ], 3),
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Start with one role',
      title: 'Make AI capability <em>visible.</em>',
      text: 'Tell us the role family and the outcome you need. We will send a scoped role map and a sample assessment blueprint.',
      primary: ['Talk to our team', '/cert-plus/contact-us/'],
      secondary: ['See the certification process', '/cert-plus/certification-process/']
    });

  return C.shell({
    title: 'CERT+ for Business | Role-Based AI Capability | TCC CERT+',
    description: 'Assess, train and certify AI capability by role. CERT+ for Business maps role families to certifications, assessments and verifiable records.',
    canonical: C.BASE + '/cert-plus/business-home/',
    body: body,
    active: ''
  });
}

function aiScore() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['AI Readiness Score', '/cert-plus/ai-score/']],
      eyebrow: 'AI readiness score',
      title: 'How AI-ready is your team, <em>really?</em>',
      lede: 'A ten-question self-check across the five things that decide whether AI adoption sticks. Three minutes, no email, no sales call unless you ask.',
      actions: C.actions(
        C.btn('Take the 3-minute score', '/cert-plus/ai-score-tool/'),
        C.btn('See the dimensions', '#dimensions', 'outline')
      ),
      art: C.sealArt('AS', 'Strategist', ['<strong>5</strong> dimensions', '<strong>10</strong> questions', 'No sign-up'])
    }) +
    C.section('<div class="x-split"><div><h2 class="cp-h2">Readiness is not <em>tool access.</em></h2><p class="cp-sub">Most AI assessments measure how many tools a team has, or how enthusiastic people feel. Neither predicts whether the work changes. This score looks at the conditions that do.</p></div><div class="x-panel"><span class="x-kicker">What this is</span><p style="font-size:15px;line-height:1.75;color:var(--cp-muted);margin:0">A directional self-check for a team or function. It is not a validated psychometric instrument, and it should not be used to rank individuals. Use it to start a conversation about where to invest next.</p></div></div>') +
    C.section(
      C.headBlock('The dimensions', 'Five things that decide <em>whether AI sticks.</em>', 'Each dimension is scored from your answers, then rolled into one readiness percentage.') +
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
      C.headBlock('The mechanics', 'How the score <em>works.</em>', 'Straightforward by design. The value is in the conversation it starts.') +
      C.steps([
        ['Answer ten questions', 'Rate your team from “not yet” to “consistently”. Answer what is true now, not what the roadmap says.'],
        ['Get a readiness band', 'Your answers roll into one score and five dimension scores, so you can see where the constraint is.'],
        ['Pick a starting point', 'The tool recommends a level and a domain. If you want a team view, run it with the people who do the work.']
      ])
    ) +
    C.section(
      C.headBlock('The bands', 'What the score <em>means.</em>', 'Bands are directional. The recommended level is a starting point, not a verdict.') +
      '<div class="x-table-wrap"><table class="x-table"><thead><tr><th>Band</th><th>Score</th><th>What it usually looks like</th><th>Start at</th></tr></thead><tbody>' +
      '<tr><td><strong>Emerging</strong></td><td>0–39</td><td>Individual experiments, no shared standard, unclear rules.</td><td>Foundation</td></tr>' +
      '<tr><td><strong>Developing</strong></td><td>40–59</td><td>Pockets of good practice; results depend on specific people.</td><td>Foundation → Practitioner</td></tr>' +
      '<tr><td><strong>Operational</strong></td><td>60–79</td><td>AI is in recurring workflows; evaluation and governance need to catch up.</td><td>Practitioner</td></tr>' +
      '<tr><td><strong>Leading</strong></td><td>80–100</td><td>Broad capability, executive ownership and a working assurance model.</td><td>Strategist → Executive</td></tr>' +
      '</tbody></table></div>',
      { cream: true }
    ) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">What you get</span><h2 class="cp-h2">A score, a level and a <em>next step.</em></h2>' +
      '<ul class="x-list">' +
      '<li>A 0–100 readiness score and a band you can discuss with your team.</li>' +
      '<li>Five dimension scores that show where the constraint actually is.</li>' +
      '<li>A recommended certification level and domain based on your answers.</li>' +
      '<li>A short list of next actions you can run without buying anything.</li>' +
      '</ul>' +
      '<div class="cp-actions"><a class="btn btn-primary" href="/cert-plus/ai-score-tool/">Take the score</a><a class="btn btn-primary-outline" href="/cert-plus/business-home/">See the team programme</a></div>' +
      '</div><div class="x-panel"><span class="x-kicker">For a team view</span><h3 style="font-size:20px;margin:0 0 10px">Run it together, not anonymously.</h3><p style="font-size:15px;line-height:1.75;color:var(--cp-muted)">A score from one person describes one perspective. Ask three people from different parts of the workflow — a practitioner, a manager and someone responsible for risk — and compare the dimension scores. The gap is usually the real finding.</p>' + C.note('CERT+ does not use your answers for marketing. The tool runs in your browser and does not send them anywhere.') + '</div></div>'
    ) +
    C.section(
      C.headBlock('FAQ', 'Questions about the <em>score.</em>') +
      C.faq([
        ['Is this a validated assessment?', 'No. It is a directional self-check designed to start a useful conversation. The certification exams are the assessed part of the system.'],
        ['Do I need to enter an email?', 'No. The score runs entirely in your browser. If you want a team review, you can contact us separately.'],
        ['Can I use it to compare teams?', 'You can, but be careful. A team with a harder use case may score lower on workflow while doing more sophisticated work. Read the dimension scores, not just the total.'],
        ['What should we do after the score?', 'Start with the constraint. If governance is the lowest dimension, a certification course will not fix it. If fluency is the constraint, foundation training is the fastest move.'],
        ['Does a high score mean we are done?', 'No. It means the foundations are in place. The next question is whether AI is creating measurable value, which is a different assessment.']
      ]),
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Three minutes',
      title: 'Find the constraint <em>before</em> you buy the programme.',
      text: 'Take the self-check, then use the result to decide whether you need foundation training, a role track or a governance fix.',
      primary: ['Take the score', '/cert-plus/ai-score-tool/'],
      secondary: ['Talk to our team', '/cert-plus/contact-us/']
    });

  return C.shell({
    title: 'AI Readiness Score | Five Dimensions | TCC CERT+',
    description: 'Measure AI readiness across fluency, workflow, governance, data and leadership. A three-minute self-check with a recommended certification starting point.',
    canonical: C.BASE + '/cert-plus/ai-score/',
    body: body,
    active: 'AI Score'
  });
}

function aiScoreTool() {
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
    '<h3>Your readiness</h3><p class="x-hint">Directional self-check</p>' +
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
      crumb: [['Home', '/cert-plus/'], ['AI Readiness Score', '/cert-plus/ai-score/'], ['Self-check', '/cert-plus/ai-score-tool/']],
      eyebrow: '3-minute self-check',
      title: 'Where is your team <em>today?</em>',
      lede: 'Answer what is true now, not what the roadmap says. The result gives you a readiness band and a certification starting point.'
    }) +
    C.section('<div class="x-quiz">' + form + result + '</div>') +
    C.section(
      C.headBlock('Reading the result', 'Use the constraint, <em>not the number.</em>', 'The total is a conversation starter. The dimension scores tell you what to do next.') +
      C.cards([
        { icon: 'target', title: 'Start where you are', text: 'A foundation score does not mean the team is behind. It means the shared language and safe-use rules are the fastest lever.' },
        { icon: 'flow', title: 'Fix the constraint first', text: 'If governance is the lowest dimension, more training will not help. Fix the rules, then train against them.' },
        { icon: 'users', title: 'Compare perspectives', text: 'Run the check with a practitioner, a manager and a risk owner. The gap between their scores is usually the real finding.' }
      ], 3),
      { cream: true }
    ) +
    C.callout('This is a directional self-check, not a validated psychometric instrument. Do not use it to rank individuals or make employment decisions.') +
    C.section(
      C.headBlock('FAQ', 'Questions about the <em>tool.</em>') +
      C.faq([
        ['Do you store my answers?', 'No. The score is calculated in your browser and is not transmitted to TCC.'],
        ['Why ten questions?', 'It is long enough to separate the five dimensions and short enough to finish in a meeting. A longer diagnostic exists for enterprise rollouts.'],
        ['What if I cannot answer a question?', 'Answer from your own experience and mark the middle option. If you genuinely do not know, that is a finding: the team may not have visibility.'],
        ['Can I share the result?', 'Yes. Take a screenshot or write down the score and dimension values. The tool does not create a shareable report.']
      ])
    ) +
    C.ctaBand({
      label: 'Team view',
      title: 'Turn the score into a <em>plan.</em>',
      text: 'If you want a facilitated team review, a role map and a recommended cohort, talk to us. We will not send a generic deck.',
      primary: ['Talk to our team', '/cert-plus/contact-us/'],
      secondary: ['See the readiness dimensions', '/cert-plus/ai-score/']
    });

  return C.shell({
    title: 'AI Readiness Self-Check | 10 Questions | TCC CERT+',
    description: 'Score your team’s AI readiness across fluency, workflow, governance, data and leadership. Get a recommended certification level and domain.',
    canonical: C.BASE + '/cert-plus/ai-score-tool/',
    body: body,
    active: 'AI Score'
  });
}

function tokenPage() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Credential Token', '/cert-plus/token/']],
      eyebrow: 'Verifiable credentials',
      title: 'A credential that <em>proves itself.</em>',
      lede: 'Every CERT+ certification is recorded against a credential ID: who earned it, what was assessed, when it was issued and whether it is still active.',
      actions: C.actions(
        C.btn('Verify a credential', '#verify'),
        C.btn('Explore certifications', '/cert-plus/certifications/', 'outline')
      ),
      art: C.credentialCard({ title: 'AI Marketing', level: 'Practitioner', role: 'Marketing Manager', code: 'MK-101-8F2C', date: '12 Dec 2026' })
    }) +
    C.section(
      C.headBlock('Anatomy', 'What is inside a <em>credential record.</em>', 'A credential is only useful if the important fields are visible and checkable.') +
      C.cards([
        { icon: 'users', title: 'The holder', text: 'The name and identity reference attached to the certification. Employers can confirm the record belongs to the person in front of them.' },
        { icon: 'badge', title: 'The certification', text: 'The exact track, level and version of the standard. A credential issued against an older blueprint is labelled as such.' },
        { icon: 'chart', title: 'The assessment result', text: 'Pass/fail status, assessment date and the blueprint version used. We do not publish raw item-level scores.' },
        { icon: 'building', title: 'The issuer', text: 'TCC CERT+ as the issuing body, with the assessment standard and the date the credential was signed.' },
        { icon: 'globe', title: 'The verification route', text: 'A credential ID and a documented way to confirm it. Employers request verification instead of relying on a public directory or a screenshot.' },
        { icon: 'lock', title: 'The status', text: 'Recertification and revocation are visible. A credential that no longer meets the standard stops showing as active.' }
      ], 3)
    ) +
    C.section(
      C.headBlock('Verification', 'How verification <em>works.</em>', 'A manual, documented process today. No public credential directory.') +
      C.steps([
        ['Get the credential ID', 'The holder shares the credential ID printed on their record. It is not a public profile and cannot be looked up by name.'],
        ['Send a verification request', 'Use the form below, or your scoped partner API if one is provisioned. Tell us which credential and what you need to confirm.'],
        ['Receive a written confirmation', 'We confirm the holder, certification, level, issue date and current status. We aim to respond within two business days.']
      ]),
      { cream: true }
    ) +
    C.section(
      C.headBlock('Privacy', 'Shareable, <em>not oversharing.</em>', 'A credential should prove the claim without exposing the person behind it.') +
      C.cards([
        { icon: 'eye', title: 'Minimum data', text: 'The public record shows the name, certification, level, issue date and status. It does not show exam answers, scores or personal contact details.' },
        { icon: 'lock', title: 'Holder control', text: 'The holder decides who to send the link to. There is no public directory that can be scraped for personal data.' },
        { icon: 'shield', title: 'Revocation', text: 'If a credential is revoked, the next verification response reflects that. Old screenshots are not proof.' },
        { icon: 'doc', title: 'Correction path', text: 'Name changes and errors can be corrected through a documented request, with an audit trail.' }
      ], 4),
      { cream: true }
    ) +
    C.section(
      '<div class="x-split" id="verify"><div><span class="cp-eyebrow">For employers</span><h2 class="cp-h2">Check a credential <em>before</em> the interview.</h2>' +
      '<p class="cp-sub" style="margin-bottom:22px">A CV can claim anything. A verification record confirms the certification, the level and whether it is still active. If you need a batch check or an API, tell us how your hiring or compliance process works.</p>' +
      '<ul class="x-list"><li>Confirm the holder and the certification track.</li><li>See the level, issue date and current status.</li><li>Request a batch verification for a cohort or vendor.</li><li>Get a documented response you can attach to an audit file.</li></ul>' + C.note('We aim to respond to verification requests within two business days.') + '</div>' +
      '<form class="x-form x-form--single" data-mailto data-to="' + C.EMAIL + '" data-subject="CERT+ credential verification request">' +
      '<div class="x-field"><label for="v-name">Your name</label><input id="v-name" name="name" autocomplete="name" required /></div>' +
      '<div class="x-field"><label for="v-email">Work email</label><input id="v-email" name="email" type="email" autocomplete="email" required /></div>' +
      '<div class="x-field"><label for="v-cred">Credential ID or verification link</label><input id="v-cred" name="credential" required /></div>' +
      '<div class="x-field"><label for="v-holder">Credential holder <span>(optional)</span></label><input id="v-holder" name="holder" /></div>' +
      '<div class="x-field"><label for="v-context">What are you verifying for? <span>(optional)</span></label><textarea id="v-context" name="context" placeholder="Hiring, vendor onboarding, audit sample…"></textarea></div>' +
      '<div class="x-field"><button class="btn btn-primary" type="submit">Send verification request</button><p class="x-status-msg" role="status"></p><p class="x-hint">This opens your email app with the details filled in.</p></div>' +
      '</form></div>'
    ) +
    C.section(
      C.headBlock('FAQ', 'Questions about <em>credentials.</em>') +
      C.faq([
        ['Is the credential a blockchain token?', 'No. “Token” here means the credential record and its verification link. We do not require a wallet, and we do not put personal data on a public chain.'],
        ['Can I add the credential to LinkedIn?', 'Yes. Use the credential ID and the certification name as issued. Employers can confirm the record through the verification route.'],
        ['What happens when the certification version changes?', 'The record shows the blueprint version used at issue. If recertification is required, the status changes and the holder is notified.'],
        ['Can someone fake a verification screenshot?', 'They can fake an image. That is why a screenshot is not proof. Verification is a written response tied to the credential ID, so always confirm through the verification route.'],
        ['Do you publish a public directory?', 'No. Credentials are shared by the holder or released with consent. This prevents scraping and protects people who are exploring a career move quietly.']
      ]),
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Check, do not assume',
      title: 'A claim is not a <em>credential.</em>',
      text: 'Open the verification link, confirm the fields and check the status. If something does not match, ask us before you decide.',
      primary: ['Verify a credential', '#verify'],
      secondary: ['See how assessment works', '/cert-plus/quality-assurance-certification/']
    });

  return C.shell({
    title: 'Verifiable Credential Token | TCC CERT+',
    description: 'How CERT+ credential records work: holder, certification, assessment result, issuer, verification link and status. Share proof without oversharing personal data.',
    canonical: C.BASE + '/cert-plus/token/',
    body: body,
    active: ''
  });
}

function qualityPage() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Quality Assurance', '/cert-plus/quality-assurance-certification/']],
      eyebrow: 'Assessment quality',
      title: 'Assessment quality you can <em>audit.</em>',
      lede: 'A credential is a claim about capability. These are the controls that keep the claim honest — from role validation to incident review.',
      actions: C.actions(
        C.btn('See the certification process', '/cert-plus/certification-process/'),
        C.btn('Meet the assessment board', '/cert-plus/board-member/assessment-board/', 'outline')
      ),
      art: C.sealArt('QA', 'Strategist', ['<strong>Human</strong> item review', '<strong>Proctored</strong> delivery', 'Documented appeals'])
    }) +
    C.section('<div class="reveal">' + C.statRow([['100%', 'Items reviewed by a person', false], ['4', 'Levels standard-set', false], ['57', 'Role tracks in scope', false], ['12', 'Domains reviewed', false]]) + '</div>') +
    C.section(
      C.headBlock('The controls', 'Five controls behind <em>every credential.</em>', 'No single control is enough. Quality comes from the loop, not a badge on a page.') +
      C.cards([
        { kicker: '01', icon: 'target', title: 'Role validation', text: 'Every track starts with a role map and a review of the work. If the role changes, the blueprint is revisited.' },
        { kicker: '02', icon: 'doc', title: 'Item design', text: 'Items are written against outcomes, reviewed by a second practitioner and tested before they count toward a result.' },
        { kicker: '03', icon: 'scale', title: 'Standard setting', text: 'Pass standards are set against the level, not against a target pass rate. A hard cohort should not lower the bar.' },
        { kicker: '04', icon: 'lock', title: 'Secure delivery', text: 'Identity checks, proctoring and item-exposure controls reduce the chance that a result reflects preparation for the test rather than capability.' },
        { kicker: '05', icon: 'flow', title: 'Appeals and recertification', text: 'Every result has a review path. Every credential has a recertification requirement and a revocation path.' }
      ], 3)
    ) +
    C.section(
      C.headBlock('Exam build', 'How an exam is <em>built.</em>', 'A blueprint comes before a question. A question comes before a score.') +
      C.steps([
        ['Define the role and level', 'Subject practitioners and learning designers agree what the role must be able to do at that level, and what stays out of scope.'],
        ['Write to the blueprint', 'Items are mapped to outcomes and reviewed for accuracy, fairness and ambiguity. Distractors are checked against common misconceptions.'],
        ['Pilot and standard-set', 'Items are piloted with a representative group. The pass standard is set by the assessment board against the level definition.'],
        ['Deliver, review, improve', 'Every exam cycle produces item statistics, incident notes and candidate feedback. Changes are versioned and published.']
      ]),
      { cream: true }
    ) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">Integrity</span><h2 class="cp-h2">Designed for the <em>real world.</em></h2>' +
      '<ul class="x-list">' +
      '<li>Identity verification before the assessment begins.</li>' +
      '<li>Live or recorded proctoring, depending on the delivery mode.</li>' +
      '<li>Item exposure monitoring and rotation across exam windows.</li>' +
      '<li>Anomaly review before a result is published.</li>' +
      '<li>A documented incident process with a named owner.</li>' +
      '<li>Clear consequences for misconduct, including revocation.</li>' +
      '</ul></div>' +
      '<div class="x-panel x-panel--dark"><span class="x-kicker">The rule</span><p class="x-quote">“No result is published without a review path.”</p><p class="x-quote-by">Assessment Board · operating standard</p><div class="x-divider" style="background:rgba(255,255,255,.16)"></div><p style="font-size:14px;line-height:1.7;color:rgba(255,255,255,.7);margin:0">If a candidate disputes a result, the first response is the process — not a discount or a private arrangement.</p></div></div>'
    ) +
    C.section(
      C.headBlock('After the exam', 'What happens <em>next.</em>', 'A credential is a living record, not a one-time certificate.') +
      C.cards([
        { icon: 'doc', title: 'Score report', text: 'Candidates receive a pass/fail result with the level definition and the next recommended step. Raw item content is not released.', href: '/cert-plus/certification-process/', link: 'See the process' },
        { icon: 'scale', title: 'Appeals', text: 'A disputed result can be reviewed against the published process. The review is documented and the outcome is final.', href: '/cert-plus/re-attempt/', link: 'Re-attempt policy' },
        { icon: 'badge', title: 'Recertification', text: 'Credentials carry a recertification requirement. The verification record shows whether the requirement has been met.', href: '/cert-plus/recertification/', link: 'Recertification' }
      ], 3),
      { cream: true }
    ) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">Governance</span><h2 class="cp-h2">Who owns the <em>standard.</em></h2><p class="cp-sub" style="margin-bottom:20px">Assessment quality is not an editorial promise. It sits with named bodies that review role maps, item quality and incidents.</p>' +
      '<ul class="x-list"><li><a href="/cert-plus/board-member/assessment-board/">Assessment Board</a> — items, scoring, security and appeals.</li><li><a href="/cert-plus/board-member/curriculum-council/">Curriculum Council</a> — role maps, levels and outcomes.</li><li><a href="/cert-plus/board-member/ethics-and-standards-council/">Ethics &amp; Standards Council</a> — claims, privacy and misuse.</li></ul></div>' +
      '<div class="x-panel"><span class="x-kicker">Accreditation status</span><p style="font-size:15px;line-height:1.75;color:var(--cp-muted);margin:0 0 12px">CERT+ is an independent certification programme. Our quality model is built on the principles used by accredited certification bodies — role validation, independent item review, standard setting and a documented appeals process.</p><p style="font-size:15px;line-height:1.75;color:var(--cp-muted);margin:0">We are not currently accredited by a national accreditation body, and we do not claim to be. If accreditation status changes, it will be published here first.</p></div></div>'
    ) +
    C.ctaBand({
      label: 'Inspect the standard',
      title: 'Ask for the <em>evidence.</em>',
      text: 'If you are evaluating CERT+ for a regulated team, ask us for the assessment blueprint, the quality controls and the incident process. We will send the documents, not a brochure.',
      primary: ['Request the quality pack', '/cert-plus/contact-us/'],
      secondary: ['See the certification process', '/cert-plus/certification-process/']
    });

  return C.shell({
    title: 'Quality Assurance & Certification Integrity | TCC CERT+',
    description: 'Role validation, item review, standard setting, proctored delivery and appeals. See the quality controls behind every CERT+ credential.',
    canonical: C.BASE + '/cert-plus/quality-assurance-certification/',
    body: body,
    active: ''
  });
}

function vendorPage() {
  const rows = [
    ['Microsoft 365 Copilot', 'Business roles', 'AI Marketing · AI Human Resources · AI Project Manager', '/cert-plus/certifications/business/'],
    ['Azure AI Foundry', 'Development & cloud', 'AI Developer · AI Engineer · AI Cloud', '/cert-plus/certifications/development/'],
    ['Microsoft Security Copilot', 'Security operations', 'AI Security Practitioner · AI Ethical Hacker', '/cert-plus/certifications/security/'],
    ['Microsoft Fabric', 'Data & analytics', 'AI Data · AI Business Intelligence', '/cert-plus/certifications/data-robotics/']
  ];
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Vendor Ecosystem', '/cert-plus/vendor-microsoft/']],
      eyebrow: 'Vendor ecosystem',
      title: 'Microsoft AI, mapped to <em>role-based certification.</em>',
      lede: 'CERT+ is vendor-neutral. This page shows where Microsoft tools fit the role tracks — so a team can connect tool training to a credential that proves the work.',
      actions: C.actions(
        C.btn('Browse the catalogue', '/cert-plus/certifications/'),
        C.btn('Talk about a Microsoft rollout', '/cert-plus/contact-us/', 'outline')
      ),
      art: C.sealArt('MS', 'Practitioner', ['<strong>Vendor-neutral</strong> standard', 'Microsoft tool context', 'Role-mapped'])
    }) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">The position</span><h2 class="cp-h2">Tools change. <em>Roles endure.</em></h2><p class="cp-sub" style="margin-bottom:20px">A certification tied to one product expires when the product changes. CERT+ certifies the role capability, then maps the tools that support it. Microsoft is one important ecosystem — not the standard itself.</p><ul class="x-list"><li>Role outcomes stay stable across tool changes.</li><li>Tool-specific practice is included in labs and capstones.</li><li>Certification does not require a specific vendor licence.</li><li>Teams can use the same standard across mixed tool estates.</li></ul></div>' +
      '<div class="x-panel"><span class="x-kicker">How to read this page</span><p style="font-size:15px;line-height:1.75;color:var(--cp-muted);margin:0 0 12px">The mapping is guidance, not a partnership claim. It shows which CERT+ track is closest to the work someone does in that Microsoft tool.</p><p style="font-size:15px;line-height:1.75;color:var(--cp-muted);margin:0">If your team uses Copilot, Fabric or Azure daily, start with the foundation track and then choose the role track that matches the work — not the tool name.</p></div></div>'
    ) +
    C.section(
      C.headBlock('Mapping', 'Where Microsoft tools <em>fit.</em>', 'Use the tool as context. Certify the role capability.') +
      '<div class="x-table-wrap"><table class="x-table"><thead><tr><th>Microsoft tool</th><th>Function</th><th>Closest CERT+ tracks</th><th></th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><td><strong>' + r[0] + '</strong></td><td>' + r[1] + '</td><td>' + r[2] + '</td><td><a class="x-link" href="' + r[3] + '">Explore ' + C.ARROW + '</a></td></tr>';
      }).join('') +
      '</tbody></table></div>',
      { cream: true }
    ) +
    C.section(
      C.headBlock('Starting points', 'Choose the track that matches <em>the work.</em>', 'Four common starting points for teams using Microsoft AI.') +
      C.cards([
        { kicker: 'Business', icon: 'chart', title: 'AI Marketing', text: 'For teams using Copilot in campaign, content and research workflows.', href: '/cert-plus/certifications/business/ai-marketing/', link: 'View certification' },
        { kicker: 'Development', icon: 'code', title: 'AI Developer', text: 'For engineers building with Azure AI services, retrieval and agents.', href: '/cert-plus/certifications/development/ai-developer/', link: 'View certification' },
        { kicker: 'Security', icon: 'shield', title: 'AI Security Practitioner', text: 'For analysts using AI in detection and response — and defending AI systems.', href: '/cert-plus/certifications/security/ai-security-level-1/', link: 'View certification' },
        { kicker: 'Data', icon: 'layers', title: 'AI Data', text: 'For analysts working with Fabric, BI and AI-assisted analysis.', href: '/cert-plus/certifications/data-robotics/ai-data/', link: 'View certification' }
      ], 4)
    ) +
    C.section(
      C.headBlock('Learning', 'Official learning, <em>independent certification.</em>', 'Use vendor documentation for tool mechanics. Use CERT+ to prove the role capability.') +
      C.cards([
        { kicker: 'Microsoft Learn', icon: 'book', title: 'Microsoft AI training', text: 'Official learning paths for Copilot, Azure AI and Fabric. Free, product-specific and updated by Microsoft.', href: 'https://learn.microsoft.com/en-us/training/', link: 'Open Microsoft Learn' },
        { kicker: 'Azure docs', icon: 'doc', title: 'Azure AI documentation', text: 'Reference material for Azure AI services, evaluation and responsible AI controls.', href: 'https://learn.microsoft.com/en-us/azure/ai-services/', link: 'Open Azure AI docs' }
      ], 2),
      { cream: true }
    ) +
    C.callout('Microsoft, Microsoft 365, Microsoft Copilot, Microsoft Azure and Microsoft Fabric are trademarks of the Microsoft group of companies. TCC CERT+ is an independent certification programme and is not endorsed by, sponsored by or affiliated with Microsoft.') +
    C.ctaBand({
      label: 'Mixed tool estate?',
      title: 'Certify the capability, <em>not the licence.</em>',
      text: 'If your team uses Microsoft alongside other tools, we will map the role tracks to the work and keep the standard consistent.',
      primary: ['Talk to our team', '/cert-plus/contact-us/'],
      secondary: ['See the readiness score', '/cert-plus/ai-score/']
    });

  return C.shell({
    title: 'Microsoft AI Certification Mapping | TCC CERT+',
    description: 'How Microsoft 365 Copilot, Azure AI, Security Copilot and Fabric map to vendor-neutral, role-based CERT+ certification tracks.',
    canonical: C.BASE + '/cert-plus/vendor-microsoft/',
    body: body,
    active: ''
  });
}

module.exports = { businessHome, aiScore, aiScoreTool, tokenPage, qualityPage, vendorPage };

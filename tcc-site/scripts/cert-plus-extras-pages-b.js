'use strict';
/* Standalone CERT+ pages, part B. */

const C = require('./cert-plus-extras-components');

function labsPage() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['CERT+ Labs', '/cert-plus/ai-certs-labs/']],
      eyebrow: 'CERT+ Labs',
      title: 'Labs where AI skill becomes <em>evidence.</em>',
      lede: 'Short, supervised labs that turn a course into an artifact: a working workflow, a review log and a result you can defend.',
      actions: C.actions(
        C.btn('Browse courses', '/cert-plus/courses/'),
        C.btn('Explore certifications', '/cert-plus/certifications/', 'outline')
      ),
      art: C.sealArt('LAB', 'Practitioner', ['<strong>Supervised</strong> practice', 'Real workflow briefs', 'Portfolio artifacts'])
    }) +
    C.section(
      C.headBlock('Lab types', 'Four kinds of <em>practice.</em>', 'Each lab maps to a capability the exam expects you to demonstrate.') +
      C.cards([
        { icon: 'spark', title: 'Prompt lab', text: 'Take a messy brief and build a prompt system with context, constraints and a review loop. You submit the prompts, the outputs and the corrections.' },
        { icon: 'flow', title: 'Agent lab', text: 'Design a small agent with explicit tools, permissions and stop conditions. The lab is assessed on boundaries, not just the demo.' },
        { icon: 'chart', title: 'Evaluation lab', text: 'Build a test set for a generative feature, run it, and explain what the numbers do and do not prove.' },
        { icon: 'scale', title: 'Governance lab', text: 'Write the use-case review for a realistic request: data, risk, review path, monitoring and the decision.' }
      ], 4)
    ) +
    C.section(
      C.headBlock('Format', 'How a lab <em>runs.</em>', 'No passive watching. Every lab ends with something a reviewer can inspect.') +
      C.steps([
        ['Brief', 'You get a role-specific scenario, constraints and the standard your work will be reviewed against.'],
        ['Build', 'Work in a supervised sandbox with approved tools. The lab is short enough to finish in one sitting, deep enough to show judgement.'],
        ['Review', 'A reviewer checks the artifact against the rubric and gives written feedback. You can revise once before it counts.'],
        ['Artifact', 'The final artifact goes into your portfolio: context, prompt system, review notes and the measured result.']
      ]),
      { cream: true }
    ) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">What you submit</span><h2 class="cp-h2">A workflow, <em>not a screenshot.</em></h2><ul class="x-list"><li>The task and the person it is for.</li><li>The prompt system, context sources and tool choices.</li><li>What the model got wrong and how you caught it.</li><li>The review checklist you applied.</li><li>The result, with a time or quality measure.</li></ul><div class="cp-actions"><a class="btn btn-primary" href="/cert-plus/courses/">See the courses</a></div></div>' +
      '<div class="x-panel x-panel--dark"><span class="x-kicker">Portfolio artifact</span><p class="x-quote">“Show the correction, not just the output.”</p><p class="x-quote-by">CERT+ lab standard</p><div class="x-divider" style="background:rgba(255,255,255,.16)"></div><ul class="x-list x-list--tight"><li>Task context</li><li>Prompt and tool choices</li><li>Failure notes and review log</li><li>Measured outcome</li></ul></div></div>'
    ) +
    C.section(
      C.headBlock('Safety', 'Built for <em>safe practice.</em>', 'Labs use realistic work without exposing real customer or employee data.') +
      C.cards([
        { icon: 'lock', title: 'Sandbox first', text: 'Labs run in a supervised environment with synthetic or approved data. Production systems are out of scope.' },
        { icon: 'shield', title: 'Approved tools only', text: 'You practise with tools the organisation has approved, so the workflow can move into real work without a second review.' },
        { icon: 'eye', title: 'Human review', text: 'Every artifact is reviewed by a person against a rubric. Completion alone is not evidence of capability.' }
      ], 3),
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Practice with a purpose',
      title: 'Turn a course into <em>proof.</em>',
      text: 'Labs are included in the role-based courses and select certification tracks. Start with one workflow you already own.',
      primary: ['Browse courses', '/cert-plus/courses/'],
      secondary: ['See the certification process', '/cert-plus/certification-process/']
    });

  return C.shell({
    title: 'CERT+ Labs | Supervised AI Practice | TCC CERT+',
    description: 'Prompt, agent, evaluation and governance labs that turn AI courses into portfolio artifacts, reviewed against a published rubric.',
    canonical: C.BASE + '/cert-plus/ai-certs-labs/',
    body: body,
    active: ''
  });
}

function militaryPage() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Military & Veterans', '/cert-plus/ai-military/']],
      eyebrow: 'Military & veterans',
      title: 'Military experience, translated into <em>AI capability.</em>',
      lede: 'A structured pathway for serving members, people in transition and veterans who want a credible AI credential — not another generic course.',
      actions: C.actions(
        C.btn('Talk to the team', '/cert-plus/contact-us/'),
        C.btn('See role tracks', '/cert-plus/roles/', 'outline')
      ),
      art: C.sealArt('MV', 'Foundation', ['<strong>Experience</strong> mapped', 'Role-based tracks', 'Portfolio evidence'])
    }) +
    C.section(
      C.headBlock('Who it is for', 'Built for people who <em>already operate under pressure.</em>', 'The pathway assumes discipline, operational judgement and real experience — and translates it into civilian AI language.') +
      C.cards([
        { icon: 'shield', title: 'Serving members', text: 'Build AI capability for staff, logistics, intelligence or cyber roles while you are still serving. Study fits around duty.' },
        { icon: 'flow', title: 'In transition', text: 'Map your experience to a role track before you leave, so your first civilian conversation is about evidence, not potential.' },
        { icon: 'users', title: 'Veterans', text: 'Refresh your skills, earn a current credential and use the portfolio to explain what you can do in civilian terms.' },
        { icon: 'building', title: 'Spouses and partners', text: 'Portable, role-based certification that travels with a posting and does not depend on a local employer.' }
      ], 4)
    ) +
    C.section(
      C.headBlock('The pathway', 'From service to <em>a verifiable role.</em>', 'Four steps. No jargon and no assumption that you already work in tech.') +
      C.steps([
        ['Map your experience', 'A short conversation with our team maps your operational role to a civilian role family and a starting level.'],
        ['Start at the foundation', 'AI Foundation gives you the shared language, safe-use rules and prompting discipline every track assumes.'],
        ['Choose a role track', 'Security, data, logistics-adjacent operations, HR, project delivery or another track that matches where you want to go.'],
        ['Build the portfolio', 'Complete the capstone and labs so you have artifacts to show, not just a certificate to list.']
      ]),
      { cream: true }
    ) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">Credit where it is due</span><h2 class="cp-h2">Your experience is <em>not a blank slate.</em></h2><p class="cp-sub" style="margin-bottom:20px">Military work often maps closely to the capabilities employers struggle to hire: risk judgement, operational planning, briefing under uncertainty and leading small teams. The pathway makes that visible.</p><ul class="x-list"><li>Translate operational planning into AI project delivery language.</li><li>Translate security and intelligence work into AI risk and assurance language.</li><li>Translate briefing and reporting into evaluation and decision-support language.</li><li>Use labs and a capstone to demonstrate the translation, not just describe it.</li></ul></div>' +
      '<div class="x-panel"><span class="x-kicker">What we do not do</span><p style="font-size:15px;line-height:1.75;color:var(--cp-muted);margin:0 0 12px">We do not claim to be a government-funded programme, a defence contractor or a veterans’ service organisation. We are an independent certification provider.</p><p style="font-size:15px;line-height:1.75;color:var(--cp-muted);margin:0">We also do not promise a job. We provide a structured pathway and a credential employers can check.</p></div></div>'
    ) +
    C.section(
      C.headBlock('Funding', 'Check eligibility <em>before you pay.</em>', 'Funding rules vary by country, service status and programme. We will help you ask the right questions — we cannot decide eligibility for you.') +
      '<div class="x-grid x-grid--3">' +
      '<div class="x-card"><span class="x-kicker">01</span><h3>Public funding</h3><p>Some veterans’ education and resettlement schemes reimburse certification costs. Check with the authority that administers your scheme before enrolling.</p></div>' +
      '<div class="x-card"><span class="x-kicker">02</span><h3>Employer sponsorship</h3><p>If you are serving or already in a civilian role, ask your learning budget owner. We can provide a syllabus and an outcome brief for the request.</p></div>' +
      '<div class="x-card"><span class="x-kicker">03</span><h3>Cohort support</h3><p>We run supported cohorts for groups. If you are part of a resettlement organisation or veterans’ network, talk to us about a group arrangement.</p></div>' +
      '</div>' + C.callout('TCC CERT+ is not affiliated with any defence department, armed force or government veterans agency. Eligibility for public funding is decided by the relevant authority, not by TCC.'),
      { cream: true }
    ) +
    C.section(
      C.headBlock('FAQ', 'Questions about the <em>pathway.</em>') +
      C.faq([
        ['Do I need a technical background?', 'No. The foundation track assumes no technical background. The role track you choose may have prerequisites, which are listed on the certification page.'],
        ['Can I study while serving?', 'Yes. Courses are self-paced and labs can be scheduled. Assessment requires a quiet, proctored environment.'],
        ['Do you accept military training as credit?', 'Not automatically. We map experience to a starting level, but certification still requires the assessment. We do not issue credentials for experience alone.'],
        ['Is there a discount?', 'We do not advertise a standing discount. Group and cohort arrangements are scoped individually. Ask before you enrol.']
      ])
    ) +
    C.ctaBand({
      label: 'Start with a conversation',
      title: 'Your next role needs <em>evidence.</em>',
      text: 'Tell us where you are in the transition and what kind of work you want next. We will suggest a track and a realistic starting point.',
      primary: ['Talk to our team', '/cert-plus/contact-us/'],
      secondary: ['See the foundation track', '/cert-plus/certifications/essentials/ai-foundation/']
    });

  return C.shell({
    title: 'Military & Veterans AI Certification Pathway | TCC CERT+',
    description: 'A structured AI certification pathway for serving members, people in transition and veterans. Map experience to a role track, build a portfolio and earn a verifiable credential.',
    canonical: C.BASE + '/cert-plus/ai-military/',
    body: body,
    active: ''
  });
}

function aictPage() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['AICT Program', '/cert-plus/aict-program/']],
      eyebrow: 'AICT programme',
      title: 'Become a TCC <em>Authorized AI Trainer.</em>',
      lede: 'A train-the-trainer pathway for practitioners who want to deliver CERT+ with fidelity — not freelance a syllabus and use the logo.',
      actions: C.actions(
        C.btn('Apply to become a trainer', '/cert-plus/become-a-trainer/'),
        C.btn('See partner options', '/cert-plus/become-an-authorized-partner/', 'outline')
      ),
      art: C.sealArt('AICT', 'Executive', ['<strong>Assessed</strong> trainers', 'Standard-led delivery', 'Partner network'])
    }) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">What it is</span><h2 class="cp-h2">A delivery standard, <em>not a badge.</em></h2><p class="cp-sub" style="margin-bottom:20px">AICT is the trainer authorization pathway inside the CERT+ partner ecosystem. It exists so a learner gets the same standard whether they study with TCC or a partner in another city.</p><ul class="x-list"><li>Trainer capability is assessed, not assumed.</li><li>Delivery materials are versioned and shared.</li><li>Learner outcomes and assessment integrity are monitored.</li><li>Authorization can be renewed, suspended or withdrawn.</li></ul></div>' +
      '<div class="x-panel x-panel--dark"><span class="x-kicker">The commitment</span><p class="x-quote">“Teach the standard. Do not improvise the assessment.”</p><p class="x-quote-by">AICT · trainer code</p></div></div>'
    ) +
    C.section(
      C.headBlock('Who it is for', 'Practitioners who <em>teach for a living.</em>', 'AICT is not an entry-level course. It assumes subject capability and training experience.') +
      C.cards([
        { icon: 'users', title: 'Independent trainers', text: 'Consultants and trainers who already deliver AI or digital skills and want a structured, role-based portfolio.' },
        { icon: 'building', title: 'Faculty and academics', text: 'Educators embedding AI capability into degree, executive or continuing-education programmes.' },
        { icon: 'book', title: 'L&D professionals', text: 'Internal capability leads who want to deliver consistent cohorts across business units.' },
        { icon: 'globe', title: 'Training partners', text: 'Organisations in the CERT+ partner network that need authorized trainers for their market.' }
      ], 4),
      { cream: true }
    ) +
    C.section(
      C.headBlock('Pathway', 'How authorization <em>works.</em>', 'Four stages. Each one has a documented standard and a decision.') +
      C.steps([
        ['Apply', 'Share your training experience, subject depth and the market or organisation you want to serve.'],
        ['Be assessed', 'Demonstrate a live or recorded teaching segment and complete a subject and standards assessment.'],
        ['Get authorized', 'Sign the trainer agreement, complete onboarding and receive the current materials and assessment guidance.'],
        ['Deliver and renew', 'Run cohorts, submit learner feedback and maintain your own certification. Authorization is renewed against evidence.']
      ])
    ) +
    C.section(
      C.headBlock('Benefits', 'What authorized trainers <em>get.</em>', 'Support that protects the standard and the trainer’s time.') +
      C.cards([
        { icon: 'doc', title: 'Current materials', text: 'Versioned slides, lab briefs, rubrics and assessment guidance. No stale deck from a previous cohort.' },
        { icon: 'badge', title: 'A recognized credential', text: 'An AICT trainer record that partners and learners can check, with a clear scope and status.' },
        { icon: 'chart', title: 'Cohort insight', text: 'Aggregate learner results and feedback so you can improve delivery without exposing individual scores.' },
        { icon: 'users', title: 'A practitioner network', text: 'Exchange scenarios, review practices and employer signals with other authorized trainers.' }
      ], 4),
      { cream: true }
    ) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">Standards</span><h2 class="cp-h2">What we expect from <em>every trainer.</em></h2><ul class="x-list"><li>Deliver the current version of the course and assessment guidance.</li><li>Do not promise certification, employment or a pass rate.</li><li>Do not coach candidates through live assessment content.</li><li>Protect learner data and report incidents promptly.</li><li>Disclose commercial relationships and any conflict of interest.</li><li>Maintain your own subject and certification currency.</li></ul></div>' +
      '<div class="x-panel"><span class="x-kicker">Before you apply</span><p style="font-size:15px;line-height:1.75;color:var(--cp-muted);margin:0 0 12px">AICT authorization is a licence to deliver CERT+ under a defined scope. It is not a franchise, an equity arrangement or a guarantee of demand.</p><p style="font-size:15px;line-height:1.75;color:var(--cp-muted);margin:0">Applications are reviewed manually. We may decline an application if the market is already served or the assessment is not met.</p></div></div>'
    ) +
    C.section(
      C.headBlock('FAQ', 'Questions about <em>AICT.</em>') +
      C.faq([
        ['Is AICT a separate certification?', 'It is a trainer authorization, not a learner certification. You still need the relevant subject certification for the track you want to teach.'],
        ['How long does authorization last?', 'It is time-bound and renewed against delivery evidence and your own certification status. The current term is confirmed in the trainer agreement.'],
        ['Can I deliver every track?', 'Only the tracks listed in your authorization scope. Subject depth is assessed per track.'],
        ['Do I get leads?', 'No. Authorization does not include a demand guarantee. Partners and trainers generate their own delivery pipeline.']
      ]),
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Train the standard',
      title: 'Apply for <em>AICT.</em>',
      text: 'If you already teach and want a role-based certification portfolio with a real assessment standard, start the application.',
      primary: ['Become a trainer', '/cert-plus/become-a-trainer/'],
      secondary: ['Partner with CERT+', '/cert-plus/become-an-authorized-partner/']
    });

  return C.shell({
    title: 'AICT Authorized AI Trainer Program | TCC CERT+',
    description: 'A train-the-trainer authorization pathway for practitioners delivering CERT+ courses. Assessed trainers, versioned materials and a documented delivery standard.',
    canonical: C.BASE + '/cert-plus/aict-program/',
    body: body,
    active: ''
  });
}

function mobilePage() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Mobile App', '/cert-plus/mobile-app/']],
      eyebrow: 'CERT+ mobile',
      title: 'CERT+ in your <em>pocket.</em>',
      lede: 'Short drills, course progress and your credential record — built for the ten minutes between meetings, not a three-hour sitting.',
      actions: C.actions(
        C.btn('Join the pilot', '#pilot'),
        C.btn('Browse courses', '/cert-plus/courses/', 'outline')
      ),
      art: C.phoneMockup()
    }) +
    C.section(
      C.headBlock('What is inside', 'Built for <em>practice,</em> not scrolling.', 'The app is a companion to the certification programme, not a replacement for the assessed work.') +
      C.cards([
        { icon: 'bolt', title: 'Daily drill', text: 'Five scenario questions a day, drawn from your current track. Explanations after every answer.' },
        { icon: 'book', title: 'Course progress', text: 'Pick up a module where you left it, with the lab brief and review checklist attached.' },
        { icon: 'badge', title: 'Credential wallet', text: 'Your certification record, level and status in one place — ready to share when someone asks.' },
        { icon: 'chart', title: 'Readiness check', text: 'Run the ten-question readiness self-check and keep the dimension scores for your next manager conversation.' },
        { icon: 'eye', title: 'Review cards', text: 'The failure modes, review questions and guardrails from your track, in a format you can scan.' },
        { icon: 'plug', title: 'Offline mode', text: 'Download a module and its practice set before a flight or a site visit. Progress syncs when you are back.' }
      ], 3)
    ) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">Design principles</span><h2 class="cp-h2">Small sessions, <em>real retention.</em></h2><ul class="x-list"><li>No streak guilt. The app tracks practice, not performative daily opens.</li><li>No infinite feed. You see the next useful thing, then you leave.</li><li>No public leaderboard. Learning is not a spectator sport.</li><li>No credential screenshots as proof. Share the record, not an image.</li><li>No dark patterns. Cancel or export your data without a support ticket.</li></ul><div class="cp-actions"><a class="btn btn-primary" href="#pilot">Join the pilot</a></div></div>' +
      '<div class="x-panel"><span class="x-kicker">Release status</span><h3 style="font-size:20px;margin:0 0 10px">Pilot first. Stores later.</h3><p style="font-size:15px;line-height:1.75;color:var(--cp-muted);margin:0 0 16px">The mobile app is in development. We are running a small pilot with learners on active tracks before any public launch.</p><ul class="x-list x-list--tight"><li>iOS: pilot build</li><li>Android: pilot build</li><li>Public release: not scheduled</li></ul>' + C.note('There are no app-store links yet. If you see one claiming to be CERT+, it is not ours.') + '</div></div>',
      { cream: true }
    ) +
    C.section(
      '<div class="x-split" id="pilot"><div><span class="cp-eyebrow">Pilot</span><h2 class="cp-h2">Join the <em>pilot cohort.</em></h2><p class="cp-sub" style="margin-bottom:20px">Tell us what you are studying and which device you use. We will contact you when a pilot slot opens. Joining the list is not a commitment to buy.</p>' +
      '<ul class="x-list"><li>Pilot access is free during the trial.</li><li>You can leave the pilot at any time.</li><li>We ask for feedback, not a testimonial.</li></ul></div>' +
      '<form class="x-form x-form--single" data-mailto data-to="' + C.EMAIL + '" data-subject="CERT+ mobile pilot request">' +
      '<div class="x-field"><label for="m-name">Full name</label><input id="m-name" name="name" autocomplete="name" required /></div>' +
      '<div class="x-field"><label for="m-email">Email</label><input id="m-email" name="email" type="email" autocomplete="email" required /></div>' +
      '<div class="x-field"><label for="m-track">Current track or role <span>(optional)</span></label><input id="m-track" name="track" placeholder="e.g. AI Marketing, AI Foundation" /></div>' +
      '<div class="x-field"><label for="m-device">Device</label><select id="m-device" name="device" required><option value="">Select a device</option><option>iPhone</option><option>Android phone</option><option>Tablet</option><option>Both phone and tablet</option></select></div>' +
      '<div class="x-field"><button class="btn btn-primary" type="submit">Request a pilot slot</button><p class="x-status-msg" role="status"></p><p class="x-hint">This opens your email app with the details filled in.</p></div>' +
      '</form></div>'
    ) +
    C.section(
      C.headBlock('FAQ', 'Questions about the <em>app.</em>') +
      C.faq([
        ['When does it launch?', 'There is no public launch date. The pilot comes first, and we will only publish store links when a build is ready.'],
        ['Will it replace the web courses?', 'No. The app is for practice, progress and credential access. Labs and assessments stay on the web.'],
        ['Is the app free?', 'Pilot access is free during the trial. Pricing after the pilot has not been decided.'],
        ['Can I use it offline?', 'Downloaded modules and practice sets work offline. Progress syncs when you reconnect.']
      ]),
      { cream: true }
    );

  return C.shell({
    title: 'CERT+ Mobile App | Practice & Credential Wallet | TCC CERT+',
    description: 'The CERT+ mobile companion: daily drills, course progress, readiness checks and your credential record. Join the pilot cohort.',
    canonical: C.BASE + '/cert-plus/mobile-app/',
    body: body,
    active: ''
  });
}

function integrationsPage() {
  const integrationCards = [
    ['LMS & course delivery', 'Moodle, Canvas and compatible LMS platforms. Course progress and completion can be mapped to a CERT+ cohort.', 'Available on request', ''],
    ['SSO & identity', 'Okta, Microsoft Entra ID and SAML-compatible identity providers for partner and enterprise cohorts.', 'Available on request', 'x-status--ask'],
    ['Credential record API', 'A scoped API for partners and employers to request credential status. Access is provisioned per organisation.', 'Available on request', 'x-status--ask'],
    ['HRIS', 'Workday, BambooHR and compatible people systems for completion and capability records.', 'Roadmap', 'x-status--soon'],
    ['ATS', 'Greenhouse, Lever and compatible hiring systems for candidate credential checks.', 'Roadmap', 'x-status--soon'],
    ['Webhooks', 'Event notifications for issued, updated and revoked credentials.', 'Roadmap', 'x-status--soon']
  ];

  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Integrations', '/cert-plus/integrations/']],
      eyebrow: 'Integrations',
      title: 'Connect CERT+ to the <em>systems you already run.</em>',
      lede: 'Certification should not create another spreadsheet. Map cohorts, completion and credential status into the tools your team already uses.',
      actions: C.actions(
        C.btn('Talk about an integration', '/cert-plus/contact-us/'),
        C.btn('See the credential record', '/cert-plus/token/', 'outline')
      ),
      art: C.sealArt('API', 'Strategist', ['<strong>Scoped</strong> access', 'Partner provisioned', 'No open directory'])
    }) +
    C.section(
      C.headBlock('Surfaces', 'What can be <em>connected.</em>', 'Status labels are deliberate. “Available on request” means scope is agreed manually; “roadmap” means it is not available today.') +
      '<div class="x-grid x-grid--3">' + integrationCards.map(function (c) {
        return '<div class="x-card"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px"><span class="x-kicker" style="margin:0">' + c[0] + '</span><span class="x-status ' + c[3] + '">' + c[2] + '</span></div><p style="margin-top:14px">' + c[1] + '</p></div>';
      }).join('') + '</div>'
    ) +
    C.section(
      '<div class="x-split"><div><span class="cp-eyebrow">Credential record</span><h2 class="cp-h2">A shape your systems can <em>read.</em></h2><p class="cp-sub" style="margin-bottom:18px">Partners and employers do not need a public directory. They need a scoped way to confirm a specific credential. This is the field shape we work with.</p>' +
      '<ul class="x-list"><li>Stable credential ID and holder reference.</li><li>Certification, level and blueprint version.</li><li>Issue date and current status.</li><li>Verification method and last update.</li></ul>' + C.note('The example is illustrative. API access, fields and rate limits are agreed in the integration scope.') + '</div>' +
      '<div><pre class="x-code" id="apiSample"><span class="c">// illustrative credential record</span>\n{\n  <span class="k">"credential_id"</span>: <span class="s">"MK-101-8F2C"</span>,\n  <span class="k">"holder"</span>: <span class="s">"A. Sharma"</span>,\n  <span class="k">"certification"</span>: <span class="s">"AI Marketing"</span>,\n  <span class="k">"level"</span>: <span class="s">"Practitioner"</span>,\n  <span class="k">"blueprint"</span>: <span class="s">"2026.1"</span>,\n  <span class="k">"issued"</span>: <span class="s">"2026-12-12"</span>,\n  <span class="k">"status"</span>: <span class="s">"active"</span>,\n  <span class="k">"verified_by"</span>: <span class="s">"TCC CERT+"</span>\n}</pre><div style="margin-top:12px"><button class="btn btn-primary-outline" type="button" data-copy="apiSample" style="min-height:40px;padding:9px 16px;font-size:13px">Copy example</button></div></div></div>',
      { cream: true }
    ) +
    C.section(
      C.headBlock('Rollout', 'How an integration <em>gets done.</em>', 'No integration is switched on without your configuration and a named owner on both sides.') +
      C.steps([
        ['Scope the workflow', 'Identify the system of record, the fields you need and who is allowed to see them.'],
        ['Provision access', 'Sign the data-processing terms, provision scoped credentials and agree rate limits and support contacts.'],
        ['Test and monitor', 'Run a sample cohort in a test environment, confirm the field mapping, then schedule a monitored go-live.']
      ])
    ) +
    C.callout('CERT+ does not sell or expose learner data through an open endpoint. Every integration is scoped to a named organisation, a defined purpose and a revocable credential.') +
    C.ctaBand({
      label: 'Integration request',
      title: 'Bring certification into <em>your workflow.</em>',
      text: 'Tell us the system, the field mapping and the decision the integration supports. We will tell you honestly whether it is available today.',
      primary: ['Talk to our team', '/cert-plus/contact-us/'],
      secondary: ['See the credential record', '/cert-plus/token/']
    });

  return C.shell({
    title: 'CERT+ Integrations | LMS, SSO, API & Credential Records',
    description: 'Connect CERT+ to your LMS, identity provider, HRIS or hiring system. Scoped credential record access and honest availability labels.',
    canonical: C.BASE + '/cert-plus/integrations/',
    body: body,
    active: ''
  });
}

function roiPage() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['ROI Calculator', '/cert-plus/roi/']],
      eyebrow: 'ROI calculator',
      title: 'What is AI capability <em>worth?</em>',
      lede: 'A conservative estimate of the value of time saved, set against the cost of a certification cohort. Change the inputs to match your organisation.',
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
      '<div class="x-field"><label for="roiCost">Programme cost per learner (₹)</label><input id="roiCost" name="cost" type="number" min="0" step="1000" value="18000" /></div>' +
      '<p class="x-hint">All inputs are editable. The model uses a 2,080-hour working year and does not count revenue upside.</p>' +
      '</form>' +
      '<div class="x-roi-out" aria-live="polite"><span class="x-kicker">Estimated annual value</span><div class="x-roi-num" id="roiValue">₹0</div><p>Time saved × loaded hourly cost × adoption. Before programme cost.</p>' +
      '<div class="x-roi-grid"><div><span>Hours returned</span><strong id="roiHoursOut">0 hours</strong></div><div><span>Programme cost</span><strong id="roiCostOut">₹0</strong></div><div><span>Net value</span><strong class="good" id="roiNet">₹0</strong></div><div><span>Return on investment</span><strong class="good" id="roiRoi">0%</strong></div><div><span>Payback</span><strong id="roiPayback">—</strong></div><div><span>Model</span><strong>Conservative</strong></div></div>' +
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
      '<div class="x-split"><div><span class="cp-eyebrow">Beyond the number</span><h2 class="cp-h2">What the model <em>leaves out.</em></h2><ul class="x-list"><li>Quality improvements that do not show up as hours saved.</li><li>Risk reduction from better review and governance.</li><li>Retention and internal mobility effects.</li><li>Revenue upside from faster cycle time.</li><li>The cost of a bad pilot that erodes trust.</li></ul><p class="cp-sub">Those are real, but they are harder to defend. Keep them as a separate narrative, not a line item in the model.</p></div>' +
      '<div class="x-panel"><span class="x-kicker">How to use this</span><p style="font-size:15px;line-height:1.75;color:var(--cp-muted);margin:0 0 12px">Run three scenarios: a conservative case, your expected case and a case where adoption is half of what you hope. If the programme only works in the optimistic case, it is not a good programme.</p><a class="btn btn-primary-outline" href="/cert-plus/contact-us/">Review the model with us</a></div></div>',
      { cream: true }
    ) +
    C.ctaBand({
      label: 'From model to plan',
      title: 'Make the business case <em>defensible.</em>',
      text: 'Bring your assumptions. We will pressure-test the model and scope a cohort against the roles you actually need to change.',
      primary: ['Talk to our team', '/cert-plus/contact-us/'],
      secondary: ['See the readiness score', '/cert-plus/ai-score/']
    });

  return C.shell({
    title: 'AI Training ROI Calculator | TCC CERT+',
    description: 'Estimate the value of time saved from an AI certification cohort, set against programme cost. Editable assumptions and a conservative model.',
    canonical: C.BASE + '/cert-plus/roi/',
    body: body,
    active: ''
  });
}

function partnerPage() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Become a Partner', '/cert-plus/become-an-authorized-partner/']],
      eyebrow: 'Partner programme',
      title: 'Deliver CERT+ in <em>your market.</em>',
      lede: 'Training, academic, association and affiliate partnerships for organisations that want a role-based AI certification portfolio — without building one from scratch.',
      actions: C.actions(
        C.btn('Start an application', '#apply'),
        C.btn('See current partners', '/cert-plus/authorized-partners/', 'outline')
      ),
      art: C.sealArt('PTR', 'Executive', ['<strong>Scoped</strong> territories', 'Assessed delivery', 'Shared standard'])
    }) +
    C.section(
      C.headBlock('Partner types', 'Five ways to <em>work with us.</em>', 'Each track has a different scope, agreement and support model.') +
      C.cards([
        { icon: 'book', title: 'Authorized training partner', text: 'Deliver CERT+ courses and assessments in an agreed market or sector.', href: '/cert-plus/authorized-training-partner/', link: 'Training partner' },
        { icon: 'building', title: 'Academic partner', text: 'Embed CERT+ into degree, executive or continuing-education programmes.', href: '/cert-plus/authorized-academic-partner/', link: 'Academic partner' },
        { icon: 'users', title: 'Association partner', text: 'Offer CERT+ to a professional or industry membership base.', href: '/cert-plus/association-partner/', link: 'Association partner' },
        { icon: 'globe', title: 'Affiliate partner', text: 'Refer learners and organisations without delivering the programme.', href: '/cert-plus/affiliate-partner/', link: 'Affiliate partner' },
        { icon: 'plug', title: 'Technology partner', text: 'Integrate credential records, learning delivery or assessment tooling.', href: '/cert-plus/integrations/', link: 'See integrations' }
      ], 3)
    ) +
    C.section(
      C.headBlock('Support', 'What partners <em>get.</em>', 'A standard, a system and a named contact — not a logo pack and a prayer.') +
      C.cards([
        { icon: 'doc', title: 'Versioned materials', text: 'Current courseware, lab briefs, rubrics and assessment guidance, updated when the standard changes.' },
        { icon: 'badge', title: 'Authorized trainer pathway', text: 'Access to AICT for the trainers who will deliver the programme in your market.' },
        { icon: 'chart', title: 'Cohort reporting', text: 'Aggregate completion and assessment data for your learners, with individual privacy respected.' },
        { icon: 'shield', title: 'Quality and brand protection', text: 'A documented delivery standard, review process and clear rules for using the CERT+ name.' }
      ], 4),
      { cream: true }
    ) +
    C.section(
      C.headBlock('Process', 'From application to <em>first cohort.</em>', 'Manual review, clear decisions and no auto-onboarding.') +
      C.steps([
        ['Apply', 'Tell us the market, the audience and the delivery capability you already have.'],
        ['Review', 'We check fit, market coverage and delivery capacity. If it is not a fit, we will say so.'],
        ['Agree the scope', 'Territory, tracks, assessment delivery, data handling and commercial terms are documented before launch.'],
        ['Onboard and launch', 'Trainer authorization, materials onboarding and a monitored first cohort before scaling.']
      ])
    ) +
    C.section(
      C.headBlock('Models', 'Three common <em>arrangements.</em>', 'Commercial terms are scoped individually. These are the shapes, not a price list.') +
      '<div class="x-tiers">' +
      '<div class="x-tier"><span class="x-kicker">Training</span><h3>Deliver cohorts</h3><p>For training organisations with their own learners and delivery team.</p><ul class="x-list x-list--tight"><li>Agreed territory or sector</li><li>Authorized trainers required</li><li>Assessment delivery options</li><li>Per-cohort reporting</li></ul><a class="btn btn-primary-outline" href="#apply">Apply</a></div>' +
      '<div class="x-tier x-tier--featured"><span class="x-kicker">Academic</span><h3>Embed in a programme</h3><p>For colleges and universities mapping CERT+ to credit or continuing education.</p><ul class="x-list x-list--tight"><li>Curriculum mapping</li><li>Faculty authorization</li><li>Student assessment</li><li>Institutional reporting</li></ul><a class="btn btn-primary" href="#apply">Apply</a></div>' +
      '<div class="x-tier"><span class="x-kicker">Affiliate</span><h3>Refer, do not deliver</h3><p>For networks and advisors who want to refer learners into CERT+.</p><ul class="x-list x-list--tight"><li>Referral terms</li><li>No delivery obligation</li><li>Named partner contact</li><li>Clear disclosure rules</li></ul><a class="btn btn-primary-outline" href="#apply">Apply</a></div>' +
      '</div>',
      { cream: true }
    ) +
    C.section(
      '<div class="x-split" id="apply"><div><span class="cp-eyebrow">Application</span><h2 class="cp-h2">Tell us what you <em>already run.</em></h2><p class="cp-sub" style="margin-bottom:18px">We review applications manually. The more specific you are about the market and the delivery team, the faster the decision.</p><ul class="x-list"><li>Applications are reviewed within ten business days.</li><li>We may ask for references or a delivery sample.</li><li>Approval does not guarantee demand or exclusivity.</li><li>Every partner signs the delivery and data terms.</li></ul>' + C.note('Prefer email? Write to ' + C.EMAIL + ' with the subject “CERT+ partner application”.') + '</div>' +
      '<form class="x-form x-form--single" data-mailto data-to="' + C.EMAIL + '" data-subject="CERT+ partner application">' +
      '<div class="x-field"><label for="pa-name">Your name</label><input id="pa-name" name="name" autocomplete="name" required /></div>' +
      '<div class="x-field"><label for="pa-org">Organisation</label><input id="pa-org" name="organisation" required /></div>' +
      '<div class="x-field"><label for="pa-email">Work email</label><input id="pa-email" name="email" type="email" autocomplete="email" required /></div>' +
      '<div class="x-field"><label for="pa-country">Country / market</label><input id="pa-country" name="market" required /></div>' +
      '<div class="x-field"><label for="pa-type">Partner type</label><select id="pa-type" name="type" required><option value="">Select a type</option><option>Training partner</option><option>Academic partner</option><option>Association partner</option><option>Affiliate partner</option><option>Technology partner</option></select></div>' +
      '<div class="x-field"><label for="pa-volume">Learners per year <span>(estimate)</span></label><input id="pa-volume" name="volume" placeholder="e.g. 200" /></div>' +
      '<div class="x-field"><label for="pa-notes">What do you already deliver?</label><textarea id="pa-notes" name="experience" required></textarea></div>' +
      '<div class="x-field"><button class="btn btn-primary" type="submit">Send application</button><p class="x-status-msg" role="status"></p><p class="x-hint">This opens your email app with the details filled in.</p></div>' +
      '</form></div>'
    ) +
    C.section(
      C.headBlock('FAQ', 'Questions about <em>partnership.</em>') +
      C.faq([
        ['Do you offer exclusivity?', 'Only in specific, documented cases. Most partnerships are non-exclusive and reviewed against delivery quality, not territory lock-in.'],
        ['What does it cost?', 'It depends on the model and scope. There is no single published fee because a training partnership and an affiliate referral are not the same business.'],
        ['Can we use our own LMS?', 'Yes, subject to the delivery and data terms. LMS integration is available on request.'],
        ['Do partners deliver assessments?', 'Only where the partner is authorized for assessment delivery and the assessment board has approved the arrangement.'],
        ['How long does onboarding take?', 'Typically four to eight weeks after approval, depending on trainer authorization and integration needs.']
      ]),
      { cream: true }
    ) +
    C.ctaBand({
      label: 'A shared standard',
      title: 'Build the market <em>with us.</em>',
      text: 'If you already serve learners and want a role-based AI certification portfolio, tell us what you run. We will be direct about fit.',
      primary: ['Start an application', '#apply'],
      secondary: ['Meet the partner council', '/cert-plus/board-member/partner-advisory-council/']
    });

  return C.shell({
    title: 'Become an Authorized CERT+ Partner | TCC CERT+',
    description: 'Training, academic, association and affiliate partnerships for role-based AI certification. Scoped territories, assessor standards and versioned materials.',
    canonical: C.BASE + '/cert-plus/become-an-authorized-partner/',
    body: body,
    active: ''
  });
}

function recertFormPage() {
  const body =
    C.pageHero({
      crumb: [['Home', '/cert-plus/'], ['Recertification', '/cert-plus/recertification/'], ['Request Form', '/cert-plus/recertification-request-form/']],
      eyebrow: 'Recertification request',
      title: 'Request a <em>recertification review.</em>',
      lede: 'Use this form for a lapsed credential, a name change, a replacement record or a question about your recertification requirement. We review every request manually.',
      actions: ''
    }) +
    C.section(
      '<div class="x-split"><div>' +
      '<form class="x-form" data-mailto data-to="' + C.EMAIL + '" data-subject="CERT+ recertification request">' +
      '<div class="x-field"><label for="r-name">Full name</label><input id="r-name" name="name" autocomplete="name" required /></div>' +
      '<div class="x-field"><label for="r-email">Email used for your credential</label><input id="r-email" name="email" type="email" autocomplete="email" required /></div>' +
      '<div class="x-field"><label for="r-id">Credential ID</label><input id="r-id" name="credential_id" placeholder="e.g. MK-101-8F2C" required /></div>' +
      '<div class="x-field"><label for="r-cert">Certification</label><select id="r-cert" name="certification" required><option value="">Select a certification</option><option>AI Foundation</option><option>AI for Everyone</option><option>AI Executive Fundamentals</option><option>AI Marketing</option><option>AI Sales</option><option>AI Finance</option><option>AI Human Resources</option><option>AI Legal</option><option>AI Developer</option><option>AI Security Practitioner</option><option>AI Cloud</option><option>AI Data</option><option>AI Healthcare Practitioner</option><option>AI Doctor</option><option>AI Nurse</option><option>Other (listed in details)</option></select></div>' +
      '<div class="x-field"><label for="r-date">Assessment date <span>(if known)</span></label><input id="r-date" name="assessment_date" type="date" /></div>' +
      '<div class="x-field"><label for="r-reason">Reason for the request</label><select id="r-reason" name="reason" required><option value="">Select a reason</option><option>Recertification after expiry</option><option>Name change</option><option>Replacement record</option><option>Disputed result / appeal</option><option>Verification question</option><option>Other</option></select></div>' +
      '<div class="x-field x-field--full"><label for="r-details">Details</label><textarea id="r-details" name="details" placeholder="Tell us what changed and what outcome you need." required></textarea></div>' +
      '<div class="x-field x-field--full"><button class="btn btn-primary" type="submit">Send request</button><p class="x-status-msg" role="status"></p><p class="x-hint">This opens your email app with the details filled in. We aim to respond within five business days.</p></div>' +
      '</form></div>' +
      '<div><div class="x-panel"><span class="x-kicker">Before you start</span><h3 style="font-size:18px;margin:0 0 12px">Have these ready</h3><ul class="x-list x-list--tight"><li>Your credential ID or the email used to earn it.</li><li>The certification name and level.</li><li>The assessment date, if you know it.</li><li>A clear description of the change or issue.</li></ul></div>' +
      '<div class="x-panel" style="margin-top:18px"><span class="x-kicker">What happens next</span><ul class="x-list x-list--tight"><li>We locate the record and confirm the holder.</li><li>We check the recertification or appeal process that applies.</li><li>We send the decision and any fee or next step in writing.</li></ul>' + C.note('Submitting a request does not automatically renew a credential.') + '</div>' +
      '<div class="x-panel" style="margin-top:18px"><span class="x-kicker">Related</span><ul class="x-list x-list--tight"><li><a href="/cert-plus/recertification/">Recertification policy</a></li><li><a href="/cert-plus/re-attempt/">Re-attempt policy</a></li><li><a href="/cert-plus/quality-assurance-certification/">Assessment quality</a></li></ul></div></div></div>'
    ) +
    C.section(
      C.headBlock('FAQ', 'Questions about <em>requests.</em>') +
      C.faq([
        ['Can I recertify before my credential expires?', 'In most cases yes, within the renewal window. The recertification policy explains the requirement for each level.'],
        ['What if I cannot find my credential ID?', 'Use the email you enrolled with and tell us the certification and approximate date. We will locate the record.'],
        ['Does a name change require a new assessment?', 'No. A documented name change updates the record. You may need to provide evidence.'],
        ['Is there a fee?', 'Some requests carry an administrative fee. We confirm any fee in writing before processing.'],
        ['How long does it take?', 'We aim to respond within five business days. Complex appeals or missing evidence take longer.']
      ]),
      { cream: true }
    ) +
    C.ctaBand({
      label: 'Need the policy first?',
      title: 'Read the <em>requirement.</em>',
      text: 'The recertification page explains cycles, evidence and what happens if a credential lapses.',
      primary: ['Recertification policy', '/cert-plus/recertification/'],
      secondary: ['Re-attempt policy', '/cert-plus/re-attempt/']
    });

  return C.shell({
    title: 'Recertification Request Form | TCC CERT+',
    description: 'Request a CERT+ recertification review for a lapsed credential, name change, replacement record or verification question.',
    canonical: C.BASE + '/cert-plus/recertification-request-form/',
    body: body,
    active: ''
  });
}

function termsAlias() {
  return '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1" />\n  <title>Terms &amp; Conditions | TCC CERT+</title>\n  <meta name="robots" content="noindex, follow" />\n  <link rel="canonical" href="' + C.BASE + '/cert-plus/terms/" />\n  <meta http-equiv="refresh" content="0;url=/cert-plus/terms/" />\n</head>\n<body style="font-family:system-ui,sans-serif;padding:40px;line-height:1.6">\n  <p>Terms &amp; Conditions have moved to <a href="/cert-plus/terms/">/cert-plus/terms/</a>.</p>\n</body>\n</html>\n';
}

module.exports = { labsPage, militaryPage, aictPage, mobilePage, integrationsPage, roiPage, partnerPage, recertFormPage, termsAlias };

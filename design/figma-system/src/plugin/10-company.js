/* ============================================================================
 * Part 10 — Verify/legal, business/careers, diagnostic & utility pages
 * ========================================================================== */

function verifyLegalPage() {
  progress(82, 'Building verify & legal');
  const page = createPage('13 · Verify, Standards & Legal');
  pageTitle(page, 'Verify, standards & legal', 'Trust pages are part of the system: numbered claims with evidence, rubric tables, boundary statements, and a calm legal reading layout.');

  const verify = appFrame('Verify / Hub', {
    active: 'home',
    build: (content) => {
      eyebrow(content, 'TCC Verify · Standards', T.gold);
      heading(content, 'Claims you can check.', { size: 46, w: 900 });
      body(content, 'Every public claim maps to a source, a document or a boundary. If we cannot show the evidence, we do not publish the claim.', { w: 860, size: 14, color: T.ink3 });
      const chips = stack(content, { row: true, gap: 8, wrap: true });
      chip(chips, '7 verification pages', { fill: T.goldSoft, color: T.goldText, dot: true });
      chip(chips, 'Published rubric');
      chip(chips, 'What we don’t claim');
      divider(content, 1128);
      sectionTitle(content, 'Claim register', 'Numbered claims. Published evidence.', '', 1128);
      const table = stack(content, { w: 1128, gap: 0, radius: 14, stroke: T.line, clip: true, fill: T.surface });
      [
        ['C-11', 'TCC CERT+ publishes 70+ role-based AI certifications', 'Verified', T.green],
        ['C-12', '32 industries and four levels per certification', 'Verified', T.green],
        ['C-13', 'Assessment: 100 marks, pass 60/100, no criterion below 40%', 'Verified', T.green],
        ['C-14', 'Credential validity is three years', 'Owner confirm', T.goldText],
        ['C-15', 'Placement percentages or pass rates', 'Do not publish', T.red],
      ].forEach(([id, claim, status, color], i) => {
        const r = stack(table, { row: true, w: 1128, pad: [14, 18, 14, 18], fill: i % 2 ? T.surface : T.surface2, justify: 'SPACE_BETWEEN', align: 'CENTER' });
        const l = stack(r, { row: true, gap: 14, align: 'CENTER' });
        txt(l, id, { role: 'bold', size: 10.5, color: T.goldText, w: 44 });
        txt(l, claim, { role: 'body', size: 12.5, color: T.ink2, w: 700 });
        const badge = stack(r, { w: 150, pad: [5, 10, 5, 10], radius: 999, fill: T.surface3, stroke: T.line, align: 'CENTER' });
        txt(badge, status, { role: 'semibold', size: 10, color, ls: 4, upper: true });
      });
      divider(content, 1128);
      sectionTitle(content, 'Rubric', 'The published assessment standard.', '100 marks: applied knowledge 30, role artifact 45, judgement and trade-offs 25. Pass 60/100 overall with no criterion below 40% of its weight.', 1128);
      const cards = stack(content, { row: true, w: 1128, gap: 14, wrap: true, gapY: 14 });
      [['Rubric', 'Read the full marking criteria →'], ['Exam format', 'What to expect on assessment day →'], ['Sample answers', 'Distinction, Developing and Not yet →'], ['What we don’t claim', 'The boundaries, in plain language →']].forEach(([t, cta]) => {
        const c = stack(cards, { w: 271, gap: 8, pad: [18, 18, 18, 18], radius: 14, fill: T.surface, stroke: T.line });
        txt(c, t, { role: 'display', size: 24, color: T.white });
        caption(c, cta, { color: T.goldText, size: 11, w: 235 });
      });
      const cta = stack(content, { w: 1128, pad: [26, 28, 26, 28], radius: 18, fill: T.goldTint, stroke: 'rgba(207,169,53,0.25)', gap: 10 });
      heading(cta, 'Verify a TCC credential.', { size: 30 });
      body(cta, 'Every credential record links the holder, the level and the assessment standard it was awarded against.', { w: 700, size: 13, color: T.ink3 });
      button(cta, 'Open verification', { kind: 'gold' });
    },
  });
  verify.x = 0;
  verify.y = 170;
  state.frames['verify-hub'] = verify;
  state.frames['template-verify'] = verify;

  let y = verify.y + verify.height + 80;
  const legal = appFrame('Legal / Terms of Service', {
    active: 'home',
    build: (content) => {
      caption(content, 'Home / Legal / Terms of Service', { color: T.ink4, size: 11 });
      eyebrow(content, 'Legal', T.ink4);
      heading(content, 'Terms of Service', { size: 44 });
      caption(content, 'Last updated: 2026 · Reading time: 9 minutes', { color: T.ink4, size: 11 });
      const row = stack(content, { row: true, w: 1128, gap: 40, align: 'MIN' });
      const toc = stack(row, { w: 240, gap: 8, pad: [16, 16, 16, 16], radius: 14, fill: T.surface, stroke: T.line });
      eyebrow(toc, 'Contents', T.ink4);
      ['1. Using this site', '2. Accounts and enrolment', '3. Certification and assessment', '4. Fees and refunds', '5. Intellectual property', '6. Liability and contact'].forEach((t, i) => {
        caption(toc, t, { color: i === 0 ? T.white : T.ink3, size: 11 });
      });
      const prose = stack(row, { w: 760, gap: 14 });
      const paras = [
        ['1. Using this site', 'These terms govern your use of thecodingcompany.io and the products and services offered through it. By using the site you agree to these terms.'],
        ['2. Accounts and enrolment', 'Some practice features work without an account. Enrolling in a cohort or purchasing a certification requires accurate details and acceptance of the published fee terms.'],
        ['3. Certification and assessment', 'TCC CERT+ is an industry credential issued by The Coding Company. It is not a government licence, university degree or regulated professional qualification. Assessment is marked against the published rubric.'],
        ['4. Fees and refunds', 'Fees are confirmed in writing before payment. Refund terms are governed by the published Refund Policy.'],
      ];
      paras.forEach(([h, p]) => {
        txt(prose, h, { role: 'display', size: 25, color: T.white });
        body(prose, p, { w: 760, size: 13.5, color: T.ink2 });
      });
    },
  });
  legal.x = 0;
  legal.y = y;
  state.frames['legal'] = legal;
  state.frames['template-legal'] = legal;
  return page;
}

function businessPage() {
  progress(86, 'Building business & careers');
  const page = createPage('14 · Business, Partners & Careers');
  pageTitle(page, 'Business, partners & careers', 'Reusable commercial templates: business enquiry, partner scope, careers, enrolment and application forms with labelled fields and clear states.');

  const business = appFrame('Business / Partners', {
    active: 'cert+',
    build: (content) => {
      eyebrow(content, 'TCC CERT+ for business', T.gold);
      heading(content, 'Bring CERT+ to your team or classroom.', { size: 46, w: 900 });
      body(content, 'Use CERT+ to benchmark AI capability, structure team development, or build a role-based curriculum with a published standard of proof.', { w: 860, size: 14, color: T.ink3 });
      const chips = stack(content, { row: true, gap: 8, wrap: true });
      chip(chips, 'Team benchmarking', { fill: T.goldSoft, color: T.goldText, dot: true });
      chip(chips, 'Custom cohorts');
      chip(chips, 'Partner curriculum');
      divider(content, 1128);
      const cards = stack(content, { row: true, w: 1128, gap: 14, wrap: true, gapY: 14 });
      [['Team capability audit', 'Map your team against role-based standards and see where AI capability actually sits.'], ['Custom cohort', 'Run a cohort on your own timeline with a shared rubric, artifacts and evidence record.'], ['Partner curriculum', 'Embed role-based certification into a bootcamp, college or workforce programme.']].forEach(([t, d]) => {
        const c = stack(cards, { w: 366, gap: 8, pad: [22, 22, 22, 22], radius: 16, fill: T.surface, stroke: T.line });
        txt(c, t, { role: 'display', size: 25, color: T.white });
        caption(c, d, { color: T.ink3, size: 12, w: 322 });
        txt(c, 'Discuss this →', { role: 'semibold', size: 10.5, color: T.goldText });
      });
      divider(content, 1128);
      const row = stack(content, { row: true, w: 1128, gap: 44, align: 'MIN' });
      const copy = stack(row, { w: 520, gap: 12 });
      eyebrow(copy, 'Talk to us', T.gold);
      heading(copy, 'Tell us about your team.', { size: 34 });
      body(copy, 'We reply within two working days with a scope, a format and a fee in writing — no automated sales sequence.', { w: 500, size: 13.5, color: T.ink3 });
      ['Scope call (30 minutes)', 'Written proposal with fees', 'Pilot cohort or team rollout'].forEach((x) => {
        const r = stack(copy, { row: true, gap: 9, align: 'CENTER' });
        icon(r, 'check', { size: 14, color: T.gold });
        txt(r, x, { role: 'body', size: 12.5, color: T.white });
      });
      const form = stack(row, { w: 520, gap: 14, pad: [24, 24, 24, 24], radius: 18, fill: T.surface, stroke: T.line });
      const f1 = state.comps.field.createInstance();
      form.appendChild(f1);
      const f2 = state.comps.field.createInstance(); setText(f2, 'Label', 'Organisation');
      form.appendChild(f2);
      const msg = state.comps.fieldError.createInstance();
      // third field: message textarea look
      const area = stack(form, { name: 'Field / Message', w: 472, gap: 6 });
      txt(area, 'What do you want to solve?', { role: 'semibold', size: 11, color: T.ink2 });
      const inp = stack(area, { w: 472, h: 96, pad: [12, 12, 12, 12], radius: 9, fill: T.surface2, stroke: T.line });
      txt(inp, 'Team size, roles, timeline…', { role: 'body', size: 12, color: T.ink4, w: 440 });
      button(form, 'Send enquiry', { kind: 'gold' });
      caption(form, 'We never sell or share your details.', { color: T.ink4, size: 10.5 });
    },
  });
  business.x = 0;
  business.y = 170;
  state.frames['business'] = business;
  state.frames['template-business'] = business;

  let y = business.y + business.height + 80;
  const careers = appFrame('Careers / Overview', {
    active: 'home',
    build: (content) => {
      eyebrow(content, 'Careers at TCC', T.blueText);
      heading(content, 'Do the most careful work of your career.', { size: 46, w: 900 });
      body(content, 'We are a small, independent team in Hyderabad building AI education, assessment and career readiness with evidence at the centre.', { w: 860, size: 14, color: T.ink3 });
      divider(content, 1128);
      const values = stack(content, { row: true, w: 1128, gap: 14, wrap: true, gapY: 14 });
      [['Evidence', 'We publish our reasoning and admit what we cannot prove.'], ['Craft', 'We sweat the detail in a rubric, a page and a sentence.'], ['Learners first', 'We optimise for what helps someone prove capability.'], ['Small team', 'Ownership is broad, meetings are few, writing is clear.']].forEach(([t, d]) => {
        const c = stack(values, { w: 271, gap: 7, pad: [18, 18, 18, 18], radius: 14, fill: T.surface, stroke: T.line });
        txt(c, t, { role: 'display', size: 24, color: T.white });
        caption(c, d, { color: T.ink3, size: 11.5, w: 235 });
      });
      divider(content, 1128);
      sectionTitle(content, 'Open roles', 'Where we need help right now.', '', 1128);
      const list = stack(content, { w: 1128, gap: 0, radius: 14, stroke: T.line, clip: true });
      [['Curriculum designer · AI & Data', 'Hyderabad / Remote'], ['Assessment specialist', 'Hyderabad'], ['Full-stack engineer · Content systems', 'Remote, India'], ['Community & placement lead', 'Hyderabad']].forEach(([t, loc], i) => {
        const r = stack(list, { row: true, w: 1128, pad: [15, 18, 15, 18], fill: i % 2 ? T.surface : T.surface2, justify: 'SPACE_BETWEEN', align: 'CENTER' });
        txt(r, t, { role: 'semibold', size: 13, color: T.white });
        const rr = stack(r, { row: true, gap: 14, align: 'CENTER' });
        caption(rr, loc, { color: T.ink4, size: 11 });
        txt(rr, 'View role →', { role: 'semibold', size: 10.5, color: T.blueText });
      });
    },
  });
  careers.x = 0;
  careers.y = y;
  state.frames['careers'] = careers;
  state.frames['template-careers'] = careers;
  y += careers.height + 80;

  const enrol = appFrame('Enrol / Pricing & cohort', {
    active: 'cert+',
    build: (content) => {
      eyebrow(content, 'Enrolment', T.gold);
      heading(content, 'Choose a certification. Confirm the terms.', { size: 44, w: 900 });
      body(content, 'Fees are confirmed in writing before payment. Cohort dates, seat availability and inclusions are shown on the enrolment page.', { w: 860, size: 14, color: T.ink3 });
      const row = stack(content, { row: true, w: 1128, gap: 16, align: 'MIN' });
      const plans = stack(row, { row: true, w: 760, gap: 16, wrap: true, gapY: 16 });
      [['TCC CERT+ · single certification', '₹14,999', 'Per certification. Cohort enrolment is separate.'], ['Placement Partner', 'Confirmed in writing', 'After eligibility review, before any payment.']].forEach(([t, p, d]) => {
        const c = stack(plans, { w: 360, gap: 10, pad: [22, 22, 22, 22], radius: 16, fill: T.surface, stroke: T.line });
        eyebrow(c, t, T.gold);
        txt(c, p, { role: 'display', size: 34, color: T.white, lh: 100 });
        caption(c, d, { color: T.ink3, size: 11.5, w: 316 });
        button(c, 'Continue to enrolment', { kind: 'gold' });
      });
      const form = stack(row, { w: 352, gap: 12, pad: [20, 20, 20, 20], radius: 16, fill: T.surface, stroke: T.line });
      eyebrow(form, 'Application · step 1 of 2', T.gold);
      const f1 = state.comps.field.createInstance(); form.appendChild(f1);
      const f2 = state.comps.field.createInstance(); setText(f2, 'Label', 'Full name'); setText(f2, 'Placeholder', 'Your name'); form.appendChild(f2);
      button(form, 'Continue', { kind: 'primary' });
      caption(form, 'No payment is taken on this step.', { color: T.ink4, size: 10.5 });
      const note = stack(content, { w: 1128, pad: [16, 18, 16, 18], radius: 12, fill: T.blueSoft, stroke: 'rgba(156,196,255,0.22)' });
      caption(note, 'Refund terms follow the published Refund Policy. TCC does not promise a job, salary or placement outcome.', { color: T.blueText, size: 11.5 });
    },
  });
  enrol.x = 0;
  enrol.y = y;
  state.frames['enrol'] = enrol;
  state.frames['template-enrol'] = enrol;
  return page;
}

function diagnosticUtilityPage() {
  progress(90, 'Building diagnostic & utility');
  const page = createPage('15 · Diagnostic & Utility');
  pageTitle(page, 'Diagnostic & utility', 'The free 15-question diagnostic as a complete flow, plus 404, login and confirmation states built from the same shell and components.');

  const intro = appFrame('Diagnostic / Intro', {
    active: 'home',
    build: (content) => {
      const hero = stack(content, { w: 1128, pad: [44, 40, 44, 40], radius: 22, fill: '#080705', stroke: T.line, gap: 14, align: 'CENTER' });
      hero.fills = [gradient('#0C1326', '#0B0903', 'horizontal')];
      eyebrow(hero, 'Free diagnostic · 15 questions · 15 minutes', T.gold);
      heading(hero, 'Find where you actually stand.', { size: 56, w: 900, align: 'CENTER' });
      body(hero, 'Answer 15 scenario-based questions and get a recommended CERT+ level with an explanation for every answer. No account, card or phone number required.', { w: 720, size: 15, color: T.ink3, align: 'CENTER' });
      button(hero, 'Start the diagnostic →', { kind: 'gold' });
      caption(hero, 'Your answers stay in this browser. Nothing is uploaded until you choose to share a result.', { color: T.ink4, size: 10.5 });
      const row = stack(content, { row: true, w: 1128, gap: 14, wrap: true, gapY: 14 });
      [['01', 'Answer 15 scenarios'], ['02', 'See your worked explanations'], ['03', 'Get your starting level']].forEach(([n, t]) => {
        const c = stack(row, { w: 366, gap: 8, pad: [20, 20, 20, 20], radius: 14, fill: T.surface, stroke: T.line });
        txt(c, n, { role: 'display', size: 24, color: T.goldText });
        txt(c, t, { role: 'display', size: 25, color: T.white });
        caption(c, 'No signup required. You can stop and restart at any time.', { color: T.ink3, size: 11.5, w: 322 });
      });
    },
  });
  intro.x = 0;
  intro.y = 170;
  state.frames['diagnostic-intro'] = intro;
  state.frames['template-diagnostic-intro'] = intro;
  let y = intro.y + intro.height + 70;

  const question = appFrame('Diagnostic / Question 3', {
    active: 'home',
    build: (content) => {
      const top = stack(content, { row: true, w: 1128, justify: 'SPACE_BETWEEN', align: 'CENTER' });
      caption(top, 'Free diagnostic', { color: T.ink4, size: 11 });
      chip(top, 'Question 03 / 15', { fill: T.goldSoft, color: T.goldText });
      const prog = stack(content, { w: 1128, h: 5, radius: 999, fill: T.surface3 });
      rect(prog, { w: 225, h: 5, radius: 999, fill: T.gold });
      const card = stack(content, { w: 1128, gap: 16, pad: [30, 30, 30, 30], radius: 18, fill: T.surface, stroke: T.line });
      eyebrow(card, 'Scenario · Working with AI', T.gold);
      heading(card, 'A colleague shares an AI-written summary of a client meeting. What is the best next step before sending it to the client?', { size: 30, w: 1040, lh: 120 });
      ['Send it as-is — it is faster and the AI is usually accurate.', 'Check the source notes, correct errors and confirm any commitments before sending.', 'Rewrite every sentence from scratch so no AI was involved.', 'Add a footer saying “AI-generated” and send it.'].forEach((opt, i) => {
        const sel = i === 1;
        const o = stack(card, { row: true, w: 1068, gap: 12, pad: [13, 16, 13, 16], radius: 12, fill: sel ? T.goldSoft : T.surface2, stroke: sel ? T.gold : T.line, align: 'CENTER' });
        const k = stack(o, { w: 24, h: 24, radius: 999, fill: sel ? T.gold : null, stroke: sel ? null : T.line, align: 'CENTER', justify: 'CENTER' });
        txt(k, String.fromCharCode(65 + i), { role: 'bold', size: 10, color: sel ? T.ink : T.ink3 });
        txt(o, opt, { role: 'body', size: 13, color: sel ? T.white : T.ink2, w: 980 });
      });
      const nav = stack(content, { row: true, w: 1128, justify: 'SPACE_BETWEEN', align: 'CENTER' });
      button(nav, '← Back', { kind: 'ghost' });
      button(nav, 'Next question →', { kind: 'gold' });
    },
  });
  question.x = 0;
  question.y = y;
  state.frames['diagnostic-question'] = question;
  y += question.height + 70;

  const result = appFrame('Diagnostic / Result', {
    active: 'home',
    build: (content) => {
      eyebrow(content, 'Your result', T.gold);
      heading(content, 'Start at Foundation.', { size: 48, w: 900 });
      body(content, 'You answered 9 of 15 correctly. You already think carefully about AI risks; the biggest upside is building fluency with everyday prompting and verification workflows.', { w: 840, size: 15, color: T.ink3 });
      const row = stack(content, { row: true, w: 1128, gap: 18, align: 'MIN' });
      const score = stack(row, { w: 300, gap: 12, pad: [24, 24, 24, 24], radius: 18, fill: T.surface, stroke: T.line, align: 'CENTER' });
      const circle = stack(score, { w: 116, h: 116, radius: 999, stroke: T.gold, strokeWeight: 6, align: 'CENTER', justify: 'CENTER' });
      txt(circle, '9/15', { role: 'display', size: 34, color: T.white });
      caption(score, 'Recommended start: Foundation', { color: T.goldText, size: 11.5 });
      const steps = stack(row, { w: 810, gap: 12 });
      [['01', 'Try the Foundation material', 'Explore AI Foundation and the published rubric before you pay.'], ['02', 'Practice with Prep+', 'Warm up with aptitude and role-based questions.'], ['03', 'Take the diagnostic again', 'Retake it any time — your answers stay on this device.']].forEach(([n, t, d]) => {
        const c = stack(steps, { row: true, w: 810, gap: 14, pad: [16, 18, 16, 18], radius: 14, fill: T.surface, stroke: T.line, align: 'CENTER' });
        txt(c, n, { role: 'display', size: 22, color: T.goldText, w: 36 });
        const cc = stack(c, { w: 590, gap: 3 });
        txt(cc, t, { role: 'semibold', size: 13.5, color: T.white });
        caption(cc, d, { color: T.ink3, size: 11.5, w: 590 });
        txt(c, '→', { role: 'bold', size: 14, color: T.gold });
      });
      const acts = stack(content, { row: true, gap: 12, wrap: true });
      button(acts, 'Explore Foundation certifications', { kind: 'gold' });
      button(acts, 'Share result', { kind: 'ghost' });
      button(acts, 'Retake diagnostic', { kind: 'link' });
      const note = stack(content, { w: 1128, pad: [16, 18, 16, 18], radius: 12, fill: T.surface2, stroke: T.line });
      caption(note, 'This diagnostic is guidance, not an assessment outcome. It does not award a credential or guarantee a pass.', { color: T.ink3, size: 11.5 });
    },
  });
  result.x = 0;
  result.y = y;
  state.frames['diagnostic-result'] = result;
  state.frames['template-diagnostic-result'] = result;
  y += result.height + 70;

  // utility frames
  const err = appFrame('Utility / 404', {
    active: 'home',
    build: (content) => {
      const b = stack(content, { w: 1128, pad: [70, 40, 70, 40], gap: 12, align: 'CENTER' });
      txt(b, '404', { role: 'display', size: 130, color: T.gold, lh: 90 });
      heading(b, 'That page took a different path.', { size: 42, align: 'CENTER' });
      body(b, 'The link may be old or mistyped. Start from the homepage, the certification catalogue or the free diagnostic.', { w: 620, size: 14, color: T.ink3, align: 'CENTER' });
      const row = stack(b, { row: true, gap: 12 });
      button(row, 'Go home', { kind: 'gold' });
      button(row, 'Explore CERT+', { kind: 'ghost' });
    },
  });
  err.x = 0;
  err.y = y;
  state.frames['404'] = err;
  y += err.height + 60;

  const login = appFrame('Utility / Login', {
    active: 'home',
    build: (content) => {
      const row = stack(content, { row: true, w: 1128, gap: 44, align: 'CENTER' });
      const copy = stack(row, { w: 520, gap: 12 });
      eyebrow(copy, 'Member login', T.blueText);
      heading(copy, 'Pick up where you left off.', { size: 40 });
      body(copy, 'Sign in to see your practice progress, saved roadmaps and certification applications.', { w: 480, size: 14, color: T.ink3 });
      caption(copy, 'Progress for Prep+ and Roadmaps is stored in this browser. An account is only needed for enrolments.', { color: T.ink4, size: 11, w: 460 });
      const form = stack(row, { w: 420, gap: 12, pad: [24, 24, 24, 24], radius: 18, fill: T.surface, stroke: T.line });
      const f1 = state.comps.field.createInstance(); form.appendChild(f1);
      const f2 = state.comps.field.createInstance(); setText(f2, 'Label', 'Password'); setText(f2, 'Placeholder', '••••••••'); setText(f2, 'Hint', 'At least 8 characters.'); form.appendChild(f2);
      button(form, 'Sign in', { kind: 'primary' });
      caption(form, 'Forgot password? · Create an account', { color: T.blueText, size: 10.5 });
    },
  });
  login.x = 0;
  login.y = y;
  state.frames['login'] = login;
  return page;
}

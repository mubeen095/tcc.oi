/* ============================================================================
 * Part 04 — card and control components
 * ========================================================================== */

function cardShell(name, width, build, opts = {}) {
  return makeComponent(name, width, (c) => {
    c.fills = [solid(opts.fill || T.surface)];
    c.strokes = [solid(opts.stroke || T.line)];
    c.strokeWeight = 1;
    c.strokeAlign = 'INSIDE';
    c.cornerRadius = opts.radius == null ? 16 : opts.radius;
    c.clipsContent = true;
    c.itemSpacing = 0;
    build(c);
  });
}

function makeCardComponents() {
  state.comps.certCard = cardShell('Card / Certification', 300, (c) => {
    const art = stack(c, { name: 'Art', w: 300, h: 136, pad: [12, 14, 10, 14], gap: 4, clip: true });
    art.fills = [gradient('#1B1407', '#090704', 'diagonal')];
    const artTop = stack(art, { name: 'ArtTop', row: true, w: 272, justify: 'SPACE_BETWEEN', align: 'CENTER' });
    const codeChip = stack(artTop, { name: 'CodeChip', pad: [4, 8, 4, 8], radius: 999, fill: 'rgba(7,6,4,0.55)', stroke: 'rgba(227,194,92,0.45)' });
    txt(codeChip, 'AF-101', { name: 'Code', role: 'bold', size: 9, color: T.goldText, ls: 8 });
    txt(artTop, 'TCC CERT+', { name: 'CoverLabel', role: 'bold', size: 8, color: 'rgba(255,245,220,0.56)', ls: 12, upper: true });
    const sealWrap = stack(art, { name: 'SealWrap', w: 272, h: 76, align: 'CENTER', justify: 'CENTER' });
    const ringOuter = stack(sealWrap, { name: 'SealRing', w: 74, h: 74, radius: 999, stroke: 'rgba(227,194,92,0.35)', align: 'CENTER', justify: 'CENTER', gap: 0 });
    const seal = stack(ringOuter, { name: 'Seal', w: 58, h: 58, radius: 999, fill: T.goldDeep, align: 'CENTER', justify: 'CENTER', stroke: 'rgba(255,245,220,0.42)', gap: 0 });
    txt(seal, 'AF', { name: 'Initials', role: 'display', size: 22, color: T.ink, lh: 100 });
    txt(seal, 'CERT+', { name: 'SealLabel', role: 'bold', size: 6, color: 'rgba(0,0,0,0.62)', ls: 10 });
    const bodyWrap = stack(c, { name: 'Body', w: 300, pad: [15, 18, 17, 18], gap: 7 });
    txt(bodyWrap, 'AI Essentials', { name: 'Tag', role: 'bold', size: 9.5, color: T.goldText, ls: 12, upper: true });
    txt(bodyWrap, 'AI Foundation', { name: 'Title', role: 'display', size: 23, color: T.white, lh: 108, w: 264 });
    txt(bodyWrap, 'The shared language of AI at work — concepts, prompting, safety and everyday use.', {
      name: 'Description',
      role: 'body',
      size: 12.5,
      color: T.ink3,
      lh: 150,
      w: 264,
    });
    const foot = stack(bodyWrap, { name: 'Footer', row: true, w: 264, justify: 'SPACE_BETWEEN', align: 'CENTER' });
    const lvl = stack(foot, { name: 'LevelWrap', row: true, gap: 6, align: 'CENTER' });
    ellipse(lvl, { w: 5, h: 5, fill: T.blueBright });
    txt(lvl, 'Foundation', { name: 'Level', role: 'semibold', size: 10, color: T.blueText, ls: 5, upper: true });
    txt(foot, 'View credential →', { name: 'Arrow', role: 'semibold', size: 10, color: T.gold });
  });

  state.comps.industryCard = cardShell('Card / Industry', 320, (c) => {
    const b = stack(c, { name: 'Body', w: 320, pad: [20, 20, 20, 20], gap: 9 });
    txt(b, 'Industry', { name: 'Eyebrow', role: 'bold', size: 9.5, color: T.goldText, ls: 12, upper: true });
    txt(b, 'Healthcare', { name: 'Title', role: 'display', size: 27, color: T.white, lh: 108, w: 280 });
    txt(b, 'AI workflows, evidence and role tracks for clinical, admin and health-tech teams.', { name: 'Description', role: 'body', size: 12.5, color: T.ink3, lh: 150, w: 280 });
    const f = stack(b, { name: 'Footer', row: true, w: 280, justify: 'SPACE_BETWEEN', align: 'CENTER' });
    txt(f, '12 role tracks', { name: 'Meta', role: 'medium', size: 10.5, color: T.ink4 });
    txt(f, 'Explore →', { name: 'CTA', role: 'semibold', size: 11, color: T.goldText });
  });

  state.comps.guideCard = cardShell('Card / Guide', 320, (c) => {
    const b = stack(c, { name: 'Body', w: 320, pad: [20, 20, 20, 20], gap: 9 });
    txt(b, 'Certification', { name: 'Category', role: 'bold', size: 9.5, color: T.blueText, ls: 12, upper: true });
    txt(b, 'Role-based AI certifications vs generic AI courses', { name: 'Title', role: 'display', size: 24, color: T.white, lh: 112, w: 280 });
    txt(b, 'Why the job title, not the tool list, should decide what you study and how you are assessed.', { name: 'Description', role: 'body', size: 12, color: T.ink3, lh: 150, w: 280 });
    const f = stack(b, { name: 'Footer', row: true, w: 280, justify: 'SPACE_BETWEEN', align: 'CENTER' });
    txt(f, '8 min read', { name: 'Meta', role: 'medium', size: 10.5, color: T.ink4 });
    txt(f, 'Read →', { name: 'CTA', role: 'semibold', size: 11, color: T.goldText });
  });

  state.comps.prepCard = cardShell('Card / Prep+', 300, (c) => {
    const b = stack(c, { name: 'Body', w: 300, pad: [18, 18, 18, 18], gap: 10 });
    const top = stack(b, { name: 'Top', row: true, w: 264, gap: 10, align: 'CENTER' });
    const logo = stack(top, { name: 'Logo', w: 34, h: 34, radius: 8, fill: T.surface3, stroke: T.line, align: 'CENTER', justify: 'CENTER' });
    txt(logo, 'TC', { name: 'Initials', role: 'bold', size: 11, color: T.white });
    const tt = stack(top, { w: 210, gap: 2 });
    txt(tt, 'TCS', { name: 'Title', role: 'semibold', size: 14, color: T.white, w: 210 });
    txt(tt, 'National Qualifier · 2026', { name: 'Meta', role: 'body', size: 10.5, color: T.ink4, w: 210 });
    txt(b, '3 timed papers · 45 questions each', { name: 'Description', role: 'body', size: 12, color: T.ink3, w: 264 });
    const bar = stack(b, { name: 'Progress', w: 264, h: 4, radius: 999, fill: T.surface3 });
    rect(bar, { w: 162, h: 4, radius: 999, fill: T.blueBright });
    const f = stack(b, { name: 'Footer', row: true, w: 264, justify: 'SPACE_BETWEEN', align: 'CENTER' });
    txt(f, '62% complete', { name: 'ProgressLabel', role: 'medium', size: 10, color: T.ink4 });
    txt(f, 'Continue →', { name: 'CTA', role: 'semibold', size: 10.5, color: T.blueText });
  });

  state.comps.roadmapCard = cardShell('Card / Roadmap', 300, (c) => {
    const b = stack(c, { name: 'Body', w: 300, pad: [18, 18, 18, 18], gap: 9 });
    const top = stack(b, { name: 'Top', row: true, w: 264, justify: 'SPACE_BETWEEN', align: 'CENTER' });
    txt(top, '08', { name: 'Number', role: 'display', size: 26, color: T.gold, lh: 100 });
    txt(top, '12 nodes', { name: 'Meta', role: 'medium', size: 10, color: T.ink4 });
    txt(b, 'Frontend Developer', { name: 'Title', role: 'display', size: 23, color: T.white, lh: 110, w: 264 });
    txt(b, 'Browser-only progress · notes on every node', { name: 'Description', role: 'body', size: 11.5, color: T.ink3, w: 264 });
    const bar = stack(b, { name: 'Progress', w: 264, h: 3, radius: 999, fill: T.surface3 });
    rect(bar, { w: 84, h: 3, radius: 999, fill: T.gold });
  });

  state.comps.domainCard = cardShell('Card / Domain', 300, (c) => {
    const b = stack(c, { name: 'Body', w: 300, pad: [18, 18, 18, 18], gap: 9 });
    const iconBox = stack(b, { name: 'Icon', w: 36, h: 36, radius: 9, fill: T.blueSoft, stroke: 'rgba(156,196,255,0.24)', align: 'CENTER', justify: 'CENTER' });
    txt(iconBox, 'AI', { name: 'Initials', role: 'bold', size: 11, color: T.blueText });
    txt(b, 'AI & Machine Learning', { name: 'Title', role: 'display', size: 22, color: T.white, lh: 110, w: 264 });
    txt(b, 'Core concepts, model behaviour, evaluation and applied workflows.', { name: 'Description', role: 'body', size: 11.5, color: T.ink3, w: 264 });
    txt(b, '14 pathways →', { name: 'Meta', role: 'semibold', size: 10.5, color: T.blueText });
  });

  state.comps.featureCard = cardShell('Card / Feature', 330, (c) => {
    const b = stack(c, { name: 'Body', w: 330, pad: [22, 22, 22, 22], gap: 10 });
    const iconBox = stack(b, { name: 'Icon', w: 38, h: 38, radius: 10, fill: T.goldSoft, align: 'CENTER', justify: 'CENTER' });
    icon(iconBox, 'check', { size: 17, color: T.gold });
    txt(b, 'Evidence, not promises', { name: 'Title', role: 'display', size: 23, color: T.white, lh: 112, w: 286 });
    txt(b, 'Each claim links to a rubric, a sample answer or a published boundary. If we cannot evidence it, we do not claim it.', { name: 'Description', role: 'body', size: 12, color: T.ink3, lh: 150, w: 286 });
  });

  state.comps.pricingCard = cardShell('Card / Pricing', 360, (c) => {
    const b = stack(c, { name: 'Body', w: 360, pad: [24, 24, 24, 24], gap: 12 });
    txt(b, 'TCC CERT+', { name: 'Plan', role: 'bold', size: 10, color: T.goldText, ls: 12, upper: true });
    const price = stack(b, { name: 'Price row', row: true, gap: 6, align: 'MAX' });
    txt(price, '₹14,999', { name: 'Price', role: 'display', size: 38, color: T.white, lh: 100 });
    txt(price, 'one-time', { name: 'Period', role: 'body', size: 11, color: T.ink4 });
    txt(b, 'Per certification, not a bundle. Cohort enrolment is separate.', { name: 'Description', role: 'body', size: 11.5, color: T.ink3, w: 312 });
    divider(b, 312);
    ['Published rubric', 'Verifiable credential', '3-year validity', 'Prep+ practice included'].forEach((l) => {
      const r = stack(b, { row: true, w: 312, gap: 8, align: 'CENTER' });
      icon(r, 'check', { size: 13, color: T.green });
      txt(r, l, { role: 'body', size: 12, color: T.ink2, w: 286 });
    });
    button(b, 'Choose this certification', { kind: 'gold' });
    txt(b, 'Fees confirmed in writing before payment.', { name: 'Fine print', role: 'body', size: 9.5, color: T.ink4, w: 312 });
  });

  state.comps.proofCard = cardShell('Card / Proof', 380, (c) => {
    const b = stack(c, { name: 'Body', w: 380, pad: [24, 24, 24, 24], gap: 14 });
    txt(b, '“The rubric told me exactly what good looked like. I stopped guessing and built the artifact my role actually needs.”', {
      name: 'Quote',
      role: 'display',
      size: 22,
      color: T.white,
      lh: 125,
      w: 332,
    });
    divider(b, 332);
    const f = stack(b, { name: 'Footer', row: true, w: 332, justify: 'SPACE_BETWEEN', align: 'CENTER' });
    const who = stack(f, { gap: 2 });
    txt(who, 'Assessment-team exemplar', { name: 'Name', role: 'semibold', size: 11.5, color: T.white });
    txt(who, 'Not a real candidate submission', { name: 'Role', role: 'body', size: 10, color: T.ink4 });
    chip(f, 'Practitioner', { name: 'Level', fill: T.greenSoft, color: '#A7F3C5', dot: true, dotColor: T.green });
  });

  state.comps.partnerCard = cardShell('Card / Partner', 240, (c) => {
    const b = stack(c, { name: 'Body', w: 240, pad: [18, 18, 18, 18], gap: 7, align: 'CENTER' });
    txt(b, 'OpenAI', { name: 'Name', role: 'bold', size: 17, color: T.white });
    txt(b, 'Tool access and applied practice', { name: 'Scope', role: 'body', size: 10.5, color: T.ink4, align: 'CENTER' });
    txt(b, 'Stated scope', { name: 'Meta', role: 'semibold', size: 9, color: T.goldText, ls: 8, upper: true });
  });

  state.comps.certificate = cardShell('Certificate / Preview', 460, (c) => {
    c.fills = [solid('#0B0A05')];
    c.strokes = [solid(T.goldDeep)];
    c.strokeWeight = 2;
    c.cornerRadius = 4;
    const b = stack(c, { name: 'Body', w: 460, pad: [28, 30, 28, 30], gap: 10, align: 'CENTER' });
    txt(b, 'THE CODING COMPANY', { name: 'Brand', role: 'bold', size: 10, color: T.ink4, ls: 18, upper: true });
    txt(b, 'CERTIFICATE OF COMPLETION', { name: 'Kicker', role: 'bold', size: 9.5, color: T.goldText, ls: 14, upper: true });
    txt(b, 'Aisha Khan', { name: 'Name', role: 'display', size: 42, color: T.white, lh: 105 });
    txt(b, 'has completed TCC CERT+ AI Foundation at Foundation level', { name: 'Statement', role: 'body', size: 12, color: T.ink3, align: 'CENTER', w: 360 });
    const seal = stack(b, { name: 'Seal', w: 62, h: 62, radius: 999, fill: T.goldDeep, align: 'CENTER', justify: 'CENTER', stroke: 'rgba(255,255,255,0.25)' });
    txt(seal, 'TCC', { name: 'Initials', role: 'display', size: 19, color: T.ink });
    txt(b, 'Credential ID · TCC-AIF-2026-0042', { name: 'ID', role: 'medium', size: 10, color: T.ink2 });
    txt(b, 'Verify at thecodingcompany.io/verify', { name: 'Verify', role: 'body', size: 9.5, color: T.goldText });
  });

  state.comps.statCard = cardShell('Card / Stat', 200, (c) => {
    const b = stack(c, { name: 'Body', w: 200, pad: [18, 18, 18, 18], gap: 4 });
    txt(b, '70+', { name: 'Value', role: 'display', size: 42, color: T.white, lh: 100, ls: -3 });
    txt(b, 'Role-based certifications', { name: 'Label', role: 'medium', size: 10.5, color: T.ink3, ls: 4, upper: true, w: 164 });
  });

  state.comps.levelCard = cardShell('Card / Level', 260, (c) => {
    const b = stack(c, { name: 'Body', w: 260, pad: [20, 20, 20, 20], gap: 8 });
    txt(b, '01', { name: 'Number', role: 'display', size: 22, color: T.blueText, lh: 100 });
    txt(b, 'Foundation', { name: 'Title', role: 'display', size: 28, color: T.white, lh: 108 });
    txt(b, 'No prior AI or coding needed. Build the shared language of AI at work.', { name: 'Description', role: 'body', size: 11.5, color: T.ink3, lh: 150, w: 220 });
    txt(b, '60/100 pass · 3-year validity', { name: 'Meta', role: 'medium', size: 9.5, color: T.ink4, w: 220 });
  });
}

function makeControlComponents() {
  state.comps.searchBar = makeComponent('Control / Search + filters', 980, (c) => {
    c.fills = [solid(T.surface)];
    c.strokes = [solid(T.line)];
    c.cornerRadius = 14;
    c.paddingTop = 12;
    c.paddingBottom = 12;
    c.paddingLeft = 14;
    c.paddingRight = 14;
    c.layoutMode = 'HORIZONTAL';
    c.primaryAxisSizingMode = 'FIXED';
    c.counterAxisSizingMode = 'AUTO';
    c.resize(980, 10);
    c.itemSpacing = 10;
    c.counterAxisAlignItems = 'CENTER';
    const field = stack(c, { name: 'Search field', row: true, w: 520, h: 38, pad: [0, 12, 0, 12], gap: 8, radius: 8, fill: T.surface2, stroke: T.lineSoft, align: 'CENTER' });
    icon(field, 'search', { size: 14, color: T.ink4 });
    txt(field, 'Search 70+ certifications, roles or industries', { name: 'Placeholder', role: 'body', size: 12, color: T.ink4, w: 460 });
    chip(c, 'All industries', { fill: T.surface2, color: T.ink2 });
    chip(c, 'All levels', { fill: T.surface2, color: T.ink2 });
    chip(c, 'Sort: A–Z', { fill: T.surface2, color: T.ink2 });
    button(c, 'Search', { kind: 'primary' });
  });

  state.comps.tabs = makeComponent('Control / Tabs', 760, (c) => {
    c.fills = [solid(T.surface2)];
    c.strokes = [solid(T.line)];
    c.cornerRadius = 999;
    c.paddingTop = 5;
    c.paddingBottom = 5;
    c.paddingLeft = 5;
    c.paddingRight = 5;
    c.layoutMode = 'HORIZONTAL';
    c.primaryAxisSizingMode = 'AUTO';
    c.counterAxisSizingMode = 'AUTO';
    c.itemSpacing = 4;
    ['By industry', 'By level', 'By role', 'All certifications'].forEach((l, i) => {
      const t = stack(c, { name: 'Tab / ' + l, pad: [9, 16, 9, 16], radius: 999, fill: i === 0 ? T.gold : null });
      txt(t, l, { role: 'semibold', size: 11, color: i === 0 ? T.ink : T.ink3, ls: 4 });
    });
  });

  state.comps.accordion = makeComponent('Control / Accordion / open', 760, (c) => {
    c.fills = [solid(T.surface)];
    c.strokes = [solid(T.line)];
    c.cornerRadius = 12;
    c.paddingTop = 16;
    c.paddingBottom = 16;
    c.paddingLeft = 18;
    c.paddingRight = 18;
    c.itemSpacing = 10;
    const head = stack(c, { name: 'Head', row: true, w: 724, justify: 'SPACE_BETWEEN', align: 'CENTER' });
    txt(head, 'Does TCC guarantee a job or placement?', { name: 'Question', role: 'semibold', size: 14, color: T.white, w: 650 });
    txt(head, '−', { name: 'Sign', role: 'bold', size: 18, color: T.gold });
    txt(c, 'No. TCC publishes placement support and a goal, not a guarantee. TCC has trained 12,386+ students across 13 cohorts; placement rates are not published until outcomes meet the published reporting standard. Read the exact boundary on the verification page.', {
      name: 'Answer',
      role: 'body',
      size: 12.5,
      color: T.ink3,
      lh: 155,
      w: 724,
    });
  });

  state.comps.field = makeComponent('Control / Field', 420, (c) => {
    c.itemSpacing = 6;
    txt(c, 'Work email', { name: 'Label', role: 'semibold', size: 11, color: T.ink2 });
    const input = stack(c, { name: 'Input', w: 420, h: 44, pad: [0, 12, 0, 12], radius: 9, fill: T.surface2, stroke: T.line, align: 'CENTER' });
    txt(input, 'you@company.com', { name: 'Placeholder', role: 'body', size: 12.5, color: T.ink4 });
    txt(c, 'We only use this to reply. No account is created.', { name: 'Hint', role: 'body', size: 10.5, color: T.ink4, w: 420 });
  });
  state.comps.fieldError = makeComponent('Control / Field / error', 420, (c) => {
    c.itemSpacing = 6;
    txt(c, 'Work email', { name: 'Label', role: 'semibold', size: 11, color: T.ink2 });
    const input = stack(c, { name: 'Input', w: 420, h: 44, pad: [0, 12, 0, 12], radius: 9, fill: T.redSoft, stroke: T.red, strokeWeight: 1.5, align: 'CENTER' });
    txt(input, 'not-an-email', { name: 'Placeholder', role: 'body', size: 12.5, color: T.red });
    txt(c, 'Enter a valid email address, e.g. name@company.com.', { name: 'Hint', role: 'body', size: 10.5, color: T.red, w: 420 });
  });

  state.comps.toast = makeComponent('Control / Toast', 380, (c) => {
    c.fills = [solid(T.surface3)];
    c.strokes = [solid(T.lineStrong)];
    c.cornerRadius = 12;
    c.paddingTop = 12;
    c.paddingBottom = 12;
    c.paddingLeft = 14;
    c.paddingRight = 14;
    c.layoutMode = 'HORIZONTAL';
    c.primaryAxisSizingMode = 'FIXED';
    c.counterAxisSizingMode = 'AUTO';
    c.resize(380, 10);
    c.itemSpacing = 10;
    c.counterAxisAlignItems = 'CENTER';
    icon(c, 'check', { size: 16, color: T.green });
    txt(c, 'Link copied to clipboard', { name: 'Message', role: 'medium', size: 12, color: T.white, w: 290 });
    txt(c, '×', { name: 'Close', role: 'bold', size: 14, color: T.ink4 });
  });

  state.comps.empty = makeComponent('Control / Empty state', 520, (c) => {
    c.paddingTop = 36;
    c.paddingBottom = 36;
    c.paddingLeft = 30;
    c.paddingRight = 30;
    c.itemSpacing = 10;
    const iconBox = stack(c, { w: 42, h: 42, radius: 12, fill: T.surface2, stroke: T.line, align: 'CENTER', justify: 'CENTER' });
    icon(iconBox, 'search', { size: 18, color: T.ink4 });
    txt(c, 'No certifications match that search', { name: 'Title', role: 'display', size: 24, color: T.white, align: 'CENTER' });
    txt(c, 'Try a broader role, clear the level filter, or browse all 70+ certifications.', { name: 'Body', role: 'body', size: 12, color: T.ink3, align: 'CENTER', w: 400 });
    button(c, 'Clear filters', { kind: 'ghost' });
  });

  state.comps.pagination = makeComponent('Control / Pagination', 320, (c) => {
    c.layoutMode = 'HORIZONTAL';
    c.primaryAxisSizingMode = 'AUTO';
    c.counterAxisSizingMode = 'AUTO';
    c.itemSpacing = 6;
    c.counterAxisAlignItems = 'CENTER';
    ['←', '1', '2', '3', '…', '9', '→'].forEach((n, i) => {
      const p = stack(c, { w: 32, h: 32, radius: 8, fill: i === 1 ? T.white : T.surface2, stroke: T.lineSoft, align: 'CENTER', justify: 'CENTER' });
      txt(p, n, { role: 'semibold', size: 11, color: i === 1 ? T.ink : T.ink3 });
    });
  });

  state.comps.progress = makeComponent('Control / Progress', 300, (c) => {
    c.itemSpacing = 6;
    const head = stack(c, { row: true, w: 300, justify: 'SPACE_BETWEEN' });
    caption(head, 'Catalogue coverage', { color: T.ink3, size: 10.5 });
    caption(head, '57 published', { color: T.white, size: 10.5 });
    const bar = stack(c, { w: 300, h: 6, radius: 999, fill: T.surface3 });
    rect(bar, { w: 210, h: 6, radius: 999, fill: T.gold });
  });

  state.comps.stepper = makeComponent('Control / Stepper', 900, (c) => {
    c.layoutMode = 'HORIZONTAL';
    c.primaryAxisSizingMode = 'FIXED';
    c.counterAxisSizingMode = 'AUTO';
    c.resize(900, 10);
    c.itemSpacing = 0;
    c.counterAxisAlignItems = 'CENTER';
    ['Assess', 'Choose level', 'Build evidence', 'Verify'].forEach((label, i) => {
      const step = stack(c, { name: 'Step ' + (i + 1), row: true, gap: 9, align: 'CENTER', w: 200 });
      const dot = stack(step, { w: 26, h: 26, radius: 999, fill: i <= 1 ? T.gold : T.surface2, stroke: i <= 1 ? null : T.line, align: 'CENTER', justify: 'CENTER' });
      txt(dot, String(i + 1), { role: 'bold', size: 10, color: i <= 1 ? T.ink : T.ink4 });
      txt(step, label, { role: i === 1 ? 'semibold' : 'body', size: 11.5, color: i <= 1 ? T.white : T.ink4, w: 130 });
      if (i < 3) {
        const ln = line(c, { w: 100, color: i < 1 ? T.gold : T.line });
        ln.resize(100, 0);
      }
    });
  });

  state.comps.dotRail = makeComponent('Control / Connected dot rail', 230, (c) => {
    dotRail(c, ['Hero', 'Partners', 'Levels', 'Pricing', 'Proof', 'FAQ'], 2);
  });
}

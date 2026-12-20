/* ============================================================================
 * Part 08 — credential detail + industry page
 * ========================================================================== */

function certByHref(href) {
  return DATA.certCards.find((c) => c.href === href) || DATA.certCards.find((c) => c.href.replace(/\/$/, '') === String(href).replace(/\/$/, ''));
}

function sealBlock(parent, cert, size = 96) {
  const art = stack(parent, { name: 'Seal art', w: size, h: size, radius: Math.round(size * 0.2), stroke: 'rgba(227,194,92,0.3)', align: 'CENTER', justify: 'CENTER' });
  art.fills = [gradient(cert.coverA || '#1B1407', cert.coverB || '#090704', 'diagonal')];
  const seal = stack(art, { name: 'Seal', w: size * 0.58, h: size * 0.58, radius: 999, fill: T.goldDeep, align: 'CENTER', justify: 'CENTER', stroke: 'rgba(255,245,220,0.42)' });
  txt(seal, cert.initials || 'TC', { role: 'display', size: size * 0.23, color: T.ink, lh: 100 });
  txt(seal, 'CERT+', { role: 'bold', size: 6, color: 'rgba(0,0,0,0.6)', ls: 10 });
  caption(art, cert.code || 'CERT+', { color: T.goldText, size: 7.5, ls: 8 });
  return art;
}

function buildCredentialContent(content, cert, route) {
  const r = route || {};
  caption(content, 'Home / CERT+ / Certifications / ' + (cert.tag || 'Category') + ' / ' + cert.title, { color: T.ink4, size: 11 });
  const hero = stack(content, { row: true, w: 1128, gap: 36, align: 'MIN' });
  const left = stack(hero, { w: 748, gap: 14 });
  const heroTop = stack(left, { row: true, gap: 16, align: 'CENTER' });
  sealBlock(heroTop, cert, 92);
  const titleCol = stack(heroTop, { w: 620, gap: 8 });
  eyebrow(titleCol, 'TCC CERT+ · ' + (cert.tag || 'Role-based certification'), T.gold);
  heading(titleCol, cert.title, { size: 50, w: 620, lh: 100 });
  body(left, cert.desc || r.desc || 'A role-based AI certification assessed against a published rubric and designed to be verified.', { w: 700, size: 16, color: T.ink2 });
  const chips = stack(left, { row: true, gap: 8, wrap: true });
  levelChip(chips, cert.level || 'Foundation');
  chip(chips, '3-year validity', { dot: true, dotColor: T.green });
  chip(chips, 'Verifiable design', { dot: true, dotColor: T.gold });
  chip(chips, cert.tag || 'Role-based');
  const acts = stack(left, { row: true, gap: 12, wrap: true });
  button(acts, 'Start this certification', { kind: 'gold' });
  button(acts, 'See the assessment rubric', { kind: 'ghost' });
  caption(left, 'Assessment: 100 marks · pass 60/100 overall with no criterion below 40% of its weight.', { color: T.ink4, size: 11 });

  // sticky summary card
  const summary = stack(hero, { name: 'Sticky summary', w: 344, gap: 12, pad: [22, 22, 22, 22], radius: 18, fill: T.surface, stroke: T.goldDeep });
  eyebrow(summary, 'At a glance', T.gold);
  [
    ['Level', cert.level || 'Foundation'],
    ['Industry', cert.tag || 'Cross-industry'],
    ['Assessment', '100 marks · pass 60/100'],
    ['Validity', '3 years'],
    ['Evidence', 'Role artifact + knowledge + judgement'],
  ].forEach(([k, v]) => {
    const row = stack(summary, { row: true, w: 300, justify: 'SPACE_BETWEEN', align: 'CENTER', pad: [7, 0, 7, 0] });
    caption(row, k, { color: T.ink4, size: 10.5 });
    txt(row, v, { role: 'medium', size: 11.5, color: T.white, w: 180, align: 'RIGHT' });
    divider(summary, 300);
  });
  button(summary, 'Start this certification', { kind: 'gold' });
  caption(summary, 'Fees confirmed in writing before payment. Certification is priced per credential.', { color: T.ink4, size: 10, w: 300 });
  const util = stack(summary, { row: true, w: 300, justify: 'SPACE_BETWEEN' });
  caption(util, 'Share credential', { color: T.goldText, size: 10.5 });
  caption(util, 'Verify a credential →', { color: T.goldText, size: 10.5 });

  divider(content, 1128);
  eyebrow(content, 'What is assessed', T.gold);
  heading(content, 'Three criteria. One published standard.', { size: 32 });
  const criteria = stack(content, { row: true, w: 1128, gap: 16, wrap: true, gapY: 16 });
  [
    ['30%', 'Applied knowledge', 'Concepts, prompting, safety and everyday use — assessed through scenario-based questions, not trivia.'],
    ['45%', 'Role artifact', 'A real deliverable for the role, submitted with your reasoning and evaluated against the published rubric.'],
    ['25%', 'Judgement and trade-offs', 'A written defence of the decisions you made, the risks you saw and what you would change.'],
  ].forEach(([pct, t, d]) => {
    const c = stack(criteria, { w: 360, gap: 9, pad: [22, 22, 22, 22], radius: 16, fill: T.surface, stroke: T.line });
    txt(c, pct, { role: 'display', size: 38, color: T.goldText, lh: 100 });
    txt(c, t, { role: 'display', size: 27, color: T.white });
    caption(c, d, { color: T.ink3, size: 12, w: 316 });
  });

  const assay = stack(content, { name: 'How it is assessed', w: 1128, gap: 10 });
  eyebrow(assay, 'How you are assessed', T.gold);
  heading(assay, 'What to expect on assessment day.', { size: 32 });
  const table = stack(assay, { w: 1128, gap: 0, radius: 14, stroke: T.line, clip: true, fill: T.surface });
  [
    ['Format', 'Online, level-specific assessment with a submitted role artifact'],
    ['Pass mark', '60/100 overall, no single criterion below 40% of its weight'],
    ['Resubmission', 'One resubmission window, confirmed in writing with your cohort terms'],
    ['Validity', 'Three years from the award date; renewal terms confirmed separately'],
    ['Verification', 'Shareable credential with a public verification page'],
  ].forEach(([k, v], i) => {
    const row = stack(table, { row: true, w: 1128, pad: [14, 20, 14, 20], fill: i % 2 ? T.surface : T.surface2 });
    caption(row, k, { w: 220, color: T.ink4, size: 11, ls: 4, upper: true });
    txt(row, v, { role: 'body', size: 12.5, color: T.ink2, w: 860 });
  });

  const evidence = stack(content, { name: 'Evidence and certificate', row: true, w: 1128, gap: 44, align: 'CENTER' });
  const evText = stack(evidence, { w: 600, gap: 12 });
  eyebrow(evText, 'What you leave with', T.gold);
  heading(evText, 'A credential built to be shown.', { size: 34 });
  body(evText, 'On passing, you receive a verifiable TCC CERT+ credential, a shareable certificate and a public verification record that links your artifact to the published rubric.', { w: 560, size: 13.5, color: T.ink3 });
  ['Verifiable credential record', 'Shareable certificate preview', 'Artifact evidence summary', 'Three-year validity'].forEach((b) => {
    const row = stack(evText, { row: true, gap: 9, align: 'CENTER' });
    icon(row, 'check', { size: 14, color: T.gold });
    txt(row, b, { role: 'body', size: 12.5, color: T.white });
  });
  const certPreview = state.comps.certificate.createInstance();
  evidence.appendChild(certPreview);

  divider(content, 1128);
  const related = DATA.certCards.filter((c) => c.href !== cert.href && (c.tag === cert.tag || c.level === cert.level)).slice(0, 3);
  eyebrow(content, 'Related certifications', T.gold);
  heading(content, 'Keep going at your level.', { size: 32 });
  certGrid(content, related, 3, 300);

  const cta = stack(content, { w: 1128, pad: [28, 30, 28, 30], radius: 18, fill: T.goldTint, stroke: 'rgba(207,169,53,0.25)', gap: 10 });
  heading(cta, 'Ready to prove it?', { size: 32 });
  body(cta, 'Start with the free diagnostic to confirm your level, then enrol in the certification that matches your role.', { w: 720, size: 13, color: T.ink3 });
  const acts2 = stack(cta, { row: true, gap: 12, wrap: true });
  button(acts2, 'Take the free diagnostic', { kind: 'gold' });
  button(acts2, 'Talk to us', { kind: 'ghost' });
}

function credentialPage() {
  progress(51, 'Building credential detail');
  const page = createPage('08 · Credential Detail');
  pageTitle(page, 'Credential detail', 'One programme page template, instantiated for every published certification. Sticky summary, what is assessed, how you are assessed, evidence and related tracks.');

  const primary = DATA.certCards.find((c) => c.title === 'AI Foundation') || DATA.certCards[0] || { title: 'AI Foundation', desc: '', tag: 'AI Essentials', level: 'Foundation', initials: 'AF', toneA: '#F8F1DE', toneB: '#E7CF97', href: '/cert-plus/certifications/essentials/ai-foundation/' };
  const primaryRoute = ROUTE_BY_PATH[primary.href];
  const full = appFrame('Credential / ' + primary.title, {
    active: 'cert+',
    build: (content) => buildCredentialContent(content, primary, primaryRoute),
  });
  full.x = 0;
  full.y = 170;
  state.frames['credential'] = full;
  state.frames['template-credential'] = full;
  state.frames['credential:' + primary.href] = full;

  let y = full.y + full.height + 90;
  const label = txt(page, 'Every programme · ' + DATA.certCards.length + ' published certifications', { name: 'Programmes label', role: 'display', size: 34, color: T.white });
  label.x = 0;
  label.y = y;
  y += 58;
  const boardWrap = stack(page, { name: 'Credential / All programmes', w: 1240, fill: T.canvas, pad: [36, 36, 36, 36], gap: 20, radius: 20, stroke: T.line });
  boardWrap.x = 0;
  boardWrap.y = y;
  eyebrow(boardWrap, 'Programme index', T.gold);
  heading(boardWrap, '70+ certifications. Every card bound to its detail.', { size: 34, w: 1000 });
  body(boardWrap, 'Each card below is a real instance from the catalogue. In Figma, click a card in Present mode to jump to its credential detail frame (see Prototype Flows).', { w: 900, size: 13, color: T.ink3 });
  const grid = stack(boardWrap, { row: true, w: 1168, gap: 20, wrap: true, gapY: 20 });
  DATA.certCards.forEach((c) => {
    const i = inst(grid, 'certCard', {
      Tag: c.tag || 'CERT+',
      Title: c.title,
      Description: c.desc || '',
      Level: c.level || 'Foundation',
      Initials: c.initials || c.title.slice(0, 2).toUpperCase(),
      Code: c.code || 'CERT+',
      Art: [c.coverA || '#1B1407', c.coverB || '#090704', 'diagonal'],
    }, { name: 'Programme card / ' + c.title });
    state.compFrames['cert-card:' + c.href] = i;
  });
  return page;
}

/* ── industry pages ────────────────────────────────────────────────────── */
function industryPage() {
  progress(60, 'Building industry pages');
  const page = createPage('09 · Industry Pages');
  pageTitle(page, 'Industry pages', 'One template for all 32 /ai-courses-for/ industry hubs: hero, role tracks, recommended certifications, proof and CTA.');
  const inds = DATA.routes.filter((r) => r.family === 'industry' && r.kind === 'industry-hub' && r.route !== '/ai-courses-for/');
  const primary = inds.find((r) => /health/i.test(r.route)) || inds[0] || { route: '/ai-courses-for/healthcare/', h1: 'AI courses and credentials for your industry.', desc: '', title: 'Industry' };
  const primaryName = primary.title || primary.h1 || 'Industry';

  const full = appFrame('Industry / ' + primaryName, {
    active: 'cert+',
    build: (content) => {
      caption(content, 'Home / AI courses for industry / ' + primaryName, { color: T.ink4, size: 11 });
      eyebrow(content, 'Industry hub', T.gold);
      heading(content, primary.h1 || primary.title, { size: 48, w: 900 });
      body(content, primary.desc || 'Start with your job, not the tool. Explore the AI workflows, role tracks and certifications that matter in this industry.', { w: 860, size: 15, color: T.ink3 });
      const chips = stack(content, { row: true, gap: 8, wrap: true });
      chip(chips, 'Role tracks', { fill: T.goldSoft, color: T.goldText, dot: true });
      chip(chips, 'CERT+ certifications');
      chip(chips, 'Prep+ practice');
      const acts = stack(content, { row: true, gap: 12, wrap: true });
      button(acts, 'Explore certifications', { kind: 'gold' });
      button(acts, 'Take the diagnostic', { kind: 'ghost' });
      divider(content, 1128);
      sectionTitle(content, 'What changes', 'Where AI changes this role.', 'Three shifts that show up in the work, not just the tooling.', 1128);
      const row = stack(content, { row: true, w: 1128, gap: 14, wrap: true, gapY: 14 });
      [
        ['01', 'Evidence and documentation', 'AI drafts faster, but the professional still owns accuracy, provenance and sign-off.'],
        ['02', 'Decision support', 'Pattern spotting and summarisation move into the workflow, with human judgement kept explicit.'],
        ['03', 'Governance and trust', 'Privacy, bias and audit trails become everyday responsibilities, not a separate compliance team.'],
      ].forEach(([n, t, d]) => {
        const c = stack(row, { w: 366, gap: 8, pad: [20, 20, 20, 20], radius: 16, fill: T.surface, stroke: T.line });
        txt(c, n, { role: 'display', size: 24, color: T.gold });
        txt(c, t, { role: 'display', size: 25, color: T.white, lh: 112 });
        caption(c, d, { color: T.ink3, size: 12, w: 322 });
      });
      divider(content, 1128);
      sectionTitle(content, 'Recommended certifications', 'Start with a certification built for this industry.', 'Every certification is offered at Foundation, Practitioner, Strategist and Executive levels.', 1128);
      certGrid(content, DATA.certCards.slice(0, 6), 3, 300);
      divider(content, 1128);
      sectionTitle(content, 'Role tracks', 'The roles this industry hires for.', '', 1128);
      const tracks = stack(content, { w: 1128, gap: 0, radius: 14, stroke: T.line, clip: true });
      ['AI product manager', 'Data and reporting analyst', 'Operations lead', 'Compliance and risk specialist', 'Customer experience manager'].forEach((t, i) => {
        const r = stack(tracks, { row: true, w: 1128, pad: [13, 18, 13, 18], fill: i % 2 ? T.surface : T.surface2, justify: 'SPACE_BETWEEN', align: 'CENTER' });
        txt(r, t, { role: 'medium', size: 12.5, color: T.white });
        caption(r, 'View certification →', { color: T.goldText, size: 10.5 });
      });
      const cta = stack(content, { w: 1128, pad: [26, 28, 26, 28], radius: 18, fill: T.goldTint, stroke: 'rgba(207,169,53,0.25)', gap: 10 });
      heading(cta, 'Find the certification for your role.', { size: 30 });
      body(cta, 'Browse 70+ role-based AI certifications across 32 industries and four levels.', { w: 640, size: 13, color: T.ink3 });
      button(cta, 'Explore the catalogue', { kind: 'gold' });
    },
  });
  full.x = 0;
  full.y = 170;
  state.frames['industry'] = full;
  state.frames['template-industry'] = full;
  state.frames['industry:' + primary.route] = full;

  let y = full.y + full.height + 90;
  const label = txt(page, 'All ' + inds.length + ' industry hubs', { name: 'Industry label', role: 'display', size: 34, color: T.white });
  label.x = 0;
  label.y = y;
  y += 58;
  const boardWrap = stack(page, { name: 'Industries / All hubs', w: 1440, fill: T.canvas, pad: [40, 56, 48, 56], gap: 20, radius: 20, stroke: T.line });
  boardWrap.x = 0;
  boardWrap.y = y;
  eyebrow(boardWrap, 'Industry index', T.gold);
  heading(boardWrap, '32 industries. The same template.', { size: 34 });
  const row = stack(boardWrap, { row: true, w: 1328, gap: 16, wrap: true, gapY: 16 });
  inds.forEach((r) => {
    const name = (r.title || r.h1 || r.route).replace(/\s*\|.*$/, '').replace(/^AI Courses.*$/i, r.route.split('/').filter(Boolean)[1]);
    const c = stack(row, { name: 'Industry card / ' + name, w: 316, gap: 8, pad: [18, 18, 18, 18], radius: 14, fill: T.surface, stroke: T.line });
    txt(c, 'Industry hub', { role: 'bold', size: 9.5, color: T.goldText, ls: 12, upper: true });
    txt(c, name, { role: 'display', size: 22, color: T.white, lh: 112, w: 280 });
    caption(c, (r.desc || r.paragraphs[0] || 'Role tracks and certifications for this industry.').slice(0, 100), { color: T.ink3, size: 11, w: 280 });
    txt(c, 'Explore →', { role: 'semibold', size: 10.5, color: T.goldText });
    state.compFrames['industry-card:' + r.route] = c;
  });
  state.frames['industries-index'] = boardWrap;
  return page;
}

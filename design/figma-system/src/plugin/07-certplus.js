/* ============================================================================
 * Part 07 — CERT+ hub, catalogue & category pages
 * ========================================================================== */

function hubHero(parent) {
  const s = stack(parent, { name: 'CERT+ / Hero', w: 1240, fill: '#0A0803', pad: [54, 56, 54, 56], gap: 26, stroke: T.lineSoft, clip: true });
  s.fills = [gradient('#0E0B03', '#050505', 'horizontal')];
  const row = stack(s, { row: true, w: 1128, gap: 40, align: 'CENTER' });
  const left = stack(row, { w: 680, gap: 14 });
  eyebrow(left, 'TCC CERT+ · Role-based certification', T.gold);
  heading(left, 'Prove yours with a real credential.', { size: 58, w: 680, lh: 100 });
  body(left, 'TCC CERT+ maps 70+ role-based AI certifications across 32 industries and four levels — Foundation, Practitioner, Strategist and Executive. Start with the role you have, or the one you want next.', { size: 15, w: 590, color: T.ink2 });
  const acts = stack(left, { row: true, gap: 12, wrap: true });
  button(acts, 'Explore certifications', { kind: 'gold' });
  button(acts, 'Take the diagnostic', { kind: 'ghost' });
  const stats = stack(left, { row: true, w: 660, gap: 10, wrap: true, gapY: 10 });
  [['70+', 'Role-based certifications'], ['32', 'Industries covered'], ['4', 'Levels per role'], ['3 yr', 'Credential validity']].forEach(([v, l]) => {
    const c = stack(stats, { w: 154, gap: 3, pad: [12, 14, 12, 14], radius: 12, fill: 'rgba(255,255,255,0.04)', stroke: T.lineSoft });
    txt(c, v, { role: 'display', size: 30, color: T.white, lh: 100 });
    caption(c, l, { color: T.ink4, size: 9.5, ls: 4, upper: true, w: 126 });
  });
  const media = stack(row, { name: 'Hub banner media', w: 408, h: 360, radius: 20, fill: T.goldTint, stroke: 'rgba(207,169,53,0.28)', align: 'CENTER', justify: 'CENTER', gap: 10 });
  media.fills = [gradient('#2A2109', '#0B0904')];
  const seal = stack(media, { w: 98, h: 98, radius: 999, fill: T.goldDeep, align: 'CENTER', justify: 'CENTER', stroke: 'rgba(255,255,255,0.28)' });
  txt(seal, 'CERT+', { role: 'display', size: 24, color: T.ink });
  caption(media, 'CERT+ banner video / poster · gold hero', { color: T.goldText, size: 10.5 });
  return s;
}

function hubWho(parent) {
  const s = stack(parent, { name: 'CERT+ / Who it is for', w: 1240, fill: T.canvas, pad: [50, 56, 50, 56], gap: 22, stroke: T.lineSoft });
  sectionTitle(s, 'Who it is for', 'Built around the work you already do.', 'Choose the level that matches your experience and move up as your responsibilities grow.', 1128);
  const row = stack(s, { row: true, w: 1128, gap: 14, wrap: true, gapY: 14 });
  [
    ['Students', 'Show employers what you can do before you graduate.', 'Foundation → Practitioner'],
    ['Early career', 'Turn your degree into role-ready evidence.', 'Foundation → Practitioner'],
    ['Working professionals', 'Prove capability for the next step, not just another course.', 'Practitioner → Strategist'],
    ['Managers & employers', 'Give teams a shared standard for AI adoption.', 'Strategist → Executive'],
  ].forEach(([t, d, m]) => {
    const c = stack(row, { w: 271, gap: 8, pad: [18, 18, 18, 18], radius: 14, fill: T.surface, stroke: T.line });
    ellipse(c, { w: 8, h: 8, fill: T.gold });
    txt(c, t, { role: 'display', size: 24, color: T.white });
    caption(c, d, { color: T.ink3, size: 11.5, w: 235 });
    caption(c, m, { color: T.goldText, size: 9.5, ls: 4, upper: true, w: 235 });
  });
  return s;
}

function hubSteps(parent) {
  const s = stack(parent, { name: 'CERT+ / How it works', w: 1240, fill: T.canvas, pad: [50, 56, 50, 56], gap: 22, stroke: T.lineSoft });
  sectionTitle(s, 'How it works', 'Three steps from role to credential.', 'Every step is published before you pay.', 1128);
  const row = stack(s, { row: true, w: 1128, gap: 14, wrap: true, gapY: 14 });
  [
    ['01', 'Choose your certification', 'Start from the role you have or want. Each certification covers four levels.'],
    ['02', 'Learn and build', 'Applied study and a role-based capstone — the artifact is the evidence.'],
    ['03', 'Assess and verify', 'Sit the level-specific assessment against the published rubric. Pass and the credential is verifiable for three years.'],
  ].forEach(([n, t, d]) => {
    const c = stack(row, { w: 366, gap: 8, pad: [22, 22, 22, 22], radius: 16, fill: T.surface, stroke: T.line });
    txt(c, n, { role: 'display', size: 26, color: T.gold, lh: 100 });
    txt(c, t, { role: 'display', size: 27, color: T.white, lh: 110 });
    caption(c, d, { color: T.ink3, size: 12, w: 322 });
  });
  return s;
}

function hubIndustryTabs(parent) {
  const s = stack(parent, { name: 'CERT+ / Industry tabs', w: 1240, fill: T.canvas, pad: [50, 56, 50, 56], gap: 20, stroke: T.lineSoft });
  sectionTitle(s, 'By industry', 'Find the certification for your industry.', '32 industry hubs, each mapping the certifications and role tracks that matter in that sector.', 1128);
  const tabs = stack(s, { row: true, gap: 6, wrap: true });
  ['All', 'Technology', 'Healthcare', 'Finance', 'Education', 'Retail', 'Legal', 'Manufacturing', 'Public sector'].forEach((t, i) => chip(tabs, t, { fill: i === 0 ? T.gold : T.surface2, color: i === 0 ? T.ink : T.ink2, dot: i === 0, dotColor: T.ink }));
  const inds = DATA.routes.filter((r) => r.family === 'industry' && r.kind === 'industry-hub' && r.route !== '/ai-courses-for/').slice(0, 8);
  const row = stack(s, { row: true, w: 1128, gap: 14, wrap: true, gapY: 14 });
  inds.forEach((r, i) => {
    const c = stack(row, { w: 271, gap: 7, pad: [18, 18, 18, 18], radius: 14, fill: T.surface, stroke: T.line });
    txt(c, 'Industry hub', { role: 'bold', size: 9, color: T.goldText, ls: 12, upper: true });
    txt(c, r.h1 || r.title, { role: 'display', size: 21, color: T.white, lh: 112, w: 235 });
    caption(c, (r.desc || r.paragraphs[0] || 'Role tracks and certifications for this industry.').slice(0, 96), { color: T.ink3, size: 11, w: 235 });
    txt(c, 'Explore →', { role: 'semibold', size: 10.5, color: T.goldText });
  });
  return s;
}

function hubProof(parent) {
  const s = stack(parent, { name: 'CERT+ / Proof carousel', w: 1240, fill: T.canvas, pad: [50, 56, 50, 56], gap: 20, stroke: T.lineSoft });
  const head = stack(s, { row: true, w: 1128, justify: 'SPACE_BETWEEN', align: 'MAX' });
  sectionTitle(head, 'Proof', 'See how capability is assessed.', 'Worked exemplars show what Distinction, Developing and Not yet look like against the published rubric.', 760);
  const controls = stack(head, { row: true, gap: 8 });
  ['←', 'Pause', '→'].forEach((c, i) => {
    const b = stack(controls, { w: i === 1 ? 70 : 36, h: 36, radius: 999, fill: T.surface2, stroke: T.line, align: 'CENTER', justify: 'CENTER' });
    txt(b, c, { role: 'semibold', size: 11, color: T.ink2 });
  });
  const row = stack(s, { row: true, w: 1128, gap: 14, wrap: true, gapY: 14 });
  const proofs = [
    ['“The rubric told me exactly what good looked like. I stopped guessing and built the artifact my role actually needs.”', 'Assessment-team exemplar', 'Not a real candidate submission', 'Practitioner'],
    ['“I could show the artifact in an interview instead of describing a certificate.”', 'Assessment-team exemplar', 'Not a real candidate submission', 'Foundation'],
    ['“Writing the trade-off memo forced me to defend decisions, not just use tools.”', 'Assessment-team exemplar', 'Not a real candidate submission', 'Strategist'],
  ];
  proofs.forEach(([q, n, r, lv]) => {
    const c = stack(row, { w: 366, gap: 12, pad: [22, 22, 22, 22], radius: 16, fill: T.surface, stroke: T.line });
    txt(c, q, { role: 'display', size: 21, color: T.white, lh: 125, w: 322 });
    divider(c, 322);
    txt(c, n, { role: 'semibold', size: 11, color: T.white });
    caption(c, r, { color: T.ink4, size: 10 });
    levelChip(c, lv);
  });
  const dots = stack(s, { row: true, gap: 6 });
  [0, 1, 2, 3].forEach((i) => ellipse(dots, { w: i === 0 ? 18 : 6, h: 6, fill: i === 0 ? T.gold : T.lineStrong }));
  caption(s, 'Drag, swipe, arrow keys, pause and stop controls. Auto-advance pauses on hover/focus and is disabled under reduced motion.', { color: T.ink4, size: 10.5 });
  return s;
}

function hubResults(parent) {
  const s = stack(parent, { name: 'CERT+ / Results band', w: 1240, fill: '#080705', pad: [44, 56, 44, 56], gap: 18, stroke: T.lineSoft });
  eyebrow(s, 'The numbers we stand behind', T.gold);
  const row = stack(s, { row: true, w: 1128, gap: 14, wrap: true, gapY: 14 });
  [['12,386+', 'Students trained'], ['70+', 'Role-based certifications'], ['32', 'Industries covered'], ['4', 'Levels per role'], ['13th', 'Current cohort']].forEach(([v, l]) => {
    const c = stack(row, { w: 212, gap: 4, pad: [14, 14, 14, 14], radius: 12, fill: T.surface, stroke: T.line });
    txt(c, v, { role: 'display', size: 34, color: T.goldText, lh: 100 });
    caption(c, l, { color: T.ink4, size: 9.5, ls: 4, upper: true, w: 184 });
  });
  caption(s, 'Counts reflect the published catalogue. 12,386+ students trained across 13 cohorts. Placement rates are not published until outcomes meet the published reporting standard.', { color: T.ink4, size: 10.5 });
  return s;
}

function hubResources(parent) {
  const s = stack(parent, { name: 'CERT+ / Resources', w: 1240, fill: T.canvas, pad: [50, 56, 50, 56], gap: 22, stroke: T.lineSoft });
  sectionTitle(s, 'Resources', 'Understand before you choose.', 'Role guides, assessment standards and practical guides on how certification works.', 1128);
  const row = stack(s, { row: true, w: 1128, gap: 14, wrap: true, gapY: 14 });
  [
    ['Role guides', 'See what each role does with AI across the four levels.', 'Read the role guides →'],
    ['Assessment rubric', '100 marks: applied knowledge 30, role artifact 45, judgement and trade-offs 25.', 'Open the rubric →'],
    ['What we don’t claim', 'The boundaries: no job guarantee, no government recognition, no invented placement rates.', 'Read the boundaries →'],
  ].forEach(([t, d, cta], i) => {
    const c = stack(row, { w: 366, gap: 9, pad: [22, 22, 22, 22], radius: 16, fill: T.surface, stroke: T.line });
    txt(c, '0' + (i + 1), { role: 'display', size: 24, color: i === 1 ? T.gold : T.blueText });
    txt(c, t, { role: 'display', size: 27, color: T.white });
    caption(c, d, { color: T.ink3, size: 12, w: 322 });
    txt(c, cta, { role: 'semibold', size: 11, color: i === 1 ? T.goldText : T.blueText });
  });
  return s;
}

function hubBusiness(parent) {
  const s = stack(parent, { name: 'CERT+ / Business CTA', w: 1240, fill: '#0B0903', pad: [56, 56, 56, 56], gap: 16, stroke: 'rgba(207,169,53,0.26)', align: 'CENTER' });
  eyebrow(s, 'Business and partners', T.gold);
  heading(s, 'Bring CERT+ to your team or classroom.', { size: 44, align: 'CENTER' });
  body(s, 'Use CERT+ to benchmark AI capability, structure team development, or build a role-based curriculum.', { w: 720, align: 'CENTER', color: T.ink3, size: 14 });
  const row = stack(s, { row: true, gap: 12, justify: 'CENTER' });
  button(row, 'Talk to our team', { kind: 'gold' });
  button(row, 'See business partnerships', { kind: 'ghost' });
  return s;
}

function hubFaq(parent) {
  const s = stack(parent, { name: 'CERT+ / FAQ', w: 1240, fill: T.canvas, pad: [50, 56, 50, 56], gap: 18, stroke: T.lineSoft });
  sectionTitle(s, 'FAQ', 'Questions about CERT+', '', 1128);
  const list = stack(s, { w: 1128, gap: 8 });
  [
    ['How many certifications does CERT+ publish?', 'TCC CERT+ publishes 70+ role-based AI certifications across 32 industries, each offered at four levels.', true],
    ['Can I start without coding experience?', 'Yes. Foundation assumes no prior AI or coding background. Practitioner and above build on applied role workflows.', false],
    ['Is the credential verifiable?', 'Yes. Credentials are designed to be shareable and verifiable, with a three-year validity.', false],
  ].forEach(([q, a, open]) => {
    const item = stack(list, { w: 1128, gap: 8, pad: [16, 18, 16, 18], radius: 12, fill: T.surface, stroke: T.line });
    const head = stack(item, { row: true, w: 1092, justify: 'SPACE_BETWEEN', align: 'CENTER' });
    txt(head, q, { role: 'semibold', size: 13.5, color: T.white, w: 980 });
    txt(head, open ? '−' : '+', { role: 'bold', size: 17, color: T.gold });
    if (open) caption(item, a, { color: T.ink3, size: 12, w: 1000 });
  });
  return s;
}

const HUB_SECTIONS = [
  ['Hero', hubHero],
  ['Who it is for', hubWho],
  ['How it works', hubSteps],
  ['Industry tabs', hubIndustryTabs],
  ['Proof carousel', hubProof],
  ['Results band', hubResults],
  ['Resources', hubResources],
  ['Business CTA', hubBusiness],
  ['FAQ', hubFaq],
];

function certHubPage() {
  progress(32, 'Building CERT+ hub');
  const page = createPage('06 · CERT+ Hub');
  pageTitle(page, 'CERT+ hub', 'The gold credential surface rebuilt with the shared shell and components. Keep the old AICerts DNA — banner, stat columns, tabs, proof carousel, ecosystem CTA — without the 1,048 claim.');
  const full = appFrame('CERT+ / Full page', {
    active: 'cert+',
    bleed: true,
    build: (content) => {
      HUB_SECTIONS.forEach(([, fn]) => fn(content));
    },
  });
  full.x = 0;
  full.y = 170;
  state.frames['cert-hub'] = full;
  state.frames['hub'] = full;

  let y = full.y + full.height + 90;
  const label = txt(page, 'Sections · every block as a frame', { name: 'Sections label', role: 'display', size: 34, color: T.white });
  label.x = 0;
  label.y = y;
  y += 60;
  HUB_SECTIONS.forEach(([name, fn]) => {
    const f = stack(page, { name: 'CERT+ section / ' + name, w: 1240, fill: T.canvas, gap: 0 });
    f.primaryAxisSizingMode = 'AUTO';
    f.counterAxisSizingMode = 'FIXED';
    f.resize(1240, 10);
    fn(f);
    f.x = 0;
    f.y = y;
    y += f.height + 26;
    state.frames['hub-section-' + name] = f;
  });
  return page;
}

/* ── catalogue & category ──────────────────────────────────────────────── */
function certGrid(parent, cards, cols = 3, cardW = 300) {
  const gap = 20;
  const grid = stack(parent, { name: 'Certification grid', row: true, w: cols * cardW + (cols - 1) * gap, gap, wrap: true, gapY: gap, align: 'MIN' });
  cards.forEach((c) => {
    const i = inst(grid, 'certCard', {
      Tag: c.tag || 'CERT+',
      Title: c.title,
      Description: c.desc || '',
      Level: c.level || 'Foundation',
      Initials: c.initials || (c.title || 'C').slice(0, 2).toUpperCase(),
      Code: c.code || 'CERT+',
      Art: [c.coverA || '#1B1407', c.coverB || '#090704', 'diagonal'],
    }, { w: cardW, name: 'Cert card / ' + c.title });
    try {
      i.resize(cardW, i.height);
    } catch (e) {}
  });
  return grid;
}

function cataloguePage() {
  progress(40, 'Building catalogue');
  const page = createPage('07 · Catalogue & Category');
  pageTitle(page, 'Catalogue & category', 'Search, filters and every published certification card. All 57 cards are real instances from the site catalogue; category frames reuse the same card component.');

  const cards = DATA.certCards;
  const yStart = 170;
  // cover strip: search + tabs + stats
  const topCard = APP_CATALOGUE_HEADER(cards);
  try {
    page.appendChild(topCard);
  } catch (e) {}
  topCard.x = 0;
  topCard.y = yStart;

  // full catalogue screen
  const full = appFrame('Catalogue / Full page', {
    active: 'cert+',
    build: (content) => {
      buildCatalogueContent(content, cards, { full: true });
    },
  });
  full.x = 0;
  full.y = yStart + topCard.height + 28;
  state.frames['catalogue'] = full;

  // all 57 cards as a clean review grid
  let y = full.y + full.height + 90;
  const label = txt(page, 'All ' + cards.length + ' published certification cards', { name: 'Cards label', role: 'display', size: 34, color: T.white });
  label.x = 0;
  label.y = y;
  y += 58;
  const gridBoard = stack(page, { name: 'Catalogue / All cards', w: 1240, fill: T.canvas, pad: [36, 36, 36, 36], gap: 18, radius: 20, stroke: T.line });
  gridBoard.x = 0;
  gridBoard.y = y;
  const meta = stack(gridBoard, { row: true, w: 1168, justify: 'SPACE_BETWEEN', align: 'CENTER' });
  caption(meta, cards.length + ' published credentials · 4 levels per role · 32 industries', { color: T.ink3, size: 11.5 });
  chip(meta, 'Real content from /cert-plus/certifications/', { fill: T.surface2, color: T.goldText });
  certGrid(gridBoard, cards, 3, 300);
  y += gridBoard.height + 90;

  // categories
  const catLabel = txt(page, 'Categories · ' + DATA.categories.length + ' templates', { name: 'Categories label', role: 'display', size: 34, color: T.white });
  catLabel.x = 0;
  catLabel.y = y;
  y += 58;
  const catBoard = stack(page, { name: 'Catalogue / Category cards', w: 1440, fill: T.canvas, pad: [40, 56, 48, 56], gap: 22, radius: 20, stroke: T.line });
  catBoard.x = 0;
  catBoard.y = y;
  eyebrow(catBoard, 'Browse by category', T.gold);
  heading(catBoard, '13 categories. One standard.', { size: 36 });
  const catRow = stack(catBoard, { row: true, w: 1328, gap: 14, wrap: true, gapY: 14 });
  DATA.categories.forEach((cat) => {
    const count = cards.filter((c) => c.href.includes('/certifications/' + cat.slug + '/')).length;
    const c = stack(catRow, { name: 'Category / ' + cat.title, w: 320, gap: 8, pad: [18, 18, 18, 18], radius: 14, fill: T.surface, stroke: T.line });
    txt(c, 'Category', { role: 'bold', size: 9.5, color: T.goldText, ls: 12, upper: true });
    txt(c, cat.title, { role: 'display', size: 24, color: T.white, lh: 112, w: 284 });
    caption(c, (cat.desc || 'Role-based certifications in this category.').slice(0, 110), { color: T.ink3, size: 11, w: 284 });
    const f = stack(c, { row: true, w: 284, justify: 'SPACE_BETWEEN', align: 'CENTER' });
    caption(f, count ? count + ' published cards' : 'Catalogue category', { color: T.ink4, size: 10 });
    txt(f, 'Open →', { role: 'semibold', size: 10.5, color: T.goldText });
    state.compFrames['category-card:' + cat.href] = c;
  });
  state.frames['categories'] = catBoard;
  y += catBoard.height + 80;

  // category template frame (full screen with shell) — use first category with cards
  const templateCat = DATA.categories.find((c) => cards.some((x) => x.href.includes('/certifications/' + c.slug + '/'))) || DATA.categories[0];
  if (templateCat) {
    const catCards = cards.filter((c) => c.href.includes('/certifications/' + templateCat.slug + '/'));
    const catFrame = appFrame('Category / ' + templateCat.title, {
      active: 'cert+',
      build: (content) => buildCategoryContent(content, templateCat, catCards.length ? catCards : cards.slice(0, 4)),
    });
    catFrame.x = 0;
    catFrame.y = y;
    state.frames['template-category'] = catFrame;
    state.frames['category-template'] = catFrame;
    state.frames['category:' + templateCat.href] = catFrame;
  }
  return page;
}

function APP_CATALOGUE_HEADER(cards) {
  const wrap = stack(null, { name: 'Catalogue / Search & filter anatomy', w: 1440, fill: T.canvas, pad: [34, 56, 34, 56], gap: 16, stroke: T.line, radius: 18 });
  wrap.appendChild(state.comps.searchBar.createInstance());
  return wrap;
}

function buildCatalogueContent(content, cards, opts) {
  eyebrow(content, 'TCC CERT+ catalogue', T.gold);
  heading(content, 'Find the credential for your role.', { size: 46, w: 900 });
  body(content, 'Each certification is built around a real role in a real industry. Choose your role, start at the level that matches your experience, and finish with a credential designed to be verified.', { w: 860, size: 14, color: T.ink3 });
  const chips = stack(content, { row: true, gap: 8, wrap: true });
  chip(chips, '70+ certifications', { fill: T.goldSoft, color: T.goldText, dot: true });
  chip(chips, '32 industries');
  chip(chips, '4 levels per role');
  chip(chips, '3-year validity');
  const search = state.comps.searchBar.createInstance();
  content.appendChild(search);
  const tabs = state.comps.tabs.createInstance();
  content.appendChild(tabs);
  const active = stack(content, { row: true, gap: 8, wrap: true, align: 'CENTER' });
  caption(active, 'Active filters', { color: T.ink4, size: 10.5 });
  chip(active, 'All industries ×', { fill: T.surface2 });
  chip(active, 'All levels ×', { fill: T.surface2 });
  caption(active, cards.length + ' published credentials · four levels per validated role', { color: T.ink3, size: 11 });
  divider(content, 1128);
  certGrid(content, cards, 3, 300);
  if (opts && opts.full) {
    const pag = stack(content, { row: true, w: 1128, justify: 'SPACE_BETWEEN', align: 'CENTER' });
    caption(pag, 'Showing all ' + cards.length + ' published credentials', { color: T.ink3, size: 11 });
    pag.appendChild(state.comps.pagination.createInstance());
    const cta = stack(content, { name: 'Catalogue CTA', w: 1128, pad: [26, 28, 26, 28], radius: 16, fill: T.goldTint, stroke: 'rgba(207,169,53,0.25)', gap: 10 });
    heading(cta, 'Not sure which level fits?', { size: 28 });
    body(cta, 'Take the free 15-question diagnostic and get a starting level in 15 minutes. No account, card or phone number required.', { w: 720, size: 13, color: T.ink3 });
    button(cta, 'Take the diagnostic', { kind: 'gold' });
  }
}

function buildCategoryContent(content, cat, catCards) {
  caption(content, 'Home / CERT+ / Certifications / ' + cat.title, { color: T.ink4, size: 11 });
  eyebrow(content, 'CERT+ category', T.gold);
  heading(content, cat.title, { size: 46, w: 900 });
  body(content, cat.desc || 'Role-based AI certifications in this category, offered across four levels from Foundation to Executive.', { w: 860, size: 14, color: T.ink3 });
  const meta = stack(content, { row: true, gap: 8, wrap: true });
  chip(meta, catCards.length + ' published credentials', { fill: T.goldSoft, color: T.goldText, dot: true });
  chip(meta, 'Four levels per role');
  chip(meta, 'Verifiable design');
  const search = state.comps.searchBar.createInstance();
  content.appendChild(search);
  certGrid(content, catCards, 3, 300);
  const cta = stack(content, { w: 1128, pad: [24, 26, 24, 26], radius: 16, fill: T.surface, stroke: T.line, gap: 10 });
  eyebrow(cta, 'Not sure?', T.gold);
  heading(cta, 'Start with the diagnostic.', { size: 28 });
  body(cta, 'Fifteen questions, fifteen minutes, a recommended starting level — before you pay for anything.', { w: 700, size: 13 });
  button(cta, 'Take the free diagnostic', { kind: 'primary' });
}

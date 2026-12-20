/* ============================================================================
 * Part 11 — motion & journey map, prototype flows, responsive boards
 * ========================================================================== */

const JOURNEY = [
  { key: 'home', label: 'Home', sub: 'Unfair Advantage', x: 30, y: 96 },
  { key: 'diagnostic', label: 'Diagnostic', sub: '15 questions · free', x: 250, y: 96 },
  { key: 'result', label: 'Result', sub: 'Recommended level', x: 470, y: 96 },
  { key: 'hub', label: 'CERT+ hub', sub: 'Prove yours', x: 690, y: 96 },
  { key: 'catalogue', label: 'Catalogue', sub: '70+ certifications', x: 910, y: 96 },
  { key: 'credential', label: 'Credential', sub: 'Detail + rubric', x: 1130, y: 96 },
  { key: 'prep', label: 'Prep+', sub: 'Practice & mocks', x: 1130, y: 430 },
  { key: 'verify', label: 'Verify', sub: 'Claims & rubric', x: 910, y: 430 },
  { key: 'enrol', label: 'Enrol', sub: 'Fees in writing', x: 690, y: 430 },
];
const JOURNEY_LINKS = [
  ['home', 'diagnostic'],
  ['diagnostic', 'result'],
  ['result', 'hub'],
  ['hub', 'catalogue'],
  ['catalogue', 'credential'],
  ['credential', 'prep'],
  ['prep', 'verify'],
  ['verify', 'enrol'],
];

function motionPage() {
  progress(93, 'Building motion & journey map');
  const page = createPage('02 · Motion & Journey Map');
  const b = board(
    page,
    'Motion & connected dots',
    'Motion is how the system shows where you are and where a tap will take you. Every token below maps 1:1 to CSS variables in tcc-design-system.css and to Figma prototype reactions.',
    { kicker: '02 · Motion & Journey Map', titleSize: 60 }
  );

  // motion token cards
  const tokenRow = stack(b, { row: true, w: 1472, gap: 14, wrap: true, gapY: 14 });
  MOTION.forEach((m) => {
    const c = stack(tokenRow, { w: 226, gap: 8, pad: [18, 18, 18, 18], radius: 14, fill: T.surface, stroke: T.line });
    eyebrow(c, m.name, T.goldText);
    txt(c, m.value, { role: 'display', size: 30, color: T.white, lh: 100 });
    caption(c, m.ease, { color: T.ink4, size: 10, w: 190 });
    caption(c, m.use, { color: T.ink3, size: 11, w: 190 });
  });

  // dot rail states
  const railRow = stack(b, { row: true, w: 1472, gap: 20, wrap: true, gapY: 20, align: 'MIN' });
  [
    ['State 01 · Hero', 0, 'Dot fills at 150ms; line traces the scroll progress.'],
    ['State 03 · Levels', 2, 'Passed dots stay gold; the active dot grows by 3px.'],
    ['State 05 · Proof', 4, 'Clicking a dot scrolls to that section with smooth behaviour.'],
  ].forEach(([title, active, note]) => {
    const c = stack(railRow, { w: 460, gap: 16, pad: [22, 22, 22, 22], radius: 18, fill: T.surface, stroke: T.line });
    eyebrow(c, title, T.gold);
    const demo = stack(c, { row: true, w: 416, gap: 20, align: 'CENTER' });
    dotRail(demo, ['Hero', 'Partners', 'Levels', 'Pricing', 'Proof', 'FAQ'], active);
    const copy = stack(demo, { w: 170, gap: 8 });
    rect(copy, { w: 170, h: 78, radius: 10, fill: T.surface2, stroke: T.line });
    rect(copy, { w: 120, h: 10, radius: 4, fill: T.lineStrong });
    rect(copy, { w: 150, h: 8, radius: 4, fill: T.line });
    caption(c, note, { color: T.ink3, size: 11.5, w: 416 });
  });

  // shared-element card → detail
  const morph = stack(b, { row: true, w: 1472, gap: 20, align: 'CENTER', wrap: true, gapY: 20 });
  const before = stack(morph, { w: 620, gap: 14, pad: [22, 22, 22, 22], radius: 18, fill: T.surface, stroke: T.line });
  eyebrow(before, 'Before · catalogue hover', T.ink4);
  const cardMini = stack(before, { w: 300, gap: 0, radius: 16, fill: T.surface2, stroke: T.goldDeep, clip: true });
  const artMini = stack(cardMini, { w: 300, h: 84, fill: T.goldTint, align: 'CENTER', justify: 'CENTER' });
  ellipse(artMini, { w: 46, h: 46, fill: T.goldDeep });
  const bodyMini = stack(cardMini, { w: 300, pad: [14, 16, 14, 16], gap: 5 });
  txt(bodyMini, 'AI Essentials', { role: 'bold', size: 9, color: T.goldText, ls: 12, upper: true });
  txt(bodyMini, 'AI Foundation', { role: 'display', size: 22, color: T.white });
  caption(bodyMini, 'Hover: lift 4px · border gold · arrow nudges 3px', { color: T.ink4, size: 7.5 });
  caption(before, 'Hover updates border and elevation at 150ms.', { color: T.ink3, size: 11.5 });
  txt(morph, '→', { role: 'display', size: 42, color: T.gold });
  const after = stack(morph, { w: 620, gap: 14, pad: [22, 22, 22, 22], radius: 18, fill: T.surface, stroke: T.line });
  eyebrow(after, 'After · credential detail', T.ink4);
  const detMini = stack(after, { row: true, w: 576, gap: 14, align: 'CENTER' });
  ellipse(detMini, { w: 72, h: 72, fill: T.goldDeep, stroke: 'rgba(255,255,255,0.25)' });
  const dm = stack(detMini, { w: 480, gap: 5 });
  txt(dm, 'AI Essentials · Foundation', { role: 'bold', size: 9, color: T.goldText, ls: 12, upper: true });
  txt(dm, 'AI Foundation', { role: 'display', size: 30, color: T.white });
  caption(dm, 'Smart Animate · 500ms · ease-out cubic-bezier(.22,.61,.36,1) · card art morphs into the detail seal and title', { color: T.ink3, size: 10.5, w: 480 });

  // journey constellation
  const jLabel = stack(b, { w: 1472, gap: 6 });
  eyebrow(jLabel, 'Connected-dot journey', T.gold);
  heading(jLabel, 'Every node is a real prototype link.', { size: 38 });
  caption(jLabel, 'Present this frame: click any dot to navigate. Reactions use Smart Animate 500ms with the base ease; reduced-motion swaps to Dissolve 150ms.', { color: T.ink3, size: 12 });
  const journey = figma.createFrame();
  journey.name = 'Journey / Connected-dot map';
  journey.resize(1472, 640);
  journey.fills = [solid('#070707')];
  journey.strokes = [solid(T.line)];
  journey.cornerRadius = 22;
  journey.clipsContent = false;
  b.appendChild(journey);
  // subtle grid dots
  for (let gx = 24; gx < 1460; gx += 48) {
    for (let gy = 24; gy < 620; gy += 48) {
      const d = ellipse(journey, { w: 2, h: 2, fill: 'rgba(255,255,255,0.1)' });
      d.x = gx;
      d.y = gy;
    }
  }
  const nodePos = {};
  JOURNEY.forEach((n) => {
    const node = stack(journey, { name: 'Journey node / ' + n.label, w: 200, gap: 4, pad: [14, 16, 14, 16], radius: 14, fill: T.surface, stroke: n.key === 'credential' || n.key === 'hub' ? T.goldDeep : T.line });
    node.x = n.x;
    node.y = n.y;
    const top = stack(node, { row: true, w: 168, justify: 'SPACE_BETWEEN', align: 'CENTER' });
    ellipse(top, { w: 8, h: 8, fill: n.key === 'credential' || n.key === 'hub' ? T.gold : T.blueBright });
    caption(top, 'DOT', { color: T.ink4, size: 8.5, ls: 10 });
    txt(node, n.label, { role: 'display', size: 23, color: T.white, lh: 108 });
    caption(node, n.sub, { color: T.ink3, size: 10.5 });
    nodePos[n.key] = { x: n.x + 100, y: n.y + 42 };
    state.journeyNodes = state.journeyNodes || {};
    state.journeyNodes[n.key] = node;
  });
  JOURNEY_LINKS.forEach(([a, c]) => {
    const p1 = nodePos[a];
    const p2 = nodePos[c];
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.sqrt(dx * dx + dy * dy);
    const l = figma.createLine();
    l.name = 'Connector / ' + a + ' → ' + c;
    l.resize(len, 0);
    l.strokes = [solid('rgba(207,169,53,0.42)')];
    l.strokeWeight = 1.25;
    journey.appendChild(l);
    l.x = p1.x;
    l.y = p1.y;
    l.rotation = (-Math.atan2(dy, dx) * 180) / Math.PI;
    try {
      l.strokes = [solid('rgba(207,169,53,0.42)')];
      l.dashPattern = [3, 5];
    } catch (e) {}
  });
  const legend = stack(journey, { name: 'Legend', w: 420, gap: 6, pad: [14, 16, 14, 16], radius: 12, fill: T.surface, stroke: T.line });
  legend.x = 30;
  legend.y = 440;
  eyebrow(legend, 'Prototype starting points', T.gold);
  caption(legend, 'Home → Diagnostic → Result → CERT+ hub → Catalogue → Credential → Prep+ → Verify → Enrol', { color: T.ink2, size: 11, w: 388 });
  caption(legend, 'Also wired: card → credential detail, nav rail, CTA buttons, mobile drawer, business enquiry.', { color: T.ink3, size: 10.5, w: 388 });
  const legend2 = stack(journey, { name: 'Motion spec', w: 340, gap: 5, pad: [14, 16, 14, 16], radius: 12, fill: T.surface, stroke: T.line });
  legend2.x = 480;
  legend2.y = 440;
  eyebrow(legend2, 'On the live site', T.gold);
  caption(legend2, 'tcc-design-system.js builds this rail from section ids, tracks scroll progress with rAF and respects prefers-reduced-motion.', { color: T.ink3, size: 10.5, w: 308 });
  return b;
}

function prototypeFlowsPage() {
  const page = createPage('16 · Prototype Flows');
  const b = board(
    page,
    'Prototype flows',
    'Present mode plays these journeys end-to-end. Every card, nav item and CTA points at a real frame on the matching page.',
    { kicker: '16 · Prototype Flows', titleSize: 60 }
  );
  const grid = stack(b, { row: true, w: 1472, gap: 18, wrap: true, gapY: 18, align: 'MIN' });
  const flows = [
    ['01', 'Core learner journey', ['Home', 'Diagnostic intro', 'Question 3', 'Result', 'CERT+ hub', 'Catalogue', 'Credential detail', 'Prep+ hub', 'Verify hub'], 'Start: Home / Full page', 'Smart Animate · 500ms'],
    ['02', 'Catalogue to credential', ['Catalogue', 'Card hover', 'Credential detail', 'Related card', 'Back to catalogue'], 'Start: Catalogue / Full page', 'Smart Animate · 500ms'],
    ['03', 'Mobile navigation', ['Mobile home', 'Open drawer', 'CERT+ hub (mobile)', 'Bottom nav / Prep+'], 'Start: Shell / Mobile', 'Move in · 300ms'],
    ['04', 'Business enquiry', ['Home', 'Business / Partners', 'Form focus', 'Field error', 'Submitted toast'], 'Start: Business / Partners', 'Dissolve · 150ms'],
  ];
  flows.forEach(([n, title, steps, start, motion]) => {
    const c = stack(grid, { w: 356, gap: 12, pad: [22, 22, 22, 22], radius: 18, fill: T.surface, stroke: T.line });
    txt(c, n, { role: 'display', size: 26, color: T.gold });
    txt(c, title, { role: 'display', size: 26, color: T.white, lh: 112 });
    const list = stack(c, { w: 312, gap: 6 });
    steps.forEach((s, i) => {
      const r = stack(list, { row: true, gap: 9, align: 'CENTER' });
      const dot = stack(r, { w: 18, h: 18, radius: 999, fill: i === 0 ? T.gold : T.surface2, stroke: i === 0 ? null : T.line, align: 'CENTER', justify: 'CENTER' });
      txt(dot, String(i + 1), { role: 'bold', size: 8, color: i === 0 ? T.ink : T.ink4 });
      caption(r, s, { color: T.ink2, size: 11.5, w: 280 });
    });
    divider(c, 312);
    eyebrow(c, start, T.goldText);
    caption(c, motion, { color: T.ink4, size: 10.5 });
  });
  const hints = stack(b, { w: 1472, gap: 10, pad: [24, 26, 24, 26], radius: 16, fill: T.surface2, stroke: T.line });
  eyebrow(hints, 'How to play', T.gold);
  heading(hints, 'Select a start frame, then press ▶ Present.', { size: 30 });
  body(hints, 'Each flow starts from the Home page, the CERT+ hub, the catalogue, the mobile shell or the business page. Click the dot rail to jump sections, click cards to open credential details, and use the nav rail to reach every family. Reactions fall back to instant navigation if Smart Animate is unavailable for a layer.', { w: 1180, size: 13, color: T.ink3 });
  caption(hints, 'Flow starting points are set on the start frames: ' + DATA.routeCount + ' route frames are linked by family and by card → detail where the route exists.', { color: T.ink4, size: 11 });
  return b;
}

function responsivePage() {
  const page = createPage('17 · Responsive Boards');
  pageTitle(page, 'Responsive boards', '1440 / 1280 / 1024 / 768 / 390 / 360. The sidebar collapses to a 64px rail at 1024, becomes the mobile header + bottom nav at 768, and every grid drops to one column at 390.');
  let y = 170;
  const anno = stack(page, { row: true, w: 1440, gap: 14, wrap: true, gapY: 14, fill: T.canvas });
  anno.x = 0;
  anno.y = y;
  [['Desktop', '1440px', '200px rail · 12-col · 3–4 card grid'], ['Laptop', '1280px', '200px rail · 3-col · 64px gutters'], ['Tablet', '1024px', '64px rail · 2-col · 40px gutters'], ['Tablet portrait', '768px', 'Mobile header · 2-col · 24px gutters'], ['Mobile', '390px', 'Bottom nav · 1-col · 18px gutters'], ['Small mobile', '360px', 'Bottom nav · 1-col · 16px gutters · 44px targets']].forEach(([k, v, d]) => {
    const c = stack(anno, { w: 228, gap: 4, pad: [14, 16, 14, 16], radius: 12, fill: T.surface, stroke: T.line });
    eyebrow(c, k, T.ink4);
    txt(c, v, { role: 'display', size: 26, color: T.goldText, lh: 105 });
    caption(c, d, { color: T.ink3, size: 10.5, w: 196 });
  });
  y += anno.height + 40;

  function shot(width, height, name, build) {
    const f = figma.createFrame();
    f.name = name;
    f.resize(width, height);
    f.fills = [solid(T.canvas)];
    f.strokes = [solid(T.line)];
    f.cornerRadius = 18;
    f.clipsContent = true;
    page.appendChild(f);
    f.x = 0;
    f.y = y;
    build(f);
    y += height + 36;
    return f;
  }
  shot(1440, 620, 'Responsive / Desktop 1440', (f) => {
    const sb = stack(f, { name: 'Rail', w: 200, h: 620, fill: '#070707', pad: [22, 16, 22, 16], gap: 20, stroke: T.lineSoft });
    txt(sb, 'thecodingcompany', { role: 'displayItalic', size: 18, color: T.white });
    NAV.forEach(([n], i) => txt(sb, (i === 0 ? '● ' : '○ ') + n, { role: i === 0 ? 'semibold' : 'body', size: 12, color: i === 0 ? T.white : T.ink3 }));
    sb.x = 0;
    sb.y = 0;
    const top = stack(f, { name: 'Topbar', w: 1240, h: 64, row: true, pad: [0, 48, 0, 56], justify: 'SPACE_BETWEEN', align: 'CENTER' });
    caption(top, 'Home / Overview', { color: T.ink4, size: 11.5 });
    button(top, 'Get certified →', { kind: 'gold' });
    top.x = 200;
    top.y = 0;
    const bd = stack(f, { w: 1128, gap: 18 });
    bd.x = 256; bd.y = 106;
    eyebrow(bd, 'The Coding Company · Learn AI. Prove it.', T.gold);
    heading(bd, 'Your Unfair Advantage.', { size: 64, w: 1000 });
    body(bd, 'TCC connects role-based AI certification, original interview practice and career support in one clear pathway.', { w: 620, size: 15, color: T.ink2 });
    const acts = stack(bd, { row: true, gap: 12 });
    button(acts, 'Take the 15-minute diagnostic', { kind: 'primary' });
    button(acts, 'Find your certification', { kind: 'gold' });
    const cards = stack(bd, { row: true, w: 1128, gap: 16 });
    [1, 2, 3].forEach((i) => {
      const c = stack(cards, { w: 365, gap: 8, pad: [18, 18, 18, 18], radius: 14, fill: T.surface, stroke: T.line });
      txt(c, '01', { role: 'display', size: 22, color: T.gold });
      txt(c, 'Four levels. One standard.', { role: 'display', size: 24, color: T.white });
      caption(c, 'Foundation, Practitioner, Strategist, Executive.', { color: T.ink3, size: 11.5 });
    });
  });
  shot(1024, 560, 'Responsive / Tablet 1024', (f) => {
    const rail = stack(f, { w: 64, h: 560, fill: '#070707', pad: [20, 0, 20, 0], gap: 12, align: 'CENTER', stroke: T.lineSoft });
    txt(rail, 'tc', { role: 'displayItalic', size: 17, color: T.white });
    NAV.forEach(([,], i) => ellipse(rail, { w: i === 0 ? 7 : 4, h: i === 0 ? 7 : 4, fill: i === 0 ? T.gold : T.ink4 }));
    rail.x = 0;
    rail.y = 0;
    const bd = stack(f, { w: 880, gap: 16 });
    bd.x = 104; bd.y = 44;
    eyebrow(bd, 'Collapsed rail · 64px', T.gold);
    heading(bd, 'Your Unfair Advantage.', { size: 46, w: 820 });
    body(bd, 'Content widens to 880px. Cards drop from three columns to two; the rail stays fixed with tooltips on hover/focus.', { w: 720, size: 14, color: T.ink2 });
    const row = stack(bd, { row: true, w: 880, gap: 14 });
    [1, 2].forEach((i) => {
      const c = stack(row, { w: 433, gap: 8, pad: [16, 16, 16, 16], radius: 14, fill: T.surface, stroke: T.line });
      txt(c, '0' + i, { role: 'display', size: 22, color: T.gold });
      txt(c, 'Four levels. One standard.', { role: 'display', size: 24, color: T.white });
      caption(c, 'Foundation → Executive.', { color: T.ink3, size: 11.5 });
    });
  });
  shot(768, 620, 'Responsive / Tablet portrait 768', (f) => {
    const h = state.comps['mobile-header'].createInstance();
    f.appendChild(h);
    h.x = 0; h.y = 0;
    const bd = stack(f, { w: 720, gap: 14 });
    bd.x = 24; bd.y = 78;
    eyebrow(bd, 'Mobile header · 52px', T.gold);
    heading(bd, 'Your Unfair Advantage.', { size: 42, w: 720 });
    body(bd, 'Two-column content at 768px with 24px gutters; the sidebar is gone and navigation moves into the drawer.', { w: 660, size: 13, color: T.ink2 });
    const row = stack(bd, { row: true, w: 720, gap: 14 });
    [1, 2].forEach((i) => {
      const c = stack(row, { w: 353, gap: 8, pad: [16, 16, 16, 16], radius: 14, fill: T.surface, stroke: T.line });
      txt(c, 'Four levels. One standard.', { role: 'display', size: 22, color: T.white });
      caption(c, 'Foundation, Practitioner, Strategist, Executive.', { color: T.ink3, size: 11.5 });
    });
  });
  shot(390, 720, 'Responsive / Mobile 390', (f) => {
    const h = state.comps['mobile-header'].createInstance();
    f.appendChild(h);
    h.x = 0; h.y = 0;
    const bd = stack(f, { w: 354, gap: 12 });
    bd.x = 18; bd.y = 72;
    eyebrow(bd, 'Mobile · 390px', T.gold);
    heading(bd, 'Your Unfair Advantage.', { size: 40, w: 354, lh: 96 });
    body(bd, 'TCC connects role-based AI certification, original interview practice and career support in one clear pathway.', { w: 354, size: 13, color: T.ink2 });
    button(bd, 'Take the 15-minute diagnostic', { kind: 'primary' });
    button(bd, 'Find your certification', { kind: 'gold' });
    inst(bd, 'certCard', { Title: 'AI Foundation', Tag: 'AI Essentials', Level: 'Foundation', Initials: 'AF', Code: 'AF-101' }, { w: 300 });
    caption(bd, 'Single column · 18px gutters · 44px targets · bottom nav 56px', { color: T.ink4, size: 10.5, w: 354 });
    const n = state.comps['mobile-nav'].createInstance();
    f.appendChild(n);
    n.x = 0; n.y = 664;
  });
  return page;
}

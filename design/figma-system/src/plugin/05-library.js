/* ============================================================================
 * Part 05 — component library page + shell & navigation page
 * ========================================================================== */

function componentsPage() {
  const page = createPage('04 · Components');
  makeShellComponents();
  makeCardComponents();
  makeControlComponents();

  const b = board(
    page,
    'Component library',
    'Every reusable building block with variants, states and named text layers for overrides. Cards use real site content; instances across the file inherit these masters.',
    { kicker: '04 · Components', titleSize: 60 }
  );
  const placed = new Set();
  const group = (title, subtitle) => {
    const g = stack(b, { name: 'Group / ' + title, w: 1472, gap: 12 });
    eyebrow(g, title, T.gold);
    if (subtitle) caption(g, subtitle, { color: T.ink4, size: 11.5, w: 1200 });
    return stack(g, { name: 'Row / ' + title, row: true, w: 1472, gap: 18, wrap: true, gapY: 18, align: 'MIN' });
  };
  const place = (row, node) => {
    if (!node) return;
    const holder = node.parent && node.parent.type === 'COMPONENT_SET' ? node.parent : node;
    if (placed.has(holder.id)) return;
    placed.add(holder.id);
    placed.add(node.id);
    row.appendChild(holder);
  };

  const shellGroup = group('Shell', 'Desktop sidebar (6 active states) · topbar · footer. One shell for every page family.');
  NAV.forEach(([name]) => place(shellGroup, state.comps['sidebar-' + name.replace(/\+/g, 'plus').toLowerCase()]));
  const barGroup = stack(b, { row: true, w: 1472, gap: 20, wrap: true, gapY: 18, align: 'MIN' });
  place(barGroup, state.comps.topbar);
  place(barGroup, state.comps.footer);

  const btnGroup = group('Buttons', 'Primary (gold) · Gold (CERT+) · Ghost · Link — each with Default, Hover, Focus and Disabled variants.');
  ['primary', 'gold', 'ghost', 'link'].forEach((k) => place(btnGroup, state.comps['button-' + k]));

  const chipGroup = group('Level chips', 'Foundation · Practitioner · Strategist · Executive. One colour + dot per level.');
  place(chipGroup, state.comps['level-foundation']);

  const cardGroup = group('Cards', 'Certification · Industry · Guide · Prep+ · Roadmap · Domain · Feature · Pricing · Proof · Partner · Certificate · Stat · Level.');
  ['certCard', 'industryCard', 'guideCard', 'prepCard', 'roadmapCard', 'domainCard', 'featureCard', 'pricingCard', 'proofCard', 'partnerCard', 'certificate', 'statCard', 'levelCard'].forEach((k) =>
    place(cardGroup, state.comps[k])
  );

  const controlGroup = group('Controls & states', 'Search + filters · tabs · accordion · fields · toast · empty state · pagination · progress · stepper · connected dot rail.');
  ['searchBar', 'tabs', 'accordion', 'field', 'fieldError', 'toast', 'empty', 'pagination', 'progress', 'stepper', 'dotRail'].forEach((k) => place(controlGroup, state.comps[k]));

  const mobileGroup = group('Mobile', '52px header · 56px bottom nav · full-height navigation drawer. Master frames at 390px.');
  const phone = stack(mobileGroup, { name: 'Mobile preview', w: 390, gap: 0, radius: 22, clip: true, fill: T.canvas, stroke: T.line });
  place(phone, state.comps['mobile-header']);
  const phoneBody = stack(phone, { w: 390, pad: [20, 18, 20, 18], gap: 12 });
  eyebrow(phoneBody, 'CERT+', T.gold);
  heading(phoneBody, 'Prove yours with a real credential.', { size: 30, w: 354 });
  body(phoneBody, '70+ role-based AI certifications across 32 industries and four levels.', { w: 354, size: 13 });
  place(phoneBody, state.comps.certCard);
  place(phone, state.comps['mobile-nav']);
  place(mobileGroup, state.comps.drawer);
  return b;
}

function shellPage() {
  const page = createPage('03 · Shell & Navigation');
  const b = board(
    page,
    'Shell & navigation',
    'One desktop rail, one mobile header and one bottom nav across every page family — including CERT+ legacy pages. Breadcrumbs replace the page title in the topbar; the rail marks the active section with an accent dot.',
    { kicker: '03 · Shell & Navigation', titleSize: 60 }
  );

  const row = stack(b, { name: 'Shell frames', row: true, w: 1472, gap: 32, wrap: true, gapY: 32, align: 'MIN' });

  // desktop anatomy
  const deskWrap = stack(row, { w: 1440, gap: 10 });
  caption(deskWrap, 'Desktop shell · 1440px · sidebar 200px · topbar 64px', { color: T.ink4, size: 11 });
  const desk = stack(deskWrap, { name: 'Shell / Desktop anatomy', w: 1440, row: true, fill: T.canvas, stroke: T.line, clip: true });
  const sb = state.comps['sidebar-certplus'].createInstance();
  desk.appendChild(sb);
  const dbody = stack(desk, { w: 1240, gap: 0 });
  dbody.appendChild(state.comps.topbar.createInstance());
  const dc = stack(dbody, { w: 1240, pad: [36, 56, 40, 56], gap: 18 });
  eyebrow(dc, 'CERT+ · shell anatomy', T.gold);
  heading(dc, 'Every page shares the same frame.', { size: 40, w: 900 });
  body(dc, 'The 200px rail holds the brand, primary navigation and account links. The topbar carries the breadcrumb, two utility links and the single gold action. Content starts at 56px inline padding and never fights the rail.', { w: 900 });
  const notes = stack(dc, { row: true, w: 1128, gap: 14, wrap: true, gapY: 14 });
  [
    ['Rail', '200px · fixed · active dot in accent'],
    ['Topbar', '64px · breadcrumb left · CTA right'],
    ['Content', 'max 1290px · 56px inline padding'],
    ['Mobile', '52px header + 56px bottom nav'],
    ['Focus', '2px ring · 2px offset · never removed'],
    ['Motion', 'dot rail tracks scroll · content never hijacked'],
  ].forEach(([t, d]) => {
    const n = stack(notes, { w: 358, gap: 5, pad: [14, 16, 14, 16], radius: 12, fill: T.surface, stroke: T.line });
    txt(n, t, { role: 'semibold', size: 12.5, color: T.white });
    caption(n, d, { color: T.ink3, size: 11, w: 326 });
  });
  dbody.appendChild(dc);
  dbody.appendChild(state.comps.footer.createInstance());

  // mobile
  const phone = stack(row, { name: 'Shell / Mobile', w: 390, gap: 0, radius: 24, clip: true, fill: T.canvas, stroke: T.line });
  const mh = state.comps['mobile-header'].createInstance();
  phone.appendChild(mh);
  const mb = stack(phone, { w: 390, pad: [22, 18, 22, 18], gap: 14 });
  eyebrow(mb, 'CERT+ · mobile', T.gold);
  heading(mb, 'Prove yours with a real credential.', { size: 32, w: 354 });
  body(mb, '70+ role-based AI certifications across 32 industries and four levels.', { size: 13, w: 354 });
  const mrow = stack(mb, { row: true, gap: 10, wrap: true });
  button(mrow, 'Take diagnostic', { kind: 'gold' });
  button(mrow, 'Explore catalogue', { kind: 'ghost' });
  inst(mb, 'certCard', { Title: 'AI Foundation', Tag: 'AI Essentials', Level: 'Foundation', Initials: 'AF', Code: 'AF-101' });
  phone.appendChild(state.comps['mobile-nav'].createInstance());

  // drawer overlay
  const overlay = stack(row, { name: 'Shell / Mobile drawer overlay', w: 390, h: 760, row: true, fill: 'rgba(0,0,0,0.62)', clip: true, ...{} });
  overlay.fills = [solid('rgba(0,0,0,0.62)')];
  overlay.layoutMode = 'HORIZONTAL';
  overlay.primaryAxisSizingMode = 'FIXED';
  overlay.counterAxisSizingMode = 'FIXED';
  overlay.resize(390, 760);
  overlay.appendChild(state.comps.drawer.createInstance());
  const scrim = stack(overlay, { w: 70, h: 760, align: 'CENTER', justify: 'CENTER' });
  txt(scrim, '×', { role: 'display', size: 26, color: T.white });

  // collapsed rail
  const railWrap = stack(row, { name: 'Shell / Collapsed rail', w: 1440, gap: 10 });
  caption(railWrap, 'Collapsed rail · 64px · tablet / focus mode', { color: T.ink4, size: 11 });
  const rail = stack(railWrap, { w: 1440, row: true, fill: T.canvas, stroke: T.line, clip: true });
  const rnav = stack(rail, { w: 64, fill: '#070707', pad: [20, 0, 20, 0], gap: 10, align: 'CENTER', stroke: T.lineSoft });
  txt(rnav, 'tc', { role: 'displayItalic', size: 17, color: T.white });
  NAV.forEach(([name], i) => {
    const dot = stack(rnav, { w: 42, h: 42, radius: 10, fill: i === 1 ? T.goldSoft : null, align: 'CENTER', justify: 'CENTER' });
    ellipse(dot, { w: i === 1 ? 7 : 4, h: i === 1 ? 7 : 4, fill: i === 1 ? T.gold : T.ink4 });
  });
  const rbody = stack(rail, { w: 1376, pad: [26, 40, 30, 40], gap: 14 });
  const rcrumb = stack(rbody, { row: true, w: 1296, justify: 'SPACE_BETWEEN', align: 'CENTER' });
  caption(rcrumb, 'CERT+ / Catalogue', { color: T.ink4, size: 11.5 });
  button(rcrumb, 'Get certified →', { kind: 'gold' });
  heading(rbody, 'Collapsed rail keeps content wide.', { size: 36 });
  body(rbody, 'At 1024px and below the sidebar collapses to a 64px rail; labels appear on focus and hover in a tooltip. The rail never scrolls away from the viewport.', { w: 900 });
  const blocks = stack(rbody, { row: true, w: 1296, gap: 14 });
  [1, 2, 3].forEach((n) => {
    const c = stack(blocks, { w: 420, gap: 8, pad: [18, 18, 18, 18], radius: 14, fill: T.surface, stroke: T.line });
    eyebrow(c, '0' + n, T.gold);
    txt(c, 'Content block', { role: 'display', size: 24, color: T.white });
    caption(c, 'Cards keep a 3-column rhythm at 1024px and a single column at 768px.', { color: T.ink3, size: 11.5, w: 384 });
  });
  return b;
}

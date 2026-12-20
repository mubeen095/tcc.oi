/* ============================================================================
 * Part 06 — app frame helper + homepage template + section frames
 * ========================================================================== */

const ROUTE_BY_PATH = {};
DATA.routes.forEach((r) => {
  ROUTE_BY_PATH[r.route] = r;
  const noSlash = r.route.replace(/\/+$/, '');
  if (!ROUTE_BY_PATH[noSlash]) ROUTE_BY_PATH[noSlash] = r;
});

const SIDEBAR_KEY = {
  home: 'sidebar-home',
  'cert+': 'sidebar-certplus',
  'prep+': 'sidebar-prepplus',
  projects: 'sidebar-projects',
  domains: 'sidebar-domains',
  roadmaps: 'sidebar-roadmaps',
};

function appFrame(name, opts = {}) {
  const width = opts.width || 1440;
  const root = stack(null, { name, w: width, row: true, fill: T.canvas, align: 'MIN' });
  root.primaryAxisSizingMode = 'FIXED';
  root.counterAxisSizingMode = 'AUTO';
  root.resize(width, 10);
  const sb = (state.comps[SIDEBAR_KEY[opts.active || 'home']] || state.comps['sidebar-home']).createInstance();
  sb.name = 'Shell / Sidebar';
  root.appendChild(sb);
  try {
    sb.layoutSizingVertical = 'FILL';
  } catch (e) {}
  const body = stack(root, { name: 'Body / ' + name, w: width - 200, gap: 0, fill: opts.fill || T.canvas });
  const top = state.comps.topbar.createInstance();
  top.name = 'Shell / Topbar';
  body.appendChild(top);
  const content = stack(body, {
    name: 'Content',
    w: width - 200,
    pad: opts.bleed ? [0, 0, 0, 0] : [40, 56, 48, 56],
    gap: 22,
    fill: opts.fill || T.canvas,
  });
  const foot = state.comps.footer.createInstance();
  foot.name = 'Shell / Footer';
  opts.build(content, root, body, top, foot);
  body.appendChild(foot);
  try {
    appendToActivePage(root);
  } catch (e) {}
  return root;
}

function placeColumn(page, frames, startY = 0, gap = 28) {
  let y = startY;
  frames.forEach((f) => {
    f.x = 0;
    f.y = y;
    y += f.height + gap;
  });
  return y;
}

function pageTitle(page, title, subtitle) {
  const wrap = stack(page, { name: title + ' heading', w: 1440, gap: 8, fill: T.canvas, pad: [0, 0, 0, 0] });
  wrap.x = 0;
  wrap.y = 0;
  eyebrow(wrap, 'TCC · Design system', T.gold);
  heading(wrap, title, { size: 52, w: 1300 });
  if (subtitle) body(wrap, subtitle, { w: 1000, size: 15, color: T.ink3 });
  return wrap;
}

/* ── homepage sections ─────────────────────────────────────────────────── */
function hsHero(parent) {
  const s = stack(parent, { name: 'Home / Hero', w: 1240, fill: '#070604', pad: [56, 56, 60, 56], gap: 30, stroke: T.lineSoft, clip: true });
  s.fills = [solid('#070604')];
  const row = stack(s, { row: true, w: 1128, gap: 40, align: 'CENTER' });
  const left = stack(row, { w: 660, gap: 16 });
  eyebrow(left, 'The Coding Company · Learn AI. Prove it.', T.gold);
  heading(left, 'Your Unfair', { size: 92, w: 660, lh: 92 });
  txt(left, 'Advantage.', { role: 'displayItalic', size: 92, color: T.goldText, lh: 92, ls: -3 });
  body(left, 'TCC connects role-based AI certification, original interview practice and career support in one clear pathway. Start with the free diagnostic, then choose the certification that matches the work you do.', { size: 16, w: 560, color: T.ink2 });
  const actions = stack(left, { row: true, gap: 12, wrap: true, w: 640 });
  button(actions, 'Take the 15-minute diagnostic', { kind: 'primary' });
  button(actions, 'Find your certification', { kind: 'gold' });
  caption(left, 'Free diagnostic · No account, card or phone number required · 12,386+ students trained & counting · 70+ role-based certifications across 32 industries', { color: T.ink4, size: 11 });
  txt(left, 'See how we verify every claim →', { role: 'semibold', size: 12, color: T.goldText });
  const media = stack(row, { name: 'Hero media', w: 420, h: 400, radius: 20, fill: '#101010', stroke: T.line, align: 'CENTER', justify: 'CENTER', gap: 10 });
  media.fills = [gradient('#0E1A3A', '#1A1407')];
  const play = stack(media, { w: 62, h: 62, radius: 999, fill: 'rgba(255,255,255,0.1)', stroke: T.lineStrong, align: 'CENTER', justify: 'CENTER' });
  icon(play, 'play', { size: 22, color: T.white });
  caption(media, 'bootcamp-hero.mp4 · 16:9 loop · poster', { color: T.ink3, size: 10.5 });
  return s;
}

function hsPartners(parent) {
  const s = stack(parent, { name: 'Home / Official partners', w: 1240, fill: T.canvas, pad: [40, 56, 44, 56], gap: 22, stroke: T.lineSoft });
  const head = stack(s, { w: 1128, gap: 6, align: 'CENTER' });
  eyebrow(head, 'Official partners', T.ink4);
  txt(head, 'A partner ecosystem, with stated scope.', { role: 'display', size: 30, color: T.white });
  body(head, 'We work with tool and platform partners where it improves practice — and we say exactly what each partnership covers.', { w: 760, align: 'CENTER', color: T.ink3, size: 13 });
  const marquee = stack(s, { name: 'Partner marquee · 12s linear loop', row: true, w: 1128, gap: 10, wrap: true, gapY: 10 });
  ['OpenAI', 'Claude', 'Google', 'Microsoft', 'Meta', 'Lovable', 'ElevenLabs', 'Notion', 'Sarvam AI', 'Wispr Flow', 'Palantir', 'Razorpay'].forEach((n) => {
    const p = stack(marquee, { w: 172, h: 58, radius: 10, fill: T.surface, stroke: T.line, align: 'CENTER', justify: 'CENTER' });
    txt(p, n, { role: 'semibold', size: 13, color: T.ink2 });
  });
  const scopes = stack(s, { row: true, w: 1128, gap: 14, wrap: true, gapY: 14 });
  [
    ['Tool access', 'Credits and workspaces for building real artifacts.'],
    ['Applied practice', 'Partner tools used inside role workflows, not as ads.'],
    ['Curriculum review', 'Where a partner reviews a module, we say so.'],
    ['No placement claim', 'A partnership is never presented as a hiring guarantee.'],
  ].forEach(([t, d]) => {
    const c = stack(scopes, { w: 271, gap: 6, pad: [16, 16, 16, 16], radius: 12, fill: T.surface, stroke: T.line });
    txt(c, t, { role: 'semibold', size: 12.5, color: T.white });
    caption(c, d, { color: T.ink3, size: 11, w: 240 });
  });
  return s;
}

function hsGrowth(parent) {
  const s = stack(parent, { name: 'Home / Growth loop', w: 1240, fill: T.canvas, pad: [52, 56, 52, 56], gap: 26, stroke: T.lineSoft });
  sectionTitle(s, 'The loop', 'TCC keeps working after one course.', 'Use it for your first role, your next role, and every project after that.', 1128);
  const row = stack(s, { row: true, w: 1128, gap: 14, wrap: true, gapY: 14 });
  [
    ['01', 'Diagnose', 'A free 15-question diagnostic shows where you are before you pay.'],
    ['02', 'Learn', 'Role-based certifications at four levels, with a published rubric.'],
    ['03', 'Prove', 'Submit a role artifact and pass the assessment against the rubric.'],
    ['04', 'Prepare', 'Original Prep+ practice and placement support for eligible learners.'],
  ].forEach(([n, t, d]) => {
    const c = stack(row, { w: 271, gap: 9, pad: [20, 18, 20, 18], radius: 14, fill: T.surface, stroke: T.line });
    const top = stack(c, { row: true, w: 235, justify: 'SPACE_BETWEEN', align: 'CENTER' });
    txt(top, n, { role: 'display', size: 26, color: T.blueText, lh: 100 });
    ellipse(top, { w: 7, h: 7, fill: T.blueBright });
    txt(c, t, { role: 'display', size: 25, color: T.white, lh: 110 });
    caption(c, d, { color: T.ink3, size: 11.5, w: 235 });
  });
  return s;
}

function hsLevels(parent) {
  const s = stack(parent, { name: 'Home / Four levels', w: 1240, fill: T.canvas, pad: [52, 56, 52, 56], gap: 24, stroke: T.lineSoft });
  sectionTitle(s, 'CERT+ ladder', 'Four CERT+ levels. One standard of proof.', 'TCC CERT+ covers 70+ role-based AI certifications across 32 industries, with four credentials per role: Foundation, Practitioner, Strategist and Executive.', 1128);
  const row = stack(s, { row: true, w: 1128, gap: 14, wrap: true, gapY: 14 });
  [
    ['01', 'Foundation', 'No prior AI or coding needed. Build the shared language of AI at work.', T.blueText],
    ['02', 'Practitioner', 'Applied role workflows. Build artifacts you can show an employer.', '#A7F3C5'],
    ['03', 'Strategist', 'Design and lead AI adoption across a team or function.', T.goldText],
    ['04', 'Executive', 'AI strategy, governance and investment decisions.', T.white],
  ].forEach(([n, t, d, col]) => {
    const c = stack(row, { w: 271, gap: 8, pad: [20, 18, 20, 18], radius: 14, fill: T.surface, stroke: T.line });
    txt(c, n, { role: 'display', size: 22, color: col, lh: 100 });
    txt(c, t, { role: 'display', size: 27, color: T.white, lh: 108 });
    caption(c, d, { color: T.ink3, size: 11.5, w: 235 });
    caption(c, '60/100 pass · 3-year validity', { color: T.ink4, size: 9.5, w: 235 });
  });
  return s;
}

function hsPricing(parent) {
  const s = stack(parent, { name: 'Home / Pricing', w: 1240, fill: T.canvas, pad: [52, 56, 52, 56], gap: 24, stroke: T.lineSoft });
  sectionTitle(s, 'Pricing', 'A clear plan for learning, building and preparing.', 'Practice is open. Certification and Placement Partner are separate paid programmes with written terms.', 1128);
  const row = stack(s, { row: true, w: 1128, gap: 14, wrap: true, gapY: 14 });
  const plans = [
    ['Diagnostic', 'Free', '', '15 questions · 15 minutes', ['No account needed', 'Explanations on every answer', 'Starting level recommendation', 'Shareable result']],
    ['Prep+ practice', 'Open', '', 'Interview and placement practice', ['71 company hubs', '213 timed papers', '4 full mock tests', 'Progress saved in browser']],
    ['TCC CERT+', '₹14,999', 'one-time', '₹14,999 cohort enrolment; certification priced per credential', ['Published rubric', 'Verifiable credential', '3-year validity', 'Prep+ practice included']],
  ];
  plans.forEach(([name, price, period, desc, bullets], idx) => {
    const c = stack(row, { w: 366, gap: 11, pad: [22, 22, 22, 22], radius: 16, fill: idx === 2 ? '#0D0C07' : T.surface, stroke: idx === 2 ? T.goldDeep : T.line });
    txt(c, name, { role: 'bold', size: 10, color: idx === 2 ? T.goldText : T.blueText, ls: 12, upper: true });
    const pr = stack(c, { row: true, gap: 6, align: 'MAX' });
    txt(pr, price, { role: 'display', size: 38, color: T.white, lh: 100 });
    if (period) caption(pr, period, { color: T.ink4, size: 11 });
    caption(c, desc, { color: T.ink3, size: 11.5, w: 322 });
    divider(c, 322);
    bullets.forEach((bl) => {
      const r = stack(c, { row: true, w: 322, gap: 8, align: 'CENTER' });
      icon(r, 'check', { size: 13, color: idx === 2 ? T.gold : T.green });
      txt(r, bl, { role: 'body', size: 11.5, color: T.ink2, w: 296 });
    });
    button(c, idx === 2 ? 'Choose this certification' : 'Start free', { kind: idx === 2 ? 'gold' : 'ghost' });
  });
  return s;
}

function hsNfe(parent) {
  const s = stack(parent, { name: 'Home / Not for everyone', w: 1240, fill: '#080808', pad: [52, 56, 52, 56], gap: 18, stroke: T.lineSoft });
  eyebrow(s, 'A boundary, not a sales pitch', T.gold);
  heading(s, 'This is for people ready to build.', { size: 46, w: 900 });
  body(s, 'TCC is not a shortcut to a job title. It is for learners who will sit the assessment, build the artifact and show the evidence.', { w: 760, size: 15, color: T.ink3 });
  const row = stack(s, { row: true, gap: 12, wrap: true });
  button(row, 'Take the diagnostic', { kind: 'primary' });
  button(row, 'Find your certification', { kind: 'ghost' });
  button(row, 'Talk to us', { kind: 'link' });
  return s;
}

function hsGuides(parent) {
  const s = stack(parent, { name: 'Home / Guides', w: 1240, fill: T.canvas, pad: [52, 56, 52, 56], gap: 22, stroke: T.lineSoft });
  sectionTitle(s, 'Guides & resources', 'Practical guides. No fluff.', 'Practical guides to help you choose a course, prepare for interviews and understand certifications.', 1128);
  const row = stack(s, { row: true, w: 1128, gap: 14, wrap: true, gapY: 14 });
  [
    ['Certification', 'Role-based AI certifications vs generic AI courses', 'Why the job title, not the tool list, should decide what you study and how you are assessed.', '8 min read'],
    ['Careers', 'How to get an AI internship in 2026', 'Portfolio, proof and positioning — what actually gets a first conversation.', '11 min read'],
    ['Placement', 'AI placement programs: what to check', 'The claims to verify, the numbers to ask for and the guarantees to treat with caution.', '9 min read'],
  ].forEach(([cat, title, desc, meta]) => {
    const c = stack(row, { w: 366, gap: 9, pad: [20, 20, 20, 20], radius: 16, fill: T.surface, stroke: T.line });
    txt(c, cat, { role: 'bold', size: 9.5, color: T.blueText, ls: 12, upper: true });
    txt(c, title, { role: 'display', size: 24, color: T.white, lh: 112, w: 326 });
    caption(c, desc, { color: T.ink3, size: 11.5, w: 326 });
    const f = stack(c, { row: true, w: 326, justify: 'SPACE_BETWEEN', align: 'CENTER' });
    caption(f, meta, { color: T.ink4, size: 10.5 });
    txt(f, 'Read →', { role: 'semibold', size: 11, color: T.goldText });
  });
  return s;
}

function hsEcosystem(parent) {
  const s = stack(parent, { name: 'Home / Ecosystem', w: 1240, fill: T.canvas, pad: [52, 56, 52, 56], gap: 24, stroke: T.lineSoft });
  sectionTitle(s, 'One ecosystem', 'One ecosystem. Every path accounted for.', 'Each product has a job. Use the one you need, or connect them into one path.', 1128);
  const row = stack(s, { name: 'Ecosystem nodes', row: true, w: 1128, gap: 14, wrap: true, gapY: 14 });
  [
    ['Diagnostic', 'Find your starting level in 15 minutes.', 'Free'],
    ['CERT+', '70+ role-based AI certifications across 32 industries and four levels.', 'Certification'],
    ['Prep+', '71 company hubs, 213 timed papers and 4 mock tests.', 'Practice'],
    ['Roadmaps', '100 interactive study roadmaps with node notes.', 'Study'],
  ].forEach(([t, d, tag], i) => {
    const c = stack(row, { w: 271, gap: 8, pad: [18, 18, 18, 18], radius: 14, fill: T.surface, stroke: i === 1 ? T.goldDeep : T.line });
    const top = stack(c, { row: true, w: 235, justify: 'SPACE_BETWEEN', align: 'CENTER' });
    ellipse(top, { w: 8, h: 8, fill: i === 1 ? T.gold : T.blueBright });
    caption(top, tag, { color: T.ink4, size: 9.5, ls: 8, upper: true });
    txt(c, t, { role: 'display', size: 25, color: T.white });
    caption(c, d, { color: T.ink3, size: 11.5, w: 235 });
    txt(c, 'Open →', { role: 'semibold', size: 10.5, color: i === 1 ? T.goldText : T.blueText });
  });
  return s;
}

function hsPrep(parent) {
  const s = stack(parent, { name: 'Home / Prep+', w: 1240, fill: T.canvas, pad: [52, 56, 52, 56], gap: 22, stroke: T.lineSoft });
  sectionTitle(s, 'Prep+', 'Prepare for your interview.', 'Prep+ is TCC’s interview and placement preparation library — the practice layer under the certification.', 1128);
  const row = stack(s, { row: true, w: 1128, gap: 14, wrap: true, gapY: 14 });
  [['TCS', 'National Qualifier · 2026', '3 timed papers · 45 questions each', '62% complete'], ['Infosys', 'SE / Digital practice', '4 timed papers · aptitude + technical', '20% complete'], ['Accenture', 'Cognitive + technical', '3 timed papers · 50 questions each', '0% complete']].forEach(([t, m, d, p]) => {
    const c = stack(row, { w: 366, gap: 10, pad: [18, 18, 18, 18], radius: 14, fill: T.surface, stroke: T.line });
    const top = stack(c, { row: true, w: 330, gap: 10, align: 'CENTER' });
    const logo = stack(top, { w: 34, h: 34, radius: 8, fill: T.surface3, stroke: T.line, align: 'CENTER', justify: 'CENTER' });
    txt(logo, t.slice(0, 2).toUpperCase(), { role: 'bold', size: 11, color: T.white });
    const tt = stack(top, { w: 270, gap: 2 });
    txt(tt, t, { role: 'semibold', size: 14, color: T.white });
    caption(tt, m, { color: T.ink4, size: 10.5 });
    caption(c, d, { color: T.ink3, size: 11.5 });
    const bar = stack(c, { w: 330, h: 4, radius: 999, fill: T.surface3 });
    rect(bar, { w: p.startsWith('0') ? 2 : 180, h: 4, radius: 999, fill: T.blueBright });
    const f = stack(c, { row: true, w: 330, justify: 'SPACE_BETWEEN', align: 'CENTER' });
    caption(f, p, { color: T.ink4, size: 10 });
    txt(f, 'Continue →', { role: 'semibold', size: 10.5, color: T.blueText });
  });
  return s;
}

function hsFaq(parent) {
  const s = stack(parent, { name: 'Home / FAQ', w: 1240, fill: T.canvas, pad: [52, 56, 52, 56], gap: 18, stroke: T.lineSoft });
  sectionTitle(s, 'FAQ', 'Frequently asked questions', '', 1128);
  const list = stack(s, { w: 1128, gap: 8 });
  [
    ['How many credentials does TCC certify?', 'TCC CERT+ publishes 70+ role-based AI certifications across 32 industries and four levels.', true],
    ['Does TCC guarantee a job or placement?', 'No. TCC publishes placement support and a goal, not a guarantee. TCC has trained 12,386+ students across 13 cohorts; placement rates are not published until outcomes meet the published reporting standard.', false],
    ['Is a TCC credential a government qualification?', 'No. TCC CERT+ is an industry credential issued by The Coding Company, not a government licence, university degree or regulated professional qualification.', false],
    ['How long is a credential valid?', 'Credentials are designed to be verifiable and valid for three years.', false],
  ].forEach(([q, a, open]) => {
    const item = stack(list, { w: 1128, gap: open ? 8 : 0, pad: [16, 18, 16, 18], radius: 12, fill: T.surface, stroke: T.line });
    const head = stack(item, { row: true, w: 1092, justify: 'SPACE_BETWEEN', align: 'CENTER' });
    txt(head, q, { role: 'semibold', size: 13.5, color: T.white, w: 980 });
    txt(head, open ? '−' : '+', { role: 'bold', size: 17, color: T.gold });
    if (open) caption(item, a, { color: T.ink3, size: 12, w: 1000 });
  });
  return s;
}

function hsFinalCta(parent) {
  const s = stack(parent, { name: 'Home / Final CTA', w: 1240, fill: '#080705', pad: [66, 56, 66, 56], gap: 16, stroke: T.lineSoft, align: 'CENTER' });
  eyebrow(s, 'Start with the free diagnostic', T.gold);
  heading(s, 'Build capability. Prove it.', { size: 58, align: 'CENTER' });
  body(s, 'Fifteen questions, fifteen minutes, no account required. Then choose the certification that fits the work you do.', { w: 700, align: 'CENTER', color: T.ink3, size: 15 });
  const row = stack(s, { row: true, gap: 12, justify: 'CENTER' });
  button(row, 'Take the 15-minute diagnostic', { kind: 'gold' });
  button(row, 'Explore TCC CERT+', { kind: 'ghost' });
  return s;
}

const HOME_SECTIONS = [
  ['Hero', hsHero],
  ['Official partners', hsPartners],
  ['Practice by company', hsPrep],
  ['Growth loop', hsGrowth],
  ['Four levels', hsLevels],
  ['Pricing', hsPricing],
  ['Not for everyone', hsNfe],
  ['Guides', hsGuides],
  ['Ecosystem', hsEcosystem],
  ['FAQ', hsFaq],
  ['Final CTA', hsFinalCta],
];

function homepagePage() {
  progress(22, 'Building homepage');
  const page = createPage('05 · Homepage');
  const title = pageTitle(page, 'Homepage', 'The full page plus every section as its own frame, so each block can be reviewed, reused and wired into the connected-dot journey independently.');

  const full = appFrame('Home / Full page', {
    active: 'home',
    bleed: true,
    build: (content) => {
      HOME_SECTIONS.forEach(([, fn]) => fn(content));
    },
  });
  full.x = 0;
  full.y = 170;
  state.frames.home = full;
  state.frames['home-hero'] = full;

  let y = full.y + full.height + 90;
  const label = txt(page, 'Sections · every block as a frame', { name: 'Sections label', role: 'display', size: 34, color: T.white });
  label.x = 0;
  label.y = y;
  y += 60;
  const sectionFrames = {};
  HOME_SECTIONS.forEach(([name, fn]) => {
    const f = stack(page, { name: 'Home section / ' + name, w: 1240, fill: T.canvas, gap: 0 });
    f.primaryAxisSizingMode = 'AUTO';
    f.counterAxisSizingMode = 'FIXED';
    f.resize(1240, 10);
    fn(f);
    f.x = 0;
    f.y = y;
    y += f.height + 26;
    sectionFrames[name] = f;
    state.frames['home-section-' + name] = f;
  });
  state.homeSections = sectionFrames;
  return page;
}

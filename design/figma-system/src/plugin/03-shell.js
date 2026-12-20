/* ============================================================================
 * Part 03 — component primitives + shell masters
 * ========================================================================== */

function makeComponent(name, width, build, opts = {}) {
  const c = figma.createComponent();
  c.name = name;
  c.fills = opts.fill ? [solid(opts.fill)] : [];
  if (opts.stroke) {
    c.strokes = [solid(opts.stroke)];
    c.strokeWeight = 1;
    c.strokeAlign = 'INSIDE';
  }
  if (opts.radius != null) c.cornerRadius = opts.radius;
  if (opts.clip) c.clipsContent = true;
  c.layoutMode = opts.row ? 'HORIZONTAL' : 'VERTICAL';
  c.itemSpacing = opts.gap == null ? 0 : opts.gap;
  c.paddingTop = opts.pad ? (Array.isArray(opts.pad) ? opts.pad[0] : opts.pad) : 0;
  c.paddingRight = opts.pad ? (Array.isArray(opts.pad) ? opts.pad[1] : opts.pad) : 0;
  c.paddingBottom = opts.pad ? (Array.isArray(opts.pad) ? opts.pad[2] : opts.pad) : 0;
  c.paddingLeft = opts.pad ? (Array.isArray(opts.pad) ? opts.pad[3] : opts.pad) : 0;
  c.counterAxisAlignItems = opts.align || 'MIN';
  c.primaryAxisAlignItems = opts.justify || 'MIN';
  if (opts.h != null) {
    c.primaryAxisSizingMode = 'FIXED';
    c.counterAxisSizingMode = 'FIXED';
    c.resize(width || 100, opts.h);
  } else if (opts.row) {
    c.primaryAxisSizingMode = 'FIXED';
    c.counterAxisSizingMode = 'AUTO';
    c.resize(width || 100, 10);
  } else {
    c.primaryAxisSizingMode = 'AUTO';
    c.counterAxisSizingMode = 'FIXED';
    c.resize(width || 300, 10);
  }
  build(c);
  state.counts.components++;
  return c;
}

function setText(root, nodeName, value, childName) {
  if (value == null) return;
  let target = root.findOne((n) => n.type === 'TEXT' && n.name === nodeName);
  if (!target && childName) {
    const wrap = root.findOne((n) => n.name === nodeName);
    if (wrap) target = wrap.findOne((n) => n.type === 'TEXT' && n.name === childName);
  }
  if (target) {
    try {
      target.characters = String(value);
    } catch (e) {}
  }
}

function setFill(root, nodeName, fill) {
  if (!fill) return;
  const n = root.findOne((x) => x.name === nodeName);
  if (n) {
    try {
      if (Array.isArray(fill)) n.fills = [gradient(fill[0], fill[1], fill[2] || 'diagonal')];
      else n.fills = [solid(fill)];
    } catch (e) {}
  }
}

function inst(parent, key, overrides = {}, opts = {}) {
  const comp = state.comps[key];
  if (!comp) {
    const f = stack(parent, { w: opts.w || 300, h: opts.h || 100, fill: T.surface, stroke: T.line, radius: 12, pad: 16 });
    caption(f, 'Missing component: ' + key, { color: T.red });
    return f;
  }
  const i = comp.createInstance();
  i.name = opts.name || comp.name + ' instance';
  if (opts.w) {
    try {
      i.resize(opts.w, i.height);
    } catch (e) {}
  }
  parent.appendChild(i);
  Object.entries(overrides).forEach(([name, value]) => {
    if (name === 'Art' || name === 'Seal' || name === 'Fill') setFill(i, name, value);
    else setText(i, name, value);
  });
  state.counts.cards++;
  return i;
}

/* ── shell masters ─────────────────────────────────────────────────────── */
const NAV = [
  ['Home', '/'],
  ['CERT+', '/cert-plus/'],
  ['Prep+', '/prep+/companies/'],
  ['Projects', '/projects/'],
  ['Domains', '/domains'],
  ['Roadmaps', '/roadmaps/'],
];

function shellSidebar(active, gold) {
  const accent = gold ? T.gold : T.blueBright;
  const comp = makeComponent('Shell / Sidebar / ' + active, 200, (c) => {
    c.fills = [solid('#070707')];
    c.strokes = [solid(T.lineSoft)];
    c.strokeWeight = 1;
    c.strokeAlign = 'INSIDE';
    c.paddingTop = 24;
    c.paddingBottom = 22;
    c.paddingLeft = 16;
    c.paddingRight = 16;
    c.itemSpacing = 0;
    c.primaryAxisSizingMode = 'FIXED';
    c.counterAxisSizingMode = 'FIXED';
    c.resize(200, 900);
    c.primaryAxisAlignItems = 'SPACE_BETWEEN';
    const top = stack(c, { w: 168, gap: 22 });
    const brand = stack(top, { w: 168, gap: 2 });
    txt(brand, 'thecodingcompany', { name: 'Brand', role: 'displayItalic', size: 18, color: T.white, w: 168, lh: 110 });
    caption(brand, 'Learn AI · Prove it', { color: T.ink4, size: 9.5, ls: 8, upper: true });
    const nav = stack(top, { w: 168, gap: 3, name: 'Primary nav' });
    NAV.forEach(([label, href]) => {
      const isActive = label === active;
      const item = stack(nav, {
        name: 'Nav / ' + label,
        row: true,
        w: 168,
        gap: 9,
        pad: [9, 10, 9, 10],
        radius: 9,
        fill: isActive ? (gold ? T.goldSoft : T.blueSoft) : null,
        align: 'CENTER',
      });
      ellipse(item, { w: isActive ? 6 : 4, h: isActive ? 6 : 4, fill: isActive ? accent : T.ink4 });
      txt(item, label, { name: 'Label', role: isActive ? 'semibold' : 'body', size: 12.5, color: isActive ? T.white : T.ink3, w: 126 });
      if (isActive) txt(item, '·', { role: 'bold', size: 16, color: accent });
    });
    const foot = stack(top, { w: 168, gap: 10 });
    divider(foot, 168);
    const links = stack(foot, { w: 168, gap: 2 });
    ['Webinars', 'Member login'].forEach((l) => {
      const r = stack(links, { row: true, w: 168, pad: [7, 10, 7, 10], gap: 8, align: 'CENTER' });
      ellipse(r, { w: 4, h: 4, fill: T.ink4 });
      txt(r, l, { role: 'body', size: 11.5, color: T.ink3, w: 130 });
    });
    const proof = stack(foot, { w: 168, gap: 4, pad: [10, 11, 10, 11], radius: 9, fill: gold ? T.goldTint : T.surface2, stroke: T.lineSoft });
    txt(proof, gold ? '70+ CERT+' : 'TCC verified', { role: 'semibold', size: 10.5, color: gold ? T.goldText : T.blueText, ls: 6, upper: true });
    caption(proof, gold ? 'role-based certifications' : 'claims, rubric and sources', { color: T.ink4, size: 9.5, w: 146 });
    c.appendChild(top);
    c.appendChild(foot);
  });
  return comp;
}

function shellTopbar() {
  return makeComponent('Shell / Topbar', 1240, (c) => {
    c.fills = [solid(T.canvas)];
    c.strokes = [solid(T.lineSoft)];
    c.strokeWeight = 1;
    c.strokeAlign = 'INSIDE';
    c.layoutMode = 'HORIZONTAL';
    c.primaryAxisSizingMode = 'FIXED';
    c.counterAxisSizingMode = 'FIXED';
    c.resize(1240, 64);
    c.paddingLeft = 56;
    c.paddingRight = 48;
    c.primaryAxisAlignItems = 'SPACE_BETWEEN';
    c.counterAxisAlignItems = 'CENTER';
    const left = stack(c, { row: true, gap: 10, align: 'CENTER' });
    txt(left, 'Home', { name: 'Crumb home', role: 'body', size: 12, color: T.ink4 });
    txt(left, '/', { role: 'body', size: 12, color: T.ink4 });
    txt(left, 'CERT+', { name: 'Crumb page', role: 'medium', size: 12, color: T.ink2 });
    const right = stack(c, { row: true, gap: 18, align: 'CENTER' });
    txt(right, 'Free diagnostic', { name: 'Top link 1', role: 'medium', size: 12, color: T.ink2 });
    txt(right, 'Verify a credential', { name: 'Top link 2', role: 'medium', size: 12, color: T.ink2 });
    button(right, 'Get certified →', { kind: 'gold' });
  });
}

function shellFooter() {
  return makeComponent('Shell / Footer', 1240, (c) => {
    c.fills = [solid('#050505')];
    c.strokes = [solid(T.lineSoft)];
    c.strokeWeight = 1;
    c.strokeAlign = 'INSIDE';
    c.paddingTop = 34;
    c.paddingBottom = 26;
    c.paddingLeft = 56;
    c.paddingRight = 56;
    c.itemSpacing = 22;
    c.primaryAxisSizingMode = 'AUTO';
    c.counterAxisSizingMode = 'FIXED';
    c.resize(1240, 10);
    const top = stack(c, { w: 1128, row: true, gap: 40, justify: 'SPACE_BETWEEN' });
    const brand = stack(top, { w: 360, gap: 6 });
    txt(brand, 'thecodingcompany', { role: 'displayItalic', size: 24, color: T.white, w: 360 });
    caption(brand, 'Role-based AI certification, original practice and career support. Evidence over promises.', { color: T.ink4, size: 11, w: 320 });
    const cols = stack(top, { row: true, gap: 46 });
    [
      ['Learn', ['CERT+', 'Prep+', 'Roadmaps', 'Projects']],
      ['Prove', ['Verify', 'Rubric', 'What we don\'t claim', 'Standards']],
      ['Company', ['About', 'Careers', 'Business', 'Contact']],
    ].forEach(([title, links]) => {
      const col = stack(cols, { w: 150, gap: 5 });
      caption(col, title, { color: T.white, size: 11, ls: 10, upper: true });
      links.forEach((l) => caption(col, l, { color: T.ink4, size: 11 }));
    });
    divider(c, 1128);
    const bottom = stack(c, { row: true, w: 1128, justify: 'SPACE_BETWEEN', align: 'CENTER' });
    caption(bottom, '© 2026 The Coding Company · Hyderabad, India', { color: T.ink4, size: 10.5 });
    caption(bottom, 'Terms · Privacy · Refund policy · Accessibility', { color: T.ink4, size: 10.5 });
  });
}

function mobileMasters() {
  state.comps['mobile-header'] = makeComponent('Shell / Mobile header', 390, (c) => {
    c.fills = [solid('#070707')];
    c.strokes = [solid(T.lineSoft)];
    c.strokeWeight = 1;
    c.layoutMode = 'HORIZONTAL';
    c.primaryAxisSizingMode = 'FIXED';
    c.counterAxisSizingMode = 'FIXED';
    c.resize(390, 52);
    c.paddingLeft = 18;
    c.paddingRight = 14;
    c.primaryAxisAlignItems = 'SPACE_BETWEEN';
    c.counterAxisAlignItems = 'CENTER';
    txt(c, 'thecodingcompany', { role: 'displayItalic', size: 17, color: T.white, w: 190 });
    const right = stack(c, { row: true, gap: 10, align: 'CENTER' });
    txt(right, 'Login', { role: 'medium', size: 11, color: T.ink3 });
    button(right, 'Become a member', { kind: 'gold' });
  });
  state.comps['mobile-nav'] = makeComponent('Shell / Mobile bottom nav', 390, (c) => {
    c.fills = [solid('#070707')];
    c.strokes = [solid(T.lineSoft)];
    c.strokeWeight = 1;
    c.layoutMode = 'HORIZONTAL';
    c.primaryAxisSizingMode = 'FIXED';
    c.counterAxisSizingMode = 'FIXED';
    c.resize(390, 56);
    c.primaryAxisAlignItems = 'SPACE_EVENLY';
    c.counterAxisAlignItems = 'CENTER';
    ['Home', 'CERT+', 'Prep+', 'Projects', 'Roadmaps'].forEach((l, i) => {
      const item = stack(c, { gap: 3, align: 'CENTER', w: 62 });
      ellipse(item, { w: i === 1 ? 7 : 4, h: i === 1 ? 7 : 4, fill: i === 1 ? T.gold : T.ink4 });
      caption(item, l, { color: i === 1 ? T.white : T.ink4, size: 9.5 });
    });
  });
  state.comps['drawer'] = makeComponent('Shell / Mobile drawer', 320, (c) => {
    c.fills = [solid('#080808')];
    c.paddingTop = 24;
    c.paddingLeft = 22;
    c.paddingRight = 22;
    c.paddingBottom = 22;
    c.itemSpacing = 8;
    c.primaryAxisSizingMode = 'FIXED';
    c.counterAxisSizingMode = 'FIXED';
    c.resize(320, 700);
    txt(c, 'thecodingcompany', { role: 'displayItalic', size: 22, color: T.white, w: 276 });
    caption(c, 'Learn AI · Prove it', { color: T.ink4, size: 10, ls: 8, upper: true });
    divider(c, 276);
    NAV.forEach(([l]) => {
      const r = stack(c, { row: true, w: 276, pad: [11, 0, 11, 0], justify: 'SPACE_BETWEEN', align: 'CENTER' });
      txt(r, l, { role: 'display', size: 25, color: T.white });
      txt(r, '→', { role: 'body', size: 14, color: T.gold });
    });
    divider(c, 276);
    ['Webinars', 'Member login', 'Talk to us'].forEach((l) => caption(c, l, { color: T.ink3, size: 12.5 }));
    button(c, 'Take the diagnostic', { kind: 'primary' });
  });
}

function makeShellComponents() {
  progress(12, 'Building shell');
  state.comps.button = {};
  ['primary', 'gold', 'ghost', 'link'].forEach((kind) => {
    ['Default', 'Hover', 'Focus', 'Disabled'].forEach((s) => {
      const key = 'button-' + kind + '-' + s.toLowerCase();
      state.comps[key] = makeComponent('Button / ' + kind + ' / ' + s, null, (c) => {
        const isHover = s === 'Hover';
        const isFocus = s === 'Focus';
        const isDisabled = s === 'Disabled';
        c.layoutMode = 'HORIZONTAL';
        c.primaryAxisSizingMode = 'AUTO';
        c.counterAxisSizingMode = 'AUTO';
        c.paddingTop = 12;
        c.paddingBottom = 12;
        c.paddingLeft = kind === 'link' ? 0 : 20;
        c.paddingRight = kind === 'link' ? 0 : 20;
        c.itemSpacing = 8;
        c.counterAxisAlignItems = 'CENTER';
        c.cornerRadius = 999;
        c.fills =
          kind === 'primary'
            ? [solid(isHover ? T.blueBright : T.blue)]
            : kind === 'gold'
            ? [solid(isHover ? T.goldLight : T.gold)]
            : [];
        c.strokes = isFocus ? [solid(T.gold)] : kind === 'ghost' ? [solid(isHover ? T.lineStrong : T.line)] : [];
        c.strokeWeight = isFocus ? 2 : 1;
        c.opacity = isDisabled ? 0.42 : 1;
        const color = kind === 'primary' ? T.white : kind === 'gold' ? T.ink : kind === 'link' ? T.goldText : T.white;
        txt(c, 'Button label', { name: 'Label', role: 'bold', size: 13, color });
        if (kind === 'link') txt(c, '→', { name: 'Arrow', role: 'bold', size: 13, color });
      });
      if (s === 'Default') state.comps['button-' + kind] = state.comps[key];
    });
  });
  // combine each button kind into a variant set
  try {
    ['primary', 'gold', 'ghost', 'link'].forEach((kind) => {
      const comps = ['Default', 'Hover', 'Focus', 'Disabled'].map((s) => state.comps['button-' + kind + '-' + s.toLowerCase()]);
      if (comps.every(Boolean) && comps[0].parent) figma.combineAsVariants(comps, comps[0].parent);
    });
  } catch (e) {
    log('Button variants left as separate components: ' + e.message);
  }

  // level chips
  state.comps.level = {};
  ['Foundation', 'Practitioner', 'Strategist', 'Executive'].forEach((level) => {
    const key = 'level-' + level.toLowerCase();
    state.comps[key] = makeComponent('Chip / Level / ' + level, null, (c) => {
      c.layoutMode = 'HORIZONTAL';
      c.primaryAxisSizingMode = 'AUTO';
      c.counterAxisSizingMode = 'AUTO';
      c.paddingTop = 5;
      c.paddingBottom = 5;
      c.paddingLeft = 10;
      c.paddingRight = 10;
      c.itemSpacing = 6;
      c.counterAxisAlignItems = 'CENTER';
      c.cornerRadius = 999;
      c.fills = [solid(level === 'Foundation' ? 'rgba(156,196,255,0.12)' : level === 'Practitioner' ? T.greenSoft : level === 'Strategist' ? T.goldSoft : 'rgba(255,255,255,0.08)')];
      const tone = level === 'Foundation' ? T.blueBright : level === 'Practitioner' ? T.green : level === 'Strategist' ? T.gold : T.white;
      ellipse(c, { w: 5, h: 5, fill: tone });
      txt(c, level, { name: 'Label', role: 'semibold', size: 10.5, color: level === 'Foundation' ? T.blueText : level === 'Practitioner' ? '#A7F3C5' : level === 'Strategist' ? T.goldText : T.white, ls: 6, upper: true });
    });
    state.comps.level[level] = state.comps[key];
  });
  try {
    figma.combineAsVariants(Object.values(state.comps.level), state.comps.level.Foundation.parent);
  } catch (e) {}

  NAV.forEach(([active]) => {
    const key = 'sidebar-' + active.replace(/\+/g, 'plus').toLowerCase();
    state.comps[key] = shellSidebar(active, active === 'CERT+');
  });
  state.comps['sidebar-default'] = state.comps['sidebar-home'];
  state.comps.topbar = shellTopbar();
  state.comps.footer = shellFooter();
  mobileMasters();
}

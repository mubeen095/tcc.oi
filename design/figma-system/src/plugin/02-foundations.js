/* ============================================================================
 * Part 02 — fonts, variables, styles, cover and foundations pages
 * ========================================================================== */

async function initFonts() {
  progress(2, 'Loading fonts');
  let available = [];
  try {
    available = await figma.listAvailableFontsAsync();
  } catch (e) {
    log('Font list unavailable, falling back to Inter.');
  }
  const families = new Map();
  for (const f of available) {
    const fam = f.fontName.family;
    if (!families.has(fam)) families.set(fam, []);
    families.get(fam).push(f.fontName.style);
  }

  async function tryFamily(family, spec) {
    const styles = families.get(family);
    if (!styles || !styles.length) return null;
    const out = {};
    for (const [role, re] of Object.entries(spec)) {
      const style =
        styles.find((s) => re.test(s)) ||
        styles.find((s) => /^regular$/i.test(s)) ||
        styles.find((s) => /^medium$/i.test(s)) ||
        styles[0];
      if (!style) return null;
      try {
        await figma.loadFontAsync({ family, style });
        out[role] = { family, style };
      } catch (e) {
        return null;
      }
    }
    return out;
  }

  const sansSpec = {
    regular: /^regular$|^book$|^roman$/i,
    medium: /^medium$/i,
    semibold: /semi.?bold/i,
    bold: /^bold$/i,
    black: /extra.?bold|black|heavy/i,
  };
  const serifSpec = {
    regular: /^regular$/i,
    italic: /^italic$/i,
    medium: /^medium$/i,
    semibold: /semi.?bold/i,
    bold: /^bold$/i,
  };

  const sans = (await tryFamily('Gilroy', sansSpec)) || (await tryFamily('Inter', sansSpec));
  const serif = (await tryFamily('Newsreader', serifSpec)) || (await tryFamily('Instrument Serif', serifSpec)) || sans;
  const fallback = { family: 'Inter', style: 'Regular' };
  const pick = (obj, key) => (obj && obj[key]) || (sans && sans.regular) || fallback;
  state.fonts = {
    body: pick(sans, 'regular'),
    medium: pick(sans, 'medium'),
    semibold: pick(sans, 'semibold'),
    bold: pick(sans, 'bold'),
    black: pick(sans, 'black'),
    display: pick(serif, 'regular'),
    displayItalic: pick(serif, 'italic'),
    displayMedium: pick(serif, 'medium'),
    displaySemi: pick(serif, 'semibold'),
    displayBold: pick(serif, 'bold'),
  };
  log(`Fonts: ${state.fonts.body.family} ${state.fonts.body.style} · ${state.fonts.display.family} ${state.fonts.display.style}`);
}

function makeVariables() {
  try {
    if (!figma.variables) return;
    const coll = figma.variables.createVariableCollection('TCC / Foundations');
    const mode = coll.modes[0].modeId;
    try {
      coll.renameMode(mode, 'Dark');
    } catch (e) {}
    const colors = {
      'canvas': T.canvas,
      'surface': T.surface,
      'surface-2': T.surface2,
      'surface-3': T.surface3,
      'ink': T.white,
      'ink-2': T.ink2,
      'ink-3': T.ink3,
      'line': T.line,
      'line-strong': T.lineStrong,
      'blue': T.blue,
      'blue-text': T.blueText,
      'gold': T.gold,
      'gold-light': T.goldLight,
      'gold-tint': T.goldTint,
      'green': T.green,
      'red': T.red,
    };
    for (const [name, value] of Object.entries(colors)) {
      const v = figma.variables.createVariable('color/' + name, coll, 'COLOR');
      const c = parseColor(value);
      v.setValueForMode(mode, { r: c.r, g: c.g, b: c.b, a: c.a });
      state.vars['color/' + name] = v;
    }
    const numbers = {
      'space/1': 4,
      'space/2': 8,
      'space/3': 12,
      'space/4': 16,
      'space/6': 24,
      'space/8': 32,
      'space/12': 48,
      'space/16': 64,
      'space/24': 96,
      'radius/chip': 8,
      'radius/card': 18,
      'radius/pill': 999,
      'shell/sidebar': 200,
      'shell/mobile-header': 52,
      'shell/mobile-nav': 56,
      'content/max': 1290,
      'type/display': 96,
      'type/h1': 44,
      'type/h2': 28,
      'type/body': 15,
    };
    for (const [name, value] of Object.entries(numbers)) {
      const v = figma.variables.createVariable(name, coll, 'FLOAT');
      v.setValueForMode(mode, value);
      state.vars[name] = v;
    }
    for (const m of MOTION) {
      const v = figma.variables.createVariable('motion/' + m.name, coll, 'STRING');
      v.setValueForMode(mode, `${m.value} · ${m.ease}`);
      state.vars['motion/' + m.name] = v;
    }
    log('Variables: colour, spacing, radius, motion');
  } catch (e) {
    log('Variables skipped: ' + e.message);
  }
}

function makeStyles() {
  try {
    const paints = {
      'TCC / Canvas': T.canvas,
      'TCC / Surface': T.surface,
      'TCC / Blue': T.blue,
      'TCC / Gold': T.gold,
      'TCC / Text': T.white,
      'TCC / Text muted': T.ink3,
    };
    for (const [name, value] of Object.entries(paints)) {
      const s = figma.createPaintStyle();
      s.name = name;
      s.paints = [solid(value)];
      state.styles[name] = s;
    }
    const texts = [
      ['TCC / Display', 'display', 96, 96, -3],
      ['TCC / H1', 'display', 44, 104, -2],
      ['TCC / H2', 'display', 28, 110, -1],
      ['TCC / H3', 'semibold', 18, 140, 0],
      ['TCC / Body', 'body', 15, 160, 0],
      ['TCC / Body small', 'body', 13, 155, 0],
      ['TCC / Eyebrow', 'bold', 11, 140, 16],
    ];
    for (const [name, role, size, lh, ls] of texts) {
      const s = figma.createTextStyle();
      s.name = name;
      s.fontName = fontFor(role);
      s.fontSize = size;
      s.lineHeight = { unit: 'PERCENT', value: lh };
      s.letterSpacing = { unit: 'PERCENT', value: ls };
      state.styles[name] = s;
    }
    const effects = [
      ['TCC / Card lift', { type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.55 }, offset: { x: 0, y: 18 }, radius: 44, spread: 0, visible: true, blendMode: 'NORMAL' }],
      ['TCC / Gold glow', { type: 'DROP_SHADOW', color: { r: 0.81, g: 0.66, b: 0.2, a: 0.28 }, offset: { x: 0, y: 0 }, radius: 24, spread: 0, visible: true, blendMode: 'NORMAL' }],
    ];
    for (const [name, effect] of effects) {
      const s = figma.createEffectStyle();
      s.name = name;
      s.effects = [effect];
      state.styles[name] = s;
    }
    log('Paint, text and effect styles created');
  } catch (e) {
    log('Styles skipped: ' + e.message);
  }
}

/* ── pages ─────────────────────────────────────────────────────────────── */
function createPage(name) {
  let page = figma.root.children.find((p) => p.name === name);
  if (!page) page = figma.createPage();
  page.name = name;
  try {
    figma.currentPage = page;
  } catch (e) {}
  page.children.slice().forEach((c) => c.remove());
  try {
    page.backgrounds = [solid('#060606')];
  } catch (e) {}
  state.pages[name] = page;
  return page;
}

function board(page, title, subtitle, opts = {}) {
  const b = stack(page, {
    name: title,
    w: opts.w || 1600,
    pad: [56, 64, 56, 64],
    gap: opts.gap == null ? 34 : opts.gap,
    fill: opts.fill || T.canvas,
  });
  b.x = opts.x || 0;
  b.y = opts.y || 0;
  const head = stack(b, { w: (opts.w || 1600) - 128, gap: 8 });
  eyebrow(head, opts.kicker || 'TCC Design System', T.gold);
  heading(head, title, { size: opts.titleSize || 52, w: (opts.w || 1600) - 128 });
  if (subtitle) body(head, subtitle, { w: Math.min(1000, (opts.w || 1600) - 128), size: 16, color: T.ink3 });
  return b;
}

function coverPage() {
  const page = createPage('00 · Cover & Principles');
  const b = board(
    page,
    'One system for the whole company.',
    'The complete TCC design system: foundations, shell, components, every template, every programme, and the connected-dot journeys that link them. Built from the live site output so design and production share one source of truth.',
    { kicker: 'The Coding Company · Figma system · v1.0', titleSize: 78, gap: 28 }
  );
  b.resize(1600, 10);
  try {
    b.primaryAxisSizingMode = 'AUTO';
  } catch (e) {}
  const metaRow = stack(b, { name: 'Meta', row: true, w: 1472, gap: 14, wrap: true, gapY: 12 });
  [
    ['Pages', '18 system + route families'],
    ['Routes', DATA.routeCount + ' site pages'],
    ['Certifications', DATA.certCards.length + ' published cards'],
    ['Categories', DATA.categories.length + ' category frames'],
    ['Accent', 'TCC blue + CERT+ gold'],
    ['Type', 'Newsreader + Gilroy'],
  ].forEach(([k, v]) => {
    const c = stack(metaRow, { w: 228, gap: 5, pad: [14, 16, 14, 16], radius: 12, fill: T.surface, stroke: T.line });
    caption(c, k, { color: T.ink4 });
    txt(c, v, { role: 'semibold', size: 14, color: T.white, w: 196 });
  });

  heading(b, 'Design principles', { size: 34 });
  const grid = stack(b, { name: 'Principles', w: 1472, row: true, gap: 16, wrap: true, gapY: 16 });
  [
    ['01', 'Proof over promise', 'Every claim has a number, a source or a boundary. The UI makes the evidence the hero.'],
    ['02', 'Editorial, not corporate', 'Serif display, generous measure, restrained gold. Quiet confidence instead of loud gradients.'],
    ['03', 'One shell everywhere', 'The same 200px rail, mobile header and bottom nav across every page family, CERT+ included.'],
    ['04', 'Motion that connects', 'Dots, lines and shared-element transitions show where you are and where a card will take you.'],
    ['05', 'Accessible by default', 'AA contrast, 44px targets, visible focus, reduced-motion parity and keyboard paths for every interaction.'],
    ['06', 'Dual accent, one system', 'TCC blue for learning and action; CERT+ gold for credentials. They never compete in one component.'],
  ].forEach(([n, t, d]) => {
    const c = stack(grid, { w: 476, gap: 8, pad: [20, 20, 20, 20], radius: 16, fill: T.surface, stroke: T.line });
    txt(c, n, { role: 'display', size: 26, color: T.gold, lh: 100 });
    txt(c, t, { role: 'display', size: 24, color: T.white, lh: 110 });
    body(c, d, { w: 436, size: 13, color: T.ink3 });
  });

  heading(b, 'File map', { size: 34 });
  const map = stack(b, { name: 'File map', w: 1472, row: true, gap: 12, wrap: true, gapY: 10 });
  [
    '00 Cover & Principles',
    '01 Foundations',
    '02 Motion & Journey Map',
    '03 Shell & Navigation',
    '04 Components',
    '05 Homepage',
    '06 CERT+ Hub',
    '07 Catalogue & Category',
    '08 Credential Detail',
    '09 Industry Pages',
    '10 Prep+',
    '11 Roadmaps & Domains',
    '12 Guides & Articles',
    '13 Verify, Standards & Legal',
    '14 Business, Partners & Careers',
    '15 Diagnostic & Utility',
    '16 Prototype Flows',
    '17 Responsive Boards',
    'Routes · family pages',
    'Cards · all programmes',
  ].forEach((n) => {
    const c = stack(map, { w: 236, pad: [10, 12, 10, 12], radius: 9, fill: T.surface2, stroke: T.lineSoft });
    txt(c, n, { role: 'medium', size: 11.5, color: T.ink2, w: 212 });
  });
  return b;
}

/* ── foundations page ──────────────────────────────────────────────────── */
function swatchRow(parent, title, items) {
  const block = stack(parent, { name: title, w: 1472, gap: 12 });
  eyebrow(block, title, T.gold);
  const row = stack(block, { w: 1472, row: true, gap: 10, wrap: true, gapY: 10 });
  items.forEach(([name, value, note]) => {
    const c = stack(row, { w: 176, gap: 8, pad: [10, 10, 10, 10], radius: 10, fill: T.surface, stroke: T.line });
    const chipBox = stack(c, { w: 156, h: 54, radius: 7, fill: value, stroke: T.lineSoft });
    caption(c, name, { color: T.white, size: 11.5 });
    caption(c, note || value, { color: T.ink4, size: 10.5 });
  });
  return block;
}

function foundationsPage() {
  const page = createPage('01 · Foundations');
  const b = board(
    page,
    'Foundations',
    'One colour system, one type system, one spacing and motion scale. TCC blue carries learning and action; CERT+ gold carries credentials. Every page uses these tokens.',
    { kicker: '01 · Foundations', titleSize: 64 }
  );

  swatchRow(b, 'Core surfaces', [
    ['Canvas', T.canvas, 'Page background'],
    ['Surface', T.surface, 'Cards'],
    ['Surface 2', T.surface2, 'Raised / inputs'],
    ['Surface 3', T.surface3, 'Hover / menus'],
    ['Line', T.line, 'Hairline'],
    ['Line strong', T.lineStrong, 'Focus / strong'],
  ]);
  swatchRow(b, 'Ink', [
    ['Ink', T.white, 'Primary text'],
    ['Ink 2', T.ink2, 'Body'],
    ['Ink 3', T.ink3, 'Secondary'],
    ['Ink 4', T.ink4, 'Metadata'],
  ]);
  swatchRow(b, 'Accents', [
    ['TCC blue', T.blue, 'Primary action'],
    ['Blue text', T.blueText, 'Links on black'],
    ['CERT+ gold', T.gold, 'Credential accent'],
    ['Gold light', T.goldLight, 'Hover'],
    ['Gold tint', T.goldTint, 'Gold surface'],
    ['Green', T.green, 'Pass / verified'],
    ['Red', T.red, 'Error / do not claim'],
  ]);

  const typeBlock = stack(b, { name: 'Typography', w: 1472, gap: 14 });
  eyebrow(typeBlock, 'Typography', T.gold);
  const specimens = [
    ['Display / 96 · Newsreader', 'Your Unfair Advantage.', 84, 'display', T.white, 96, -3],
    ['H1 / 56 · Newsreader', 'Prove yours with a real credential.', 54, 'display', T.white, 104, -2],
    ['H2 / 36 · Newsreader', 'Four levels. One standard of proof.', 36, 'display', T.white, 110, -1.5],
    ['H3 / 20 · Gilroy SemiBold', 'What is assessed, how, and what evidence you leave with.', 20, 'semibold', T.white, 140, 0],
    ['Body / 16 · Gilroy', 'TCC CERT+ maps 70+ role-based AI certifications across 32 industries and four levels. Every credential is designed to be verified.', 16, 'body', T.ink2, 160, 0],
    ['Eyebrow / 11 · Gilroy Bold', 'CERT+ · ROLE-BASED CERTIFICATION', 11, 'bold', T.gold, 140, 16],
  ];
  specimens.forEach(([label, sample, size, role, color, lh, ls]) => {
    const row = stack(typeBlock, { name: label, w: 1472, row: true, gap: 24, pad: [14, 0, 14, 0], align: 'CENTER' });
    caption(row, label, { w: 250, color: T.ink4, size: 11 });
    txt(row, sample, { role, size, color, lh, ls, w: 1160 });
  });
  caption(typeBlock, 'Display: Newsreader (local / Google). UI and body: Gilroy, fallback Inter. Serif italic is reserved for one emphasis per heading.', { color: T.ink4, size: 12 });

  const scale = stack(b, { name: 'Spacing & radius', w: 1472, gap: 12 });
  eyebrow(scale, 'Spacing · radius · elevation', T.gold);
  const scaleRow = stack(scale, { row: true, w: 1472, gap: 8, wrap: true, gapY: 8, align: 'CENTER' });
  [4, 8, 12, 16, 24, 32, 48, 64, 96].forEach((n) => {
    const c = stack(scaleRow, { name: 'Space ' + n, w: 132, gap: 6, pad: [8, 8, 8, 8], radius: 8, fill: T.surface, stroke: T.lineSoft });
    rect(c, { w: Math.min(n, 116), h: 4, fill: T.gold, radius: 2 });
    caption(c, n + ' px', { color: T.ink3, size: 10.5 });
  });
  const radii = stack(scale, { row: true, w: 1472, gap: 10 });
  [['Chip', 8], ['Nav', 11], ['Card sm', 14], ['Card', 18], ['Pill', 999]].forEach(([n, r]) => {
    const c = stack(radii, { w: 190, gap: 8, pad: [12, 12, 12, 12], radius: 10, fill: T.surface, stroke: T.line });
    rect(c, { w: 166, h: 40, fill: T.surface3, radius: r === 999 ? 20 : r, stroke: T.line });
    caption(c, n + ' · ' + r, { color: T.ink3, size: 11 });
  });

  const motion = stack(b, { name: 'Motion', w: 1472, gap: 12 });
  eyebrow(motion, 'Motion tokens', T.gold);
  const table = stack(motion, { w: 1472, gap: 0, stroke: T.line, radius: 12, clip: true });
  const head = stack(table, { row: true, w: 1470, pad: [10, 14, 10, 14], fill: T.surface2 });
  [['Token', 200], ['Duration', 160], ['Easing', 520], ['Where it is used', 580]].forEach(([n, w]) => caption(head, n, { w, color: T.ink3, size: 11 }));
  MOTION.forEach((m) => {
    const r = stack(table, { row: true, w: 1470, pad: [10, 14, 10, 14], stroke: T.lineSoft });
    caption(r, m.name, { w: 200, color: T.white, size: 11.5 });
    caption(r, m.value, { w: 160, color: T.goldText, size: 11.5 });
    caption(r, m.ease, { w: 520, color: T.ink3, size: 10.5 });
    caption(r, m.use, { w: 580, color: T.ink3, size: 11 });
  });
  caption(motion, 'All motion collapses to 0ms under prefers-reduced-motion. No scroll-jacking: the connected-dot rail tracks scroll, it never blocks it.', { color: T.ink4, size: 12 });

  const a11y = stack(b, { name: 'Accessibility', w: 1472, gap: 10 });
  eyebrow(a11y, 'Accessibility rules', T.gold);
  const rules = stack(a11y, { row: true, w: 1472, gap: 12, wrap: true, gapY: 12 });
  [
    ['Contrast', 'Body ≥ 4.5:1; large text ≥ 3:1. Gold on black passes at display sizes; never use gold for body text.'],
    ['Focus', '2px gold ring + 2px offset on dark; 2px blue ring on gold surfaces. Never remove the outline.'],
    ['Targets', '44 × 44 px minimum for every control; 8px spacing between adjacent targets.'],
    ['Keyboard', 'Tabs, accordions, carousels and dialogs are operable with Tab / arrows / Esc; focus is trapped only in modals.'],
    ['Motion', 'Reduced-motion mode swaps transforms for opacity and stops marquees.'],
    ['Language', 'Sentence case, second person, no invented numbers. Boundary statements sit next to the claim.'],
  ].forEach(([t, d]) => {
    const c = stack(rules, { w: 478, gap: 6, pad: [16, 16, 16, 16], radius: 12, fill: T.surface, stroke: T.line });
    txt(c, t, { role: 'semibold', size: 14, color: T.white });
    body(c, d, { w: 446, size: 12.5, color: T.ink3 });
  });

  return b;
}

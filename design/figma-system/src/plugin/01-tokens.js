/* ============================================================================
 * TCC Design System Builder — Figma plugin, part 01: tokens + primitives
 * DATA is injected by build.mjs. No network access.
 * ========================================================================== */

const T = {
  canvas: '#000000',
  ink: '#050505',
  surface: '#0A0A0A',
  surface2: '#101010',
  surface3: '#161616',
  white: '#FFFFFF',
  ink2: 'rgba(255,255,255,0.72)',
  ink3: 'rgba(255,255,255,0.55)',
  ink4: 'rgba(255,255,255,0.38)',
  line: 'rgba(255,255,255,0.12)',
  lineSoft: 'rgba(255,255,255,0.08)',
  lineStrong: 'rgba(255,255,255,0.32)',
  blue: '#0057DE',
  blueBright: '#2F7BFF',
  blueText: '#9CC4FF',
  blueSoft: 'rgba(0,87,222,0.16)',
  gold: '#CFA935',
  goldLight: '#E3C25C',
  goldDeep: '#BA982F',
  goldText: '#E7C766',
  goldTint: '#16130A',
  goldSoft: 'rgba(207,169,53,0.14)',
  green: '#4ADE80',
  greenSoft: 'rgba(74,222,128,0.14)',
  red: '#F87171',
  redSoft: 'rgba(248,113,113,0.14)',
};

const MOTION = [
  { name: 'instant', value: '0ms', ease: 'linear', use: 'Colour swap, focus ring' },
  { name: 'fast', value: '150ms', ease: 'ease-out', use: 'Chips, links, icon nudges' },
  { name: 'base', value: '300ms', ease: 'cubic-bezier(.22,.61,.36,1)', use: 'Cards, tabs, accordions' },
  { name: 'slow', value: '500ms', ease: 'cubic-bezier(.22,.61,.36,1)', use: 'Shared-element card → detail' },
  { name: 'spring', value: '620ms', ease: 'cubic-bezier(.34,1.56,.64,1)', use: 'Dot rail, journey nodes' },
  { name: 'ambient', value: '12s', ease: 'linear', use: 'Partner marquee, aurora drift' },
];

const state = {
  pages: {},
  comps: {},
  frames: {},
  routeFrames: {},
  compFrames: {},
  journeyNodes: {},
  cardsBuilt: 0,
  pendingLinks: [],
  opts: {},
  links: true,
  fonts: {},
  vars: {},
  styles: {},
  counts: { components: 0, routeFrames: 0, cards: 0, screens: 0, links: 0 },
};

const post = (msg) => {
  try {
    figma.ui.postMessage(msg);
  } catch (e) {}
};
const progress = (pct, label) => post({ type: 'progress', pct, label });
const log = (line) => post({ type: 'log', line });
const tick = () => new Promise((r) => setTimeout(r, 0));

/* ── colour + paint ─────────────────────────────────────────────────────── */
function parseColor(input) {
  if (Array.isArray(input)) return { r: input[0], g: input[1], b: input[2], a: input[3] == null ? 1 : input[3] };
  if (typeof input !== 'string') return { r: 0, g: 0, b: 0, a: 1 };
  const s = input.trim();
  if (s.startsWith('#')) {
    let h = s.slice(1);
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16);
    return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255, a: 1 };
  }
  const m = /rgba?\(([^)]+)\)/i.exec(s);
  if (m) {
    const p = m[1].split(',').map((x) => parseFloat(x.trim()));
    return { r: p[0] / 255, g: p[1] / 255, b: p[2] / 255, a: p[3] == null ? 1 : p[3] };
  }
  return { r: 0, g: 0, b: 0, a: 1 };
}
function solid(color, opacity = 1) {
  const c = parseColor(color);
  return { type: 'SOLID', color: { r: c.r, g: c.g, b: c.b }, opacity: c.a * opacity };
}
function gradient(a, b, angle = 'vertical') {
  const ca = parseColor(a);
  const cb = parseColor(b);
  return {
    type: 'GRADIENT_LINEAR',
    gradientTransform: angle === 'horizontal' ? [[1, 0, 0], [0, 1, 0]] : [[0, 1, 0], [-1, 0, 1]],
    gradientStops: [
      { position: 0, color: { r: ca.r, g: ca.g, b: ca.b, a: ca.a } },
      { position: 1, color: { r: cb.r, g: cb.g, b: cb.b, a: cb.a } },
    ],
  };
}

/* ── auto-layout primitive ─────────────────────────────────────────────── */
/**
 * stack(parent, opts)
 *   row / dir: 'HORIZONTAL' | 'VERTICAL'
 *   w, h, fill, stroke, radius, pad (number or [t,r,b,l]), gap,
 *   align (counter axis), justify (primary axis), wrap, clip, name
 */
function stack(parent, opts = {}) {
  const f = opts.component ? figma.createComponent() : figma.createFrame();
  f.name = opts.name || 'Frame';
  f.fills = opts.fill ? [solid(opts.fill)] : [];
  if (opts.stroke) {
    f.strokes = [solid(opts.stroke)];
    f.strokeWeight = opts.strokeWeight || 1;
    f.strokeAlign = 'INSIDE';
  }
  if (opts.radius != null) f.cornerRadius = opts.radius;
  if (opts.clip) f.clipsContent = true;
  if (opts.effect) {
    try {
      f.effects = [opts.effect];
    } catch (e) {}
  }
  const dir = opts.row ? 'HORIZONTAL' : opts.dir || 'VERTICAL';
  f.layoutMode = dir;
  f.itemSpacing = opts.gap == null ? 0 : opts.gap;
  const pad = opts.pad == null ? 0 : opts.pad;
  const p = Array.isArray(pad) ? pad : [pad, pad, pad, pad];
  f.paddingTop = p[0] || 0;
  f.paddingRight = p[1] || 0;
  f.paddingBottom = p[2] || 0;
  f.paddingLeft = p[3] || 0;
  f.primaryAxisAlignItems = opts.justify || 'MIN';
  f.counterAxisAlignItems = opts.align || 'MIN';
  if (opts.wrap) {
    f.layoutWrap = 'WRAP';
    f.counterAxisSpacing = opts.gapY == null ? (opts.gap == null ? 0 : opts.gap) : opts.gapY;
  }
  let defaultW = 1440;
  if (dir === 'VERTICAL' && parent) {
    const pw = parent.width || 0;
    const padX = (parent.paddingLeft || 0) + (parent.paddingRight || 0);
    defaultW = parent.layoutMode === 'VERTICAL' && pw > 40 ? Math.max(40, pw - padX) : pw > 0 && pw < 420 ? Math.max(40, pw - padX) : 300;
  }
  const w = opts.w == null ? (dir === 'HORIZONTAL' ? 100 : defaultW) : opts.w;
  if (opts.h != null) {
    f.primaryAxisSizingMode = 'FIXED';
    f.counterAxisSizingMode = 'FIXED';
    f.resize(w, opts.h);
  } else if (dir === 'HORIZONTAL') {
    f.primaryAxisSizingMode = 'FIXED';
    f.counterAxisSizingMode = 'AUTO';
    f.resize(w, 10);
  } else {
    f.primaryAxisSizingMode = 'AUTO';
    f.counterAxisSizingMode = 'FIXED';
    f.resize(w, 10);
  }
  if (parent) parent.appendChild(f);
  return f;
}

function autoHug(parent, opts = {}) {
  const f = stack(parent, { ...opts, w: opts.w || 100 });
  f.primaryAxisSizingMode = 'AUTO';
  f.counterAxisSizingMode = 'AUTO';
  return f;
}

function rect(parent, opts = {}) {
  const r = figma.createRectangle();
  r.name = opts.name || 'Shape';
  r.resize(opts.w || 100, opts.h || 100);
  r.fills = opts.fill ? [typeof opts.fill === 'object' ? opts.fill : solid(opts.fill, opts.opacity)] : [];
  if (opts.stroke) {
    r.strokes = [solid(opts.stroke)];
    r.strokeWeight = opts.strokeWeight || 1;
  }
  if (opts.radius != null) r.cornerRadius = opts.radius;
  if (parent) parent.appendChild(r);
  return r;
}

function ellipse(parent, opts = {}) {
  const e = figma.createEllipse();
  e.name = opts.name || 'Ellipse';
  e.resize(opts.w || 12, opts.h || opts.w || 12);
  e.fills = opts.fill ? [solid(opts.fill, opts.opacity)] : [];
  if (opts.stroke) {
    e.strokes = [solid(opts.stroke)];
    e.strokeWeight = opts.strokeWeight || 1;
  }
  if (parent) parent.appendChild(e);
  return e;
}

function line(parent, opts = {}) {
  const l = figma.createLine();
  l.name = opts.name || 'Divider';
  l.resize(opts.w || 100, 0);
  l.strokes = [solid(opts.color || T.line)];
  l.strokeWeight = opts.weight || 1;
  if (parent) parent.appendChild(l);
  return l;
}

/* ── text ──────────────────────────────────────────────────────────────── */
function fontFor(key) {
  const f = state.fonts;
  return f[key] || f.body || { family: 'Inter', style: 'Regular' };
}

function txt(parent, characters, opts = {}) {
  const t = figma.createText();
  t.name = opts.name || 'Text';
  t.fontName = opts.font || fontFor(opts.role || 'body');
  t.fontSize = opts.size == null ? 15 : opts.size;
  t.fills = [solid(opts.color || T.white, opts.opacity == null ? 1 : opts.opacity)];
  if (opts.lh != null) t.lineHeight = { unit: 'PERCENT', value: opts.lh };
  if (opts.ls != null) t.letterSpacing = { unit: 'PERCENT', value: opts.ls };
  if (opts.align) t.textAlignHorizontal = opts.align;
  if (opts.upper) t.textCase = 'UPPER';
  if (opts.italic) t.fontName = fontFor('displayItalic');
  t.characters = String(characters == null ? '' : characters);
  if (opts.w != null) {
    t.textAutoResize = 'HEIGHT';
    t.resize(opts.w, 10);
  } else {
    t.textAutoResize = 'WIDTH_AND_HEIGHT';
  }
  if (parent) parent.appendChild(t);
  return t;
}

const eyebrow = (parent, label, color = T.gold, opts = {}) =>
  txt(parent, label, { name: 'Eyebrow', role: 'bold', size: 11, color, ls: 16, upper: true, w: opts.w, ...opts });

const heading = (parent, label, opts = {}) =>
  txt(parent, label, {
    name: opts.name || 'Heading',
    role: 'display',
    size: opts.size || 40,
    color: opts.color || T.white,
    lh: opts.lh || 102,
    ls: opts.ls == null ? -2 : opts.ls,
    w: opts.w,
    ...opts,
  });

const body = (parent, label, opts = {}) =>
  txt(parent, label, {
    name: opts.name || 'Body',
    role: 'body',
    size: opts.size || 15,
    color: opts.color || T.ink2,
    lh: opts.lh || 155,
    w: opts.w,
    ...opts,
  });

const caption = (parent, label, opts = {}) =>
  txt(parent, label, {
    name: opts.name || 'Caption',
    role: 'medium',
    size: opts.size || 12,
    color: opts.color || T.ink3,
    lh: 145,
    w: opts.w,
    ...opts,
  });

/* ── small composites ──────────────────────────────────────────────────── */
function chip(parent, label, opts = {}) {
  const c = stack(parent, {
    name: opts.name || 'Chip',
    row: true,
    w: opts.w,
    gap: 6,
    pad: [5, 10, 5, 10],
    radius: 999,
    fill: opts.fill || T.surface2,
    stroke: opts.stroke || T.line,
    align: 'CENTER',
  });
  if (opts.dot) ellipse(c, { w: 6, h: 6, fill: opts.dotColor || T.gold });
  txt(c, label, {
    name: 'Label',
    role: 'semibold',
    size: 11,
    color: opts.color || T.ink2,
    ls: 6,
    upper: opts.upper !== false,
  });
  return c;
}

function levelChip(parent, level) {
  const tone = {
    Foundation: { fill: 'rgba(156,196,255,0.12)', color: T.blueText, dot: T.blueBright },
    Practitioner: { fill: 'rgba(74,222,128,0.12)', color: '#A7F3C5', dot: T.green },
    Strategist: { fill: 'rgba(207,169,53,0.14)', color: T.goldText, dot: T.gold },
    Executive: { fill: 'rgba(255,255,255,0.08)', color: T.white, dot: T.white },
  }[level] || { fill: T.surface2, color: T.ink2, dot: T.ink3 };
  return chip(parent, level, { fill: tone.fill, stroke: 'transparent', color: tone.color, dot: true, dotColor: tone.dot });
}

function divider(parent, w) {
  return line(parent, { w, color: T.line });
}

function sectionTitle(parent, kicker, title, sub, w = 1120) {
  const block = stack(parent, { name: 'Section header', w, gap: 10 });
  if (kicker) eyebrow(block, kicker, T.gold);
  heading(block, title, { size: 40, w });
  if (sub) body(block, sub, { w: Math.min(w, 820), color: T.ink3, size: 16 });
  return block;
}

/* ── icons: tiny native paths, no icon-font dependency ─────────────────── */
function icon(parent, kind = 'arrow', opts = {}) {
  const size = opts.size || 16;
  const color = opts.color || T.ink2;
  const f = stack(parent, { name: 'Icon', w: size, h: size, align: 'CENTER', justify: 'CENTER' });
  if (kind === 'dot') {
    ellipse(f, { w: size * 0.45, h: size * 0.45, fill: color });
    return f;
  }
  const svg = figma.createNodeFromSvg(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">` +
      (kind === 'arrow'
        ? '<path d="M5 12h14M13 6l6 6-6 6"/>'
        : kind === 'check'
        ? '<path d="M5 12.5 10 17l9-10"/>'
        : kind === 'search'
        ? '<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/>'
        : kind === 'play'
        ? '<path d="M9 7l8 5-8 5V7z"/>'
        : '<path d="M5 12h14M13 6l6 6-6 6"/>') +
      '</svg>'
  );
  svg.name = 'Icon path';
  f.appendChild(svg);
  svg.x = 0;
  svg.y = 0;
  return f;
}

function button(parent, label, opts = {}) {
  const kind = opts.kind || 'primary';
  const fill = kind === 'gold' ? T.gold : kind === 'primary' ? T.blue : kind === 'ghost' ? null : null;
  const color = kind === 'gold' ? T.ink : kind === 'primary' ? T.white : kind === 'link' ? T.goldText : T.white;
  const b = stack(parent, {
    name: opts.name || 'Button / ' + kind,
    row: true,
    gap: 8,
    pad: kind === 'link' ? [0, 0, 0, 0] : [12, 20, 12, 20],
    radius: 999,
    fill,
    stroke: kind === 'ghost' ? T.lineStrong : null,
    align: 'CENTER',
  });
  txt(b, label, { name: 'Label', role: 'bold', size: 13, color });
  if (opts.arrow) txt(b, '→', { name: 'Arrow', role: 'bold', size: 14, color });
  return b;
}

function stat(parent, value, label, opts = {}) {
  const s = stack(parent, {
    name: 'Stat',
    w: opts.w || 200,
    gap: 4,
    pad: [18, 18, 18, 18],
    radius: 14,
    fill: opts.fill || T.surface,
    stroke: T.line,
  });
  txt(s, value, { role: 'display', size: opts.size || 40, color: opts.color || T.white, lh: 100, ls: -3 });
  txt(s, label, { role: 'medium', size: 12, color: T.ink3, ls: 4, upper: true, w: (opts.w || 200) - 36 });
  return s;
}

function dotRail(parent, steps, active = 0, opts = {}) {
  const rail = stack(parent, { name: 'Connected dot rail', w: 210, gap: 0, pad: [10, 0, 10, 0] });
  steps.forEach((step, i) => {
    const row = stack(rail, { name: 'Dot ' + (i + 1), row: true, w: 210, gap: 12, align: 'CENTER', pad: [7, 0, 7, 0] });
    const dotWrap = stack(row, { w: 22, h: 22, align: 'CENTER', justify: 'CENTER' });
    if (i <= active) ellipse(dotWrap, { w: i === active ? 10 : 7, h: i === active ? 10 : 7, fill: i === active ? T.gold : T.goldDeep });
    else ellipse(dotWrap, { w: 7, h: 7, fill: null, stroke: T.lineStrong, strokeWeight: 1 });
    if (i < steps.length - 1) {
      const ln = line(row, { w: 1, color: i < active ? T.goldDeep : T.line });
      ln.resize(1, 18);
      ln.layoutPositioning = 'ABSOLUTE';
      ln.x = 10;
      ln.y = 18;
    }
    txt(row, step, { role: i === active ? 'semibold' : 'body', size: 12, color: i === active ? T.white : T.ink4, w: 168 });
  });
  return rail;
}

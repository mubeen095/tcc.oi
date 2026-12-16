import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GILROY_DIR = path.join(__dirname, 'fonts');
const SERIF_DIR = path.join(__dirname, 'fonts');

const OUT = __dirname;
const C = {
  black: '#000000',
  white: '#ffffff',
  blue: '#0057de',
  blueLight: '#7fb4ff',
  gold: '#CFA935',
  goldDeep: '#D9B84A',
  goldLight: '#F1D98E',
};

/* ── Fonts ────────────────────────────────────────────────────────────── */

const FONT_META = {
  gilroyLight: { family: 'Gilroy', weight: 300, file: path.join(GILROY_DIR, 'Gilroy-Light.ttf') },
  gilroyRegular: { family: 'Gilroy', weight: 400, file: path.join(GILROY_DIR, 'Gilroy-Regular.ttf') },
  gilroyMedium: { family: 'Gilroy', weight: 500, file: path.join(GILROY_DIR, 'Gilroy-Medium.ttf') },
  gilroySemiBold: { family: 'Gilroy', weight: 600, file: path.join(GILROY_DIR, 'Gilroy-SemiBold.ttf') },
  gilroyBold: { family: 'Gilroy', weight: 700, file: path.join(GILROY_DIR, 'Gilroy-Bold.ttf') },
  gilroyExtraBold: { family: 'Gilroy', weight: 800, file: path.join(GILROY_DIR, 'Gilroy-ExtraBold.ttf') },
  serif: { family: 'Instrument Serif', weight: 400, file: path.join(SERIF_DIR, 'InstrumentSerif-Regular.ttf') },
  serifItalic: { family: 'Instrument Serif', weight: 400, style: 'italic', file: path.join(SERIF_DIR, 'InstrumentSerif-Italic.ttf') },
};

const fonts = {};
for (const [key, meta] of Object.entries(FONT_META)) {
  const buf = fs.readFileSync(meta.file);
  fonts[key] = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}

const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const f = (n) => {
  const r = Math.round(n * 100) / 100;
  return Object.is(r, -0) ? '0' : String(r);
};

function measure(text, fontKey, size, letterSpacing = 0) {
  const font = fonts[fontKey];
  const base = font.getAdvanceWidth(text, size, { kerning: true });
  return base + letterSpacing * Math.max(0, [...text].length - 1);
}

function fitSize(text, fontKey, maxWidth, desired, tracking = 0) {
  const widthAtDesired = measure(text, fontKey, desired, desired * tracking);
  if (widthAtDesired <= maxWidth) return desired;
  // Advance width scales linearly with size; solve for the size that fits.
  const unitWidth = measure(text, fontKey, 1, tracking);
  return Math.floor(maxWidth / unitWidth);
}

function textToPath(text, fontKey, size, x, y, { anchor = 'start', tracking = 0, fill = '#ffffff', fillOpacity = 1 } = {}) {
  const font = fonts[fontKey];
  const ls = size * tracking;
  const glyphs = font.stringToGlyphs(text);
  const width = measure(text, fontKey, size, ls);
  let cursor = x - (anchor === 'middle' ? width / 2 : anchor === 'end' ? width : 0);
  const scale = size / font.unitsPerEm;
  const ds = [];
  for (let i = 0; i < glyphs.length; i++) {
    const g = glyphs[i];
    const p = g.getPath(cursor, y, size);
    if (p.commands.length) ds.push(p.toPathData(2));
    cursor += g.advanceWidth * scale;
    if (i < glyphs.length - 1) {
      cursor += ls;
      if (typeof font.getKerningValue === 'function') {
        cursor += font.getKerningValue(g, glyphs[i + 1]) * scale;
      }
    }
  }
  const op = fillOpacity === 1 ? '' : ` fill-opacity="${f(fillOpacity)}"`;
  return `<path d="${ds.join(' ')}" fill="${fill}"${op}/>`;
}

/* ── Icons (24×24 line icons) ─────────────────────────────────────────── */

const ICONS = {
  sparkles: [
    'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z',
    'M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z',
    'M5 3l.6 1.4L7 5l-1.4.6L5 7l-.6-1.4L3 5l1.4-.6L5 3Z',
  ],
  terminal: [
    'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z',
    'm7 9 3 3-3 3',
    'M13 15h4',
  ],
  globe: [
    'M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20Z',
    'M2 12h20',
    'M12 2c3 3.2 4.5 6.5 4.5 10S15 18.8 12 22c-3-3.2-4.5-6.5-4.5-10S9 6.2 12 2Z',
  ],
  shield: [
    'M12 2 4 5v6c0 5 3.4 8.6 8 11 4.6-2.4 8-6 8-11V5l-8-3Z',
    'm8.5 12 2.3 2.3 4.7-4.8',
  ],
  map: [
    'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z',
    'M9 4v14',
    'M15 6v14',
  ],
  bolt: ['M13 2 3 14h9l-1 8 10-12h-9l1-8Z'],
  medal: [
    'M8 3h8l2 6-6 3-6-3 2-6Z',
    'M12 12a5 5 0 1 0 0 10a5 5 0 1 0 0-10Z',
  ],
  layers: [
    'm12 2 10 5-10 5L2 7l10-5Z',
    'm2 12 10 5 10-5',
    'm2 17 10 5 10-5',
  ],
  target: [
    'M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20Z',
    'M12 6a6 6 0 1 0 0 12a6 6 0 1 0 0-12Z',
    'M12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4Z',
  ],
  compass: [
    'M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20Z',
    'm16 8-2.4 5.6L8 16l2.4-5.6L16 8Z',
  ],
  crown: [
    'm2 4 3 12h14l3-12-6 7-4-7-4 7-6-7Z',
    'M5 20h14',
  ],
  briefcase: [
    'M4 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z',
    'M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2',
    'M2 12h20',
  ],
  chart: [
    'M4 20V10',
    'M10 20V4',
    'M16 20v-7',
    'M22 20H2',
  ],
  checkCircle: [
    'M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20Z',
    'm8 12 2.7 2.7L16.5 9',
  ],
  quote: [
    'M9 7H5a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h2v1a3 3 0 0 1-3 3',
    'M19 7h-4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h2v1a3 3 0 0 1-3 3',
  ],
  route: [
    'M6 4a2 2 0 1 0 0 4a2 2 0 1 0 0-4Z',
    'M18 16a2 2 0 1 0 0 4a2 2 0 1 0 0-4Z',
    'M8 6h6a4 4 0 0 1 0 8h-4a4 4 0 0 0 0 8h4',
  ],
};

/* ── Renderer ─────────────────────────────────────────────────────────── */

class Renderer {
  constructor(mode, w, h) {
    this.mode = mode;
    this.w = w;
    this.h = h;
    this.defs = [];
    this.parts = [];
  }
  def(s) { this.defs.push(s); }
  raw(s) { this.parts.push(s); }
  rect(x, y, w, h, { fill = 'none', fillOpacity = 1, stroke = null, strokeOpacity = 1, strokeWidth = 1, rx = 0 } = {}) {
    const attrs = [
      `x="${f(x)}"`, `y="${f(y)}"`, `width="${f(w)}"`, `height="${f(h)}"`,
      `fill="${fill}"`, fillOpacity !== 1 ? `fill-opacity="${f(fillOpacity)}"` : '',
      rx ? `rx="${f(rx)}"` : '',
      stroke ? `stroke="${stroke}" stroke-opacity="${f(strokeOpacity)}" stroke-width="${f(strokeWidth)}"` : '',
    ].filter(Boolean).join(' ');
    this.raw(`<rect ${attrs}/>`);
  }
  line(x1, y1, x2, y2, { stroke = '#ffffff', strokeOpacity = 1, strokeWidth = 1 } = {}) {
    this.raw(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${stroke}" stroke-opacity="${f(strokeOpacity)}" stroke-width="${f(strokeWidth)}"/>`);
  }
  circle(cx, cy, r, { fill = 'none', fillOpacity = 1, stroke = null, strokeOpacity = 1, strokeWidth = 1 } = {}) {
    const attrs = [
      `cx="${f(cx)}"`, `cy="${f(cy)}"`, `r="${f(r)}"`,
      `fill="${fill}"`, fillOpacity !== 1 ? `fill-opacity="${f(fillOpacity)}"` : '',
      stroke ? `stroke="${stroke}" stroke-opacity="${f(strokeOpacity)}" stroke-width="${f(strokeWidth)}"` : '',
    ].filter(Boolean).join(' ');
    this.raw(`<circle ${attrs}/>`);
  }
  path(d, { fill = 'none', fillOpacity = 1, stroke = null, strokeOpacity = 1, strokeWidth = 1, cap = 'round', join = 'round' } = {}) {
    const attrs = [
      `d="${d}"`, `fill="${fill}"`, fillOpacity !== 1 ? `fill-opacity="${f(fillOpacity)}"` : '',
      stroke ? `stroke="${stroke}" stroke-opacity="${f(strokeOpacity)}" stroke-width="${f(strokeWidth)}" stroke-linecap="${cap}" stroke-linejoin="${join}"` : '',
    ].filter(Boolean).join(' ');
    this.raw(`<path ${attrs}/>`);
  }
  text(x, y, text, { font = 'gilroyRegular', size = 20, fill = '#ffffff', fillOpacity = 1, anchor = 'start', tracking = 0 } = {}) {
    if (this.mode === 'outline') {
      this.raw(textToPath(text, font, size, x, y, { anchor, tracking, fill, fillOpacity }));
      return;
    }
    const meta = FONT_META[font];
    const ls = size * tracking;
    const attrs = [
      `x="${f(x)}"`, `y="${f(y)}"`,
      `font-family="'${meta.family}', ${meta.family === 'Gilroy' ? 'Inter, system-ui, sans-serif' : 'Georgia, serif'}"`,
      `font-size="${f(size)}"`, `font-weight="${meta.weight}"`,
      meta.style === 'italic' ? 'font-style="italic"' : '',
      `fill="${fill}"`, fillOpacity !== 1 ? `fill-opacity="${f(fillOpacity)}"` : '',
      anchor !== 'start' ? `text-anchor="${anchor}"` : '',
      ls ? `letter-spacing="${f(ls)}"` : '',
    ].filter(Boolean).join(' ');
    this.raw(`<text ${attrs}>${xml(text)}</text>`);
  }
  icon(name, x, y, size, { color = C.blueLight, opacity = 1, strokeWidth = 1.6 } = {}) {
    const paths = ICONS[name].map((d) => `<path d="${d}"/>`).join('');
    const scale = size / 24;
    this.raw(`<g transform="translate(${f(x)} ${f(y)}) scale(${f(scale)})" fill="none" stroke="${color}" stroke-width="${f(strokeWidth)}" stroke-linecap="round" stroke-linejoin="round" opacity="${f(opacity)}">${paths}</g>`);
  }
  build() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}" viewBox="0 0 ${this.w} ${this.h}">\n<defs>\n${this.defs.join('\n')}\n</defs>\n${this.parts.join('\n')}\n</svg>\n`;
  }
}

/* ── Shared pieces ────────────────────────────────────────────────────── */

const THEMES = {
  blue: { accent: C.blue, light: C.blueLight, glow: C.blue, glowB: '#0f2f66', label: C.blueLight },
  gold: { accent: C.gold, light: C.goldLight, glow: C.gold, glowB: '#8A6D14', label: C.goldDeep },
};

function background(r, themeName = 'blue', { grid = true, rings = true } = {}) {
  const t = THEMES[themeName];
  const { w, h } = r;
  r.rect(0, 0, w, h, { fill: C.black });
  r.def(`<radialGradient id="glowA" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${t.glow}" stop-opacity="${themeName === 'gold' ? 0.4 : 0.55}"/><stop offset="1" stop-color="${t.glow}" stop-opacity="0"/></radialGradient>`);
  r.def(`<radialGradient id="glowB" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${t.glowB}" stop-opacity="${themeName === 'gold' ? 0.28 : 0.4}"/><stop offset="1" stop-color="${t.glowB}" stop-opacity="0"/></radialGradient>`);
  r.def(`<radialGradient id="gridFade" cx="30%" cy="34%" r="78%"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="0.45" stop-color="#000" stop-opacity="0.1"/><stop offset="0.78" stop-color="#000" stop-opacity="0.72"/><stop offset="1" stop-color="#000" stop-opacity="1"/></radialGradient>`);
  if (grid) {
    let d = '';
    for (let x = 0; x <= w; x += 64) d += `M${x} 0V${h}`;
    for (let y = 0; y <= h; y += 64) d += `M0 ${y}H${w}`;
    r.path(d, { stroke: C.white, strokeOpacity: 0.06, strokeWidth: 1 });
    r.rect(0, 0, w, h, { fill: 'url(#gridFade)' });
  }
  r.circle(w * 0.88, h * 0.06, Math.max(w, h) * 0.62, { fill: 'url(#glowA)' });
  r.circle(w * 0.02, h * 1.0, Math.max(w, h) * 0.46, { fill: 'url(#glowB)' });
  if (rings) {
    r.circle(w * 0.86, h * 0.16, Math.min(w, h) * 0.43, { stroke: t.accent, strokeOpacity: 0.16, strokeWidth: 1.2 });
    r.circle(w * 0.86, h * 0.16, Math.min(w, h) * 0.29, { stroke: t.accent, strokeOpacity: 0.1, strokeWidth: 1 });
  }
}

function wordmark(r, x, y, { color = C.white, opacity = 0.84 } = {}) {
  r.circle(x + 4, y - 4, 4, { fill: C.blue });
  r.text(x + 18, y, 'thecodingcompany', { font: 'gilroySemiBold', size: 18, fill: color, fillOpacity: opacity });
}

function topRow(r, { left, right, label, theme = 'blue' }) {
  const t = THEMES[theme];
  wordmark(r, left, 72);
  r.text(right - left, 70, label, {
    font: 'gilroyMedium', size: 12, fill: t.label, fillOpacity: 0.95,
    anchor: 'end', tracking: 0.16,
  });
}

function footer(r, { left, right, theme = 'blue', rightLabel, height }) {
  const t = THEMES[theme];
  const lineY = height - 84;
  const textY = height - 46;
  r.line(left, lineY, right - left, lineY, { stroke: C.white, strokeOpacity: 0.12, strokeWidth: 1 });
  r.text(left, textY, 'thecodingcompany.io', { font: 'gilroyMedium', size: 16, fill: C.white, fillOpacity: 0.7 });
  r.text(right - left, textY, rightLabel, {
    font: 'gilroyMedium', size: 11.5, fill: t.label, fillOpacity: 0.9, anchor: 'end', tracking: 0.16,
  });
}

function eyebrow(r, x, y, text, { theme = 'blue', size = 13 } = {}) {
  const t = THEMES[theme];
  r.text(x, y, text, { font: 'gilroySemiBold', size, fill: t.label, fillOpacity: 0.95, tracking: 0.16 });
}

function headline(r, lines, { x, y, size, lineHeight, maxWidth, italicColor = C.blueLight, color = C.white }) {
  // Fit all lines so the widest one stays inside maxWidth; keep a shared scale.
  let fitted = size;
  for (const line of lines) {
    const font = line.italic ? 'serifItalic' : 'serif';
    fitted = Math.min(fitted, fitSize(line.text, font, maxWidth, size, -0.012));
  }
  const lh = lineHeight * (fitted / size);
  lines.forEach((line, i) => {
    r.text(x, y + i * lh, line.text, {
      font: line.italic ? 'serifItalic' : 'serif',
      size: fitted,
      fill: line.fill || (line.italic ? italicColor : color),
      tracking: -0.012,
    });
  });
  return { size: fitted, lineHeight: lh };
}

function bodyLines(r, lines, { x, y, size = 22, lineHeight = 32, fill = C.white, fillOpacity = 0.66, maxWidth }) {
  let fitted = size;
  if (maxWidth) for (const line of lines) fitted = Math.min(fitted, fitSize(line, 'gilroyRegular', maxWidth, size));
  const lh = lineHeight * (fitted / size);
  lines.forEach((line, i) => {
    r.text(x, y + i * lh, line, { font: 'gilroyRegular', size: fitted, fill, fillOpacity });
  });
  return { size: fitted, lineHeight: lh };
}

function pill(r, x, y, text, { theme = 'blue', size = 14, height = 42, padX = 20, tracking = 0.1 } = {}) {
  const t = THEMES[theme];
  const width = measure(text, 'gilroySemiBold', size, size * tracking) + padX * 2;
  r.rect(x, y, width, height, { fill: t.accent, fillOpacity: 0.12, stroke: t.accent, strokeOpacity: 0.45, strokeWidth: 1, rx: height / 2 });
  r.text(x + padX, y + height / 2 + size * 0.35, text, {
    font: 'gilroySemiBold', size, fill: t.light, tracking,
  });
  return width;
}

function iconTile(r, name, x, y, size, { theme = 'blue' } = {}) {
  const t = THEMES[theme];
  r.rect(x, y, size, size, { fill: t.accent, fillOpacity: 0.1, stroke: t.accent, strokeOpacity: 0.4, strokeWidth: 1, rx: size * 0.24 });
  const iconSize = size * 0.46;
  r.icon(name, x + (size - iconSize) / 2, y + (size - iconSize) / 2, iconSize, { color: t.light, strokeWidth: 1.5 });
}

function formatStars(n) {
  if (n >= 1000) return `${Math.round(n / 1000)}k`;
  return String(n);
}

/* ── OG cards (1200×630) ──────────────────────────────────────────────── */

function renderOG(mode, spec) {
  const r = new Renderer(mode, 1200, 630);
  const theme = spec.theme || 'blue';
  const t = THEMES[theme];
  const left = 64;
  const right = 1136;
  background(r, theme);
  topRow(r, { left, right, label: spec.label, theme });
  eyebrow(r, left, 184, spec.eyebrow, { theme });
  const h = headline(r, spec.lines, {
    x: left, y: 288, size: spec.size || 94, lineHeight: 92, maxWidth: 790, italicColor: t.light,
  });
  const subY = 288 + h.lineHeight * (spec.lines.length - 1) + Math.max(52, h.size * 0.62);
  bodyLines(r, spec.sub, { x: left, y: subY, size: 22, lineHeight: 32, maxWidth: 730 });
  // Decorative watermark icon on the right.
  if (spec.icon) {
    r.icon(spec.icon, 880, 190, 230, { color: t.accent, opacity: 0.32, strokeWidth: 0.55 });
  }
  footer(r, { left, right, theme, rightLabel: spec.footerRight, height: 630 });
  return r.build();
}

const OG_CARDS = [
  {
    name: 'tcc-og-01-home', label: 'TCC · HOME', eyebrow: 'AI CERTIFICATIONS · PROJECTS · INTERVIEW PREP',
    lines: [{ text: 'Your unfair' }, { text: 'advantage.', italic: true }],
    sub: ['AI courses, certifications and campus interview', 'practice for students and working professionals.'],
    footerRight: 'HYDERABAD, INDIA', icon: 'sparkles', size: 96,
  },
  {
    name: 'tcc-og-02-certplus', label: 'CERT+ CATALOGUE', eyebrow: 'CERT+ BY THE CODING COMPANY',
    lines: [{ text: '262 roles.' }, { text: 'Four levels. One standard.', italic: true }],
    sub: ['Role-based AI credentials across 32 industries,', 'published from Foundation to Executive.'],
    footerRight: '32 INDUSTRIES · 4 LEVELS', icon: 'layers', size: 92,
  },
  {
    name: 'tcc-og-03-projects', label: 'PROJECTS DIRECTORY', eyebrow: 'CURATED OPEN SOURCE · DEC 2026',
    lines: [{ text: 'Find the tools.' }, { text: 'Build the thing.', italic: true }],
    sub: ['144 open-source projects across 12 disciplines', 'and 24 languages. No scraped duplicates.'],
    footerRight: '144 PROJECTS · 12 DISCIPLINES', icon: 'terminal', size: 94,
  },
  {
    name: 'tcc-og-04-roadmaps', label: 'ROADMAPS', eyebrow: '100 INTERACTIVE ROADMAPS',
    lines: [{ text: 'Every path.' }, { text: 'One place.', italic: true }],
    sub: ['Interactive roadmaps across roles, skills and best', 'practices. Node notes, references, browser progress.'],
    footerRight: '100 ROADMAPS', icon: 'route', size: 96,
  },
  {
    name: 'tcc-og-05-100club', label: '100 CLUB · E-CELL TOOLKIT', eyebrow: 'FOR CAMPUS CHAPTERS THAT BUILD',
    lines: [{ text: 'Your E-Cell deserves' }, { text: 'better than pizza money.', italic: true }],
    sub: ['Partner perks, builder tools and a build-first playbook', 'for campus chapters that actually want to ship.'],
    footerRight: '100 CLUB', icon: 'bolt', size: 90,
  },
  {
    name: 'tcc-og-06-verify', label: 'VERIFY', eyebrow: 'EVIDENCE, NOT ADJECTIVES',
    lines: [{ text: 'Everything we claim,' }, { text: 'and how to check it.', italic: true }],
    sub: ["Every claim we make, listed with the evidence behind it.", "If it isn't on the page, treat it as marketing."],
    footerRight: 'EVIDENCE LOG', icon: 'shield', size: 92,
  },
];

/* ── Square cards (1080×1080) ─────────────────────────────────────────── */

function renderSquareBrand(mode) {
  const r = new Renderer(mode, 1080, 1080);
  const left = 80;
  const right = 1000;
  background(r, 'blue');
  topRow(r, { left, right, label: 'TCC · 2026' });
  eyebrow(r, left, 228, 'BUILT FOR THE AI ERA');
  headline(r, [{ text: 'Learn the work.' }, { text: 'Prove the skill.', italic: true }], {
    x: left, y: 380, size: 118, lineHeight: 112, maxWidth: 900, italicColor: C.blueLight,
  });
  bodyLines(r, ['AI certifications, open-source projects, roadmaps', 'and interview prep for people who want to ship.'], {
    x: left, y: 610, size: 27, lineHeight: 38, maxWidth: 850,
  });
  // Stat strip
  const stats = [
    ['262', 'role tracks'], ['144', 'projects'], ['100', 'roadmaps'],
  ];
  const y = 812;
  r.line(left, y - 54, right, y - 54, { stroke: C.white, strokeOpacity: 0.12 });
  stats.forEach(([num, label], i) => {
    const x = left + i * 310;
    r.text(x, y + 36, num, { font: 'serif', size: 72, fill: C.white });
    r.text(x, y + 74, label, { font: 'gilroyMedium', size: 15, fill: C.blueLight, fillOpacity: 0.95, tracking: 0.12 });
  });
  footer(r, { left, right, rightLabel: 'AI CERTS · PROJECTS · ROADMAPS', height: 1080 });
  return r.build();
}

function renderSquareCertplus(mode) {
  const r = new Renderer(mode, 1080, 1080);
  const left = 80;
  const right = 1000;
  background(r, 'blue');
  topRow(r, { left, right, label: 'CERT+ BY THE CODING COMPANY' });
  eyebrow(r, left, 228, 'CERT+ · FOUR LEVELS');
  headline(r, [{ text: 'Four levels.' }, { text: 'One standard.', italic: true }], {
    x: left, y: 370, size: 112, lineHeight: 106, maxWidth: 800, italicColor: C.blueLight,
  });
  const stats = [
    ['262', 'role tracks'], ['32', 'industries'], ['4', 'credential levels'], ['100%', 'verifiable credentials'],
  ];
  const gridTop = 570;
  const colW = 440;
  const rowH = 190;
  stats.forEach(([num, label], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = left + col * colW;
    const y = gridTop + row * rowH;
    if (row > 0 && col === 0) r.line(left, y - 40, right, y - 40, { stroke: C.white, strokeOpacity: 0.1 });
    r.text(x, y + 66, num, { font: 'serif', size: 86, fill: C.white });
    r.text(x, y + 104, label, { font: 'gilroyMedium', size: 15, fill: C.blueLight, fillOpacity: 0.95, tracking: 0.12 });
  });
  r.icon('medal', 760, 250, 190, { color: C.blue, opacity: 0.34, strokeWidth: 0.7 });
  footer(r, { left, right, rightLabel: 'CERT+ CATALOGUE', height: 1080 });
  return r.build();
}

function renderSquareProjects(mode) {
  const r = new Renderer(mode, 1080, 1080);
  const left = 80;
  const right = 1000;
  background(r, 'blue');
  topRow(r, { left, right, label: 'PROJECTS DIRECTORY' });
  eyebrow(r, left, 228, 'CURATED OPEN SOURCE');
  r.text(left - 6, 500, '144', { font: 'serif', size: 310, fill: C.white, tracking: -0.03 });
  r.text(left, 590, 'open-source projects', { font: 'serifItalic', size: 64, fill: C.blueLight, tracking: -0.012 });
  bodyLines(r, ['A hand-picked directory worth your time, filtered by', 'discipline and language. No scraped duplicates.'], {
    x: left, y: 668, size: 24, lineHeight: 34, maxWidth: 820,
  });
  const stats = [['12', 'disciplines'], ['24', 'languages'], ['0', 'sponsored slots']];
  r.line(left, 782, right, 782, { stroke: C.white, strokeOpacity: 0.12 });
  stats.forEach(([num, label], i) => {
    const x = left + i * 310;
    r.text(x, 855, num, { font: 'serif', size: 64, fill: C.white });
    r.text(x, 892, label, { font: 'gilroyMedium', size: 14, fill: C.blueLight, fillOpacity: 0.95, tracking: 0.12 });
  });
  footer(r, { left, right, rightLabel: '144 PROJECTS · 12 DISCIPLINES', height: 1080 });
  return r.build();
}

function renderSquareVerify(mode) {
  const r = new Renderer(mode, 1080, 1080);
  const left = 80;
  const right = 1000;
  background(r, 'blue');
  topRow(r, { left, right, label: 'VERIFY' });
  eyebrow(r, left, 228, 'EVIDENCE, NOT ADJECTIVES');
  headline(r, [{ text: 'Proof,' }, { text: 'not promises.', italic: true }], {
    x: left, y: 374, size: 124, lineHeight: 112, maxWidth: 820, italicColor: C.blueLight,
  });
  const rows = [
    'Credentials checked against the catalogue',
    'Outcomes linked to the evidence behind them',
    'Claims kept current — or removed',
  ];
  let y = 628;
  for (const row of rows) {
    r.line(left, y - 38, right, y - 38, { stroke: C.white, strokeOpacity: 0.1 });
    r.icon('checkCircle', left, y - 18, 34, { color: C.blueLight, strokeWidth: 1.5 });
    r.text(left + 54, y + 8, row, { font: 'gilroyMedium', size: 26, fill: C.white, fillOpacity: 0.86 });
    y += 92;
  }
  footer(r, { left, right, rightLabel: 'thecodingcompany.io/verify', height: 1080 });
  return r.build();
}

function renderSquareStats(mode) {
  const r = new Renderer(mode, 1080, 1080);
  const left = 80;
  const right = 1000;
  background(r, 'blue');
  topRow(r, { left, right, label: 'THE CODING COMPANY IN NUMBERS' });
  eyebrow(r, left, 228, 'ONE SYSTEM, FOUR WAYS IN');
  headline(r, [{ text: 'The numbers,' }, { text: 'not the noise.', italic: true }], {
    x: left, y: 360, size: 108, lineHeight: 102, maxWidth: 820, italicColor: C.blueLight,
  });
  const stats = [
    ['262', 'role tracks'], ['144', 'projects'], ['100', 'roadmaps'], ['24', 'languages'],
  ];
  const gridTop = 544;
  const colW = 450;
  const rowH = 190;
  stats.forEach(([num, label], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = left + col * colW;
    const y = gridTop + row * rowH;
    r.line(x, y - 34, x + 390, y - 34, { stroke: C.white, strokeOpacity: 0.12 });
    r.text(x, y + 72, num, { font: 'serif', size: 100, fill: C.white });
    r.text(x, y + 112, label, { font: 'gilroyMedium', size: 15, fill: C.blueLight, fillOpacity: 0.95, tracking: 0.12 });
  });
  footer(r, { left, right, rightLabel: 'REVIEWED DEC 2026', height: 1080 });
  return r.build();
}

function renderSquareQuote(mode) {
  const r = new Renderer(mode, 1080, 1080);
  const left = 80;
  const right = 1000;
  background(r, 'blue');
  topRow(r, { left, right, label: 'LEARNER STORY · TEMPLATE' });
  eyebrow(r, left, 228, 'LEARNER STORY');
  // Oversized decorative quote mark on the right.
  r.text(820, 430, '“', { font: 'serif', size: 260, fill: C.blue, fillOpacity: 0.22 });
  const quote = [
    'The roadmap told me exactly',
    'what to build next. Six weeks',
    'later I shipped my first',
    'production feature.',
  ];
  quote.forEach((line, i) => {
    r.text(left, 440 + i * 64, line, { font: 'serif', size: 58, fill: C.white, tracking: -0.012 });
  });
  r.line(left, 760, 420, 760, { stroke: C.blue, strokeOpacity: 0.9, strokeWidth: 2 });
  r.text(left, 814, 'Learner name', { font: 'gilroySemiBold', size: 26, fill: C.white });
  r.text(left, 848, 'Role · Company', { font: 'gilroyRegular', size: 18, fill: C.white, fillOpacity: 0.6 });
  r.text(left, 900, 'Replace with a verified learner quote before publishing.', { font: 'gilroyRegular', size: 13, fill: C.white, fillOpacity: 0.42 });
  footer(r, { left, right, rightLabel: 'LEARNER STORY', height: 1080 });
  return r.build();
}

/* ── CERT+ portrait cards (1080×1350) ─────────────────────────────────── */

const CERT_LEVELS = [
  {
    name: 'tcc-portrait-certplus-01-foundation', index: '01', level: 'Foundation', icon: 'layers',
    subtitle: 'Start with the language of AI.',
    desc: ['Build the vocabulary and judgment to use AI', 'safely at work — no coding background required.'],
  },
  {
    name: 'tcc-portrait-certplus-02-practitioner', index: '02', level: 'Practitioner', icon: 'target',
    subtitle: 'Apply it to real work.',
    desc: ['Turn AI tools into repeatable workflows and', 'deliver measurable outcomes on the job.'],
  },
  {
    name: 'tcc-portrait-certplus-03-strategist', index: '03', level: 'Strategist', icon: 'compass',
    subtitle: 'Design the system.',
    desc: ['Shape the policy, operating model and', 'architecture that let a team scale AI.'],
  },
  {
    name: 'tcc-portrait-certplus-04-executive', index: '04', level: 'Executive', icon: 'crown',
    subtitle: 'Lead the transformation.',
    desc: ['Own governance, capital and accountability', 'for AI across the organisation.'],
  },
];

function renderCertPortrait(mode, spec) {
  const r = new Renderer(mode, 1080, 1350);
  const left = 80;
  const right = 1000;
  background(r, 'gold');
  topRow(r, { left, right, label: `CERT+ · ${spec.index} / 04`, theme: 'gold' });
  eyebrow(r, left, 205, `CREDENTIAL LEVEL ${spec.index}`, { theme: 'gold' });

  // Large translucent level numeral fills the lower-left field.
  r.text(left - 6, 1010, spec.index, { font: 'serif', size: 260, fill: C.gold, fillOpacity: 0.05, tracking: -0.02 });

  // Medallion on the right.
  const cx = 800;
  const cy = 690;
  r.def(`<linearGradient id="goldRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.goldLight}"/><stop offset="0.5" stop-color="${C.gold}"/><stop offset="1" stop-color="${C.goldDeep}"/></linearGradient>`);
  r.def(`<radialGradient id="coinFill" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="#1b1608"/><stop offset="1" stop-color="#070604"/></radialGradient>`);
  r.circle(cx, cy, 188, { fill: 'url(#coinFill)', stroke: 'url(#goldRing)', strokeWidth: 2, strokeOpacity: 1 });
  r.circle(cx, cy, 164, { stroke: C.gold, strokeOpacity: 0.28, strokeWidth: 1 });
  r.circle(cx, cy, 144, { stroke: C.gold, strokeOpacity: 0.16, strokeWidth: 1 });
  // Orbit marker on the ring.
  r.circle(cx + 133, cy - 133, 7, { fill: C.goldLight });
  r.circle(cx - 188, cy, 3, { fill: C.gold, fillOpacity: 0.7 });
  r.icon(spec.icon, cx - 54, cy - 74, 108, { color: C.goldLight, strokeWidth: 1.3 });
  r.text(cx, cy + 74, 'CERT+', { font: 'gilroySemiBold', size: 15, fill: C.goldLight, anchor: 'middle', tracking: 0.24 });
  r.text(cx, cy + 102, 'ROLE-BASED CREDENTIAL', { font: 'gilroyMedium', size: 10, fill: C.goldDeep, anchor: 'middle', tracking: 0.16 });

  // Level title & copy.
  r.text(left, 322, spec.level, { font: 'serif', size: 112, fill: C.white, tracking: -0.014 });
  r.text(left, 386, spec.subtitle, { font: 'serifItalic', size: 44, fill: C.goldDeep, tracking: -0.01 });
  bodyLines(r, spec.desc, { x: left, y: 474, size: 26, lineHeight: 38, maxWidth: 520 });
  eyebrow(r, left, 580, 'PUBLISHED ACROSS 262 ROLE TRACKS', { theme: 'gold', size: 12 });

  // Four-level rail.
  const railY = 1140;
  r.line(left, railY - 64, right, railY - 64, { stroke: C.gold, strokeOpacity: 0.2 });
  const levels = ['Foundation', 'Practitioner', 'Strategist', 'Executive'];
  const colW = 220;
  levels.forEach((name, i) => {
    const x = left + i * (colW + 13.33);
    const active = i === Number(spec.index) - 1;
    r.text(x, railY, `0${i + 1}`, { font: 'gilroySemiBold', size: 11, fill: active ? C.goldDeep : C.white, fillOpacity: active ? 1 : 0.35, tracking: 0.1 });
    r.text(x, railY + 28, name, { font: 'gilroySemiBold', size: 15, fill: active ? C.white : C.white, fillOpacity: active ? 0.95 : 0.42 });
    r.line(x, railY + 46, x + colW - 10, railY + 46, { stroke: active ? C.gold : C.white, strokeOpacity: active ? 0.95 : 0.14, strokeWidth: active ? 2 : 1 });
  });

  footer(r, { left, right, theme: 'gold', rightLabel: '262 ROLE TRACKS · 32 INDUSTRIES', height: 1350 });
  return r.build();
}

/* ── Project portrait cards (1080×1350) ───────────────────────────────── */

const PROJECT_CARDS = [
  {
    name: 'tcc-portrait-project-01-ai-ml', index: '01', title: 'AI & Machine Learning', icon: 'sparkles',
    projects: [['ollama', 'Go', 190209], ['AutoGPT', 'Python', 188516], ['transformers', 'Python', 169841]],
  },
  {
    name: 'tcc-portrait-project-02-web', index: '02', title: 'Web Development', icon: 'globe',
    projects: [['react', 'JavaScript', 251393], ['next.js', 'JavaScript', 144020], ['angular', 'TypeScript', 101546]],
  },
  {
    name: 'tcc-portrait-project-03-security', index: '03', title: 'Security', icon: 'shield',
    projects: [['mitmproxy', 'Python', 47660], ['tailscale', 'Go', 40811], ['trivy', 'Go', 40240]],
  },
  {
    name: 'tcc-portrait-project-04-devtools', index: '04', title: 'Developer Tools', icon: 'terminal',
    projects: [['vscode', 'TypeScript', 194355], ['ohmyzsh', 'Shell', 191221], ['neovim', 'Vim Script', 104317]],
  },
];

function renderProjectPortrait(mode, spec) {
  const r = new Renderer(mode, 1080, 1350);
  const left = 80;
  const right = 1000;
  background(r, 'blue');
  topRow(r, { left, right, label: `PROJECT SPOTLIGHT · ${spec.index} / 12` });
  iconTile(r, spec.icon, left, 176, 96, { theme: 'blue' });
  eyebrow(r, left + 122, 214, `DISCIPLINE ${spec.index} / 12`);
  r.text(left + 122, 252, 'Curated open source', { font: 'gilroyRegular', size: 18, fill: C.white, fillOpacity: 0.55 });

  const titleSize = fitSize(spec.title, 'serif', 920, 98, -0.014);
  r.text(left, 400, spec.title, { font: 'serif', size: titleSize, fill: C.white, tracking: -0.014 });
  pill(r, left, 452, '12 projects', { theme: 'blue', size: 15, height: 46, padX: 22 });
  r.text(left + 180, 481, 'Reviewed 15 Dec 2026', { font: 'gilroyRegular', size: 15, fill: C.white, fillOpacity: 0.5 });

  eyebrow(r, left, 592, 'SELECTED PROJECTS', { size: 12 });
  let y = 626;
  spec.projects.forEach(([name, lang, stars], i) => {
    if (i > 0) r.line(left, y - 18, right, y - 18, { stroke: C.white, strokeOpacity: 0.1 });
    r.text(left, y + 36, name, { font: 'gilroySemiBold', size: 30, fill: C.white });
    r.text(left, y + 64, `${lang} · ${formatStars(stars)} stars`, { font: 'gilroyRegular', size: 16, fill: C.white, fillOpacity: 0.55 });
    r.text(right, y + 48, formatStars(stars), { font: 'serif', size: 44, fill: C.blueLight, anchor: 'end' });
    y += 132;
  });

  r.line(left, 1100, right, 1100, { stroke: C.white, strokeOpacity: 0.12 });
  r.text(left, 1154, '144 projects · 12 disciplines · 24 languages', { font: 'gilroyMedium', size: 18, fill: C.white, fillOpacity: 0.66 });
  r.text(right, 1154, 'thecodingcompany.io/projects', { font: 'gilroyMedium', size: 16, fill: C.blueLight, fillOpacity: 0.9, anchor: 'end' });

  footer(r, { left, right, rightLabel: 'PROJECTS DIRECTORY', height: 1350 });
  return r.build();
}

/* ── Role / roadmap portrait cards (1080×1350) ────────────────────────── */

const ROLE_CARDS = [
  {
    name: 'tcc-portrait-role-01-cyber-security', label: 'ROLE TRACK · CYBERSECURITY', icon: 'shield',
    title: 'Cyber Security Analyst', salary: '$69k–$136k',
    desc: ['Protect digital assets by identifying vulnerabilities,', 'monitoring threats, and applying AI to strengthen', 'security defenses.'],
    tags: ['Cybersecurity', 'AI defense', 'Compliance'],
  },
  {
    name: 'tcc-portrait-role-02-ai-systems', label: 'ROLE TRACK · AI & DATA', icon: 'chart',
    title: 'AI Systems Engineer', salary: '$101k–$206k',
    desc: ['Design and optimize data pipelines, warehouses, and', 'systems to enable AI-driven analytics and', 'applications.'],
    tags: ['Data pipelines', 'Cloud architecture', 'AI infrastructure'],
  },
];

const ROADMAP_CARDS = [
  {
    name: 'tcc-portrait-roadmap-01-react', label: 'ROADMAP · FRONTEND', icon: 'route',
    title: 'React roadmap', subtitle: 'Foundations, core skills, build, specialize and career.',
    topics: ['JSX and rendering', 'Components', 'State'],
  },
  {
    name: 'tcc-portrait-roadmap-02-system-design', label: 'ROADMAP · ARCHITECTURE', icon: 'layers',
    title: 'System Design roadmap', subtitle: 'Foundations, core skills, build, specialize and career.',
    topics: ['Requirements', 'Scaling basics', 'Networking'],
  },
];

function renderRolePortrait(mode, spec) {
  const r = new Renderer(mode, 1080, 1350);
  const left = 80;
  const right = 1000;
  background(r, 'blue');
  topRow(r, { left, right, label: spec.label });
  iconTile(r, spec.icon, left, 176, 96, { theme: 'blue' });
  eyebrow(r, left + 122, 214, 'CERT+ ROLE TRACK');
  r.text(left + 122, 252, 'Published in four levels', { font: 'gilroyRegular', size: 18, fill: C.white, fillOpacity: 0.55 });

  headline(r, [{ text: spec.title }], {
    x: left, y: 400, size: 92, lineHeight: 90, maxWidth: 920, italicColor: C.blueLight,
  });
  // Salary pill.
  const salaryText = `MEDIAN SALARY ${spec.salary.toUpperCase()}`;
  pill(r, left, 452, salaryText, { theme: 'blue', size: 15, height: 46, padX: 22, tracking: 0.08 });
  bodyLines(r, spec.desc, { x: left, y: 590, size: 26, lineHeight: 38, maxWidth: 900 });

  eyebrow(r, left, 764, 'WHAT YOU WORK WITH', { size: 12 });
  let tx = left;
  spec.tags.forEach((tag) => {
    const w = measure(tag, 'gilroyMedium', 17, 0) + 34;
    r.rect(tx, 788, w, 42, { fill: C.white, fillOpacity: 0.04, stroke: C.white, strokeOpacity: 0.16, strokeWidth: 1, rx: 21 });
    r.text(tx + 17, 815, tag, { font: 'gilroyMedium', size: 17, fill: C.white, fillOpacity: 0.78 });
    tx += w + 12;
  });

  eyebrow(r, left, 940, 'FOUR LEVELS, ONE TRACK', { size: 12 });
  const levels = ['Foundation', 'Practitioner', 'Strategist', 'Executive'];
  levels.forEach((name, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = left + col * 468;
    const y = 970 + row * 78;
    r.rect(x, y, 444, 62, { fill: C.white, fillOpacity: 0.03, stroke: C.white, strokeOpacity: 0.12, strokeWidth: 1, rx: 14 });
    r.text(x + 20, y + 38, `0${i + 1}`, { font: 'gilroySemiBold', size: 12, fill: C.blueLight, tracking: 0.1 });
    r.text(x + 58, y + 39, name, { font: 'gilroySemiBold', size: 17, fill: C.white, fillOpacity: 0.88 });
    r.circle(x + 410, y + 31, 4, { fill: C.blue, fillOpacity: 0.9 });
  });

  footer(r, { left, right, rightLabel: 'thecodingcompany.io/cert-plus', height: 1350 });
  return r.build();
}

function renderRoadmapPortrait(mode, spec) {
  const r = new Renderer(mode, 1080, 1350);
  const left = 80;
  const right = 1000;
  background(r, 'blue');
  topRow(r, { left, right, label: spec.label });
  iconTile(r, spec.icon, left, 176, 96, { theme: 'blue' });
  eyebrow(r, left + 122, 214, 'INTERACTIVE ROADMAP');
  r.text(left + 122, 252, 'Node notes · browser progress', { font: 'gilroyRegular', size: 18, fill: C.white, fillOpacity: 0.55 });

  headline(r, [{ text: spec.title }], {
    x: left, y: 410, size: 96, lineHeight: 92, maxWidth: 920, italicColor: C.blueLight,
  });
  bodyLines(r, [spec.subtitle], { x: left, y: 484, size: 26, lineHeight: 38, maxWidth: 900 });

  // Big roadmap count.
  r.text(left - 6, 760, '100', { font: 'serif', size: 220, fill: C.white, tracking: -0.03 });
  r.text(left + 420, 700, 'roadmaps', { font: 'serifItalic', size: 58, fill: C.blueLight, tracking: -0.012 });
  r.text(left + 420, 744, 'across roles, skills and', { font: 'gilroyRegular', size: 20, fill: C.white, fillOpacity: 0.62 });
  r.text(left + 420, 774, 'best practices.', { font: 'gilroyRegular', size: 20, fill: C.white, fillOpacity: 0.62 });

  eyebrow(r, left, 900, 'CORE TOPICS', { size: 12 });
  let tx = left;
  spec.topics.forEach((tag) => {
    const w = measure(tag, 'gilroyMedium', 18, 0) + 36;
    r.rect(tx, 924, w, 46, { fill: C.blue, fillOpacity: 0.1, stroke: C.blue, strokeOpacity: 0.4, strokeWidth: 1, rx: 23 });
    r.text(tx + 18, 953, tag, { font: 'gilroyMedium', size: 18, fill: C.white, fillOpacity: 0.84 });
    tx += w + 12;
  });

  r.line(left, 1082, right, 1082, { stroke: C.white, strokeOpacity: 0.12 });
  r.text(left, 1134, 'Open the map. Mark a node. Keep progress in this browser.', { font: 'gilroyRegular', size: 20, fill: C.white, fillOpacity: 0.62 });
  r.text(left, 1172, 'No account required.', { font: 'gilroySemiBold', size: 18, fill: C.blueLight, fillOpacity: 0.95 });

  footer(r, { left, right, rightLabel: 'thecodingcompany.io/roadmaps', height: 1350 });
  return r.build();
}

/* ── Collect all cards ────────────────────────────────────────────────── */

const cards = [];

for (const spec of OG_CARDS) {
  cards.push({
    family: 'og', format: 'OG / Social', name: spec.name, width: 1200, height: 630,
    title: spec.eyebrow,
    svg: { editable: renderOG('editable', spec), outlined: renderOG('outline', spec) },
  });
}

const SQUARE_RENDERERS = [
  { name: 'tcc-square-01-brand', title: 'Brand statement', render: renderSquareBrand },
  { name: 'tcc-square-02-certplus-stats', title: 'CERT+ stats', render: renderSquareCertplus },
  { name: 'tcc-square-03-projects-stats', title: 'Projects stats', render: renderSquareProjects },
  { name: 'tcc-square-04-verify', title: 'Verify proof', render: renderSquareVerify },
  { name: 'tcc-square-05-stats', title: 'TCC in numbers', render: renderSquareStats },
  { name: 'tcc-square-06-quote', title: 'Learner quote template', render: renderSquareQuote },
];
for (const spec of SQUARE_RENDERERS) {
  cards.push({
    family: 'square', format: 'Square social', name: spec.name, width: 1080, height: 1080,
    title: spec.title,
    svg: { editable: spec.render('editable'), outlined: spec.render('outline') },
  });
}

for (const spec of CERT_LEVELS) {
  cards.push({
    family: 'portrait', format: 'CERT+ credential', name: spec.name, width: 1080, height: 1350,
    title: `${spec.level} · level ${spec.index}`,
    svg: { editable: renderCertPortrait('editable', spec), outlined: renderCertPortrait('outline', spec) },
  });
}
for (const spec of PROJECT_CARDS) {
  cards.push({
    family: 'portrait', format: 'Project spotlight', name: spec.name, width: 1080, height: 1350,
    title: spec.title,
    svg: { editable: renderProjectPortrait('editable', spec), outlined: renderProjectPortrait('outline', spec) },
  });
}
for (const spec of ROLE_CARDS) {
  cards.push({
    family: 'portrait', format: 'Role track', name: spec.name, width: 1080, height: 1350,
    title: spec.title,
    svg: { editable: renderRolePortrait('editable', spec), outlined: renderRolePortrait('outline', spec) },
  });
}
for (const spec of ROADMAP_CARDS) {
  cards.push({
    family: 'portrait', format: 'Roadmap', name: spec.name, width: 1080, height: 1350,
    title: spec.title,
    svg: { editable: renderRoadmapPortrait('editable', spec), outlined: renderRoadmapPortrait('outline', spec) },
  });
}

/* ── Write SVG files ──────────────────────────────────────────────────── */

const FORMAT_DIR = { og: 'og', square: 'square', portrait: 'portrait' };
for (const card of cards) {
  const dir = FORMAT_DIR[card.family];
  for (const variant of ['editable', 'outlined']) {
    const p = path.join(OUT, 'svg', variant, dir);
    fs.mkdirSync(p, { recursive: true });
    fs.writeFileSync(path.join(p, `${card.name}.svg`), card.svg[variant]);
  }
  fs.mkdirSync(path.join(OUT, 'png', dir), { recursive: true });
  card.png1 = `png/${dir}/${card.name}@1x.png`;
  card.png2 = `png/${dir}/${card.name}@2x.png`;
}

/* ── Render PNGs with Chromium ───────────────────────────────────────── */

let browser;
try {
  browser = await chromium.launch({ channel: 'chrome', headless: true });
} catch {
  browser = await chromium.launch({ headless: true });
}
for (const scale of [1, 2]) {
  const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: scale });
  const page = await context.newPage();
  for (const card of cards) {
    await page.setViewportSize({ width: card.width, height: card.height });
    const html = `<!doctype html><html><head><style>html,body{margin:0;padding:0;background:#000}svg{display:block}</style></head><body>${card.svg.outlined}</body></html>`;
    await page.setContent(html, { waitUntil: 'load' });
    const outPath = path.join(OUT, scale === 1 ? card.png1 : card.png2);
    await page.screenshot({ path: outPath, animations: 'disabled' });
  }
  await context.close();
}
await browser.close();

/* ── tokens.json ──────────────────────────────────────────────────────── */

const tokens = {
  $description: 'The Coding Company — Figma card kit tokens. Gold is reserved for CERT+ assets.',
  color: {
    canvas: '#000000',
    surface: '#0a0a0a',
    surface2: '#101010',
    surface3: '#141414',
    ink: '#ffffff',
    ink2: 'rgba(255,255,255,0.72)',
    ink3: 'rgba(255,255,255,0.55)',
    line: 'rgba(255,255,255,0.12)',
    blue: '#0057de',
    blueLight: '#7fb4ff',
    blueDeep: '#0f2f66',
    gold: '#CFA935',
    goldDeep: '#D9B84A',
    goldLight: '#F1D98E',
  },
  typography: {
    display: { family: 'Instrument Serif', weights: ['400', '400 italic'], usage: 'Headlines, large numerals, quotes' },
    ui: { family: 'Gilroy', weights: ['400', '500', '600', '700'], usage: 'Labels, body, wordmark' },
    scale: {
      ogHeadline: 94,
      squareHeadline: 112,
      portraitHeadline: 96,
      eyebrow: 13,
      body: 22,
      wordmark: 18,
      footer: 16,
    },
  },
  spacing: { base: 8, ogPadding: 64, squarePadding: 80, portraitPadding: 80, cardGap: 24 },
  radius: { card: 24, tile: 22, pill: 999 },
  formats: {
    og: { width: 1200, height: 630 },
    square: { width: 1080, height: 1080 },
    portrait: { width: 1080, height: 1350 },
  },
};
fs.writeFileSync(path.join(OUT, 'tokens.json'), JSON.stringify(tokens, null, 2) + '\n');

/* ── Contact sheet ────────────────────────────────────────────────────── */

const groups = [
  ['Social / OG images', 'og', '1200 × 630'],
  ['Square social', 'square', '1080 × 1080'],
  ['Portrait cards', 'portrait', '1080 × 1350 · CERT+ credentials, projects, roles and roadmaps'],
];
const sections = groups.map(([heading, family, dims]) => {
  const list = cards.filter((c) => c.family === family);
  return `<section><div class="section-head"><h2>${heading}</h2><span>${dims} · ${list.length} cards</span></div><div class="grid">${list.map((c) => `
    <article class="card">
      <a class="thumb" href="${c.png2}" target="_blank" rel="noopener"><img src="${c.png1}" alt="${xml(c.title)}" loading="lazy" width="${c.width}" height="${c.height}"></a>
      <div class="meta"><h3>${xml(c.title)}</h3><p>${xml(c.name)} · ${c.width}×${c.height}</p><div class="links"><a href="${c.png1}" target="_blank">PNG 1×</a><a href="${c.png2}" target="_blank">PNG 2×</a><a href="svg/editable/${family}/${c.name}.svg" target="_blank">SVG editable</a><a href="svg/outlined/${family}/${c.name}.svg" target="_blank">SVG outlined</a></div></div>
    </article>`).join('')}</div></section>`;
}).join('\n');

const sheet = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>TCC Figma Kit — Card Contact Sheet</title>
<style>
  :root{color-scheme:dark}
  *{box-sizing:border-box}
  html,body{margin:0;background:#000;color:#fff;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif}
  body{padding:56px clamp(20px,4vw,64px) 96px}
  header{max-width:1320px;margin:0 auto 56px;border-bottom:1px solid rgba(255,255,255,.12);padding-bottom:32px}
  .dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#0057de;margin-right:10px;vertical-align:middle}
  .brand{font-size:13px;letter-spacing:.18em;text-transform:uppercase;color:rgba(255,255,255,.6)}
  h1{font-family:Georgia,"Times New Roman",serif;font-weight:400;font-size:clamp(42px,6vw,76px);line-height:1.02;letter-spacing:-.02em;margin:20px 0 16px;max-width:900px}
  header p{margin:0;color:rgba(255,255,255,.62);font-size:17px;line-height:1.6;max-width:720px}
  .pills{display:flex;flex-wrap:wrap;gap:10px;margin-top:24px}
  .pill{border:1px solid rgba(255,255,255,.16);border-radius:999px;padding:8px 14px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#7fb4ff}
  main{max-width:1320px;margin:0 auto}
  section{margin-bottom:72px}
  .section-head{display:flex;align-items:baseline;justify-content:space-between;gap:16px;margin-bottom:22px;flex-wrap:wrap}
  .section-head h2{font-family:Georgia,"Times New Roman",serif;font-weight:400;font-size:32px;margin:0}
  .section-head span{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.45)}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:26px}
  .card{border:1px solid rgba(255,255,255,.12);border-radius:18px;background:#0a0a0a;overflow:hidden;display:flex;flex-direction:column}
  .thumb{display:block;background:#000;border-bottom:1px solid rgba(255,255,255,.1)}
  .thumb img{display:block;width:100%;height:auto}
  .meta{padding:16px 16px 18px}
  .meta h3{margin:0 0 4px;font-size:15px;font-weight:600;letter-spacing:-.01em}
  .meta p{margin:0 0 12px;font-size:12px;color:rgba(255,255,255,.45);word-break:break-word}
  .links{display:flex;flex-wrap:wrap;gap:6px 12px}
  .links a{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#7fb4ff;text-decoration:none}
  .links a:hover{text-decoration:underline}
  footer{max-width:1320px;margin:48px auto 0;border-top:1px solid rgba(255,255,255,.12);padding-top:20px;font-size:12px;color:rgba(255,255,255,.45)}
</style></head>
<body>
<header>
  <div class="brand"><span class="dot"></span>thecodingcompany · figma kit</div>
  <h1>Cards that look like the site.<br>Ready to import into Figma.</h1>
  <p>Editable SVG masters, outlined SVG fallbacks and 1×/2× PNG exports. TCC blue everywhere; CERT+ gold reserved for the four credential cards.</p>
  <div class="pills"><span class="pill">24 cards</span><span class="pill">SVG + PNG</span><span class="pill">TCC blue</span><span class="pill">CERT+ gold</span><span class="pill">No emoji</span></div>
</header>
<main>
${sections}
</main>
<footer>thecodingcompany.io · See README.md for Figma import steps and font setup.</footer>
</body></html>
`;
fs.writeFileSync(path.join(OUT, 'contact-sheet.html'), sheet);

console.log(JSON.stringify({ cards: cards.length, families: cards.reduce((a, c) => { a[c.family] = (a[c.family] || 0) + 1; return a; }, {}), out: OUT }, null, 2));

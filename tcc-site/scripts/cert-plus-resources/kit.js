'use strict';

/**
 * Shared drawing kit for the CERT+ resource plates.
 * Warm dark ground, cream paper specimens, one accent per resource group.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const SERIF_REGULAR = fs.readFileSync(path.join(ROOT, 'public/assets/fonts/instrument-serif/InstrumentSerif-Regular.woff2')).toString('base64');
const SERIF_ITALIC = fs.readFileSync(path.join(ROOT, 'public/assets/fonts/instrument-serif/InstrumentSerif-Italic.woff2')).toString('base64');

const W = 1200;
const H = 750;
const M = 56;
const R = 1144;
const SAFE_W = R - M;

const GROUPS = {
  guide: { label: 'GUIDE', accent: '#7C96FF', mastRight: 'TCC / CAREER GUIDES' },
  session: { label: 'LIVE SESSION', accent: '#A9B9C3', mastRight: 'TCC / LIVE SESSIONS' },
  proof: { label: 'PROOF', accent: '#A3B49B', mastRight: 'TCC / ECOSYSTEM' }
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
}

function mixHex(a, b, t) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  const c = A.map((v, i) => Math.round(v + (B[i] - v) * t));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}

function glyphWidth(ch, mode) {
  if (ch === ' ') return mode === 'serif' ? 0.24 : 0.28;
  if (ch === '·' || ch === '—' || ch === '→') return 0.7;
  if (ch === '&') return 0.72;
  if (/[ilI.,:;'!|]/.test(ch)) return 0.28;
  if (/[mwMW]/.test(ch)) return mode === 'mono' ? 0.6 : mode === 'serif' ? 0.78 : 0.84;
  if (/[A-Z]/.test(ch)) return mode === 'mono' ? 0.62 : mode === 'serif' ? 0.58 : 0.68;
  if (/[0-9]/.test(ch)) return mode === 'mono' ? 0.6 : 0.58;
  if (/[a-z]/.test(ch)) return mode === 'mono' ? 0.6 : mode === 'serif' ? 0.42 : 0.53;
  return 0.5;
}

function textWidth(str, size, mode = 'sans', ls = 0) {
  const s = String(str || '');
  let units = 0;
  for (const ch of s) units += glyphWidth(ch, mode);
  return units * size + Math.max(0, s.length - 1) * ls;
}

function wrap(str, maxWidth, size, mode = 'sans', ls = 0) {
  const words = String(str || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const word of words) {
    const next = cur ? `${cur} ${word}` : word;
    if (cur && textWidth(next, size, mode, ls) > maxWidth) {
      lines.push(cur);
      cur = word;
    } else {
      cur = next;
    }
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [''];
}

function palette(accent) {
  const paper = '#EFE7D6';
  return {
    accent,
    bg: mixHex('#0d0b08', accent, 0.045),
    panel: mixHex('#14110c', accent, 0.07),
    panelHi: mixHex('#1a160f', accent, 0.08),
    ink: '#E8EDFF',
    soft: 'rgba(220, 229, 255, 0.72)',
    faint: 'rgba(220, 229, 255, 0.5)',
    ghost: 'rgba(220, 229, 255, 0.28)',
    rule: 'rgba(220, 229, 255, 0.15)',
    ruleStrong: 'rgba(220, 229, 255, 0.32)',
    fill: 'rgba(220, 229, 255, 0.07)',
    fillSoft: 'rgba(220, 229, 255, 0.045)',
    dark: '#12100c',
    paper,
    paperChrome: mixHex(paper, '#8d7d5f', 0.22),
    paperEdge: mixHex(paper, '#2a2419', 0.34),
    paperInk: '#191510',
    paperMuted: 'rgba(18, 21, 31, 0.64)',
    paperFaint: 'rgba(18, 21, 31, 0.42)',
    paperRule: 'rgba(18, 21, 31, 0.2)',
    paperAccent: mixHex(accent, '#191510', 0.62),
    paperFill: mixHex(paper, accent, 0.34),
    paperFillSoft: mixHex(paper, accent, 0.16)
  };
}

/* ------------------------------------------------------------------ type */

const sans = (x, y, str, opts = {}) => {
  const { size = 22, fill = '#E8EDFF', weight = 400, ls = 0, anchor = 'start', opacity = 1 } = opts;
  return `<text x="${x}" y="${y}" class="t" font-size="${size}" font-weight="${weight}" letter-spacing="${ls}" fill="${fill}"${anchor !== 'start' ? ` text-anchor="${anchor}"` : ''}${opacity !== 1 ? ` fill-opacity="${opacity}"` : ''}>${esc(str)}</text>`;
};

const mono = (x, y, str, opts = {}) => {
  const { size = 16, fill = '#7C96FF', weight = 400, anchor = 'start', ls = 0, opacity = 1 } = opts;
  return `<text x="${x}" y="${y}" class="m" font-size="${size}" font-weight="${weight}" letter-spacing="${ls}" fill="${fill}"${anchor !== 'start' ? ` text-anchor="${anchor}"` : ''}${opacity !== 1 ? ` fill-opacity="${opacity}"` : ''}>${esc(str)}</text>`;
};

const serif = (x, y, str, opts = {}) => {
  const { size = 40, fill = '#E8EDFF', italic = false, anchor = 'start', opacity = 1, ls = 0 } = opts;
  return `<text x="${x}" y="${y}" class="s" font-size="${size}"${italic ? ' font-style="italic"' : ''} letter-spacing="${ls}" fill="${fill}"${anchor !== 'start' ? ` text-anchor="${anchor}"` : ''}${opacity !== 1 ? ` fill-opacity="${opacity}"` : ''}>${esc(str)}</text>`;
};

const label = (x, y, str, C, opts = {}) => {
  const { size = 14.5, fill = C.accent, anchor = 'start', weight = 700, ls = 1.7 } = opts;
  return sans(x, y, str, { size, fill, weight, ls, anchor });
};

const micro = (x, y, str, C, opts = {}) => {
  const { fill = C.faint, anchor = 'start', size = 11.5, ls = 1.4 } = opts;
  return sans(x, y, str, { size, fill, weight: 700, ls, anchor });
};

const rule = (x1, y1, x2, y2, fill, width = 1, dash = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${fill}" stroke-width="${width}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;

const panel = (x, y, w, h, C, opts = {}) => {
  const { fill = C.panel, stroke = C.rule, top = false, topColor = C.accent } = opts;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="1"/>` +
    (top ? `<rect x="${x}" y="${y}" width="${w}" height="3" fill="${topColor}"/>` : '');
};

const skeleton = (x, y, w, C, h = 7.5, opacity = 1, fill = null) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill || C.ink}" fill-opacity="${((fill ? 0.14 : 0.1) * opacity).toFixed(3)}"/>`;

const lineThrough = (x1, x2, y, color, width = 1.4) => rule(x1, y, x2, y, color, width);

const check = (cx, cy, C, opts = {}) => {
  const { stroke = C.accent, width = 1.9, scale = 1 } = opts;
  return `<path d="M${cx - 5 * scale} ${cy} l${3.4 * scale} ${3.4 * scale} l${6.4 * scale} ${-7.2 * scale}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
};

const checkCircle = (cx, cy, C, r = 12, opts = {}) => {
  const { stroke = C.accent, fill = 'none', checkStroke = stroke } = opts;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>` + check(cx, cy, C, { stroke: checkStroke, scale: r / 12 });
};

const slashCircle = (cx, cy, r, color) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="2"/>` +
  `<line x1="${cx - r * 0.68}" y1="${cy + r * 0.68}" x2="${cx + r * 0.68}" y2="${cy - r * 0.68}" stroke="${color}" stroke-width="2"/>`;

const arrowHead = (x, y, angleDeg, color, size = 7) => {
  const a = (angleDeg * Math.PI) / 180;
  const p1 = [x + Math.cos(a) * size, y + Math.sin(a) * size];
  const p2 = [x + Math.cos(a + 2.5) * size, y + Math.sin(a + 2.5) * size];
  const p3 = [x + Math.cos(a - 2.5) * size, y + Math.sin(a - 2.5) * size];
  return `<path d="M${x} ${y} L${p1[0].toFixed(2)} ${p1[1].toFixed(2)} L${p2[0].toFixed(2)} ${p2[1].toFixed(2)} L${p3[0].toFixed(2)} ${p3[1].toFixed(2)} Z" fill="${color}"/>`;
};

const arrowRight = (x1, x2, y, color, opts = {}) => {
  const { width = 1.6, head = 6, dash = '' } = opts;
  return rule(x1, y, x2 - head, y, color, width, dash) + arrowHead(x2, y, 0, color, head);
};

const cropMarks = (x, y, w, h, color = 'rgba(220, 229, 255, 0.4)', len = 9, gap = 5) => {
  const L = (x1, y1, x2, y2) => rule(x1, y1, x2, y2, color, 1);
  return [
    // top-left
    L(x - gap - len, y, x - gap, y), L(x, y - gap - len, x, y - gap),
    // top-right
    L(x + w + gap, y, x + w + gap + len, y), L(x + w, y - gap - len, x + w, y - gap),
    // bottom-left
    L(x - gap - len, y + h, x - gap, y + h), L(x, y + h + gap, x, y + h + gap + len),
    // bottom-right
    L(x + w + gap, y + h, x + w + gap + len, y + h), L(x + w, y + h + gap, x + w, y + h + gap + len)
  ].join('');
};

/* ------------------------------------------------------------------ paper specimens */

const paper = (x, y, w, h, C, opts = {}) => {
  const { fill = C.paper, shadow = true, edge = C.paperEdge, sheet = true } = opts;
  const s = shadow
    ? `<rect x="${x + 7}" y="${y + 8}" width="${w}" height="${h}" fill="#000000" fill-opacity="0.32"/>`
    : '';
  return s + (sheet
    ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${edge}" stroke-width="1"/>`
    : '');
};

const paperSkeleton = (x, y, w, C, h = 7, opacity = 1) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.paperInk}" fill-opacity="${(0.14 * opacity).toFixed(3)}"/>`;

/** Paper browser window: returns chrome + body; callers draw content inside. */
function browserWindow(x, y, w, h, C, url = 'live URL', opts = {}) {
  const { bar = 32, fill = C.paper, chrome = C.paperChrome } = opts;
  const dots = [0, 1, 2].map((i) => `<circle cx="${x + 18 + i * 12}" cy="${y + bar / 2}" r="3.2" fill="${C.paperInk}" fill-opacity="${i === 0 ? '0.34' : '0.2'}"/>`).join('');
  return `
  ${paper(x, y, w, h, C, { fill, edge: C.paperEdge })}
  <path d="M${x} ${y + bar} V${y} H${x + w} V${y + bar} Z" fill="${chrome}"/>
  ${rule(x, y + bar, x + w, y + bar, C.paperRule)}
  ${dots}
  <rect x="${x + 58}" y="${y + 7}" width="${w - 58 - 14}" height="${bar - 14}" fill="${C.paper}" fill-opacity="0.72" stroke="${C.paperRule}" stroke-width="1"/>
  ${mono(x + 68, y + bar - 9, url, { size: 10.5, fill: C.paperMuted, ls: 0.3 })}`;
}

/** Rotated rubber-stamp style label. */
function stamp(x, y, text, C, opts = {}) {
  const { angle = -5, color = C.accent, size = 13, padX = 12, padY = 8, fill = 'none', weight = 700, ls = 1.6 } = opts;
  const w = textWidth(text, size, 'sans', ls) + padX * 2;
  const h = size + padY * 2;
  return `<g transform="rotate(${angle} ${x} ${y})">
    <rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" fill="${fill}" stroke="${color}" stroke-width="1.6"/>
    <text x="${x}" y="${y + size * 0.34}" text-anchor="middle" class="t" font-size="${size}" font-weight="${weight}" letter-spacing="${ls}" fill="${color}">${esc(text)}</text>
  </g>`;
}

/* ------------------------------------------------------------------ frame */

function fitTitle(titleLines, maxW = 990, maxSize = 86) {
  let size = maxSize;
  const widthAt = (s) => titleLines.reduce((m, segs) => {
    const w = segs.reduce((sum, [t]) => sum + textWidth(t, s, 'serif'), 0);
    return Math.max(m, w);
  }, 0);
  while (size > 56 && widthAt(size) > maxW) size -= 2;
  return size;
}

function titleBlock(titleLines, C, opts = {}) {
  const size = fitTitle(titleLines, opts.maxW || 990, opts.maxSize || 86);
  const lh = Math.round(size * 0.88);
  const first = opts.first || 202;
  return titleLines.map((segs, i) => {
    const inner = segs.map(([t, italic]) => italic ? `<tspan font-style="italic">${esc(t)}</tspan>` : esc(t)).join('');
    return `<text x="${M}" y="${first + i * lh}" class="s" font-size="${size}" fill="${C.ink}">${inner}</text>`;
  }).join('');
}

function frame(spec) {
  const group = GROUPS[spec.group];
  const C = palette(spec.accent || group.accent);
  const labelText = `${group.label} ${spec.index}`;
  const mastW = textWidth('TCC CERT+', 17, 'sans', 2.6);
  const kicker = sans(M, 122, spec.kicker.toUpperCase(), { size: 16, fill: C.accent, weight: 700, ls: 2.1 });
  const footerLeft = spec.footer;
  const footer = sans(M, 700, footerLeft.toUpperCase(), { size: 13.5, fill: C.soft, weight: 700, ls: 1.4 }) +
    sans(R, 700, 'THE CODING COMPANY', { size: 13.5, fill: C.soft, weight: 700, ls: 1.5, anchor: 'end' });

  const ghost = `<text x="${R}" y="272" text-anchor="end" class="s" font-size="232" fill="${C.accent}" fill-opacity="0.085">${esc(spec.index)}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(spec.aria)}">
  <title>${esc(spec.aria)}</title>
  <style>
    @font-face{font-family:'Instrument Serif';font-style:normal;font-weight:400;font-display:block;src:url(data:font/woff2;base64,${SERIF_REGULAR}) format('woff2')}
    @font-face{font-family:'Instrument Serif';font-style:italic;font-weight:400;font-display:block;src:url(data:font/woff2;base64,${SERIF_ITALIC}) format('woff2')}
    .t{font-family:'Helvetica Neue',Helvetica,Arial,sans-serif}
    .s{font-family:'Instrument Serif',Georgia,'Times New Roman',serif}
    .m{font-family:'SF Mono',Menlo,Consolas,'Liberation Mono',monospace}
  </style>
  <rect width="${W}" height="${H}" fill="${C.bg}"/>
  <rect x="14" y="14" width="${W - 28}" height="${H - 28}" fill="none" stroke="${C.ink}" stroke-opacity="0.055" stroke-width="1"/>

  <text x="${M}" y="64" class="t" font-size="17" font-weight="700" letter-spacing="2.6" fill="${C.ink}">TCC CERT+</text>
  <text x="${M + mastW + 14}" y="64" class="t" font-size="17" font-weight="700" letter-spacing="2.4" fill="${C.accent}">${esc(labelText)}</text>
  <text x="${R}" y="64" text-anchor="end" class="t" font-size="15" font-weight="700" letter-spacing="1.8" fill="${C.soft}">${esc(group.mastRight)}</text>
  ${rule(M, 86, R, 86, C.ruleStrong)}
  ${ghost}
  ${kicker}
  ${titleBlock(spec.title, C, spec.titleOpts || {})}

  ${spec.body(C)}

  ${rule(M, 670, R, 670, C.ruleStrong)}
  ${footer}
</svg>`;
}

module.exports = {
  W, H, M, R, SAFE_W, GROUPS,
  esc, hexToRgb, mixHex, textWidth, wrap, palette,
  sans, mono, serif, label, micro,
  rule, panel, skeleton, lineThrough,
  check, checkCircle, slashCircle, arrowHead, arrowRight,
  cropMarks, paper, paperSkeleton, browserWindow, stamp,
  frame, fitTitle, titleBlock
};

'use strict';

/**
 * Eight backdrop plates for the CERT+ industry catalogue cards on /cert-plus/.
 *
 * Direction: "tools of the trade" — a bold, flat, cut-paper still life of the
 * objects people in each industry actually work with. A warm dark ground
 * carries a single muted colour field; the hero objects sit upper-right and
 * lower-right so they stay visible around the card copy, certificates tray
 * and CTA. No stock photos, no UI screenshots, no abstract tech clichés.
 *
 * Canvas 1200x640. Active desktop card is 741x397 (plate scale 0.6175):
 *   - card copy:  plate y 68-116 (one description line), count pill x 68-397
 *   - tray:       plate x 68-1111, y 246-456 (semi-transparent over the art)
 *   - CTA button: plate x 68-837, y 515-583
 * so the clear zones are the top band y 122-246 and the bottom-right
 * x 837-1074, y 456-594.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
void fs;
void path;

const W = 1200;
const H = 640;
const ACCENT = '#D6B166';

/* --------------------------------------------------------------- palette */

const INK = '#16120c';
const INK2 = '#221a12';
const INK3 = '#2c2318';
const CREAM = '#EFE7D6';
const CREAM2 = '#D9CEB8';
const PAPER = '#F5EDDC';
const GOLD = '#D6B166';
const GOLD_DEEP = '#B0863C';
const GOLD_LIGHT = '#F1DDA8';

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
}

function mix(a, b, t) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

/* ---------------------------------------------------------------- helpers */

function txt(x, y, t, o = {}) {
  return `<text x="${x}" y="${y}" class="${o.mono ? 'm' : 't'}" font-size="${o.size || 11}" font-weight="${o.weight || 400}" fill="${o.fill || CREAM}" fill-opacity="${o.op ?? 1}" letter-spacing="${o.ls || 0}" text-anchor="${o.anchor || 'start'}">${esc(t)}</text>`;
}

function checkMark(x, y, size, color, width = 3) {
  return `<path d="M ${x} ${y} l ${(size * 0.34).toFixed(1)} ${(size * 0.34).toFixed(1)} l ${(size * 0.68).toFixed(1)} ${(-size * 0.78).toFixed(1)}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

/** Smooth SVG path through points (Catmull-Rom → cubic Bézier). */
function smooth(points) {
  if (!points.length) return '';
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2[0]} ${p2[1]}`;
  }
  return d;
}

/** The shared colour field behind every still life. */
function slab(accent) {
  const fill = mix(accent, INK, 0.14);
  return `
  <rect x="556" y="136" width="720" height="472" rx="38" fill="#000000" fill-opacity="0.3"/>
  <rect x="548" y="122" width="720" height="472" rx="38" fill="${fill}"/>
  <rect x="548" y="122" width="720" height="472" rx="38" fill="url(#ht)"/>
  <g clip-path="url(#slab-clip)">
    <circle cx="548" cy="122" r="188" fill="${CREAM}" fill-opacity="0.08"/>
    <circle cx="1074" cy="594" r="210" fill="${INK}" fill-opacity="0.14"/>
  </g>
  <rect x="562" y="136" width="720" height="444" rx="28" fill="none" stroke="${CREAM}" stroke-opacity="0.16"/>`;
}

/* ------------------------------------------------------------------ frame */

function frame(spec) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(spec.aria)}">
  <title>${esc(spec.aria)}</title>
  <style>
    .t{font-family:'Helvetica Neue',Helvetica,Arial,sans-serif}
    .m{font-family:'SF Mono',Menlo,Consolas,'Liberation Mono',monospace}
  </style>
  <defs>
    <pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.05" fill="#F4ECDC" fill-opacity="0.05"/>
    </pattern>
    <pattern id="ht" width="12" height="12" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="3" r="1.5" fill="${INK}" fill-opacity="0.13"/>
    </pattern>
    <clipPath id="slab-clip">
      <rect x="548" y="122" width="720" height="472" rx="38"/>
    </clipPath>
    ${spec.defs || ''}
  </defs>

  <rect width="${W}" height="${H}" fill="${INK}"/>
  <rect width="${W}" height="${H}" fill="url(#dots)"/>
  <rect x="16" y="16" width="${W - 32}" height="${H - 32}" rx="4" fill="none" stroke="${CREAM}" stroke-opacity="0.07"/>

  ${spec.art()}

  ${txt(56, 49, `TCC CERT+ / INDUSTRY ${spec.index}`, { size: 11, ls: 1.9, fill: CREAM, op: 0.55, weight: 500 })}
  ${txt(1180, 52, spec.tracks, { size: 8.6, ls: 1.35, fill: CREAM, op: 0.82, weight: 600, anchor: 'end' })}
  <rect x="1140" y="27" width="40" height="4" rx="2" fill="${GOLD}" fill-opacity="0.9"/>

  ${txt(56, 607, 'THE CODING COMPANY · CERT+ INDUSTRIES', { size: 9.8, ls: 1.5, fill: CREAM, op: 0.4, weight: 500 })}
  ${spec.note ? txt(1088, 607, spec.note, { size: 9.2, ls: 1.3, fill: CREAM, op: 0.36, weight: 500, anchor: 'end' }) : ''}
</svg>
`;
}

/* ----------------------------------------------------- 01 Software & IT */

function softwareArt() {
  const accent = '#5E7F8C';
  const rowSpecs = [
    [[44, GOLD_DEEP], [76, '#3D5A63'], [30, '#2A2018']],
    [[18, '#A45B3D'], [66, '#2A2018']],
    [[28, '#2A2018'], [58, GOLD_DEEP], [42, '#2A2018']],
    [[34, '#3D5A63'], [92, '#2A2018']],
    [[22, '#2A2018'], [72, '#A45B3D'], [30, '#2A2018']],
    [[40, GOLD_DEEP], [48, '#2A2018'], [50, '#3D5A63']],
    [[26, '#2A2018'], [82, '#2A2018']],
    [[56, '#3D5A63'], [34, GOLD_DEEP]],
    [[30, GOLD_DEEP], [68, '#2A2018']]
  ];
  const rows = rowSpecs.map((tokens, i) => {
    const y = 190 + i * 18.6;
    const indent = i === 2 || i === 3 || i === 6 ? 14 : 0;
    let x = 690 + indent;
    const parts = tokens.map(([w, fill]) => {
      const r = `<rect x="${x}" y="${y}" width="${w}" height="7" rx="3.5" fill="${fill}" fill-opacity="${fill === '#2A2018' ? 0.82 : 0.95}"/>`;
      x += w + 7;
      return r;
    }).join('');
    return parts;
  }).join('');

  const gutters = Array.from({ length: 9 }, (_, i) =>
    `<rect x="664" y="${192 + i * 18.6}" width="8" height="2.6" rx="1.3" fill="${INK}" fill-opacity="0.34"/>`
  ).join('');

  const checks = [
    ['tests pass', 500],
    ['scope matches', 523],
    ['rollback ready', 546]
  ].map(([t, y]) => `
    <circle cx="826" cy="${y - 4}" r="8" fill="${GOLD}"/>
    ${checkMark(820.5, y - 4.5, 11, INK, 2)}
    ${txt(842, y, t, { size: 11.8, fill: CREAM, op: 0.88 })}`
  ).join('');

  return `
  ${slab(accent)}
  <g>
    <rect x="650" y="161" width="332" height="236" rx="18" fill="#000000" fill-opacity="0.28"/>
    <rect x="640" y="150" width="332" height="236" rx="18" fill="#1E1811" stroke="${CREAM}" stroke-opacity="0.26" stroke-width="2"/>
    <circle cx="806" cy="161" r="3" fill="${CREAM}" fill-opacity="0.4"/>
    <rect x="656" y="172" width="300" height="196" rx="6" fill="#F4ECD9"/>
    <rect x="656" y="172" width="26" height="196" rx="6" fill="#E4D9C2"/>
    ${gutters}
    <rect x="680" y="184" width="268" height="18" rx="4" fill="${GOLD}" fill-opacity="0.22"/>
    ${rows}
    <path d="M 632 386 H 980 L 1022 420 H 590 Z" fill="#241C14" stroke="${CREAM}" stroke-opacity="0.22" stroke-width="2"/>
    <path d="M 610 400 H 1002 M 600 411 H 1012" stroke="${CREAM}" stroke-opacity="0.2" stroke-width="4" stroke-linecap="round" stroke-dasharray="12 8"/>
  </g>
  <g>
    <rect x="806" y="432" width="252" height="150" rx="12" fill="#000000" fill-opacity="0.32"/>
    <rect x="800" y="426" width="252" height="150" rx="12" fill="#1B1510" stroke="${GOLD}" stroke-opacity="0.72" stroke-width="1.6"/>
    <circle cx="819" cy="444" r="3.6" fill="${GOLD}"/>
    <circle cx="832" cy="444" r="3.6" fill="${CREAM}" fill-opacity="0.5"/>
    <circle cx="845" cy="444" r="3.6" fill="#A45B3D"/>
    <text x="1036" y="448" class="m" font-size="8.4" letter-spacing="1.4" fill="${CREAM}" fill-opacity="0.38" text-anchor="end">CHECKS</text>
    <line x1="816" y1="458" x2="1036" y2="458" stroke="${CREAM}" stroke-opacity="0.12"/>
    <text x="818" y="482" class="m" font-size="12.2" fill="${CREAM}" fill-opacity="0.92"><tspan fill="${GOLD}">$</tspan> npm run checks</text>
    ${checks}
    <text x="818" y="565" class="m" font-size="7.6" letter-spacing="1.05" fill="${CREAM}" fill-opacity="0.36">SPECIMEN · NOT A LIVE BUILD</text>
  </g>`;
}

/* ---------------------------------------- 02 AI, Data & Emerging Tech */

function dataArt() {
  const accent = '#4F8C7C';
  const pts = [
    [604, 508], [652, 474], [700, 486], [746, 432], [794, 446], [836, 384],
    [878, 396], [916, 328], [950, 250], [988, 208], [1030, 184]
  ];
  const line = smooth(pts);
  const area = `${line} L ${pts[pts.length - 1][0]} 560 L ${pts[0][0]} 560 Z`;
  const grid = [196, 252, 308, 364, 420, 476, 532].map((y) =>
    `<line x1="590" y1="${y}" x2="1040" y2="${y}" stroke="${CREAM}" stroke-opacity="0.13"/>`
  ).join('');
  const dots = pts.map(([x, y], i) =>
    `<circle cx="${x}" cy="${y}" r="${i % 2 ? 6.5 : 8}" fill="${i === 8 ? GOLD_LIGHT : GOLD}" stroke="${INK}" stroke-width="2.6"/>`
  ).join('');
  const heat = [
    [0.14, 0.24, 0.55, 0.85, 0.4, 0.2],
    [0.2, 0.62, 0.9, 0.35, 0.16, 0.12],
    [0.12, 0.3, 0.45, 0.72, 0.58, 0.24],
    [0.08, 0.14, 0.2, 0.4, 0.86, 0.64]
  ];
  const cells = heat.map((row, r) =>
    row.map((v, c) => {
      const x = 862 + c * 30;
      const y = 480 + r * 21;
      const fill = v > 0.7 ? GOLD : v > 0.35 ? CREAM : '#6FB09D';
      return `<rect x="${x}" y="${y}" width="25" height="14" rx="3" fill="${fill}" fill-opacity="${v}"/>`;
    }).join('')
  ).join('');

  return `
  ${slab(accent)}
  <g clip-path="url(#slab-clip)">
    ${grid}
    <path d="${area}" fill="${INK}" fill-opacity="0.24"/>
    <path d="${line}" fill="none" stroke="${CREAM}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
    ${dots}
  </g>
  <g>
    <circle cx="963" cy="243" r="58" fill="#000000" fill-opacity="0.28"/>
    <line x1="1002" y1="286" x2="1050" y2="334" stroke="${INK}" stroke-width="24" stroke-linecap="round"/>
    <line x1="1000" y1="284" x2="1046" y2="330" stroke="${GOLD}" stroke-width="15" stroke-linecap="round"/>
    <circle cx="958" cy="236" r="58" fill="#1F1811" stroke="${GOLD}" stroke-width="14"/>
    <circle cx="958" cy="236" r="48" fill="none" stroke="${CREAM}" stroke-opacity="0.26" stroke-width="2"/>
    <g clip-path="url(#lens-clip)">
      <path d="M 918 268 C 936 244, 956 252, 974 230 S 996 206, 1004 200" fill="none" stroke="${CREAM}" stroke-width="7" stroke-linecap="round"/>
      <circle cx="944" cy="246" r="7" fill="${GOLD}"/>
      <circle cx="980" cy="222" r="7" fill="${GOLD}"/>
    </g>
  </g>
  <g>
    <rect x="854" y="454" width="208" height="132" rx="10" fill="#000000" fill-opacity="0.3"/>
    <rect x="848" y="448" width="208" height="132" rx="10" fill="#1B1510" stroke="${CREAM}" stroke-opacity="0.26" stroke-width="1.4"/>
    ${txt(862, 470, 'DATA / SPECIMEN', { size: 8.2, ls: 1.2, fill: GOLD, weight: 600, mono: true })}
    ${cells}
    ${txt(862, 568, 'SPECIMEN · ILLUSTRATIVE', { size: 7.4, ls: 1, fill: CREAM, op: 0.38, mono: true })}
  </g>`;
}

/* -------------------------------------------------- 03 Cybersecurity */

function securityArt() {
  const accent = '#B8573A';
  return `
  ${slab(accent)}
  <g>
    <path d="M 730 318 V 254 A 98 98 0 0 1 926 254 V 318" fill="none" stroke="#000000" stroke-opacity="0.28" stroke-width="52" stroke-linecap="round" transform="translate(6 8)"/>
    <path d="M 730 318 V 254 A 98 98 0 0 1 926 254 V 318" fill="none" stroke="${INK}" stroke-width="50" stroke-linecap="round"/>
    <path d="M 730 318 V 254 A 98 98 0 0 1 926 254 V 318" fill="none" stroke="${GOLD}" stroke-width="30" stroke-linecap="round"/>
    <path d="M 735 300 V 256 A 93 93 0 0 1 812 165" fill="none" stroke="${GOLD_LIGHT}" stroke-opacity="0.5" stroke-width="6" stroke-linecap="round"/>
  </g>
  <g>
    <rect x="702" y="290" width="288" height="242" rx="34" fill="#000000" fill-opacity="0.32"/>
    <rect x="692" y="278" width="288" height="242" rx="34" fill="${CREAM}" stroke="${INK}" stroke-width="6"/>
    <rect x="692" y="278" width="288" height="242" rx="34" fill="url(#ht)" opacity="0.55"/>
    <rect x="708" y="294" width="256" height="210" rx="22" fill="none" stroke="${GOLD_DEEP}" stroke-opacity="0.55" stroke-width="2"/>
    <circle cx="836" cy="366" r="48" fill="none" stroke="${GOLD_DEEP}" stroke-opacity="0.7" stroke-width="4"/>
    <circle cx="836" cy="366" r="32" fill="${INK}"/>
    <path d="M 823 382 H 849 L 859 452 H 813 Z" fill="${INK}"/>
    <circle cx="748" cy="310" r="5.5" fill="${GOLD_DEEP}" fill-opacity="0.7"/>
    <circle cx="924" cy="310" r="5.5" fill="${GOLD_DEEP}" fill-opacity="0.7"/>
  </g>
  <g transform="rotate(-8 976 520)">
    <rect x="892" y="474" width="176" height="106" rx="14" fill="#000000" fill-opacity="0.3"/>
    <rect x="888" y="468" width="176" height="106" rx="14" fill="${GOLD}" stroke="${INK}" stroke-width="5"/>
    <rect x="892" y="482" width="168" height="18" rx="6" fill="${INK}"/>
    <rect x="906" y="514" width="40" height="32" rx="6" fill="${CREAM}" stroke="${INK}" stroke-width="3"/>
    <path d="M 918 514 V 506 H 934 V 514 M 916 526 H 936 M 916 535 H 928" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <rect x="962" y="518" width="76" height="7" rx="3.5" fill="${INK}" fill-opacity="0.75"/>
    <rect x="962" y="534" width="52" height="7" rx="3.5" fill="${INK}" fill-opacity="0.42"/>
    <g transform="translate(1016 540)">
      <rect x="-9" y="-3" width="18" height="15" rx="3" fill="${INK}"/>
      <path d="M -5 -3 V -7 A 5 5 0 0 1 5 -7 V -3" fill="none" stroke="${INK}" stroke-width="3"/>
    </g>
  </g>`;
}

/* ------------------------------------------------------ 04 Healthcare */

function healthcareArt() {
  const accent = '#6F8F6A';
  const ecg = 'M 582 210 H 712 L 730 188 L 748 210 H 766 L 788 150 L 814 276 L 840 184 L 860 210 H 902 L 920 194 L 938 210 H 1044';
  return `
  ${slab(accent)}
  <g clip-path="url(#slab-clip)">
    <path d="${ecg}" fill="none" stroke="${INK}" stroke-opacity="0.22" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${ecg}" fill="none" stroke="${CREAM}" stroke-opacity="0.85" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="1044" cy="210" r="6" fill="${GOLD}"/>
  </g>
  <g>
    <path d="M 752 166 C 716 232, 704 302, 752 350 C 794 392, 862 388, 904 444" fill="none" stroke="${INK}" stroke-opacity="0.28" stroke-width="28" stroke-linecap="round" transform="translate(6 8)"/>
    <path d="M 752 166 C 716 232, 704 302, 752 350 C 794 392, 862 388, 904 444" fill="none" stroke="${INK}" stroke-width="26" stroke-linecap="round"/>
    <path d="M 872 166 C 890 230, 872 298, 830 334 C 802 358, 772 360, 752 350" fill="none" stroke="${INK}" stroke-width="26" stroke-linecap="round"/>
    <path d="M 752 166 C 716 232, 704 302, 752 350 C 794 392, 862 388, 904 444" fill="none" stroke="${CREAM}" stroke-width="16" stroke-linecap="round"/>
    <path d="M 872 166 C 890 230, 872 298, 830 334 C 802 358, 772 360, 752 350" fill="none" stroke="${CREAM}" stroke-width="16" stroke-linecap="round"/>
    <rect x="746" y="140" width="14" height="34" rx="7" fill="${GOLD}" stroke="${INK}" stroke-width="4"/>
    <rect x="864" y="140" width="14" height="34" rx="7" fill="${GOLD}" stroke="${INK}" stroke-width="4"/>
    <circle cx="752" cy="346" r="14" fill="${GOLD}" stroke="${INK}" stroke-width="4"/>
  </g>
  <g>
    <circle cx="956" cy="506" r="76" fill="#000000" fill-opacity="0.3"/>
    <circle cx="950" cy="500" r="72" fill="${GOLD}" stroke="${INK}" stroke-width="6"/>
    <circle cx="950" cy="500" r="54" fill="${CREAM}" stroke="${INK}" stroke-width="4"/>
    <circle cx="950" cy="500" r="36" fill="none" stroke="${GOLD_DEEP}" stroke-width="5"/>
    <circle cx="950" cy="500" r="9" fill="${INK}"/>
    <path d="M 888 456 L 904 444" stroke="${INK}" stroke-width="20" stroke-linecap="round"/>
    <path d="M 888 456 L 904 444" stroke="${CREAM}" stroke-width="12" stroke-linecap="round"/>
  </g>`;
}

/* ------------------------------------------------- 05 Finance & Banking */

function financeArt() {
  const accent = '#C2913F';
  const keyRows = [
    ['7', '8', '9', '÷'],
    ['4', '5', '6', '×'],
    ['1', '2', '3', '−'],
    ['0', '.', '+', '=']
  ];
  const keys = keyRows.map((row, r) =>
    row.map((k, c) => {
      const x = 670 + c * 51;
      const y = 258 + r * 53;
      const op = c === 3 || k === '+' || k === '=';
      const fill = op ? (k === '=' ? GOLD_DEEP : GOLD) : '#F3EAD6';
      const col = op && k === '=' ? CREAM : INK;
      return `
      <rect x="${x}" y="${y}" width="43" height="44" rx="9" fill="${fill}" stroke="${INK}" stroke-opacity="0.25" stroke-width="1.5"/>
      <text x="${x + 21.5}" y="${y + 29}" class="t" font-size="20" font-weight="600" fill="${col}" text-anchor="middle">${k}</text>`;
    }).join('')
  ).join('');

  function stack(x, baseY, count, label) {
    const coins = [];
    for (let i = 0; i < count; i++) {
      const cy = baseY - i * 13;
      coins.push(`<ellipse cx="${x}" cy="${cy + 7}" rx="35" ry="12" fill="${GOLD_DEEP}" stroke="${INK}" stroke-width="3"/>`);
      coins.push(`<ellipse cx="${x}" cy="${cy}" rx="35" ry="12" fill="${GOLD}" stroke="${INK}" stroke-width="3"/>`);
      if (i === count - 1) coins.push(`<ellipse cx="${x}" cy="${cy}" rx="24" ry="7.5" fill="none" stroke="${GOLD_LIGHT}" stroke-opacity="0.7" stroke-width="2"/>`);
    }
    return `<g>${coins.join('')}${label ? `<text x="${x}" y="${baseY - (count - 1) * 13 + 5}" class="t" font-size="13" font-weight="700" fill="${INK}" text-anchor="middle">₹</text>` : ''}</g>`;
  }

  return `
  ${slab(accent)}
  <g transform="rotate(-2 772 320)">
    <rect x="658" y="162" width="252" height="344" rx="24" fill="#000000" fill-opacity="0.3"/>
    <rect x="650" y="150" width="252" height="344" rx="24" fill="${CREAM}" stroke="${INK}" stroke-width="6"/>
    <rect x="650" y="150" width="252" height="344" rx="24" fill="url(#ht)" opacity="0.4"/>
    <rect x="672" y="172" width="208" height="70" rx="10" fill="#1E1811"/>
    <rect x="672" y="172" width="208" height="70" rx="10" fill="none" stroke="${GOLD_DEEP}" stroke-opacity="0.7" stroke-width="2"/>
    <text x="692" y="224" class="t" font-size="44" font-weight="700" fill="${GOLD}">₹</text>
    <circle cx="838" cy="207" r="17" fill="${GOLD}"/>
    ${checkMark(830, 207, 17, INK, 3.2)}
    ${keys}
  </g>
  <g>
    ${stack(902, 568, 4, false)}
    ${stack(966, 568, 7, true)}
    ${stack(1028, 568, 3, true)}
  </g>`;
}

/* --------------------------------------------------- 06 Marketing & PR */

function marketingArt() {
  const accent = '#C4685C';
  return `
  ${slab(accent)}
  <g transform="rotate(-17 800 300)">
    <rect x="738" y="356" width="60" height="122" rx="20" fill="#000000" fill-opacity="0.28" transform="translate(8 8)"/>
    <rect x="738" y="356" width="60" height="122" rx="20" fill="${INK2}" stroke="${INK}" stroke-width="6"/>
    <rect x="750" y="398" width="36" height="7" rx="3.5" fill="${GOLD}" fill-opacity="0.8"/>
    <rect x="750" y="416" width="36" height="7" rx="3.5" fill="${GOLD}" fill-opacity="0.5"/>
    <path d="M 690 280 L 958 198 Q 994 300 958 402 L 690 320 Z" fill="#000000" fill-opacity="0.28" transform="translate(8 9)"/>
    <path d="M 690 280 L 958 198 Q 994 300 958 402 L 690 320 Z" fill="${CREAM}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
    <path d="M 690 280 L 700 282 V 318 L 690 320 Z" fill="${GOLD}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <rect x="618" y="270" width="60" height="64" rx="16" fill="${GOLD}" stroke="${INK}" stroke-width="6"/>
    <rect x="672" y="288" width="26" height="28" fill="${CREAM2}" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="958" cy="300" rx="42" ry="103" fill="${GOLD}" stroke="${INK}" stroke-width="7"/>
    <ellipse cx="958" cy="300" rx="27" ry="80" fill="#201811"/>
    <path d="M 760 279 L 770 322" stroke="${GOLD_DEEP}" stroke-width="8" stroke-linecap="round" opacity="0.55"/>
    <path d="M 840 256 L 848 338" stroke="${GOLD_DEEP}" stroke-width="8" stroke-linecap="round" opacity="0.55"/>
  </g>
  <g stroke-linecap="round" fill="none">
    <path d="M 1006 208 L 1042 176" stroke="${INK}" stroke-width="22"/>
    <path d="M 1006 208 L 1042 176" stroke="${GOLD}" stroke-width="13"/>
    <path d="M 1012 244 L 1056 232" stroke="${INK}" stroke-width="22"/>
    <path d="M 1012 244 L 1056 232" stroke="${GOLD}" stroke-width="13"/>
    <path d="M 1004 278 L 1044 292" stroke="${INK}" stroke-width="22"/>
    <path d="M 1004 278 L 1044 292" stroke="${CREAM}" stroke-width="13"/>
  </g>
  <g transform="rotate(-3 958 525)">
    <rect x="864" y="474" width="198" height="118" rx="12" fill="#000000" fill-opacity="0.3"/>
    <rect x="858" y="468" width="198" height="118" rx="12" fill="#1B1510" stroke="${GOLD}" stroke-opacity="0.55" stroke-width="1.5"/>
    <rect x="872" y="482" width="54" height="19" rx="9.5" fill="${GOLD}"/>
    <text x="899" y="495.5" class="t" font-size="8.6" font-weight="700" letter-spacing="1" fill="${INK}" text-anchor="middle">PRESS</text>
    <text x="936" y="495" class="m" font-size="8" letter-spacing="1" fill="${CREAM}" fill-opacity="0.55">KIT</text>
    <rect x="872" y="514" width="154" height="9" rx="4.5" fill="${CREAM}" fill-opacity="0.92"/>
    <rect x="872" y="530" width="112" height="7" rx="3.5" fill="${CREAM}" fill-opacity="0.48"/>
    <rect x="872" y="544" width="142" height="7" rx="3.5" fill="${CREAM}" fill-opacity="0.3"/>
    <text x="872" y="573" class="m" font-size="7.4" letter-spacing="1" fill="${CREAM}" fill-opacity="0.38">SPECIMEN · NOT A LIVE CAMPAIGN</text>
  </g>`;
}

/* -------------------------------------------- 07 Executive & Leadership */

function kingPiece(cx, baseY) {
  return `
  <g transform="translate(${cx} ${baseY})">
    <g fill="#000000" fill-opacity="0.28" transform="translate(9 5)">
      <path d="M -86 0 H 86 L 76 -28 H -76 Z"/>
      <path d="M -68 -28 H 68 L 60 -54 H -60 Z"/>
      <path d="M -52 -54 C -46 -120, -30 -160, -26 -212 L 26 -212 C 30 -160, 46 -120, 52 -54 Z"/>
      <rect x="-46" y="-240" width="92" height="28" rx="14"/>
      <path d="M -40 -240 C -42 -292, -22 -318, 0 -322 C 22 -318, 42 -292, 40 -240 Z"/>
      <path d="M -8 -374 H 8 V -350 H 30 V -334 H 8 V -318 H -8 V -334 H -30 V -350 H -8 Z"/>
    </g>
    <path d="M -86 0 H 86 L 76 -28 H -76 Z" fill="${CREAM}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <rect x="-78" y="-39" width="156" height="6" fill="${GOLD_DEEP}" fill-opacity="0.6"/>
    <path d="M -68 -28 H 68 L 60 -54 H -60 Z" fill="${CREAM}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M -52 -54 C -46 -120, -30 -160, -26 -212 L 26 -212 C 30 -160, 46 -120, 52 -54 Z" fill="${CREAM}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M -30 -102 H 30 M -22 -130 H 22" stroke="${GOLD_DEEP}" stroke-width="5" stroke-linecap="round" opacity="0.7"/>
    <rect x="-46" y="-240" width="92" height="28" rx="14" fill="${GOLD}" stroke="${INK}" stroke-width="6"/>
    <path d="M -40 -240 C -42 -292, -22 -318, 0 -322 C 22 -318, 42 -292, 40 -240 Z" fill="${GOLD}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M -13 -374 H 13 V -350 H 30 V -334 H 13 V -318 H -13 V -334 H -30 V -350 H -13 Z" fill="${GOLD_LIGHT}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="0" cy="-282" r="6" fill="${INK}"/>
  </g>`;
}

function queenPiece(cx, baseY) {
  return `
  <g transform="translate(${cx} ${baseY})">
    <g fill="#000000" fill-opacity="0.28" transform="translate(8 5)">
      <path d="M -72 0 H 72 L 62 -26 H -62 Z"/>
      <path d="M -56 -26 H 56 L 48 -50 H -48 Z"/>
      <path d="M -42 -50 C -38 -110, -24 -150, -22 -200 L 22 -200 C 24 -150, 38 -110, 42 -50 Z"/>
      <path d="M -44 -200 L -52 -252 L -26 -230 L 0 -268 L 26 -230 L 52 -252 L 44 -200 Z"/>
      <circle cx="0" cy="-278" r="10"/>
    </g>
    <path d="M -72 0 H 72 L 62 -26 H -62 Z" fill="${CREAM}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M -65 -37" stroke="${GOLD_DEEP}" stroke-width="0"/>
    <rect x="-64" y="-37" width="128" height="6" fill="${GOLD_DEEP}" fill-opacity="0.6"/>
    <path d="M -56 -26 H 56 L 48 -50 H -48 Z" fill="${CREAM}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M -42 -50 C -38 -110, -24 -150, -22 -200 L 22 -200 C 24 -150, 38 -110, 42 -50 Z" fill="${CREAM}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M -26 -94 H 26 M -18 -120 H 18" stroke="${GOLD_DEEP}" stroke-width="5" stroke-linecap="round" opacity="0.7"/>
    <path d="M -44 -200 L -52 -252 L -26 -230 L 0 -268 L 26 -230 L 52 -252 L 44 -200 Z" fill="${GOLD}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <circle cx="-52" cy="-254" r="7" fill="${GOLD_LIGHT}" stroke="${INK}" stroke-width="4"/>
    <circle cx="52" cy="-254" r="7" fill="${GOLD_LIGHT}" stroke="${INK}" stroke-width="4"/>
    <circle cx="0" cy="-272" r="9" fill="${GOLD_LIGHT}" stroke="${INK}" stroke-width="4"/>
  </g>`;
}

function executiveArt() {
  const accent = '#5E6C8F';
  const boardX = 724;
  const boardY = 506;
  const sq = 41;
  const squares = [];
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 8; c++) {
      const dark = (r + c) % 2 === 0;
      const hi = r === 0 && c === 5;
      const fill = hi ? GOLD : dark ? INK2 : CREAM;
      squares.push(`<rect x="${boardX + c * sq}" y="${boardY + r * sq}" width="${sq}" height="${sq}" fill="${fill}" fill-opacity="${dark && !hi ? 1 : 0.92}"/>`);
    }
  }
  return `
  ${slab(accent)}
  <g>
    <rect x="${boardX + 6}" y="${boardY + 8}" width="${sq * 8}" height="${sq * 2}" rx="6" fill="#000000" fill-opacity="0.3"/>
    <g>${squares.join('')}</g>
    <rect x="${boardX}" y="${boardY}" width="${sq * 8}" height="${sq * 2}" rx="4" fill="none" stroke="${GOLD}" stroke-width="3"/>
  </g>
  ${queenPiece(862, 524)}
  ${kingPiece(974, 524)}
  <g>
    <circle cx="700" cy="524" r="26" fill="${CREAM}" stroke="${INK}" stroke-width="5"/>
    <rect x="684" y="552" width="32" height="22" rx="6" fill="${CREAM}" stroke="${INK}" stroke-width="5"/>
    <rect x="678" y="572" width="44" height="10" rx="4" fill="${GOLD}" stroke="${INK}" stroke-width="4"/>
  </g>`;
}

/* ------------------------------------------------------ 08 Foundation */

function foundationArt() {
  const accent = '#8C9A5E';
  const blocks = [
    { x: 568, w: 112, top: 414, fill: GOLD, ink: INK, num: '01', label: 'TASK' },
    { x: 694, w: 112, top: 316, fill: CREAM, ink: INK, num: '02', label: 'PROMPT' },
    { x: 820, w: 112, top: 222, fill: GOLD, ink: INK, num: '03', label: 'CHECK' },
    { x: 946, w: 112, top: 140, fill: CREAM, ink: INK, num: '04', label: 'USE' }
  ];
  const blockSvg = blocks.map((b, i) => {
    const d = `M ${b.x} 574 V ${b.top + 14} Q ${b.x} ${b.top} ${b.x + 14} ${b.top} H ${b.x + b.w - 14} Q ${b.x + b.w} ${b.top} ${b.x + b.w} ${b.top + 14} V 574 Z`;
    return `
    <path d="${d}" fill="#000000" fill-opacity="0.26" transform="translate(7 6)"/>
    <path d="${d}" fill="${b.fill}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <text x="${b.x + 16}" y="${b.top + 56}" class="t" font-size="${i === 3 ? 44 : 32}" font-weight="700" fill="${b.ink}" letter-spacing="-0.5">${b.num}</text>
    <rect x="${b.x + 10}" y="478" width="${b.w - 20}" height="32" rx="6" fill="${INK}" fill-opacity="0.1"/>
    <text x="${b.x + 19}" y="499" class="t" font-size="10.5" font-weight="700" letter-spacing="1.2" fill="${b.ink}">${b.label}</text>`;
  }).join('');
  return `
  ${slab(accent)}
  <g>
    ${blockSvg}
    <rect x="558" y="574" width="510" height="16" rx="6" fill="${INK2}" stroke="${GOLD_DEEP}" stroke-opacity="0.55" stroke-width="2"/>
  </g>
  <g>
    <circle cx="1034" cy="172" r="12" fill="${GOLD}" stroke="${INK}" stroke-width="4"/>
    ${checkMark(1028, 172, 12, INK, 2.6)}
  </g>`;
}

/* ------------------------------------------------------------------ specs */

const plates = [
  {
    slug: 'software',
    index: '01',
    industry: 'Software & IT',
    tracks: '21 ROLE TRACKS',
    note: 'SPECIMEN · NOT A LIVE BUILD',
    aria: 'Flat illustration of a laptop code editor above a terminal showing three passing checks for software and IT roles',
    defs: '',
    art: softwareArt
  },
  {
    slug: 'data',
    index: '02',
    industry: 'AI, Data & Emerging Tech',
    tracks: '14 ROLE TRACKS',
    note: 'SPECIMEN · ILLUSTRATIVE DATA',
    aria: 'Flat illustration of a rising chart under a magnifying glass with a data grid for AI, data and emerging tech roles',
    defs: `<clipPath id="lens-clip"><circle cx="958" cy="236" r="48"/></clipPath>`,
    art: dataArt
  },
  {
    slug: 'security',
    index: '03',
    industry: 'Cybersecurity',
    tracks: '9 ROLE TRACKS',
    note: '',
    aria: 'Flat illustration of a gold padlock with an access keycard for cybersecurity roles',
    defs: '',
    art: securityArt
  },
  {
    slug: 'healthcare',
    index: '04',
    industry: 'Healthcare',
    tracks: '13 ROLE TRACKS',
    note: '',
    aria: 'Flat illustration of a stethoscope and heart trace for healthcare roles',
    defs: '',
    art: healthcareArt
  },
  {
    slug: 'finance',
    index: '05',
    industry: 'Finance & Banking',
    tracks: '11 ROLE TRACKS',
    note: '',
    aria: 'Flat illustration of a calculator, rupee mark and coin stacks for finance and banking roles',
    defs: '',
    art: financeArt
  },
  {
    slug: 'marketing',
    index: '06',
    industry: 'Marketing & PR',
    tracks: '11 ROLE TRACKS',
    note: 'SPECIMEN · NOT A LIVE CAMPAIGN',
    aria: 'Flat illustration of a megaphone with a press kit card for marketing and PR roles',
    defs: '',
    art: marketingArt
  },
  {
    slug: 'executive',
    index: '07',
    industry: 'Executive & Leadership',
    tracks: '10 ROLE TRACKS',
    note: '',
    aria: 'Flat illustration of chess pieces on a board for executive and leadership roles',
    defs: '',
    art: executiveArt
  },
  {
    slug: 'foundation',
    index: '08',
    industry: 'Foundation',
    tracks: '6 ROLE TRACKS',
    note: '',
    aria: 'Flat illustration of four ascending blocks labelled task, prompt, check and use for foundation roles',
    defs: '',
    art: foundationArt
  }
];

module.exports = { plates, frame, W, H, ACCENT };

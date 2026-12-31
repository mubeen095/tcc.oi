'use strict';

/**
 * Backdrop plates for the CERT+ industry catalogue cards on `/cert-plus/`.
 *
 * Direction: a TCC-branded take on the AICerts "Role-based" card wall —
 * a warm cream and gold technical drawing for each industry. Every plate is
 * a fine gold line-art emblem (codes, data, shield, heart trace, rupee coin,
 * megaphone, chess king, learning steps) inside concentric rings on cream,
 * with circuit traces and soft gold waves. TCC gold, warm ink, no dark photo.
 *
 * Canvas 1200x640. Active desktop card is 741x397 (plate scale 0.6175):
 *   - card copy starts at plate x 68 / y 68
 *   - count pill y 162
 *   - certificate tray (glass) x 68..890, y 246..468
 *   - CTA x 68..837, y 520..588
 *   - vertical side label x ~1125..1165
 * so the emblem sits around plate x 988 / y 300, visible right of the tray
 * and under the translucent tray, exactly where the AICerts brain sits.
 */

const W = 1200;
const H = 640;

const CREAM = '#FCF8EF';
const CREAM_DEEP = '#F6ECD6';
const GOLD = '#5B7CFA';
const GOLD_MID = '#7C96FF';
const GOLD_DEEP = '#4A6AE6';
const GOLD_LINE = '#7C96FF';
const INK = '#2A2113';
const MUTED = '#6F6047';

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function txt(x, y, t, o = {}) {
  return `<text x="${x}" y="${y}" class="${o.cls || 't'}" font-size="${o.size || 11}" font-weight="${o.weight || 400}" fill="${o.fill || INK}" fill-opacity="${o.op ?? 1}" letter-spacing="${o.ls || 0}" text-anchor="${o.anchor || 'start'}">${esc(t)}</text>`;
}

/* ------------------------------------------------------- shared backdrop */

function waves() {
  return `
  <g>
    <path d="M 0 528 C 170 548, 300 500, 470 524 C 650 550, 780 610, 980 588 C 1090 576, 1150 548, 1200 520 V 640 H 0 Z" fill="#DCE5FF" fill-opacity="0.5"/>
    <path d="M 0 562 C 190 590, 360 540, 540 566 C 740 594, 860 636, 1060 606 C 1130 596, 1170 582, 1200 566 V 640 H 0 Z" fill="#8AA4FF" fill-opacity="0.5"/>
    <path d="M 0 600 C 220 622, 420 584, 640 604 C 860 624, 1020 636, 1200 596 V 640 H 0 Z" fill="#8AA4FF" fill-opacity="0.42"/>
    <path d="M 0 528 C 170 548, 300 500, 470 524 C 650 550, 780 610, 980 588 C 1090 576, 1150 548, 1200 520" fill="none" stroke="#5B7CFA" stroke-width="2" stroke-opacity="0.55"/>
    <path d="M 0 562 C 190 590, 360 540, 540 566 C 740 594, 860 636, 1060 606 C 1130 596, 1170 582, 1200 566" fill="none" stroke="#5B7CFA" stroke-width="1.8" stroke-opacity="0.4"/>
    <path d="M 0 600 C 220 622, 420 584, 640 604 C 860 624, 1020 636, 1200 596" fill="none" stroke="#5B7CFA" stroke-width="1.6" stroke-opacity="0.32"/>
  </g>`;
}

function traces() {
  return `
  <g fill="none" stroke="#7C96FF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.42">
    <path d="M -10 150 H 200 L 262 212 H 420"/>
    <path d="M -10 196 H 150 L 196 242 H 300"/>
    <path d="M -10 452 H 118 L 178 392 H 320"/>
    <path d="M -10 500 H 188 L 244 444 H 384"/>
    <path d="M 318 118 H 440 L 492 170"/>
    <path d="M 60 654 V 596 L 128 528"/>
  </g>
  <g fill="#5B7CFA" fill-opacity="0.7">
    <circle cx="420" cy="212" r="5"/>
    <circle cx="300" cy="242" r="5"/>
    <circle cx="320" cy="392" r="5"/>
    <circle cx="384" cy="444" r="5"/>
    <circle cx="492" cy="170" r="5"/>
    <circle cx="150" cy="140" r="3.5"/>
    <circle cx="420" cy="414" r="3.5"/>
  </g>
  <g fill="none" stroke="#8AA4FF" stroke-width="2" stroke-opacity="0.5">
    <rect x="238" y="92" width="16" height="16" rx="3"/>
    <rect x="410" y="576" width="16" height="16" rx="3"/>
  </g>`;
}

function ringSystem(cx, cy) {
  return `
  <g transform="translate(${cx} ${cy})">
    <circle r="246" fill="none" stroke="#7C96FF" stroke-width="1.2" stroke-opacity="0.32" stroke-dasharray="2 10"/>
    <circle r="220" fill="none" stroke="#7C96FF" stroke-width="1.5" stroke-opacity="0.34"/>
    <path d="M -220 0 A 220 220 0 0 1 -71 -208" fill="none" stroke="#5B7CFA" stroke-width="4" stroke-opacity="0.55" stroke-linecap="round"/>
    <path d="M 128 -179 A 220 220 0 0 1 219 21" fill="none" stroke="#5B7CFA" stroke-width="4" stroke-opacity="0.45" stroke-linecap="round"/>
    <path d="M 211 60 A 220 220 0 0 1 60 211" fill="none" stroke="#7C96FF" stroke-width="3" stroke-opacity="0.5" stroke-linecap="round"/>
    <circle r="178" fill="none" stroke="#7C96FF" stroke-width="1.3" stroke-opacity="0.4"/>
    <path d="M 0 -178 A 178 178 0 0 1 160 -78" fill="none" stroke="#8AA4FF" stroke-width="2.4" stroke-opacity="0.55"/>
    <circle r="142" fill="none" stroke="#7C96FF" stroke-width="1.6" stroke-opacity="0.32"/>
    <circle r="142" fill="none" stroke="#DCE5FF" stroke-width="12" stroke-opacity="0.32" stroke-dasharray="88 804" stroke-linecap="round" transform="rotate(-58)"/>
    <circle r="142" fill="none" stroke="#DCE5FF" stroke-width="12" stroke-opacity="0.24" stroke-dasharray="54 838" stroke-linecap="round" transform="rotate(118)"/>
    <g fill="#7C96FF" fill-opacity="0.62">
      <circle cx="220" cy="0" r="5"/>
      <circle cx="0" cy="-220" r="4"/>
      <circle cx="-155" cy="155" r="3.5"/>
      <circle cx="-169" cy="-142" r="3.5"/>
      <circle cx="160" cy="110" r="4"/>
    </g>
    <g fill="none" stroke="#5B7CFA" stroke-width="2.2" stroke-linecap="round" stroke-opacity="0.6">
      <path d="M -128 -196 v 12 M -134 -190 h 12"/>
      <path d="M 190 -116 v 10 M 185 -111 h 10"/>
      <path d="M -206 76 v 10 M -211 81 h 10"/>
    </g>
  </g>`;
}

function frame(spec) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(spec.aria)}">
  <title>${esc(spec.aria)}</title>
  <style>
    .t{font-family:'Helvetica Neue',Helvetica,Arial,sans-serif}
    .k{font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;text-transform:uppercase}
  </style>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FEFCF7"/>
      <stop offset="0.55" stop-color="#FBF5E9"/>
      <stop offset="1" stop-color="#F8EFD9"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.82" cy="0.47" r="0.56">
      <stop offset="0" stop-color="#DCE5FF" stop-opacity="0.36"/>
      <stop offset="0.55" stop-color="#DCE5FF" stop-opacity="0.12"/>
      <stop offset="1" stop-color="#DCE5FF" stop-opacity="0"/>
    </radialGradient>
    <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="3" r="1.5" fill="#7C96FF"/>
    </pattern>
    <linearGradient id="dotFade" x1="0" y1="0" x2="1" y2="0.8">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="0.62" stop-color="#777777"/>
      <stop offset="1" stop-color="#000000"/>
    </linearGradient>
    <mask id="dotMask">
      <rect x="0" y="0" width="640" height="420" fill="url(#dotFade)"/>
    </mask>
    <clipPath id="plateClip"><rect width="${W}" height="${H}"/></clipPath>
    ${spec.defs || ''}
  </defs>

  <g clip-path="url(#plateClip)">
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    <rect width="${W}" height="${H}" fill="url(#glow)"/>
    <rect x="0" y="0" width="640" height="420" fill="url(#dots)" fill-opacity="0.55" mask="url(#dotMask)"/>
    ${waves()}
    ${traces()}
    ${ringSystem(spec.cx || 988, 300)}
    ${spec.art()}
  </g>

  ${txt(68, 52, `TCC CERT+  ·  INDUSTRY ${spec.index}`, { cls: 'k', size: 10.6, ls: 1.7, fill: GOLD_DEEP, weight: 700, op: 0.92 })}
  <rect x="68" y="62" width="44" height="3" rx="1.5" fill="${GOLD}" fill-opacity="0.9"/>
</svg>
`;
}

/* ------------------------------------------------------------ emblems */

function emblem(inner, extra = '') {
  return `
  <g transform="translate(988 300)">
    <circle r="114" fill="#FDFAF3" fill-opacity="0.6"/>
    ${extra}
    ${inner}
  </g>`;
}

/* 01 — Software & IT: code brackets and slash */
function softwareArt() {
  return emblem(`
    <g fill="none" stroke="#7C96FF" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M -88 -82 H -122 V -122"/>
      <path d="M 88 82 H 122 V 122"/>
      <path d="M 0 -98 V -130"/>
      <path d="M -132 34 H -158"/>
    </g>
    <g fill="#5B7CFA">
      <circle cx="-122" cy="-122" r="6"/>
      <circle cx="122" cy="122" r="6"/>
      <circle cx="0" cy="-130" r="5.5"/>
      <circle cx="-158" cy="34" r="5"/>
    </g>
    <polyline points="-42,-58 -96,0 -42,58" fill="none" stroke="#5B7CFA" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
    <polyline points="42,-58 96,0 42,58" fill="none" stroke="#5B7CFA" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
    <line x1="20" y1="-74" x2="-20" y2="74" stroke="#5B7CFA" stroke-width="13" stroke-linecap="round"/>
    <circle cx="-96" cy="0" r="9" fill="#7C96FF" stroke="#4A6AE6" stroke-width="4.5"/>
    <circle cx="96" cy="0" r="9" fill="#7C96FF" stroke="#4A6AE6" stroke-width="4.5"/>
    <rect x="-58" y="-82" width="20" height="7" rx="3.5" fill="#7C96FF"/>
    <rect x="38" y="75" width="20" height="7" rx="3.5" fill="#7C96FF"/>
  `);
}

/* 02 — AI, Data & Emerging Tech: rising columns and nodes */
function dataArt() {
  const bars = [
    [-92, 26, 32, 56, '#DCE5FF', '#5B7CFA'],
    [-48, -2, 32, 84, '#DCE5FF', '#5B7CFA'],
    [-4, -32, 32, 114, '#8AA4FF', '#4A6AE6'],
    [40, -68, 32, 150, '#7C96FF', '#4A6AE6']
  ];
  const barSvg = bars.map(([x, y, w, h, fill, stroke]) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="10"/>`
  ).join('');
  const nodes = bars.map(([x, y, w]) =>
    `<circle cx="${x + w / 2}" cy="${y}" r="8" fill="#FDFAF3" stroke="#4A6AE6" stroke-width="5"/>`
  ).join('');
  return emblem(`
    <line x1="-104" y1="86" x2="104" y2="86" stroke="#5B7CFA" stroke-width="5" stroke-linecap="round" stroke-opacity="0.6"/>
    ${barSvg}
    ${nodes}
    <path d="M -76 26 L -32 -2 L 12 -32 L 56 -68" fill="none" stroke="#5B7CFA" stroke-width="4" stroke-linecap="round" stroke-dasharray="3 9" stroke-opacity="0.75"/>
    <g fill="none" stroke="#7C96FF" stroke-width="4" stroke-linecap="round">
      <path d="M 88 -88 H 122 V -124"/>
      <path d="M -88 -92 H -120"/>
    </g>
    <circle cx="122" cy="-124" r="6" fill="#5B7CFA"/>
    <circle cx="-120" cy="-92" r="5.5" fill="#5B7CFA"/>
  `);
}

/* 03 — Cybersecurity: shield and keyhole */
function securityArt() {
  return emblem(`
    <g fill="none" stroke="#7C96FF" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M 92 -34 H 130 V -76"/>
      <path d="M -92 34 H -128 V 74"/>
      <path d="M 0 -104 V -138"/>
    </g>
    <g fill="#5B7CFA">
      <circle cx="130" cy="-76" r="6"/>
      <circle cx="-128" cy="74" r="6"/>
      <circle cx="0" cy="-138" r="5.5"/>
    </g>
    <path d="M 0 -94 L 80 -64 V -10 C 80 44, 48 84, 0 101 C -48 84, -80 44, -80 -10 V -64 Z" fill="#DCE5FF" stroke="#5B7CFA" stroke-width="12" stroke-linejoin="round"/>
    <path d="M 0 -72 L 61 -49 V -9 C 61 33, 36 65, 0 80 C -36 65, -61 33, -61 -9 V -49 Z" fill="none" stroke="#8AA4FF" stroke-width="3" stroke-dasharray="5 7"/>
    <circle cx="0" cy="-20" r="19" fill="#4A6AE6"/>
    <path d="M -9 -8 H 9 L 13 40 H -13 Z" fill="#4A6AE6"/>
    <circle cx="0" cy="-20" r="7" fill="#DCE5FF"/>
    <rect x="-3.5" y="-14" width="7" height="26" rx="3.5" fill="#DCE5FF"/>
  `);
}

/* 04 — Healthcare: heart outline and ECG trace */
function healthcareArt() {
  return emblem(`
    <g fill="none" stroke="#7C96FF" stroke-width="4.5" stroke-linecap="round">
      <path d="M 70 -88 H 102 V -120"/>
      <path d="M -102 34 H -134 V 66"/>
    </g>
    <g fill="#5B7CFA">
      <circle cx="102" cy="-120" r="6"/>
      <circle cx="-134" cy="66" r="6"/>
    </g>
    <path d="M 0 86 C -42 55, -98 15, -98 -34 C -98 -72, -67 -98, -37 -98 C -17 -98, -4 -86, 0 -71 C 4 -86, 17 -98, 37 -98 C 67 -98, 98 -72, 98 -34 C 98 15, 42 55, 0 86 Z" fill="#DCE5FF" stroke="#5B7CFA" stroke-width="12" stroke-linejoin="round"/>
    <path d="M -62 2 H -34 L -18 -38 L 0 44 L 18 -22 L 30 2 H 62" fill="none" stroke="#4A6AE6" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="-62" cy="2" r="6.5" fill="#7C96FF" stroke="#4A6AE6" stroke-width="4"/>
    <circle cx="62" cy="2" r="6.5" fill="#7C96FF" stroke="#4A6AE6" stroke-width="4"/>
  `);
}

/* 05 — Finance & Banking: rupee coin and coin stack */
function financeArt() {
  return emblem(`
    <g fill="none" stroke="#7C96FF" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M -96 -74 H -128 V -108"/>
      <path d="M 64 -86 H 96 V -118"/>
    </g>
    <g fill="#5B7CFA">
      <circle cx="-128" cy="-108" r="6"/>
      <circle cx="96" cy="-118" r="6"/>
    </g>
    <ellipse cx="80" cy="86" rx="34" ry="11" fill="#7C96FF" stroke="#4A6AE6" stroke-width="8"/>
    <ellipse cx="80" cy="72" rx="34" ry="11" fill="#8AA4FF" stroke="#4A6AE6" stroke-width="8"/>
    <ellipse cx="80" cy="58" rx="34" ry="11" fill="#DCE5FF" stroke="#4A6AE6" stroke-width="8"/>
    <ellipse cx="80" cy="58" rx="21" ry="6" fill="none" stroke="#5B7CFA" stroke-width="3"/>
    <circle cx="-12" cy="-10" r="66" fill="#F6E9CC" stroke="#5B7CFA" stroke-width="12"/>
    <circle cx="-12" cy="-10" r="52" fill="none" stroke="#8AA4FF" stroke-width="3"/>
    <text x="-12" y="17" class="t" font-size="78" font-weight="700" fill="#4A6AE6" text-anchor="middle">₹</text>
  `);
}

/* 06 — Marketing & PR: megaphone and sound arcs */
function marketingArt() {
  return emblem(`
    <g fill="none" stroke="#7C96FF" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M -96 -78 H -128 V -112"/>
      <path d="M 40 -98 H 70 V -128"/>
    </g>
    <g fill="#5B7CFA">
      <circle cx="-128" cy="-112" r="6"/>
      <circle cx="70" cy="-128" r="6"/>
    </g>
    <path d="M -76 26 L -58 76 H -30 L -44 34 Z" fill="#8AA4FF" stroke="#4A6AE6" stroke-width="10" stroke-linejoin="round"/>
    <path d="M -90 -30 L 32 -72 V 72 L -90 30 Z" fill="#DCE5FF" stroke="#5B7CFA" stroke-width="12" stroke-linejoin="round"/>
    <rect x="-108" y="-20" width="22" height="40" rx="8" fill="#7C96FF" stroke="#4A6AE6" stroke-width="8"/>
    <ellipse cx="34" cy="0" rx="21" ry="74" fill="#8AA4FF" stroke="#4A6AE6" stroke-width="11"/>
    <ellipse cx="37" cy="0" rx="9" ry="54" fill="#FDFAF3" stroke="#5B7CFA" stroke-width="3"/>
    <path d="M 76 -38 Q 98 0 76 38" fill="none" stroke="#5B7CFA" stroke-width="9" stroke-linecap="round"/>
    <path d="M 96 -60 Q 126 0 96 60" fill="none" stroke="#7C96FF" stroke-width="8" stroke-linecap="round"/>
    <circle cx="122" cy="0" r="5" fill="#5B7CFA"/>
    <path d="M -66 -14 L 18 -48" stroke="#8AA4FF" stroke-width="4" stroke-linecap="round" opacity="0.8"/>
  `);
}

/* 07 — Executive & Leadership: chess king */
function executiveArt() {
  return emblem(`
    <g transform="scale(0.94)">
      <rect x="-74" y="62" width="148" height="28" rx="9" fill="#8AA4FF" stroke="#5B7CFA" stroke-width="11"/>
      <rect x="-56" y="40" width="112" height="24" rx="8" fill="#DCE5FF" stroke="#5B7CFA" stroke-width="11"/>
      <path d="M -46 40 C -42 8, -31 -22, -26 -52 H 26 C 31 -22, 42 8, 46 40 Z" fill="#DCE5FF" stroke="#5B7CFA" stroke-width="11" stroke-linejoin="round"/>
      <path d="M -24 -6 H 24 M -20 -30 H 20" fill="none" stroke="#7C96FF" stroke-width="5" stroke-linecap="round"/>
      <rect x="-48" y="-70" width="96" height="20" rx="9" fill="#7C96FF" stroke="#4A6AE6" stroke-width="11"/>
      <path d="M -42 -70 C -46 -88, -26 -100, 0 -102 C 26 -100, 46 -88, 42 -70 Z" fill="#7C96FF" stroke="#4A6AE6" stroke-width="11" stroke-linejoin="round"/>
      <rect x="-25" y="-120" width="50" height="17" rx="5" fill="#8AA4FF" stroke="#4A6AE6" stroke-width="9"/>
      <rect x="-9" y="-136" width="18" height="48" rx="5" fill="#8AA4FF" stroke="#4A6AE6" stroke-width="9"/>
    </g>
    <g fill="#5B7CFA">
      <circle cx="116" cy="-84" r="5.5"/>
      <circle cx="130" cy="4" r="4.5"/>
      <circle cx="-122" cy="-88" r="4.5"/>
    </g>
  `);
}

/* 08 — Foundation: ascending steps and a checked badge */
function foundationArt() {
  return emblem(`
    <rect x="-96" y="48" width="42" height="40" rx="8" fill="#DCE5FF" stroke="#5B7CFA" stroke-width="10"/>
    <rect x="-48" y="16" width="42" height="72" rx="8" fill="#DCE5FF" stroke="#5B7CFA" stroke-width="10"/>
    <rect x="0" y="-16" width="42" height="104" rx="8" fill="#8AA4FF" stroke="#4A6AE6" stroke-width="10"/>
    <rect x="48" y="-52" width="42" height="140" rx="8" fill="#7C96FF" stroke="#4A6AE6" stroke-width="10"/>
    <circle cx="88" cy="-76" r="25" fill="#FDFAF3" stroke="#5B7CFA" stroke-width="10"/>
    <path d="M 76 -76 l 9 9 l 15 -19" fill="none" stroke="#4A6AE6" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
    <g fill="none" stroke="#7C96FF" stroke-width="4.5" stroke-linecap="round">
      <path d="M -74 -86 H -108 V -118"/>
    </g>
    <circle cx="-108" cy="-118" r="6" fill="#5B7CFA"/>
    <circle cx="-106" cy="6" r="4.5" fill="#5B7CFA"/>
  `);
}

/* ------------------------------------------------------------------ specs */

const plates = [
  {
    slug: 'software',
    index: '01',
    industry: 'Software & IT',
    aria: 'Gold line-art code brackets and slash inside concentric rings on a cream backdrop for software and IT roles',
    defs: '',
    art: softwareArt
  },
  {
    slug: 'data',
    index: '02',
    industry: 'AI, Data & Emerging Tech',
    aria: 'Gold line-art rising data columns with node markers inside concentric rings on a cream backdrop for AI, data and emerging tech roles',
    defs: '',
    art: dataArt
  },
  {
    slug: 'security',
    index: '03',
    industry: 'Cybersecurity',
    aria: 'Gold line-art shield with a keyhole inside concentric rings on a cream backdrop for cybersecurity roles',
    defs: '',
    art: securityArt
  },
  {
    slug: 'healthcare',
    index: '04',
    industry: 'Healthcare',
    aria: 'Gold line-art heart with a heartbeat trace inside concentric rings on a cream backdrop for healthcare roles',
    defs: '',
    art: healthcareArt
  },
  {
    slug: 'finance',
    index: '05',
    industry: 'Finance & Banking',
    aria: 'Gold line-art rupee coin and stacked coins inside concentric rings on a cream backdrop for finance and banking roles',
    defs: '',
    art: financeArt
  },
  {
    slug: 'marketing',
    index: '06',
    industry: 'Marketing & PR',
    aria: 'Gold line-art megaphone with sound arcs inside concentric rings on a cream backdrop for marketing and PR roles',
    defs: '',
    art: marketingArt
  },
  {
    slug: 'executive',
    index: '07',
    industry: 'Executive & Leadership',
    aria: 'Gold line-art chess king inside concentric rings on a cream backdrop for executive and leadership roles',
    defs: '',
    art: executiveArt
  },
  {
    slug: 'foundation',
    index: '08',
    industry: 'Foundation',
    aria: 'Gold line-art ascending step blocks with a check badge inside concentric rings on a cream backdrop for foundation roles',
    defs: '',
    art: foundationArt
  }
];

module.exports = { plates, frame, W, H };

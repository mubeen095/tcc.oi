#!/usr/bin/env node
/**
 * Builds the editorial illustration plates used by the CERT+ "Guides and
 * practical next steps" resource cards on /cert-plus/.
 *
 * Each plate follows the same prospectus system as the certification covers:
 * warm dark ground, one restrained accent per resource group, Instrument Serif
 * display type, structural diagrams made from real guide / programme content
 * and no stock photography or generic AI artwork.
 *
 * Re-run: node scripts/build-cert-plus-resources.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'public/assets/gold/resources');

const SERIF_REGULAR = fs.readFileSync(path.join(ROOT, 'public/assets/fonts/instrument-serif/InstrumentSerif-Regular.woff2')).toString('base64');
const SERIF_ITALIC = fs.readFileSync(path.join(ROOT, 'public/assets/fonts/instrument-serif/InstrumentSerif-Italic.woff2')).toString('base64');

const W = 1200;
const H = 750;
const M = 56;
const R = 1144;
const IN_L = 80;
const IN_R = 1120;
const SAFE_W = R - M;

const GROUPS = {
  guide: { label: 'GUIDE', accent: '#D6B166', mastRight: 'TCC / BLOG' },
  session: { label: 'LIVE SESSION', accent: '#A9B9C3', mastRight: 'TCC / WEBINARS' },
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
  return {
    accent,
    bg: mixHex('#0d0b08', accent, 0.05),
    panel: mixHex('#12100c', accent, 0.075),
    node: mixHex(mixHex('#12100c', accent, 0.075), '#f4ecdc', 0.04),
    ink: '#F4ECDC',
    soft: 'rgba(244,236,220,0.7)',
    faint: 'rgba(244,236,220,0.48)',
    ghost: 'rgba(244,236,220,0.24)',
    rule: 'rgba(244,236,220,0.14)',
    ruleStrong: 'rgba(244,236,220,0.3)',
    fill: 'rgba(244,236,220,0.07)',
    fillSoft: 'rgba(244,236,220,0.045)'
  };
}

/* ------------------------------------------------------------------ helpers */

const sans = (x, y, str, opts = {}) => {
  const { size = 22, fill = '#F4ECDC', weight = 400, ls = 0, anchor = 'start', opacity = 1 } = opts;
  return `<text x="${x}" y="${y}" class="t" font-size="${size}" font-weight="${weight}" letter-spacing="${ls}" fill="${fill}"${anchor !== 'start' ? ` text-anchor="${anchor}"` : ''}${opacity !== 1 ? ` fill-opacity="${opacity}"` : ''}>${esc(str)}</text>`;
};

const mono = (x, y, str, opts = {}) => {
  const { size = 19, fill = '#D6B166', weight = 400, anchor = 'start' } = opts;
  return `<text x="${x}" y="${y}" class="m" font-size="${size}" font-weight="${weight}" fill="${fill}"${anchor !== 'start' ? ` text-anchor="${anchor}"` : ''}>${esc(str)}</text>`;
};

const label = (x, y, str, C, opts = {}) => {
  const { size = 15, fill = C.accent, anchor = 'start', weight = 700 } = opts;
  return sans(x, y, str, { size, fill, weight, ls: 1.7, anchor });
};

const rule = (x1, y1, x2, y2, fill, width = 1) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${fill}" stroke-width="${width}"/>`;

const panel = (x, y, w, h, C, opts = {}) => {
  const { top = false, fill = C.panel, stroke = C.rule } = opts;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="1"/>` +
    (top ? `<rect x="${x}" y="${y}" width="${w}" height="2.5" fill="${C.accent}"/>` : '');
};

const skeleton = (x, y, w, C, h = 8, opacity = 1) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.ink}" fill-opacity="${(0.085 * opacity).toFixed(3)}"/>`;

const arrowRight = (cx, cy, C, size = 9) =>
  `<path d="M${cx - size} ${cy - size} L${cx} ${cy} L${cx - size} ${cy + size}" fill="none" stroke="${C.accent}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;

const checkCircle = (cx, cy, C, r = 12) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.accent}" stroke-width="1.4"/>` +
  `<path d="M${cx - 5} ${cy} l3.4 3.4 l6.4 -7.2" fill="none" stroke="${C.accent}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;

/* Title: array of lines; each line is array of [text, italic?] segments. */
function titleBlock(titleLines, C) {
  let size = 86;
  const maxW = SAFE_W;
  const widthAt = (s) => titleLines.reduce((m, segs) => Math.max(m, segs.reduce((sum, [t], i) => sum + textWidth(t, s, 'serif') + (i ? 0 : 0), 0)), 0);
  while (size > 60 && widthAt(size) > maxW) size -= 2;
  const lh = Math.round(size * 0.9);
  const first = 206;
  return titleLines.map((segs, i) => {
    const inner = segs.map(([t, italic]) => italic ? `<tspan font-style="italic">${esc(t)}</tspan>` : esc(t)).join('');
    return `<text x="${M}" y="${first + i * lh}" class="s" font-size="${size}" fill="${C.ink}">${inner}</text>`;
  }).join('');
}

function plate(spec) {
  const group = GROUPS[spec.group];
  const C = palette(group.accent);
  const labelText = `${group.label} ${spec.index}`;
  const mastW = textWidth('TCC CERT+', 17, 'sans', 2.6);
  const kicker = sans(M, 120, spec.kicker.toUpperCase(), { size: 17.5, fill: C.accent, weight: 700, ls: 2 });
  const footer = sans(M, 700, spec.footer.toUpperCase(), { size: 14.5, fill: C.soft, weight: 700, ls: 1.5 }) +
    sans(R, 700, 'THE CODING COMPANY', { size: 14.5, fill: C.soft, weight: 700, ls: 1.5, anchor: 'end' });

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

  <text x="${M}" y="64" class="t" font-size="17" font-weight="700" letter-spacing="2.6" fill="${C.ink}">TCC CERT+</text>
  <text x="${M + mastW + 14}" y="64" class="t" font-size="17" font-weight="700" letter-spacing="2.4" fill="${C.accent}">${esc(labelText)}</text>
  <text x="${R}" y="64" text-anchor="end" class="t" font-size="16" font-weight="700" letter-spacing="1.8" fill="${C.soft}">${esc(group.mastRight)}</text>
  ${rule(M, 86, R, 86, C.ruleStrong)}

  ${kicker}
  ${titleBlock(spec.title, C)}

  ${spec.body(C)}

  ${rule(M, 670, R, 670, C.ruleStrong)}
  ${footer}
</svg>`;
}

/* ------------------------------------------------------------------ plates */

const plates = [];

/* Guide 01 — role-based credential vs generic course */
plates.push({
  file: 'guide-role-based-credentials.svg',
  group: 'guide',
  index: '01',
  kicker: 'Generic course vs role-based credential',
  aria: 'Comparison of a generic AI course and a role-based AI credential',
  title: [
    [['A course covers AI.']],
    [['A credential ', false], ['maps to a role.', true]]
  ],
  footer: 'Role-scoped  ·  assessed by artefact  ·  verifiable',
  body(C) {
    const y = 316;
    const h = 322;
    const x1 = M;
    const w = 528;
    const x2 = 616;
    const rows = [418, 488, 558];
    const leftRows = [
      'Broad survey of AI concepts',
      'Assessed by quiz or completion',
      'Optimised for vocabulary and confidence'
    ];
    const rightRows = [
      'Scoped to one job title',
      'Assessed by deployed artefact',
      'Role, level and verification page'
    ];
    const rowBlock = (x, items, accent) => items.map((txt, i) => {
      const ry = rows[i];
      return `<rect x="${x + 26}" y="${ry - 16}" width="9" height="9" fill="${accent ? C.accent : 'none'}" stroke="${accent ? C.accent : C.ghost}" stroke-width="1.2"/>` +
        sans(x + 54, ry, txt, { size: 22.5, fill: accent ? C.ink : C.soft, weight: accent ? 500 : 400 });
    }).join('') + [452, 522, 592].map((ry) => rule(x + 26, ry, x + w - 26, ry, C.rule)).join('');

    return `
  ${panel(x1, y, w, h, C)}
  ${label(x1 + 26, y + 38, 'GENERIC AI COURSE', C, { fill: C.faint })}
  ${rowBlock(x1, leftRows, false)}
  ${label(x1 + 26, y + h - 22, 'COMPLETION RECORD', C, { size: 13, fill: C.faint })}

  ${panel(x2, y, w, h, C, { top: true })}
  ${label(x2 + 26, y + 38, 'ROLE-BASED CERTIFICATION', C)}
  ${rowBlock(x2, rightRows, true)}
  ${label(x2 + 26, y + h - 22, 'FOUR LEVELS  ·  3-YEAR VALIDITY', C, { size: 13 })}
  `;
  }
});

/* Guide 02 — AI internship 2026 */
plates.push({
  file: 'guide-ai-internship-2026.svg',
  group: 'guide',
  index: '02',
  kicker: 'A practical route for students and career switchers',
  aria: 'Four-step route: pick one narrow role, build and deploy three projects, make the application easy, go warm not wide',
  title: [
    [['Pick one role.']],
    [['Ship ', false], ['three things.', true]]
  ],
  footer: 'Live URL  ·  public repository  ·  short write-up',
  body(C) {
    const stages = [
      ['01', 'Pick one narrow role', 'Name the job title, not "AI internship".'],
      ['02', 'Build three, deploy three', 'Live URL, public repository and a short write-up.'],
      ['03', 'Make saying yes easy', 'Short, factual and structured.'],
      ['04', 'Go warm, not wide', 'Warm paths before cold applications.']
    ];
    const w = 254;
    const gap = 24;
    const y = 320;
    const h = 312;

    return stages.map(([num, title, desc], i) => {
      const x = M + i * (w + gap);
      const titleLines = wrap(title, w - 48, 27, 'sans');
      const descLines = wrap(desc, w - 44, 19.5, 'sans');
      const titleSvg = titleLines.map((line, j) => sans(x + 24, 424 + j * 33, line, { size: 27, fill: C.ink, weight: 700 })).join('');
      const descStart = 424 + titleLines.length * 33 + 20;
      const descSvg = descLines.slice(0, 4).map((line, j) => sans(x + 24, descStart + j * 27, line, { size: 19.5, fill: C.soft })).join('');
      const arrow = i < stages.length - 1 ? arrowRight(x + w + gap / 2 + 4, y + 98, C) : '';
      return `
  ${panel(x, y, w, h, C, { top: true })}
  ${mono(x + 24, y + 44, num, { size: 19, fill: C.accent })}
  ${titleSvg}
  ${descSvg}
  ${rule(x + 24, y + h - 52, x + w - 24, y + h - 52, C.rule)}
  ${label(x + 24, y + h - 26, 'STEP ' + num, C, { size: 12, fill: C.faint })}
  ${arrow}`;
    }).join('');
  }
});

/* Guide 03 — read a job description in three tiers */
plates.push({
  file: 'guide-read-job-description.svg',
  group: 'guide',
  index: '03',
  kicker: 'Find the role behind the keywords',
  aria: 'Job description requirements sorted into three tiers: the deal-breaker, the real shortlist and the wishlist',
  title: [
    [['Read the listing']],
    [['in ', false], ['three tiers.', true]]
  ],
  footer: 'Title  ·  first three bullets  ·  named tools',
  body(C) {
    const x = M;
    const y = 320;
    const w = SAFE_W;
    const rowH = 104;
    const h = rowH * 3;
    const tiers = [
      ['01', 'The deal-breaker', 'Clear it first, or nothing else matters.', 'READ FIRST', 186],
      ['02', 'The real shortlist', 'Three to five capabilities tested at interview.', 'SHORTLIST', 126],
      ['03', 'The wishlist', 'Nice-to-have; nobody expects all of it.', 'NICE TO HAVE', 66]
    ];

    const rows = tiers.map(([num, title, desc, tag, barW], i) => {
      const top = y + i * rowH;
      const mid = top + rowH / 2;
      const bar = i === 0
        ? `<rect x="${x + w - 28 - barW}" y="${mid + 2}" width="${barW}" height="7" fill="${C.accent}"/>`
        : i === 1
          ? `<rect x="${x + w - 28 - barW}" y="${mid + 2}" width="${barW}" height="7" fill="${C.accent}" fill-opacity="0.48"/>`
          : `<rect x="${x + w - 28 - barW}" y="${mid + 2}" width="${barW}" height="7" fill="none" stroke="${C.accent}" stroke-opacity="0.5" stroke-width="1"/>`;
      return `
  ${i > 0 ? rule(x, top, x + w, top, C.rule) : ''}
  ${mono(x + 28, mid + 7, num, { size: 19, fill: C.accent })}
  ${sans(x + 84, mid - 2, title, { size: 28, fill: C.ink, weight: 700 })}
  ${sans(x + 84, mid + 30, desc, { size: 20.5, fill: C.soft })}
  ${label(x + w - 28, mid - 14, tag, C, { size: 12.5, fill: C.faint, anchor: 'end' })}
  ${bar}`;
    }).join('');

    return `
  ${panel(x, y, w, h, C, { top: true })}
  ${rows}
  `;
  }
});

/* Guide 04 — the loop that makes AI useful */
plates.push({
  file: 'guide-work-with-ai.svg',
  group: 'guide',
  index: '04',
  kicker: 'The working loop  ·  repeat for every task',
  aria: 'The four-step loop for working with AI: frame the job, supply context, ask for options and risks, verify and own',
  title: [
    [['The loop that makes']],
    [['AI ', false], ['useful.', true]]
  ],
  footer: 'If you cannot explain it with the tool closed, it is not ready.',
  body(C) {
    const steps = [
      ['01', 'Frame the job', 'Say what you need, who it is for and what good looks like.'],
      ['02', 'Supply context', 'Paste the source material and the decisions already made.'],
      ['03', 'Ask for options and risks', 'Request more than one version and name the assumptions.'],
      ['04', 'Verify and own', 'Check facts against your sources, then make the final call.']
    ];
    const w = 532;
    const h = 148;
    const positions = [
      [M, 318],
      [612, 318],
      [M, 486],
      [612, 486]
    ];
    return steps.map(([num, title, desc], i) => {
      const [x, y] = positions[i];
      const descLines = wrap(desc, w - 56, 20.5, 'sans').slice(0, 2);
      return `
  ${panel(x, y, w, h, C)}
  ${mono(x + 28, y + 44, num, { size: 19, fill: C.accent })}
  ${sans(x + 78, y + 44, title, { size: 27, fill: C.ink, weight: 700 })}
  ${descLines.map((line, j) => sans(x + 28, y + 92 + j * 27, line, { size: 20.5, fill: C.soft })).join('')}
  `;
    }).join('');
  }
});

/* Guide 05 — AI tools in interviews */
plates.push({
  file: 'guide-ai-tools-interviews.svg',
  group: 'guide',
  index: '05',
  kicker: 'What interviewers watch for',
  aria: 'Three interview AI policies and the sequence to practise: read, plan, generate, verify, disclose',
  title: [
    [['Judgement,']],
    [['not ', false], ['purity.', true]]
  ],
  footer: 'Name the tool  ·  state the scope  ·  show the correction  ·  prove the test',
  body(C) {
    const policies = [
      ['CLOSED', 'No AI at all', 'Ask in writing before the interview.'],
      ['DISCLOSED', 'AI allowed; declare it', 'Say which tool and defend every line.'],
      ['EXPECTED', 'AI is part of the task', 'Locate the error in the output.']
    ];
    const w = 346;
    const gap = 25;
    const top = 316;
    const h = 184;
    const cards = policies.map(([tag, title, desc], i) => {
      const x = M + i * (w + gap);
      const descLines = wrap(desc, w - 48, 19.5, 'sans').slice(0, 2);
      return `
  ${panel(x, top, w, h, C, { top: true })}
  ${label(x + 24, top + 40, tag, C, { size: 15.5 })}
  ${sans(x + 24, top + 84, title, { size: 23.5, fill: C.ink, weight: 700 })}
  ${descLines.map((line, j) => sans(x + 24, top + 124 + j * 26, line, { size: 19.5, fill: C.soft })).join('')}`;
    }).join('');

    const seqY = 522;
    const seqH = 116;
    const seq = ['READ', 'PLAN', 'GENERATE', 'VERIFY', 'DISCLOSE'];
    const chipW = 178;
    const chipGap = 35;
    const chips = seq.map((word, i) => {
      const cx = IN_L + i * (chipW + chipGap);
      const last = i === seq.length - 1;
      const arrow = i < seq.length - 1 ? `<path d="M${cx + chipW + 10} ${seqY + 92} h10 m-4 -5 l5 5 l-5 5" fill="none" stroke="${C.accent}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>` : '';
      return `<rect x="${cx}" y="${seqY + 54}" width="${chipW}" height="40" fill="${last ? C.accent : C.node}" fill-opacity="${last ? '0.16' : '1'}" stroke="${last ? C.accent : C.ruleStrong}" stroke-width="1"/>` +
        sans(cx + chipW / 2, seqY + 80, word, { size: 16.5, fill: last ? C.accent : C.ink, weight: 700, ls: 1.5, anchor: 'middle' }) +
        arrow;
    }).join('');

    return `
  ${cards}
  ${panel(M, seqY, SAFE_W, seqH, C)}
  ${label(IN_L, seqY + 34, 'THE SEQUENCE TO PRACTISE', C, { size: 14.5 })}
  ${chips}`;
  }
});

/* Session 01 — current role to AI role */
plates.push({
  file: 'session-current-role-to-ai-role.svg',
  group: 'session',
  index: '01',
  kicker: 'Live session  /  career roadmap',
  aria: 'Career roadmap moving from a current role through transferable skills to an AI role',
  title: [
    [['Move into AI']],
    [['without ', false], ['starting over.', true]]
  ],
  footer: 'Role mapping  ·  transferable skills  ·  next steps',
  body(C) {
    const cols = [
      ['01', 'CURRENT ROLE', 'What you already know', ['Domain knowledge', 'Daily workflows', 'Judgement']],
      ['02', 'TRANSFER', 'What carries across', ['Map AI workflows', 'Keep your context', 'Add new practice']],
      ['03', 'AI ROLE', 'What you build next', ['Role track', 'The right level', 'Proof to show']]
    ];
    const w = 332;
    const gap = 46;
    const y = 334;
    const h = 290;

    return cols.map(([num, head, sub, rows], i) => {
      const x = M + i * (w + gap);
      const accent = i > 0;
      const arrow = i < cols.length - 1
        ? `<path d="M${x + w + 12} ${y + 140} h20 m-7 -7 l7 7 l-7 7" fill="none" stroke="${C.accent}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
        : '';
      return `
  ${panel(x, y, w, h, C, { top: accent })}
  ${mono(x + 26, y + 42, num, { size: 18, fill: C.accent })}
  ${label(x + 26, y + 76, head, C, { fill: accent ? C.accent : C.faint })}
  ${sans(x + 26, y + 112, sub, { size: 22, fill: C.ink, weight: 700 })}
  ${rule(x + 26, y + 130, x + w - 26, y + 130, C.rule)}
  ${rows.map((row, j) => {
    const ry = y + 172 + j * 42;
    return `<rect x="${x + 26}" y="${ry - 12}" width="7" height="7" fill="${accent ? C.accent : 'none'}" stroke="${accent ? C.accent : C.ghost}" stroke-width="1.2"/>` +
      sans(x + 48, ry, row, { size: 21.5, fill: accent ? C.ink : C.soft });
  }).join('')}
  ${arrow}`;
    }).join('');
  }
});

/* Session 02 — prove AI capability in interviews */
plates.push({
  file: 'session-prove-ai-capability.svg',
  group: 'session',
  index: '02',
  kicker: 'Live session  /  interview evidence',
  aria: 'Three layers of evidence for interviews: verifiable credential, project artefact and WorkSim record',
  title: [
    [['Proof you can']],
    [['walk ', false], ['through.', true]]
  ],
  footer: 'What you can do  ·  what you can show  ·  what can be checked',
  body(C) {
    const rows = [
      ['01', 'Verifiable credential', 'Role, level and 3-year validity.', 'CHECKABLE'],
      ['02', 'Project artefact', 'What you built, the decisions and the trade-offs.', 'SHOWABLE'],
      ['03', 'WorkSim record', 'How you scope, build and explain an AI task.', 'REVIEWABLE']
    ];
    const x = M;
    const w = SAFE_W;
    const h = 98;
    return rows.map(([num, title, desc, tag], i) => {
      const y = 316 + i * (h + 12);
      return `
  ${panel(x, y, w, h, C, { top: i === 0 })}
  ${mono(x + 28, y + 56, num, { size: 19, fill: C.accent })}
  ${sans(x + 84, y + 44, title, { size: 27, fill: C.ink, weight: 700 })}
  ${sans(x + 84, y + 76, desc, { size: 20, fill: C.soft })}
  ${label(x + w - 28, y + 58, tag, C, { size: 14.5, anchor: 'end' })}`;
    }).join('');
  }
});

/* Session 03 — portfolio that survives review */
plates.push({
  file: 'session-portfolio-review.svg',
  group: 'session',
  index: '03',
  kicker: 'Live session  /  project-first portfolio',
  aria: 'Project case sheet sections with the three questions a reviewer asks',
  title: [
    [['A portfolio that']],
    [['survives ', false], ['review.', true]]
  ],
  footer: 'Project-first  ·  what you can do, not just what you studied',
  body(C) {
    const sx = M;
    const sy = 316;
    const sw = 628;
    const sh = 320;
    const rows = [
      ['01', 'The brief', [320, 220]],
      ['02', 'Decisions', [286, 186]],
      ['03', 'Trade-offs', [304, 204]],
      ['04', 'What changed', [240, 164]]
    ];
    const sheetRows = rows.map(([num, txt, lines], i) => {
      const top = sy + 72 + i * 60;
      return `${rule(sx + 26, top, sx + sw - 26, top, C.rule)}
  ${mono(sx + 26, top + 34, num, { size: 16, fill: C.accent })}
  ${sans(sx + 68, top + 35, txt, { size: 21, fill: C.ink, weight: 700 })}
  ${skeleton(sx + 270, top + 18, lines[0], C)}
  ${skeleton(sx + 270, top + 35, lines[1], C)}`;
    }).join('');

    const px = 712;
    const pw = 432;
    const asks = ['What was the problem?', 'Why this way?', 'What did you trade off?'];
    const askSvg = asks.map((q, i) => {
      const yy = 432 + i * 52;
      return `${mono(px + 26, yy - 2, `0${i + 1}`, { size: 15, fill: C.accent })}
  ${sans(px + 62, yy, q, { size: 23, fill: C.ink, weight: 700 })}`;
    }).join('');

    return `
  ${panel(sx, sy, sw, sh, C)}
  ${label(sx + 26, sy + 38, 'PROJECT CASE / 01', C, { fill: C.accent })}
  ${label(sx + sw - 26, sy + 38, 'ARTEFACT SHEET', C, { size: 12.5, fill: C.faint, anchor: 'end' })}
  ${sheetRows}

  ${panel(px, sy, pw, sh, C)}
  ${label(px + 26, sy + 38, 'REVIEWER ASKS', C, { fill: C.faint })}
  ${rule(px + 26, sy + 56, px + pw - 26, sy + 56, C.rule)}
  ${askSvg}
  ${rule(px + 26, sy + 236, px + pw - 26, sy + 236, C.rule)}
  <text x="${px + 26}" y="${sy + 276}" class="s" font-style="italic" font-size="24" fill="${C.soft}">Show the reasoning, not just</text>
  <text x="${px + 26}" y="${sy + 304}" class="s" font-style="italic" font-size="24" fill="${C.soft}">the output.</text>`;
  }
});

/* Proof 01 — Placement Partner */
plates.push({
  file: 'proof-placement-partner.svg',
  group: 'proof',
  index: '01',
  kicker: 'Placement Partner  /  preparation path',
  aria: 'Placement Partner preparation path: practice, proof, interview readiness and offer support',
  title: [
    [['From practice']],
    [['to ', false], ['offer.', true]]
  ],
  footer: 'Placement Partner  ·  preparation path, not a guarantee',
  body(C) {
    const stages = [
      ['01', 'Practice', 'Prep+ drills and company-style practice.'],
      ['02', 'Proof', 'Projects and WorkSim records you can walk through.'],
      ['03', 'Readiness', 'Interview preparation and company patterns.'],
      ['04', 'Offer support', 'Placement Partner support for eligible learners.']
    ];
    const w = 254;
    const gap = 24;
    const lineY = 374;
    const nodes = stages.map((_, i) => `<circle cx="${M + i * (w + gap) + 24}" cy="${lineY}" r="7" fill="${C.accent}" stroke="${C.bg}" stroke-width="3"/>`).join('');
    const cols = stages.map(([num, title, desc], i) => {
      const x = M + i * (w + gap);
      const lines = wrap(desc, w - 12, 20, 'sans').slice(0, 3);
      return `
  ${mono(x, 420, num, { size: 16, fill: C.accent })}
  ${sans(x, 458, title, { size: 26, fill: C.ink, weight: 700 })}
  ${lines.map((line, j) => sans(x, 498 + j * 28, line, { size: 20, fill: C.soft })).join('')}`;
    }).join('');

    return `
  ${rule(M + 24, lineY, R - w + 24, lineY, C.ruleStrong)}
  ${nodes}
  ${cols}
  <rect x="300" y="588" width="600" height="44" rx="22" fill="none" stroke="${C.ruleStrong}" stroke-width="1"/>
  ${sans(600, 616, 'A TYPICAL PREPARATION PATH, NOT A GUARANTEE.', { size: 14.5, fill: C.soft, weight: 700, ls: 1.5, anchor: 'middle' })}`;
  }
});

/* Proof 02 — Projects */
plates.push({
  file: 'proof-projects.svg',
  group: 'proof',
  index: '02',
  kicker: 'Projects  /  proof you can show',
  aria: 'Project artefact sheet with decisions and trade-offs attached',
  title: [
    [['Projects: proof']],
    [['you can ', false], ['show.', true]]
  ],
  footer: 'Real artefacts  ·  decisions and trade-offs attached',
  body(C) {
    const sx = M;
    const sy = 318;
    const sw = 640;
    const sh = 318;
    const sections = [
      ['WHAT IT DOES', 406, [[520, 8], [376, 26]]],
      ['DECISIONS', 500, [[482, 8], [336, 26]]],
      ['TRADE-OFFS', 590, [[430, 8]]]
    ];
    const sheet = sections.map(([head, yy, lines], i) => {
      const sep = i > 0 ? rule(sx + 26, yy - 40, sx + sw - 26, yy - 40, C.rule) : '';
      return `${sep}
  ${label(sx + 26, yy, head, C, { size: 14, fill: i === 0 ? C.accent : C.faint })}
  ${lines.map(([lw, ly]) => skeleton(sx + 26, yy + ly, lw, C, 9, i === 0 ? 1.2 : 1)).join('')}`;
    }).join('');

    const px = 736;
    const pw = 408;
    const items = [
      ['Decisions', 'Why this way'],
      ['Trade-offs', 'What was traded'],
      ['Walkthrough', 'How it works']
    ];
    const itemSvg = items.map(([title, sub], i) => {
      const yy = 434 + i * 68;
      return `${checkCircle(px + 44, yy - 8, C, 12)}
  ${sans(px + 72, yy, title, { size: 25, fill: C.ink, weight: 700 })}
  ${sans(px + 72, yy + 25, sub, { size: 18, fill: C.soft })}`;
    }).join('');

    return `
  ${panel(sx, sy, sw, sh, C, { top: true })}
  ${label(sx + 26, sy + 38, 'PROJECT ARTEFACT', C)}
  ${label(sx + sw - 26, sy + 38, 'CASE SHEET', C, { size: 12.5, fill: C.faint, anchor: 'end' })}
  ${rule(sx + 26, sy + 56, sx + sw - 26, sy + 56, C.rule)}
  ${sheet}

  ${panel(px, sy, pw, sh, C)}
  ${label(px + 26, sy + 38, 'ATTACHED TO THE WORK', C, { fill: C.faint })}
  ${rule(px + 26, sy + 56, px + pw - 26, sy + 56, C.rule)}
  ${itemSvg}`;
  }
});

/* Proof 03 — WorkSim */
plates.push({
  file: 'proof-worksim.svg',
  group: 'proof',
  index: '03',
  kicker: 'WorkSim  /  reviewable record',
  aria: 'WorkSim reviewable record covering scope, build and explain around a task brief',
  title: [
    [['Evidence before']],
    [['the ', false], ['job.', true]]
  ],
  footer: 'Scope  ·  build  ·  explain  ·  reviewable record',
  body(C) {
    const lx = M;
    const ly = 318;
    const lw = 340;
    const lh = 318;
    const fields = [
      ['CONTEXT', 408, [[260, 22], [198, 40]]],
      ['CONSTRAINTS', 496, [[280, 22], [176, 40]]]
    ];
    const brief = fields.map(([head, yy, lines], i) => {
      const sep = i > 0 ? rule(lx + 26, yy - 38, lx + lw - 26, yy - 38, C.rule) : '';
      return `${sep}
  ${label(lx + 26, yy, head, C, { size: 13, fill: C.faint })}
  ${lines.map(([w, off]) => skeleton(lx + 26, yy + off, w, C, 8.5)).join('')}`;
    }).join('');

    const rx = 420;
    const rw = R - rx;
    const rows = [
      ['01', 'Scope', 'What the task asks for and what it excludes.'],
      ['02', 'Build', 'How you approach and assemble the work.'],
      ['03', 'Explain', 'Decisions, checks and limits, in your own words.']
    ];
    const record = rows.map(([num, title, desc], i) => {
      const top = ly + 56 + i * 78;
      return `${i > 0 ? rule(rx + 26, top, rx + rw - 26, top, C.rule) : ''}
  ${mono(rx + 28, top + 36, num, { size: 18, fill: C.accent })}
  ${sans(rx + 74, top + 34, title, { size: 25, fill: C.ink, weight: 700 })}
  ${sans(rx + 74, top + 61, desc, { size: 19.5, fill: C.soft })}
  ${checkCircle(rx + rw - 42, top + 34, C, 11)}`;
    }).join('');

    return `
  ${panel(lx, ly, lw, lh, C)}
  ${label(lx + 26, ly + 38, 'TASK BRIEF', C)}
  ${rule(lx + 26, ly + 56, lx + lw - 26, ly + 56, C.rule)}
  ${brief}
  ${rule(lx + 26, ly + 236, lx + lw - 26, ly + 236, C.rule)}
  ${label(lx + 26, ly + 276, 'SIMULATED WORK  /  TASK 01', C, { size: 13 })}

  ${panel(rx, ly, rw, lh, C, { top: true })}
  ${label(rx + 26, ly + 38, 'REVIEWABLE RECORD', C)}
  ${label(R - 26, ly + 38, 'WORKSIM', C, { size: 12.5, fill: C.faint, anchor: 'end' })}
  ${rule(rx + 26, ly + 56, rx + rw - 26, ly + 56, C.rule)}
  ${record}`;
  }
});

/* ------------------------------------------------------------------ write */

fs.mkdirSync(OUT, { recursive: true });
const manifest = [];
for (const spec of plates) {
  const svg = plate(spec);
  fs.writeFileSync(path.join(OUT, spec.file), svg);
  manifest.push({ file: spec.file, group: spec.group, index: spec.index, title: spec.title.map((segs) => segs.map(([t]) => t).join('')).join(' '), aria: spec.aria });
  console.log(`wrote ${spec.file}  (${(svg.length / 1024).toFixed(1)} kB)`);
}
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify({ generatedAt: new Date().toISOString(), count: manifest.length, plates: manifest }, null, 2) + '\n');
console.log(`done — ${manifest.length} plates`);

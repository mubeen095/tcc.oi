'use strict';

/**
 * Eight editorial backdrop plates for the CERT+ industry catalogue cards on
 * /cert-plus/. Each plate shows one specimen document from that industry's
 * actual work (pull-request review, model note, access matrix, care note,
 * reconciliation, campaign proof, board memo, foundation path) in the same
 * paper-on-warm-dark language as the resource plates.
 *
 * Canvas 1200x640. The card renders 741x397 on desktop: card copy covers the
 * left, the certificates panel dims the middle band (plate y 245-455) and the
 * CTA button covers plate x<=837 at y 513-580. So every document keeps its
 * content in the sheet (y 112-512) and its sign-off on a tear-off slip in the
 * clear bottom-right corner. The right 76px stays quiet for the vertical
 * industry label.
 */

const fs = require('fs');
const path = require('path');
const {
  esc, palette,
  sans, mono, serif, micro,
  rule, check, checkCircle, cropMarks, paper, paperSkeleton, stamp
} = require('../cert-plus-resources/kit');

const ROOT = path.resolve(__dirname, '../..');
const SERIF_REGULAR = fs.readFileSync(path.join(ROOT, 'public/assets/fonts/instrument-serif/InstrumentSerif-Regular.woff2')).toString('base64');
const SERIF_ITALIC = fs.readFileSync(path.join(ROOT, 'public/assets/fonts/instrument-serif/InstrumentSerif-Italic.woff2')).toString('base64');

const W = 1200;
const H = 640;
const ACCENT = '#D6B166';

/* ------------------------------------------------------------------ shared */

const SHEET = { x: 644, y: 112, w: 452, h: 400 };
const SLIP = { x: 846, y: 524, w: 246, h: 72 };
const PAD = 26;

function sheetChrome(x, y, w, h, C, left, right) {
  const bar = 34;
  return `
  ${cropMarks(x, y, w, h, 'rgba(244,236,220,0.34)', 9, 5)}
  ${paper(x, y, w, h, C)}
  <path d="M${x} ${y + bar} V${y} H${x + w} V${y + bar} Z" fill="${C.paperChrome}"/>
  ${rule(x, y + bar, x + w, y + bar, C.paperRule)}
  ${sans(x + PAD, y + 22, left, { size: 11, fill: C.paperInk, weight: 700, ls: 1.5 })}
  ${micro(x + w - PAD, y + 22, right, C, { fill: C.paperMuted, anchor: 'end', size: 9.4, ls: 1.2 })}`;
}

function sheetHead(C, kicker, title, titleSize = 44) {
  const x0 = SHEET.x + PAD;
  return `
  ${micro(x0, 174, kicker, C, { fill: C.paperAccent, size: 11.4, ls: 1.6 })}
  ${serif(x0, 216, title, { size: titleSize, fill: C.paperInk })}
  ${rule(x0, 232, SHEET.x + SHEET.w - PAD, 232, C.paperRule)}`;
}

/** Tear-off sign-off slip pinned in the bottom-right clear zone. */
function slip(C, label, line1, line2, stampText) {
  const { x, y, w, h } = SLIP;
  return `
  <rect x="${x + 5}" y="${y + 6}" width="${w}" height="${h}" fill="#000000" fill-opacity="0.32"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.paper}" stroke="${C.paperEdge}" stroke-width="1"/>
  <rect x="${x}" y="${y}" width="${w}" height="4" fill="${C.paperChrome}"/>
  ${micro(x + 16, y + 23, label, C, { fill: C.paperAccent, size: 8.6, ls: 1.1 })}
  ${serif(x + 16, y + 42, line1, { size: 15.5, fill: C.paperInk, italic: true })}
  ${serif(x + 16, y + 58, line2, { size: 15.5, fill: C.paperInk, italic: true })}
  ${stamp(x + w - 54, y + 37, stampText, C, { angle: -4, color: C.paperAccent, size: 9.6, padX: 8, padY: 6, ls: 1.1 })}`;
}

function frame(spec) {
  const C = palette(ACCENT);
  const { x, y, w, h } = SHEET;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(spec.aria)}">
  <title>${esc(spec.aria)}</title>
  <style>
    @font-face{font-family:'Instrument Serif';font-style:normal;font-weight:400;font-display:block;src:url(data:font/woff2;base64,${SERIF_REGULAR}) format('woff2')}
    @font-face{font-family:'Instrument Serif';font-style:italic;font-weight:400;font-display:block;src:url(data:font/woff2;base64,${SERIF_ITALIC}) format('woff2')}
    .t{font-family:'Helvetica Neue',Helvetica,Arial,sans-serif}
    .s{font-family:'Instrument Serif',Georgia,'Times New Roman',serif}
    .m{font-family:'SF Mono',Menlo,Consolas,'Liberation Mono',monospace}
  </style>
  <defs>
    <pattern id="pc-dots" width="26" height="26" patternUnits="userSpaceOnUse">
      <circle cx="1.6" cy="1.6" r="1.05" fill="#F4ECDC" fill-opacity="0.06"/>
    </pattern>
  </defs>
  <rect width="${W}" height="${H}" fill="${C.bg}"/>
  <rect x="520" y="0" width="604" height="${H}" fill="url(#pc-dots)"/>
  <rect x="14" y="14" width="${W - 28}" height="${H - 28}" fill="none" stroke="${C.ink}" stroke-opacity="0.055" stroke-width="1"/>

  ${micro(64, 46, `TCC CERT+ / INDUSTRY ${spec.index}`, C, { fill: C.faint, size: 11, ls: 1.9 })}
  ${micro(1050, 46, spec.tracks, C, { fill: C.accent, size: 11, ls: 1.6, anchor: 'end' })}

  <line x1="1124" y1="28" x2="1124" y2="${H - 28}" stroke="${C.ink}" stroke-opacity="0.1" stroke-width="1"/>
  <rect x="1136" y="28" width="48" height="3" fill="${C.accent}" fill-opacity="0.85"/>

  ${sheetChrome(x, y, w, h, C, spec.sheetLeft, spec.sheetRight)}
  ${spec.art(C)}

  ${micro(64, 610, 'THE CODING COMPANY / CERT+ INDUSTRIES', C, { fill: C.ghost, size: 10.4, ls: 1.5 })}
</svg>
`;
}

/* ------------------------------------------------------------------ plates */

const plates = [
  /* 01 — Software & IT */
  {
    slug: 'software',
    index: '01',
    tracks: '21 ROLE TRACKS',
    aria: 'An editorial specimen pull-request review sheet from software work: a dark diff block, three pre-merge checks and a tear-off sign-off slip stamped reviewed',
    sheetLeft: 'PULL REQUEST / SPECIMEN',
    sheetRight: 'SOFTWARE & IT',
    art(C) {
      const x0 = SHEET.x + PAD;
      const x1 = SHEET.x + SHEET.w - PAD;
      const diff = [0, 1, 2, 3].map((i) => {
        const minus = i === 1;
        const barW = [[214, 250, 172, 226][i], [232, 198, 244, 170][i]][minus ? 1 : 0];
        return `
  <text x="${x0 + 14}" y="${288 + i * 22}" class="m" font-size="12.5" fill="${minus ? '#F4ECDC' : '#D6B166'}" fill-opacity="${minus ? '0.55' : '1'}" font-weight="700">${minus ? '−' : '+'}</text>
  <rect x="${x0 + 34}" y="${280 + i * 22}" width="${barW}" height="7" fill="#F4ECDC" fill-opacity="${minus ? '0.13' : '0.18'}"/>
  <text x="${x1 - 14}" y="${288 + i * 22}" class="m" font-size="9.5" text-anchor="end" fill="#F4ECDC" fill-opacity="0.34">0${i + 1}</text>`;
      }).join('');

      const checks = [
        'Scope matches the brief',
        'Tests cover the failure path',
        'Rollback is written down'
      ].map((t, i) => {
        const cy = 398 + i * 18;
        return `
  <rect x="${x0}" y="${cy - 11}" width="13" height="13" fill="none" stroke="${C.paperAccent}" stroke-width="1.4"/>
  ${check(x0 + 6.5, cy - 4.5, C, { stroke: C.paperAccent, scale: 0.8, width: 1.6 })}
  ${sans(x0 + 24, cy, t, { size: 15.2, fill: C.paperInk })}`;
      }).join('');

      return `
  ${sheetHead(C, 'REVIEW / RELEASE GATE', 'Review, then ship.')}
  ${micro(x0, 254, 'CHANGES', C, { fill: C.paperAccent, size: 10.4, ls: 1.4 })}
  <rect x="${x0}" y="264" width="${x1 - x0}" height="102" fill="${C.paperInk}"/>
  ${diff}
  ${micro(x0, 378, 'CHECKS BEFORE MERGE', C, { fill: C.paperAccent, size: 10.4, ls: 1.4 })}
  ${checks}
  ${serif(x0, 482, 'Tests pass. Rollback ready.', { size: 21.5, fill: C.paperInk, italic: true })}
  ${micro(x0, 504, 'SPECIMEN · NOT A LIVE REPOSITORY', C, { fill: C.paperFaint, size: 9.4, ls: 1.2 })}
  ${slip(C, 'REVIEWER SIGN-OFF', 'Tests pass.', 'Rollback ready.', 'REVIEWED')}`;
    }
  },

  /* 02 — AI, Data & Emerging Tech */
  {
    slug: 'data',
    index: '02',
    tracks: '14 ROLE TRACKS',
    aria: 'An editorial specimen model note with a scatter plot, a fitted trend line and a dashed baseline, two checked evidence rows and a tear-off slip stamped evaluated',
    sheetLeft: 'MODEL NOTE / SPECIMEN',
    sheetRight: 'AI, DATA & TECH',
    art(C) {
      const x0 = SHEET.x + PAD;
      const x1 = SHEET.x + SHEET.w - PAD;
      const px = x0, py = 240, pw = x1 - x0, ph = 144;
      const ax = px + 42, ay = py + 120;
      const lifts = [22, 17, 27, 20, 35, 30, 45, 38, 53, 46, 60];
      const pts = lifts.map((lift, i) => {
        const cx = ax + 46 + i * 26;
        return `<circle cx="${cx}" cy="${ay - lift}" r="4.2" fill="${C.paperAccent}"/>`;
      }).join('');

      const yticks = [0, 1, 2, 3, 4].map((i) =>
        rule(ax, ay - i * 26, x1 - 16, ay - i * 26, C.paperRule, 1, '1 5')).join('');
      const xticks = [0, 1, 2, 3, 4, 5].map((i) =>
        rule(ax + 36 + i * 50, ay, ax + 36 + i * 50, ay + 5, C.paperFaint, 1)).join('');

      const rows = [
        'Inputs traced to sources',
        'Outputs tested at the edges'
      ].map((t, i) => {
        const cy = 410 + i * 20;
        return `
  ${checkCircle(x0 + 10, cy - 5, C, 8.5, { stroke: C.paperAccent, checkStroke: C.paperAccent })}
  ${sans(x0 + 30, cy, t, { size: 15.2, fill: C.paperInk })}`;
      }).join('');

      return `
  ${sheetHead(C, 'EVALUATION / EVIDENCE', 'Plot the signal.')}
  <rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="${C.paperFillSoft}" stroke="${C.paperRule}" stroke-width="1"/>
  <path d="M${ax} ${ay} V${py + 14} M${ax} ${ay} H${x1 - 16}" fill="none" stroke="${C.paperMuted}" stroke-width="1.2"/>
  ${yticks}
  ${xticks}
  <path d="M${ax + 4} ${ay - 6} C ${ax + 96} ${ay - 22}, ${ax + 150} ${ay - 26}, ${ax + 214} ${ay - 50} S ${ax + 312} ${ay - 64}, ${x1 - 16} ${ay - 72} L ${x1 - 16} ${ay} L ${ax + 4} ${ay} Z" fill="${C.accent}" fill-opacity="0.2"/>
  <path d="M${ax + 4} ${ay - 6} C ${ax + 96} ${ay - 22}, ${ax + 150} ${ay - 26}, ${ax + 214} ${ay - 50} S ${ax + 312} ${ay - 64}, ${x1 - 16} ${ay - 72}" fill="none" stroke="${C.paperAccent}" stroke-width="2.4"/>
  <path d="M${ax + 8} ${ay - 18} L ${x1 - 16} ${ay - 54}" fill="none" stroke="${C.paperAccent}" stroke-opacity="0.55" stroke-width="1.4" stroke-dasharray="4 5"/>
  ${pts}
  ${micro(px + 12, py + 18, 'OUTCOME', C, { fill: C.paperMuted, size: 9.4, ls: 1.3 })}
  ${micro(x1 - 14, py + ph - 10, 'TEST RUNS', C, { fill: C.paperMuted, size: 9.4, ls: 1.3, anchor: 'end' })}
  ${serif(ax + 64, ay - 46, 'baseline', { size: 17, fill: C.paperMuted, italic: true })}
  ${rule(x0, 392, x1, 392, C.paperRule)}
  ${rows}
  ${serif(x0, 482, 'Baseline checked.', { size: 21.5, fill: C.paperInk, italic: true })}
  ${micro(x0, 504, 'SPECIMEN · NOT A LIVE MODEL', C, { fill: C.paperFaint, size: 9.4, ls: 1.2 })}
  ${slip(C, 'EVIDENCE NOTE', 'Baseline first.', 'Limits stated.', 'EVALUATED')}`;
    }
  },

  /* 03 — Cybersecurity */
  {
    slug: 'security',
    index: '03',
    tracks: '9 ROLE TRACKS',
    aria: 'An editorial specimen access review matrix with read, write and approve permissions across four systems, one highlighted grant row and a tear-off slip stamped reviewed',
    sheetLeft: 'ACCESS REVIEW / SPECIMEN',
    sheetRight: 'CYBERSECURITY',
    art(C) {
      const x0 = SHEET.x + PAD;
      const x1 = SHEET.x + SHEET.w - PAD;
      const cols = [x0, x0 + 176, x0 + 250, x0 + 324, x1];
      const rows = [
        { label: 'Production data', marks: [1, 0, 0] },
        { label: 'Model console', marks: [1, 1, 0], hi: true },
        { label: 'Audit log', marks: [1, 0, 1] },
        { label: 'Deploy keys', marks: [0, 0, 1] }
      ];
      const top = 246;
      const rowH = 34;

      const header = ['READ', 'WRITE', 'APPROVE'].map((t, i) => {
        const cx = (cols[i + 1] + cols[i + 2]) / 2;
        return micro(cx, top + 4, t, C, { fill: C.paperMuted, size: 9.2, ls: 1.2, anchor: 'middle' });
      }).join('');

      const body = rows.map((r, ri) => {
        const ry = top + 16 + ri * rowH;
        const mid = ry + rowH / 2;
        const bg = r.hi
          ? `<rect x="${x0}" y="${ry}" width="${x1 - x0}" height="${rowH}" fill="${C.paperFillSoft}"/>`
          : '';
        const marks = r.marks.map((m, ci) => {
          const cx = (cols[ci + 1] + cols[ci + 2]) / 2;
          if (!m) return rule(cx - 5, mid + 1, cx + 5, mid + 1, C.paperMuted, 1.4);
          if (r.hi && ci === 1) {
            return `<rect x="${cx - 10}" y="${mid - 10}" width="20" height="20" fill="${C.accent}"/>` +
              check(cx, mid + 1, C, { stroke: C.paperInk, scale: 0.85, width: 1.8 });
          }
          return `<circle cx="${cx}" cy="${mid + 1}" r="8.5" fill="none" stroke="${C.paperAccent}" stroke-width="1.4"/>` +
            check(cx, mid + 1, C, { stroke: C.paperAccent, scale: 0.72, width: 1.6 });
        }).join('');
        return `
  ${bg}
  ${sans(x0, mid + 5, r.label, { size: 14.8, fill: C.paperInk })}
  ${marks}
  ${rule(x0, ry + rowH, x1, ry + rowH, C.paperRule)}`;
      }).join('');

      return `
  ${sheetHead(C, 'CONTROLS / LEAST PRIVILEGE', 'Least privilege.')}
  ${header}
  ${rule(x0, top + 16, x1, top + 16, C.paperRule)}
  ${body}
  ${rule(x0, 410, x1, 410, C.paperRule)}
  ${sans(x0, 432, 'Exception logged with an owner and a date.', { size: 13.4, fill: C.paperMuted })}
  ${serif(x0, 482, 'Reviewed, then revoked.', { size: 21.5, fill: C.paperInk, italic: true })}
  ${micro(x0, 504, 'SPECIMEN · NOT A LIVE SYSTEM', C, { fill: C.paperFaint, size: 9.4, ls: 1.2 })}
  ${slip(C, 'ACCESS REVIEW', 'Every grant', 'has a reason.', 'REVIEWED')}`;
    }
  },

  /* 04 — Healthcare */
  {
    slug: 'healthcare',
    index: '04',
    tracks: '13 ROLE TRACKS',
    aria: 'An editorial specimen care note with an observation trace, evidence rows checked and a tear-off slip stamped signed off',
    sheetLeft: 'CARE NOTE / SPECIMEN',
    sheetRight: 'HEALTHCARE',
    art(C) {
      const x0 = SHEET.x + PAD;
      const x1 = SHEET.x + SHEET.w - PAD;
      const py = 262;
      const traceY = py + 36;

      const rows = [
        'Guideline checked against the source',
        'Limits and uncertainty noted'
      ].map((t, i) => {
        const cy = 376 + i * 22;
        return `
  ${checkCircle(x0 + 10, cy - 5, C, 8.5, { stroke: C.paperAccent, checkStroke: C.paperAccent })}
  ${sans(x0 + 30, cy, t, { size: 14.6, fill: C.paperInk })}`;
      }).join('');

      const trace = `M${x0 + 14} ${traceY} H${x0 + 86} L${x0 + 98} ${traceY - 8} L${x0 + 108} ${traceY + 6} L${x0 + 122} ${traceY - 26} L${x0 + 136} ${traceY + 22} L${x0 + 148} ${traceY - 4} L${x0 + 158} ${traceY} H${x0 + 248} L${x0 + 260} ${traceY - 6} L${x0 + 272} ${traceY + 5} L${x0 + 284} ${traceY - 17} L${x0 + 296} ${traceY + 14} L${x0 + 308} ${traceY - 2} L${x0 + 318} ${traceY} H${x1 - 14}`;

      return `
  ${sheetHead(C, 'SUMMARY / EVIDENCE / PLAN', 'With evidence.')}
  ${micro(x0, 252, 'OBSERVATIONS', C, { fill: C.paperAccent, size: 10.2, ls: 1.4 })}
  <rect x="${x0}" y="${py}" width="${x1 - x0}" height="64" fill="${C.paperFillSoft}" stroke="${C.paperRule}" stroke-width="1"/>
  ${rule(x0, py + 49, x1, py + 49, C.paperRule)}
  <path d="${trace}" fill="none" stroke="${C.paperAccent}" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/>
  ${micro(x0, 352, 'EVIDENCE REVIEWED', C, { fill: C.paperAccent, size: 10.2, ls: 1.4 })}
  ${rows}
  ${sans(x0, 426, 'AI output is a draft, signed off by a person.', { size: 13.4, fill: C.paperMuted })}
  ${serif(x0, 482, 'The clinician decides.', { size: 21.5, fill: C.paperInk, italic: true })}
  ${micro(x0, 504, 'SPECIMEN · NOT A CLINICAL RECORD', C, { fill: C.paperFaint, size: 9.4, ls: 1.2 })}
  ${slip(C, 'CLINICIAN SIGN-OFF', 'AI drafts.', 'Person signs off.', 'SIGNED OFF')}`;
    }
  },

  /* 05 — Finance & Banking */
  {
    slug: 'finance',
    index: '05',
    tracks: '11 ROLE TRACKS',
    aria: 'An editorial specimen reconciliation sheet listing four ledger lines with checked statuses and a tear-off slip stamped reconciled',
    sheetLeft: 'RECONCILIATION / SPECIMEN',
    sheetRight: 'FINANCE & BANKING',
    art(C) {
      const x0 = SHEET.x + PAD;
      const x1 = SHEET.x + SHEET.w - PAD;
      const rows = [
        ['Opening position', 62],
        ['Adjustments', 84, true],
        ['Charges & fees', 48],
        ['Audit trail', 72]
      ];
      const top = 246;
      const rowH = 35;
      const body = rows.map(([label, barW, hi], ri) => {
        const ry = top + 16 + ri * rowH;
        const mid = ry + rowH / 2;
        return `
  ${hi ? `<rect x="${x0}" y="${ry}" width="${x1 - x0}" height="${rowH}" fill="${C.paperFillSoft}"/>` : ''}
  ${sans(x0, mid + 5, label, { size: 15, fill: C.paperInk })}
  ${paperSkeleton(x1 - 154, mid - 1, barW, C, 6.5)}
  ${checkCircle(x1 - 22, mid + 1, C, 8.5, { stroke: C.paperAccent, checkStroke: C.paperAccent })}
  ${rule(x0, ry + rowH, x1, ry + rowH, C.paperRule)}`;
      }).join('');

      return `
  ${sheetHead(C, 'AUDIT / CONTROLS', 'Every line checked.', 42)}
  ${micro(x0, top + 4, 'LEDGER LINE', C, { fill: C.paperMuted, size: 9.2, ls: 1.3 })}
  ${micro(x1, top + 4, 'STATUS', C, { fill: C.paperMuted, size: 9.2, ls: 1.3, anchor: 'end' })}
  ${rule(x0, top + 16, x1, top + 16, C.paperRule)}
  ${body}
  ${micro(x0, 426, 'BALANCED · BOTH SIDES AGREE', C, { fill: C.paperAccent, size: 10.2, ls: 1.4 })}
  ${check(x1 - 22, 421, C, { stroke: C.paperAccent, scale: 1.05, width: 2 })}
  ${serif(x0, 482, 'Defensible to a regulator.', { size: 21.5, fill: C.paperInk, italic: true })}
  ${micro(x0, 504, 'SPECIMEN · NOT A FINANCIAL RECORD', C, { fill: C.paperFaint, size: 9.4, ls: 1.2 })}
  ${slip(C, 'RECONCILIATION', 'Source & audit', 'trail attached.', 'RECONCILED')}`;
    }
  },

  /* 06 — Marketing & PR */
  {
    slug: 'marketing',
    index: '06',
    tracks: '11 ROLE TRACKS',
    aria: 'An editorial specimen campaign proof sheet with an edited headline, margin note, three brief blocks and a tear-off slip stamped approved',
    sheetLeft: 'CAMPAIGN PROOF / SPECIMEN',
    sheetRight: 'MARKETING & PR',
    art(C) {
      const x0 = SHEET.x + PAD;
      const x1 = SHEET.x + SHEET.w - PAD;
      const blocks = [
        ['AUDIENCE', [96, 74]],
        ['MESSAGE', [108, 82]],
        ['PROOF', [86, 108]]
      ];
      const colW = (x1 - x0) / 3;
      const blockSvg = blocks.map(([title, bars], i) => {
        const bx = x0 + i * colW;
        return `
  ${micro(bx, 346, title, C, { fill: C.paperAccent, size: 9.6, ls: 1.3 })}
  ${bars.map((bw, j) => paperSkeleton(bx, 358 + j * 14, bw, C, 6.5)).join('')}`;
      }).join('');

      const checks = [
        'Claims checked',
        'Tone on brand',
        'Proof attached'
      ].map((t, i) => {
        const cy = 402 + i * 18;
        return `
  ${checkCircle(x0 + 10, cy - 5, C, 8.5, { stroke: C.paperAccent, checkStroke: C.paperAccent })}
  ${sans(x0 + 30, cy, t, { size: 15, fill: C.paperInk })}`;
      }).join('');

      return `
  ${sheetHead(C, 'BRIEF / COPY / PROOF', 'Say it plainly.')}
  ${micro(x0, 250, 'PROOF / HEADLINE', C, { fill: C.paperAccent, size: 10.2, ls: 1.4 })}
  ${sans(x0, 286, 'Show it in', { size: 27, fill: C.paperInk, weight: 700 })}
  ${sans(x0, 317, 'the work.', { size: 27, fill: C.paperInk, weight: 700 })}
  <path d="M${x0 + 2} 327 C ${x0 + 44} 335, ${x0 + 90} 329, ${x0 + 124} 325" fill="none" stroke="${C.accent}" stroke-width="2.6" stroke-linecap="round"/>
  ${serif(x0 + 238, 302, 'not the bio.', { size: 21, fill: C.paperAccent, italic: true })}
  <path d="M${x0 + 238} 312 C ${x0 + 256} 312, ${x0 + 266} 306, ${x0 + 272} 298" fill="none" stroke="${C.paperAccent}" stroke-width="1.2" stroke-linecap="round"/>
  ${rule(x0, 334, x1, 334, C.paperRule)}
  ${blockSvg}
  ${rule(x0 + colW, 344, x0 + colW, 382, C.paperRule)}
  ${rule(x0 + colW * 2, 344, x0 + colW * 2, 382, C.paperRule)}
  ${rule(x0, 392, x1, 392, C.paperRule)}
  ${checks}
  ${serif(x0, 482, 'Approve the work.', { size: 21.5, fill: C.paperInk, italic: true })}
  ${micro(x0, 504, 'SPECIMEN · NOT A LIVE CAMPAIGN', C, { fill: C.paperFaint, size: 9.4, ls: 1.2 })}
  ${slip(C, 'COPY SIGN-OFF', 'Claims checked.', 'Proof attached.', 'APPROVED')}`;
    }
  },

  /* 07 — Executive & Leadership */
  {
    slug: 'executive',
    index: '07',
    tracks: '10 ROLE TRACKS',
    aria: 'An editorial specimen board memo with four numbered agenda items — direction, risk, investment and review — and a tear-off slip stamped minuted',
    sheetLeft: 'BOARD MEMO / SPECIMEN',
    sheetRight: 'EXECUTIVE & LEADERSHIP',
    art(C) {
      const x0 = SHEET.x + PAD;
      const x1 = SHEET.x + SHEET.w - PAD;
      const items = [
        ['01', 'Direction', 'where AI plays'],
        ['02', 'Risk', 'what could go wrong'],
        ['03', 'Investment', 'what we fund'],
        ['04', 'Review', 'how we measure']
      ];
      const ys = [286, 320, 354, 388];
      const rows = items.map(([n, title, desc], i) => {
        const by = ys[i];
        return `
  ${mono(x0, by - 2, n, { size: 12.5, fill: C.paperAccent })}
  ${serif(x0 + 40, by, title, { size: 26, fill: C.paperInk })}
  ${sans(x1, by - 2, desc, { size: 13, fill: C.paperMuted, anchor: 'end' })}
  ${rule(x0, by + 10, x1, by + 10, C.paperRule)}`;
      }).join('');

      return `
  ${sheetHead(C, 'DIRECTION / GOVERNANCE', 'Set the direction.', 42)}
  ${micro(x0, 252, 'TO: THE BOARD', C, { fill: C.paperMuted, size: 9.6, ls: 1.3 })}
  ${micro(x1, 252, 'PAPER 01', C, { fill: C.paperMuted, size: 9.6, ls: 1.3, anchor: 'end' })}
  ${rule(x0, 262, x1, 262, C.paperRule)}
  ${rows}
  ${serif(x0, 482, 'Decisions recorded.', { size: 21.5, fill: C.paperInk, italic: true })}
  ${micro(x0, 504, 'SPECIMEN · BOARD PAPER', C, { fill: C.paperFaint, size: 9.4, ls: 1.2 })}
  ${slip(C, 'BOARD PAPER', 'Owner, budget', 'and review date.', 'MINUTED')}`;
    }
  },

  /* 08 — Foundation */
  {
    slug: 'foundation',
    index: '08',
    tracks: '6 ROLE TRACKS',
    aria: 'An editorial specimen foundation learning path with four checked steps — use AI on real work, prompt with context, check the output, use it responsibly — and a tear-off slip stamped foundation',
    sheetLeft: 'START HERE / FOUNDATION',
    sheetRight: 'FOUNDATION',
    art(C) {
      const x0 = SHEET.x + PAD;
      const x1 = SHEET.x + SHEET.w - PAD;
      const band = SHEET.x;
      const steps = [
        ['Use AI on real work', 'start with a task you already own'],
        ['Prompt with context', 'give examples and constraints'],
        ['Check the output', 'verify facts and cite sources'],
        ['Use it responsibly', 'know what not to paste']
      ];
      const nodes = [252, 300, 348, 396];
      const stepSvg = steps.map(([title, sub], i) => {
        const cy = nodes[i];
        return `
  <circle cx="${x0 + 14}" cy="${cy}" r="12" fill="${C.paper}" stroke="${C.paperAccent}" stroke-width="1.5"/>
  ${mono(x0 + 14, cy + 4, `0${i + 1}`, { size: 10, fill: C.paperAccent, anchor: 'middle', weight: 700 })}
  ${sans(x0 + 42, cy + 6, title, { size: 17, fill: C.paperInk, weight: 700 })}
  ${sans(x0 + 42, cy + 23, sub, { size: 13.2, fill: C.paperMuted })}`;
      }).join('');

      return `
  <rect x="${band}" y="${SHEET.y}" width="7" height="${SHEET.h}" fill="${C.accent}"/>
  <line x1="${x0 + 14}" y1="240" x2="${x0 + 14}" y2="412" stroke="${C.paperRule}" stroke-width="1.4"/>
  ${sheetHead(C, 'PRACTICAL AI LITERACY', 'Start with the task.', 42)}
  ${stepSvg}
  ${serif(x0, 482, 'No prerequisites.', { size: 21.5, fill: C.paperInk, italic: true })}
  ${micro(x0, 504, 'SPECIMEN · LEARNING PATH', C, { fill: C.paperFaint, size: 9.4, ls: 1.2 })}
  ${slip(C, 'FOUNDATION', 'Practical use,', 'from day one.', 'FOUNDATION')}`;
    }
  }
];

module.exports = { plates, frame, W, H, ACCENT };

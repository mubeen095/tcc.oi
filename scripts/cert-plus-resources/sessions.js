'use strict';

const {
  M, R, SAFE_W,
  sans, mono, serif, label, micro,
  rule, panel, skeleton, check, checkCircle, arrowHead,
  cropMarks, paper, paperSkeleton, browserWindow, stamp
} = require('./kit');

const plates = [];

/* ================================================================== SESSION 01
 * Current role to AI role: two role cards joined by three transferable rails.
 */
plates.push({
  file: 'session-current-role-to-ai-role.svg',
  group: 'session',
  index: '01',
  kicker: 'Live session · career roadmap',
  aria: 'Career roadmap moving from a current role as Marketing Manager to the AI role of AI Marketing Manager, with transferable context, workflows and practice crossing between them',
  title: [
    [['Move into AI']],
    [['without ', false], ['starting over.', true]]
  ],
  footer: 'Role mapping · transferable skills · next steps',
  body(C) {
    /* Left: current role (dim) */
    const lx = M, y = 322, w = 292, h = 296;
    const lcx = lx + 24;
    const left = `
  ${panel(lx, y, w, h, C, { fill: C.panel, stroke: C.rule })}
  ${micro(lcx, y + 36, 'CURRENT ROLE', C, { fill: C.faint, size: 11.5, ls: 1.6 })}
  ${micro(lx + w - 24, y + 36, 'TODAY', C, { fill: C.ghost, size: 10, ls: 1.4, anchor: 'end' })}
  ${serif(lcx, y + 88, 'Marketing', { size: 38, fill: C.ink })}
  ${serif(lcx, y + 126, 'Manager', { size: 38, fill: C.ink })}
  ${rule(lcx, y + 150, lx + w - 24, y + 150, C.rule)}
  ${['Domain knowledge', 'Daily workflows', 'Judgement'].map((t, i) => `
  <rect x="${lcx}" y="${y + 183 + i * 36}" width="7" height="7" fill="none" stroke="${C.ghost}" stroke-width="1.2"/>
  ${sans(lcx + 22, y + 191 + i * 36, t, { size: 17, fill: C.soft })}`).join('')}`;

    /* Right: target role (printed credential card) */
    const rx = 852;
    const rcx = rx + 24;
    const right = `
  ${cropMarks(rx, y, w, h, 'rgba(220, 229, 255, 0.3)', 8, 4)}
  ${paper(rx, y, w, h, C)}
  <rect x="${rx}" y="${y}" width="${w}" height="6" fill="${C.accent}"/>
  ${micro(rcx, y + 38, 'TARGET ROLE', C, { fill: C.paperAccent, size: 11.5, ls: 1.6 })}
  ${micro(rx + w - 24, y + 38, 'AI TRACK', C, { fill: C.paperFaint, size: 10, ls: 1.4, anchor: 'end' })}
  ${serif(rcx, y + 88, 'AI Marketing', { size: 36, fill: C.paperInk })}
  ${serif(rcx, y + 124, 'Manager', { size: 36, fill: C.paperInk })}
  ${[0, 1, 2, 3].map((i) => `<rect x="${rcx + i * 17}" y="${y + 140}" width="11" height="11" fill="${i < 2 ? C.paperAccent : 'none'}" stroke="${i < 2 ? C.paperAccent : C.paperMuted}" stroke-width="1.1"/>`).join('')}
  ${micro(rcx + 80, y + 150, 'LEVEL 02 / 04', C, { fill: C.paperMuted, size: 10.2, ls: 1.1 })}
  ${rule(rcx, y + 164, rx + w - 24, y + 164, C.paperRule)}
  ${[
    ['Role track', 'The AI version of your job'],
    ['The right level', 'Start where your experience fits'],
    ['Proof to show', 'Projects, artefact, WorkSim record']
  ].map(([title, sub], i) => `
  ${sans(rcx, y + 192 + i * 36, title, { size: 13.8, fill: C.paperInk, weight: 700 })}
  ${sans(rcx, y + 208 + i * 36, sub, { size: 11.4, fill: C.paperMuted })}`).join('')}`;

    /* Middle: transferable rails */
    const rails = [
      ['392', 'Keep your context'],
      ['470', 'Map AI workflows'],
      ['548', 'Add new practice']
    ].map(([ys, text]) => {
      const yy = Number(ys);
      const x1 = lx + w + 4;
      const x2 = rx - 6;
      const textW = text.length * 7.4 + 26;
      const cx = 600;
      return `
  <path d="M${x1} ${yy} C ${x1 + 150} ${yy - 28}, ${x2 - 150} ${yy + 28}, ${x2 - 8} ${yy}" fill="none" stroke="${C.accent}" stroke-opacity="0.78" stroke-width="1.5"/>
  <circle cx="${x1}" cy="${yy}" r="3.8" fill="${C.accent}"/>
  ${arrowHead(x2, yy, 0, C.accent, 7.5)}
  <rect x="${cx - textW / 2}" y="${yy - 15}" width="${textW}" height="30" fill="${C.bg}" stroke="${C.ruleStrong}" stroke-width="1"/>
  ${sans(cx, yy + 4.5, text, { size: 12.5, fill: C.ink, weight: 700, ls: 1.0, anchor: 'middle' })}`;
    }).join('');

    return `
  ${left}
  ${right}
  ${sans(600, 334, 'WHAT TRANSFERS', { size: 11.5, fill: C.faint, weight: 700, ls: 1.7, anchor: 'middle' })}
  ${rails}`;
  }
});

/* ================================================================== SESSION 02
 * Three evidence layers as three real-looking specimens.
 */
plates.push({
  file: 'session-prove-ai-capability.svg',
  group: 'session',
  index: '02',
  kicker: 'Live session · interview evidence',
  aria: 'Three layers of interview evidence shown as specimens: a verifiable credential card, a project artefact browser window, and a WorkSim review record',
  title: [
    [['Proof you can']],
    [['walk ', false], ['through.', true]]
  ],
  footer: 'What you can do · what you can show · what can be checked',
  body(C) {
    const xs = [56, 426, 796];
    const w = 348;
    const sy = 370, sh = 188;

    /* 01 — Credential */
    const c1 = `
  ${micro(xs[0], 356, '01', C, { fill: C.accent, size: 13 })}
  ${label(xs[0] + 30, 356, 'CHECKABLE', C, { size: 12.5, ls: 1.6 })}
  ${cropMarks(xs[0], sy, w, sh, 'rgba(220, 229, 255, 0.28)', 8, 4)}
  ${paper(xs[0], sy, w, sh, C)}
  <rect x="${xs[0]}" y="${sy}" width="${w}" height="5" fill="${C.accent}"/>
  ${sans(xs[0] + 20, sy + 34, 'TCC CERT+', { size: 12, fill: C.paperInk, weight: 700, ls: 1.5 })}
  ${micro(xs[0] + w - 20, sy + 34, 'VERIFIED CREDENTIAL', C, { fill: C.paperAccent, anchor: 'end', size: 9.8, ls: 1.1 })}
  ${rule(xs[0] + 20, sy + 46, xs[0] + w - 20, sy + 46, C.paperRule)}
  ${micro(xs[0] + 20, sy + 68, 'ROLE TRACK', C, { fill: C.paperAccent, size: 10, ls: 1.4 })}
  ${serif(xs[0] + 20, sy + 98, 'AI Marketing Manager', { size: 28, fill: C.paperInk })}
  ${[0, 1, 2, 3].map((i) => `<rect x="${xs[0] + 20 + i * 17}" y="${sy + 110}" width="11" height="11" fill="${i < 2 ? C.paperAccent : 'none'}" stroke="${i < 2 ? C.paperAccent : C.paperMuted}" stroke-width="1.1"/>`).join('')}
  ${micro(xs[0] + 96, sy + 120, 'PRACTITIONER · 02 / 04', C, { fill: C.paperMuted, size: 10, ls: 1.1 })}
  ${rule(xs[0] + 20, sy + 134, xs[0] + w - 20, sy + 134, C.paperRule)}
  ${sans(xs[0] + 20, sy + 158, 'Verifiable', { size: 15.5, fill: C.paperInk, weight: 700 })}
  ${sans(xs[0] + 20, sy + 175, 'role, level, 3-year validity', { size: 12.4, fill: C.paperMuted })}
  <circle cx="${xs[0] + w - 46}" cy="${sy + 154}" r="23" fill="none" stroke="${C.paperAccent}" stroke-width="1.5"/>
  <circle cx="${xs[0] + w - 46}" cy="${sy + 154}" r="17" fill="none" stroke="${C.paperAccent}" stroke-opacity="0.5" stroke-width="1" stroke-dasharray="2 3"/>
  ${check(xs[0] + w - 46, sy + 154, C, { stroke: C.paperAccent, scale: 1.0, width: 1.9 })}`;

    /* 02 — Project artefact */
    const bx = xs[1];
    const c2 = `
  ${micro(bx, 356, '02', C, { fill: C.accent, size: 13 })}
  ${label(bx + 30, 356, 'SHOWABLE', C, { size: 12.5, ls: 1.6 })}
  ${browserWindow(bx, sy, w, sh, C, 'live URL / project', { bar: 30 })}
  ${sans(bx + 18, sy + 57, 'Filings Risk Reader', { size: 15, fill: C.paperInk, weight: 700 })}
  ${micro(bx + w - 18, sy + 56, 'SPECIMEN ARTEFACT', C, { fill: C.paperFaint, anchor: 'end', size: 8.8, ls: 1 })}
  ${rule(bx + 18, sy + 68, bx + w - 18, sy + 68, C.paperRule)}
  ${micro(bx + 18, sy + 86, 'WHAT IT DOES', C, { fill: C.paperAccent, size: 9.4, ls: 1.2 })}
  ${paperSkeleton(bx + 18, sy + 96, 132, C, 6)}
  ${paperSkeleton(bx + 18, sy + 108, 110, C, 6)}
  ${paperSkeleton(bx + 18, sy + 120, 86, C, 6)}
  ${micro(bx + 18, sy + 144, 'DECISIONS', C, { fill: C.paperAccent, size: 9.4, ls: 1.2 })}
  ${paperSkeleton(bx + 18, sy + 154, 124, C, 6)}
  ${paperSkeleton(bx + 18, sy + 166, 94, C, 6)}
  ${micro(bx + 178, sy + 86, 'TRADE-OFFS', C, { fill: C.paperAccent, size: 9.4, ls: 1.2 })}
  ${paperSkeleton(bx + 178, sy + 96, 150, C, 6)}
  ${paperSkeleton(bx + 178, sy + 108, 118, C, 6)}
  ${paperSkeleton(bx + 178, sy + 120, 138, C, 6)}
  <rect x="${bx + 178}" y="${sy + 140}" width="152" height="30" fill="none" stroke="${C.paperRule}" stroke-width="1"/>
  <circle cx="${bx + 192}" cy="${sy + 155}" r="3.2" fill="${C.paperAccent}"/>
  ${mono(bx + 202, sy + 158.5, 'LIVE URL · PUBLIC REPO', { size: 9.2, fill: C.paperMuted, ls: 0.3 })}`;

    /* 03 — WorkSim record */
    const wx = xs[2];
    const c3 = `
  ${micro(wx, 356, '03', C, { fill: C.accent, size: 13 })}
  ${label(wx + 30, 356, 'REVIEWABLE', C, { size: 12.5, ls: 1.6 })}
  ${cropMarks(wx, sy, w, sh, 'rgba(220, 229, 255, 0.28)', 8, 4)}
  ${paper(wx, sy, w, sh, C)}
  ${micro(wx + 18, sy + 30, 'WORKSIM / REVIEW RECORD', C, { fill: C.paperAccent, size: 9.8, ls: 1.1 })}
  ${micro(wx + w - 18, sy + 30, 'TASK 01', C, { fill: C.paperFaint, anchor: 'end', size: 9.4, ls: 1.1 })}
  ${rule(wx + 18, sy + 42, wx + w - 18, sy + 42, C.paperRule)}
  ${[
    ['Scope', 'What the task includes'],
    ['Build', 'How you approach it'],
    ['Explain', 'Decisions and limits']
  ].map(([title, sub], i) => {
    const ry = sy + 72 + i * 36;
    return `
  ${sans(wx + 18, ry, title, { size: 14.5, fill: C.paperInk, weight: 700 })}
  ${sans(wx + 92, ry, sub, { size: 12, fill: C.paperMuted })}
  ${checkCircle(wx + w - 30, ry - 5, C, 9, { stroke: C.paperAccent, checkStroke: C.paperAccent })}
  ${i < 2 ? rule(wx + 18, ry + 14, wx + w - 18, ry + 14, C.paperRule) : ''}`;
  }).join('')}
  <rect x="${wx}" y="${sy + sh - 32}" width="${w}" height="32" fill="${C.paperFill}"/>
  ${mono(wx + 18, sy + sh - 11, 'REVIEWABLE RECORD', { size: 9.2, fill: C.paperAccent, ls: 0.9, weight: 700 })}
  ${micro(wx + w - 18, sy + sh - 11, 'SIMULATED WORK', C, { fill: C.paperMuted, anchor: 'end', size: 9, ls: 0.9 })}`;

    const captions = [
      ['Verifiable credential', 'What can be checked: role, level', 'and 3-year validity.'],
      ['Project artefact', 'What you built, the decisions and', 'trade-offs attached.'],
      ['WorkSim record', 'How you scope, build and explain', 'an AI work task.']
    ];
    const capSvg = captions.map(([title, l1, l2], i) => `
  ${sans(xs[i], 592, title, { size: 17.5, fill: C.ink, weight: 700 })}
  ${sans(xs[i], 615, l1, { size: 15.2, fill: C.soft })}
  ${sans(xs[i], 635, l2, { size: 15.2, fill: C.soft })}`).join('');

    return `
  ${label(M, 320, 'THREE LAYERS OF EVIDENCE', C, { size: 12, ls: 1.6 })}
  ${label(R, 320, 'CHECKABLE · SHOWABLE · REVIEWABLE', C, { size: 11.5, fill: C.faint, ls: 1.4, anchor: 'end' })}
  ${c1}
  ${c2}
  ${c3}
  ${capSvg}`;
  }
});

/* ================================================================== SESSION 03
 * An annotated project case sheet in the margin of which sit the reviewer's
 * three questions, linked with technical leader lines.
 */
plates.push({
  file: 'session-portfolio-review.svg',
  group: 'session',
  index: '03',
  kicker: 'Live session · project-first portfolio',
  aria: 'An annotated project case sheet with three reviewer questions in the margin: what was the problem, why this way, and what did you trade off',
  title: [
    [['A portfolio that']],
    [['survives ', false], ['review.', true]]
  ],
  footer: 'Project-first · show the reasoning, not just the output',
  body(C) {
    const sx = M, sy = 308, sw = 650, sh = 334;
    const px = 756;

    const sections = [
      { n: '01', name: 'PROBLEM', y: 432, lines: [[520, 444], [380, 458]] },
      { n: '02', name: 'DECISIONS', y: 494, lines: [[540, 506], [430, 520]] },
      { n: '03', name: 'TRADE-OFFS', y: 556, lines: [[500, 568], [350, 582]] },
      { n: '04', name: 'WHAT CHANGED', y: 612, lines: [[420, 624]] }
    ];

    const sectionsSvg = sections.map((s) => `
  ${micro(sx + 24, s.y, `${s.n} / ${s.name}`, C, { fill: C.paperAccent, size: 10.3, ls: 1.4 })}
  ${s.lines.map(([lw, ly]) => paperSkeleton(sx + 24, ly, lw, C, 6.5)).join('')}`).join('');

    const sheet = `
  ${cropMarks(sx, sy, sw, sh, 'rgba(220, 229, 255, 0.3)', 9, 5)}
  ${paper(sx, sy, sw, sh, C)}
  <path d="M${sx} ${sy + 34} V${sy} H${sx + sw} V${sy + 34} Z" fill="${C.paperChrome}"/>
  ${rule(sx, sy + 34, sx + sw, sy + 34, C.paperRule)}
  ${sans(sx + 24, sy + 22.5, 'PROJECT CASE / 01', { size: 11, fill: C.paperInk, weight: 700, ls: 1.6 })}
  ${micro(sx + sw - 24, sy + 22.5, 'SPECIMEN · PORTFOLIO', C, { fill: C.paperMuted, anchor: 'end', size: 9.8, ls: 1.2 })}
  ${serif(sx + 24, sy + 76, 'Filings Risk Reader', { size: 31, fill: C.paperInk })}
  ${sans(sx + 24, sy + 94, 'Live URL · public repo · 150-word write-up', { size: 12, fill: C.paperMuted })}
  ${rule(sx + 24, sy + 106, sx + sw - 24, sy + 106, C.paperRule)}
  ${sectionsSvg}
  ${stamp(sx + sw - 96, sy + 296, 'REVIEW-READY', C, { angle: -6, color: C.paperAccent, size: 11, padX: 10, padY: 7, ls: 1.3 })}`;

    const asks = [
      {
        n: '01', q: 'What was the problem?', sub: 'Start with the brief, not the stack.',
        qy: 424, dy: 452, target: 449
      },
      {
        n: '02', q: 'Why this way?', sub: 'Show the reasoning behind each choice.',
        qy: 512, dy: 540, target: 511
      },
      {
        n: '03', q: 'What did you trade off?', sub: 'Name what you left out, and why.',
        qy: 600, dy: 628, target: 573
      }
    ];

    const margin = `
  ${label(px, 330, 'THE REVIEWER ASKS', C, { size: 12.5, ls: 1.6 })}
  ${asks.map((a, i) => {
    const elbowX = 730;
    const qMid = a.qy - 9;
    const leader = `${rule(746, qMid, elbowX, qMid, C.accent, 1.2)}` +
      (Math.abs(qMid - a.target) > 1 ? rule(elbowX, qMid, elbowX, a.target, C.accent, 1.2) : '') +
      rule(elbowX, a.target, 716, a.target, C.accent, 1.2) +
      arrowHead(712, a.target, 180, C.accent, 6);
    return `
  ${i > 0 ? rule(px, a.qy - 46, R, a.qy - 46, C.rule) : ''}
  ${mono(px, a.qy, a.n, { size: 15, fill: C.accent })}
  ${serif(px + 34, a.qy, a.q, { size: 28.5, fill: C.ink, italic: true })}
  ${sans(px + 34, a.dy, a.sub, { size: 14.6, fill: C.soft })}
  ${leader}`;
  }).join('')}`;

    return `
  ${sheet}
  ${margin}`;
  }
});

module.exports = plates;

'use strict';

const {
  M, R, SAFE_W, textWidth, wrap,
  sans, mono, serif, label, micro,
  rule, panel, skeleton, lineThrough, check, checkCircle, arrowHead,
  cropMarks, paper, paperSkeleton, browserWindow, stamp
} = require('./kit');

const plates = [];

/* ================================================================== PROOF 01
 * Placement Partner: four waypoints on a route across the plate, alternating
 * labels above and below, with the real phase weeks and a clear disclaimer.
 */
plates.push({
  file: 'proof-placement-partner.svg',
  group: 'proof',
  index: '01',
  kicker: 'Placement Partner · how the preparation path works',
  aria: 'A four-phase preparation route: weeks 1 to 4 learn the role base, weeks 5 to 8 build two projects, weeks 9 to 12 prepare, weeks 12 to 24 apply with support. A typical preparation path, not a guarantee.',
  title: [
    [['From practice']],
    [['to ', false], ['offer.', true]]
  ],
  footer: '4 phases · 71 company practice hubs in Prep+ · not a job guarantee',
  body(C) {
    const stations = [
      {
        n: '01', x: 190, y: 500, side: 'above',
        meta: 'PHASE 01 · WEEKS 1–4',
        title: 'Learn the role base',
        desc: 'Complete the CERT+ track for your target role and note the gaps you still need to close.'
      },
      {
        n: '02', x: 458, y: 418, side: 'below',
        meta: 'PHASE 02 · WEEKS 5–8',
        title: 'Build two projects',
        desc: 'Build role-relevant projects you can explain, and practise on Prep+.'
      },
      {
        n: '03', x: 730, y: 500, side: 'above',
        meta: 'PHASE 03 · WEEKS 9–12',
        title: 'Prepare',
        desc: 'Sharpen your resume, rehearse mock interviews and work through company practice editions.'
      },
      {
        n: '04', x: 1000, y: 418, side: 'below',
        meta: 'PHASE 04 · WEEKS 12–24',
        title: 'Apply with support',
        desc: 'Apply to matched roles and prepare for interviews with support from the team.'
      }
    ];

    const path = `
  <path d="M56 500 C 104 500, 140 500, 190 500 C 266 500, 356 418, 458 418 C 560 418, 640 500, 730 500 C 820 500, 900 418, 1000 418" fill="none" stroke="${C.accent}" stroke-opacity="0.78" stroke-width="1.8"/>
  ${rule(1027, 418, 1132, 418, C.accent, 1.5, '2 6')}
  ${arrowHead(1140, 418, 0, C.accent, 6.5)}`;

    const nodes = stations.map((s) => `
  <circle cx="${s.x}" cy="${s.y}" r="26" fill="${C.bg}" stroke="${C.accent}" stroke-width="2"/>
  <circle cx="${s.x}" cy="${s.y}" r="20" fill="${C.accent}"/>
  ${sans(s.x, s.y + 5.5, s.n, { size: 15, fill: C.dark, weight: 700, anchor: 'middle' })}`).join('');

    const blocks = stations.map((s) => {
      const above = s.side === 'above';
      const metaY = above ? 332 : 476;
      const titleY = above ? 365 : 509;
      const descStart = above ? 393 : 537;
      const lines = wrap(s.desc, 268, 14.8, 'sans').slice(0, 3);
      const left = s.x - 135;
      return `
  ${micro(s.x, metaY, s.meta, C, { fill: C.accent, anchor: 'middle', size: 10.5, ls: 1.5 })}
  ${serif(s.x, titleY, s.title, { size: 25, fill: C.ink, anchor: 'middle' })}
  ${lines.map((line, j) => sans(s.x, descStart + j * 21.5, line, { size: 14.8, fill: C.soft, anchor: 'middle' })).join('')}`;
    }).join('');

    return `
  ${path}
  ${nodes}
  ${blocks}
  ${stamp(600, 622, 'A TYPICAL PREPARATION PATH, NOT A GUARANTEE', C, { angle: -1.5, color: C.accent, size: 11, padX: 14, padY: 7, ls: 1.4 })}`;
  }
});

/* ================================================================== PROOF 02
 * Projects: a browser specimen showing the artefact and its architecture,
 * paired with the three things you must be able to explain.
 */
plates.push({
  file: 'proof-projects.svg',
  group: 'proof',
  index: '02',
  kicker: 'Projects · open-source work for your portfolio',
  aria: 'A specimen project artefact in a browser window with a simple three-step architecture, beside the three things to explain: decisions, trade-offs and a walkthrough. Statistics: 144 projects, 12 disciplines, 24 languages.',
  title: [
    [['Projects: proof']],
    [['you can ', false], ['show.', true]]
  ],
  footer: 'Pick a project · run it · explain the decisions and limits',
  body(C) {
    const bx = M, by = 310, bw = 568, bh = 330;
    const cx = 650;

    /* Browser specimen */
    const browser = `
  ${browserWindow(bx, by, bw, bh, C, 'live URL / project', { bar: 32 })}
  ${serif(bx + 22, by + 72, 'Filings Risk Reader', { size: 30, fill: C.paperInk })}
  ${micro(bx + bw - 22, by + 66, 'SPECIMEN ARTEFACT', C, { fill: C.paperFaint, anchor: 'end', size: 8.8, ls: 1.1 })}
  ${mono(bx + 22, by + 91, 'LIVE URL · PUBLIC REPO · SHORT WRITE-UP', { size: 9.2, fill: C.paperMuted, ls: 0.5 })}
  ${rule(bx + 22, by + 102, bx + bw - 22, by + 102, C.paperRule)}

  ${micro(bx + 22, by + 126, 'README / WHAT IT DOES', C, { fill: C.paperAccent, size: 9.6, ls: 1.2 })}
  ${paperSkeleton(bx + 22, by + 136, 272, C, 6)}
  ${paperSkeleton(bx + 22, by + 150, 242, C, 6)}
  ${paperSkeleton(bx + 22, by + 164, 258, C, 6)}
  ${micro(bx + 22, by + 194, 'DECISIONS', C, { fill: C.paperAccent, size: 9.6, ls: 1.2 })}
  ${paperSkeleton(bx + 22, by + 204, 252, C, 6)}
  ${paperSkeleton(bx + 22, by + 218, 214, C, 6)}
  ${paperSkeleton(bx + 22, by + 232, 232, C, 6)}
  ${micro(bx + 22, by + 262, 'TRADE-OFFS', C, { fill: C.paperAccent, size: 9.6, ls: 1.2 })}
  ${paperSkeleton(bx + 22, by + 272, 244, C, 6)}
  ${paperSkeleton(bx + 22, by + 286, 182, C, 6)}

  ${micro(bx + 322, by + 126, 'HOW IT WORKS', C, { fill: C.paperAccent, size: 9.6, ls: 1.2 })}
  <rect x="${bx + 322}" y="${by + 138}" width="224" height="36" fill="${C.paperFillSoft}" stroke="${C.paperRule}" stroke-width="1"/>
  ${sans(bx + 434, by + 160.5, 'COMPANY FILINGS', { size: 11.2, fill: C.paperInk, weight: 700, ls: 1.0, anchor: 'middle' })}
  ${rule(bx + 434, by + 180, bx + 434, by + 192, C.paperAccent, 1.4)}
  ${arrowHead(bx + 434, by + 197, 90, C.paperAccent, 5.5)}
  <rect x="${bx + 322}" y="${by + 202}" width="224" height="36" fill="${C.paperFillSoft}" stroke="${C.paperRule}" stroke-width="1"/>
  ${sans(bx + 434, by + 224.5, 'RETRIEVAL OVER SOURCES', { size: 11.2, fill: C.paperInk, weight: 700, ls: 0.9, anchor: 'middle' })}
  ${rule(bx + 434, by + 244, bx + 434, by + 256, C.paperAccent, 1.4)}
  ${arrowHead(bx + 434, by + 261, 90, C.paperAccent, 5.5)}
  <rect x="${bx + 322}" y="${by + 266}" width="224" height="36" fill="${C.paperFill}" stroke="${C.paperAccent}" stroke-width="1"/>
  ${sans(bx + 434, by + 288.5, 'RISK BRIEF', { size: 11.2, fill: C.paperInk, weight: 700, ls: 1.0, anchor: 'middle' })}`;

    /* Right: the three things to explain + real directory stats */
    const explain = [
      ['Decisions', 'Why this way — the choices behind the build.'],
      ['Trade-offs', 'What you left out, and why.'],
      ['Walkthrough', 'Explain it, and its limits, without the code.']
    ];

    const right = `
  ${label(cx, 326, 'WALK IT THROUGH', C, { size: 12.5, ls: 1.6 })}
  ${explain.map(([title, desc], i) => {
    const top = 348 + i * 88;
    return `
  ${i > 0 ? rule(cx, top - 16, R, top - 16, C.rule) : ''}
  ${mono(cx, top + 12, `0${i + 1}`, { size: 14, fill: C.accent })}
  ${serif(cx + 34, top + 14, title, { size: 29, fill: C.ink })}
  ${sans(cx + 34, top + 41, desc, { size: 15.4, fill: C.soft })}`;
  }).join('')}
  ${rule(cx, 600, R, 600, C.rule)}

  ${sans(cx, 634, '144', { size: 34, fill: C.ink, weight: 700 })}
  ${micro(cx + 66, 632, 'PROJECTS', C, { fill: C.accent, size: 9.8, ls: 1.3 })}
  ${sans(cx + 172, 634, '12', { size: 34, fill: C.ink, weight: 700 })}
  ${micro(cx + 216, 632, 'DISCIPLINES', C, { fill: C.accent, size: 9.8, ls: 1.3 })}
  ${sans(cx + 342, 634, '24', { size: 34, fill: C.ink, weight: 700 })}
  ${micro(cx + 386, 632, 'LANGUAGES', C, { fill: C.accent, size: 9.8, ls: 1.3 })}`;

    return `
  ${browser}
  ${right}`;
  }
});

/* ================================================================== PROOF 03
 * WorkSim: a paper task brief feeding a dark reviewable record with the
 * scope / build / explain checks.
 */
plates.push({
  file: 'proof-worksim.svg',
  group: 'proof',
  index: '03',
  kicker: 'WorkSim · simulated work, reviewable record',
  aria: 'A simulated WorkSim task brief with context and constraints beside a reviewable record covering scope, build and explain',
  title: [
    [['Evidence before']],
    [['the ', false], ['job.', true]]
  ],
  footer: 'Scope · build · explain · reviewable record',
  body(C) {
    /* Left: paper task brief */
    const lx = M, ly = 310, lw = 420, lh = 330;
    const constraints = ['Explain your assumptions', 'Show what you checked', 'Name the limits'];
    const deliverables = ['SCOPE', 'BUILD', 'EXPLAIN'];

    const brief = `
  ${cropMarks(lx, ly, lw, lh, 'rgba(220, 229, 255, 0.3)', 9, 5)}
  ${paper(lx, ly, lw, lh, C)}
  <path d="M${lx} ${ly + 34} V${ly} H${lx + lw} V${ly + 34} Z" fill="${C.paperChrome}"/>
  ${rule(lx, ly + 34, lx + lw, ly + 34, C.paperRule)}
  ${sans(lx + 22, ly + 22.5, 'TASK BRIEF', { size: 11, fill: C.paperInk, weight: 700, ls: 1.6 })}
  ${micro(lx + lw - 22, ly + 22.5, 'SIMULATED WORK / TASK 01', C, { fill: C.paperMuted, anchor: 'end', size: 9.4, ls: 1.1 })}

  ${micro(lx + 22, ly + 62, 'CONTEXT', C, { fill: C.paperAccent, size: 10.3, ls: 1.4 })}
  ${paperSkeleton(lx + 22, ly + 74, 336, C, 6.5)}
  ${paperSkeleton(lx + 22, ly + 88, 282, C, 6.5)}
  ${paperSkeleton(lx + 22, ly + 102, 316, C, 6.5)}

  ${micro(lx + 22, ly + 136, 'CONSTRAINTS', C, { fill: C.paperAccent, size: 10.3, ls: 1.4 })}
  ${constraints.map((t, i) => `
  <rect x="${lx + 22}" y="${ly + 150 + i * 25}" width="9" height="9" fill="none" stroke="${C.paperAccent}" stroke-width="1.3"/>
  ${sans(lx + 42, ly + 159 + i * 25, t, { size: 14.2, fill: C.paperInk })}`).join('')}

  ${rule(lx + 22, ly + 236, lx + lw - 22, ly + 236, C.paperRule)}
  ${micro(lx + 22, ly + 261, 'WHAT YOU HAND IN', C, { fill: C.paperAccent, size: 10.3, ls: 1.4 })}
  ${deliverables.map((t, i) => {
    const bx = lx + 22 + i * 129;
    return `
  <rect x="${bx}" y="${ly + 272}" width="118" height="33" fill="${C.paperFillSoft}" stroke="${C.paperRule}" stroke-width="1"/>
  ${sans(bx + 59, ly + 293, t, { size: 11, fill: C.paperInk, weight: 700, ls: 1.3, anchor: 'middle' })}`;
  }).join('')}`;

    /* Right: dark reviewable record */
    const rx = 514, ry = 310, rw = 630, rh = 330;
    const rows = [
      ['01', 'Scope', 'What the task asks for, and what it excludes.'],
      ['02', 'Build', 'How you approach and assemble the work.'],
      ['03', 'Explain', 'Decisions, checks and limits, in your own words.']
    ];
    const record = `
  ${panel(rx, ry, rw, rh, C, { fill: C.panel, stroke: C.rule, top: true })}
  ${label(rx + 28, ry + 38, 'REVIEWABLE RECORD', C, { size: 12.5, ls: 1.6 })}
  ${micro(rx + rw - 28, ry + 38, 'WORKSIM / PILOT', C, { fill: C.faint, anchor: 'end', size: 10, ls: 1.3 })}
  ${rule(rx + 28, ry + 53, rx + rw - 28, ry + 53, C.rule)}
  ${rows.map(([n, title, desc], i) => {
    const ty = ry + 86 + i * 82;
    return `
  ${mono(rx + 28, ty, n, { size: 14.5, fill: C.accent })}
  ${serif(rx + 74, ty, title, { size: 26, fill: C.ink })}
  ${sans(rx + 74, ty + 26, desc, { size: 15.2, fill: C.soft })}
  ${checkCircle(rx + rw - 42, ty - 7, C, 11, { stroke: C.accent, checkStroke: C.accent })}
  ${i < rows.length - 1 ? rule(rx + 28, ty + 46, rx + rw - 28, ty + 46, C.rule) : ''}`;
  }).join('')}
  <rect x="${rx + 1}" y="${ry + rh - 38}" width="${rw - 2}" height="37" fill="${C.fillSoft}"/>
  ${micro(rx + 28, ry + rh - 15, 'SIMULATED ASSESSMENT · NOT AN EMPLOYMENT DECISION', C, { fill: C.soft, size: 9.8, ls: 1.2 })}`;

    return `
  ${brief}
  ${record}`;
  }
});

module.exports = plates;

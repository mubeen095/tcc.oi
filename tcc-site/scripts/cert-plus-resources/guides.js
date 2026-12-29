'use strict';

const {
  M, R, SAFE_W, palette, textWidth, wrap,
  sans, mono, serif, label, micro,
  rule, panel, skeleton, lineThrough, check, checkCircle,
  slashCircle, arrowHead, arrowRight, cropMarks,
  paper, paperSkeleton, browserWindow, stamp
} = require('./kit');

const plates = [];

/* ================================================================== GUIDE 01
 * Generic course vs role-based credential: a faded completion record next to
 * a printed, role-scoped credential.
 */
plates.push({
  file: 'guide-role-based-credentials.svg',
  group: 'guide',
  index: '01',
  kicker: 'Generic AI course vs role-based certification',
  aria: 'A faded certificate of completion for a generic AI course beside a printed role-based credential for AI Marketing Manager, level 2 of 4, valid for 3 years',
  title: [
    [['A course covers AI.']],
    [['A credential ', false], ['maps to a role.', true]]
  ],
  footer: 'Role-scoped · assessed by artefact · 3-year validity',
  body(C) {
    /* Left: faded generic completion record */
    const lx = M, ly = 322, lw = 476, lh = 296;
    const lcx = lx + lw / 2;
    const left = `
  ${panel(lx, ly, lw, lh, C, { fill: C.panel, stroke: C.rule })}
  <rect x="${lx + 13}" y="${ly + 13}" width="${lw - 26}" height="${lh - 26}" fill="none" stroke="${C.rule}" stroke-width="1"/>
  ${micro(lcx, ly + 44, 'CERTIFICATE OF COMPLETION', C, { fill: C.faint, anchor: 'middle', size: 11.5, ls: 2 })}
  ${serif(lcx, ly + 92, 'Introduction to', { italic: true, size: 29, fill: C.soft, anchor: 'middle' })}
  ${serif(lcx, ly + 132, 'Artificial Intelligence', { size: 36, fill: C.ink, anchor: 'middle', opacity: 0.82 })}
  ${rule(lcx - 86, ly + 156, lcx + 86, ly + 156, C.ruleStrong)}
  ${skeleton(lcx - 118, ly + 178, 236, C, 7, 0.8)}
  ${skeleton(lcx - 80, ly + 197, 160, C, 7, 0.8)}
  ${rule(lx + 42, ly + 264, lx + 172, ly + 264, C.ghost)}
  ${micro(lx + 107, ly + 282, 'SIGNATURE', C, { fill: C.ghost, anchor: 'middle', size: 9.5, ls: 1.4 })}
  <circle cx="${lx + lw - 86}" cy="${ly + 252}" r="30" fill="none" stroke="${C.ghost}" stroke-width="1.2"/>
  <circle cx="${lx + lw - 86}" cy="${ly + 252}" r="22" fill="none" stroke="${C.ghost}" stroke-width="1" stroke-dasharray="2 4"/>
  ${check(lx + lw - 86, ly + 252, C, { stroke: C.faint, scale: 1.25, width: 1.6 })}
  ${micro(lx + 30, ly + 46, 'NO. 0000', C, { fill: C.ghost, size: 9.5, ls: 1.2 })}`;

    /* Divider */
    const divider = `
  ${rule(594, 340, 594, 602, C.rule, 1)}
  <circle cx="594" cy="470" r="21" fill="${C.bg}" stroke="${C.ruleStrong}" stroke-width="1"/>
  ${mono(594, 474.5, 'VS', { size: 11, fill: C.soft, anchor: 'middle', weight: 700, ls: 0.6 })}`;

    /* Right: role-based credential on paper */
    const rx = 654, ry = 322, rw = 490, rh = 296;
    const right = `
  ${cropMarks(rx, ry, rw, rh, 'rgba(220, 229, 255, 0.32)', 9, 5)}
  ${paper(rx, ry, rw, rh, C)}
  <rect x="${rx}" y="${ry}" width="${rw}" height="6" fill="${C.accent}"/>
  ${sans(rx + 28, ry + 38, 'TCC CERT+', { size: 13, fill: C.paperInk, weight: 700, ls: 1.6 })}
  ${micro(rx + rw - 28, ry + 38, 'VERIFIED CREDENTIAL', C, { fill: C.paperAccent, anchor: 'end', size: 10.5, ls: 1.4 })}
  ${rule(rx + 28, ry + 52, rx + rw - 28, ry + 52, C.paperRule)}
  ${micro(rx + 28, ry + 78, 'ROLE TRACK', C, { fill: C.paperAccent, size: 11, ls: 1.8 })}
  ${serif(rx + 28, ry + 122, 'AI Marketing Manager', { size: 40, fill: C.paperInk })}
  ${[0, 1, 2, 3].map((i) => `<rect x="${rx + 28 + i * 20}" y="${ry + 138}" width="13" height="13" fill="${i < 2 ? C.paperAccent : 'none'}" stroke="${i < 2 ? C.paperAccent : C.paperMuted}" stroke-width="1.2"/>`).join('')}
  ${micro(rx + 130, ry + 150, 'LEVEL 02 / 04 · PRACTITIONER', C, { fill: C.paperMuted, size: 10.8, ls: 1.1 })}
  ${rule(rx + 28, ry + 168, rx + rw - 28, ry + 168, C.paperRule)}
  ${micro(rx + 28, ry + 192, 'SCOPE', C, { fill: C.paperFaint, size: 9.8, ls: 1.3 })}
  ${sans(rx + 28, ry + 214, 'One job title', { size: 15.5, fill: C.paperInk, weight: 700 })}
  ${micro(rx + 178, ry + 192, 'ASSESSED BY', C, { fill: C.paperFaint, size: 9.8, ls: 1.3 })}
  ${sans(rx + 178, ry + 214, 'Deployed artefact', { size: 15.5, fill: C.paperInk, weight: 700 })}
  ${micro(rx + 334, ry + 192, 'VALID FOR', C, { fill: C.paperFaint, size: 9.8, ls: 1.3 })}
  ${sans(rx + 334, ry + 214, '3 years', { size: 15.5, fill: C.paperInk, weight: 700 })}
  <rect x="${rx + 28}" y="${ry + 232}" width="${rw - 56}" height="42" fill="${C.paperFill}"/>
  ${checkCircle(rx + 48, ry + 253, C, 9, { stroke: C.paperAccent, checkStroke: C.paperAccent })}
  ${sans(rx + 66, ry + 258, 'Verification page', { size: 14, fill: C.paperInk, weight: 700 })}
  ${micro(rx + rw - 42, ry + 257, '3-YEAR VALIDITY', C, { fill: C.paperAccent, anchor: 'end', size: 10.5, ls: 1.2 })}`;

    return `
  ${left}
  ${divider}
  ${right}
  ${sans(M, 641, 'GENERIC', { size: 13, fill: C.faint, weight: 700, ls: 1.5 })}
  ${sans(M + 92, 641, 'Breadth tested by quiz and completion.', { size: 15.5, fill: C.soft })}
  ${sans(rx, 641, 'ROLE-BASED', { size: 13, fill: C.accent, weight: 700, ls: 1.5 })}
  ${sans(rx + 108, 641, 'Scoped to one job title. Verified for 3 years.', { size: 15.5, fill: C.soft })}`;
  }
});

/* ================================================================== GUIDE 02
 * Four steps along a route line, each with its own concrete artefact.
 */
plates.push({
  file: 'guide-ai-internship-2026.svg',
  group: 'guide',
  index: '02',
  kicker: 'A practical route for students and career switchers',
  aria: 'Four-step route: pick one narrow role, ship three deployed projects, make the application easy, and go warm rather than wide',
  title: [
    [['Pick one role.']],
    [['Ship ', false], ['three things.', true]]
  ],
  footer: 'Live URL · public repository · short write-up',
  body(C) {
    const cols = [56, 330, 604, 878];
    const cw = 244;
    const centers = cols.map((x) => x + cw / 2);
    const routeY = 350;

    const route = `
  ${rule(centers[0], routeY, centers[3], routeY, C.ruleStrong, 1.4)}
  ${[0, 1, 2].map((i) => arrowHead(centers[i] + 136, routeY, 0, C.accent, 7)).join('')}
  ${centers.map((cx, i) => `
    <circle cx="${cx}" cy="${routeY}" r="19" fill="${C.accent}" stroke="${C.bg}" stroke-width="3"/>
    ${sans(cx, routeY + 5.5, `0${i + 1}`, { size: 14.5, fill: C.dark, weight: 700, anchor: 'middle' })}
    ${sans(cx, 404, ['PICK ONE ROLE', 'SHIP THREE', 'MAKE YES EASY', 'GO WARM'][i], { size: 17, fill: C.ink, weight: 700, ls: 1.2, anchor: 'middle' })}
  `).join('')}`;

    /* 01 — target role tag */
    const s1 = `
  ${paper(cols[0], 420, cw, 162, C)}
  ${micro(cols[0] + 16, 444, 'TARGET ROLE', C, { fill: C.paperAccent, size: 10.5, ls: 1.5 })}
  ${serif(cols[0] + 16, 478, 'AI-assisted', { size: 27, fill: C.paperInk })}
  <rect x="${cols[0] + 14}" y="488" width="202" height="29" fill="${C.paperFill}"/>
  ${serif(cols[0] + 16, 510, 'Financial Analyst', { size: 27, fill: C.paperInk })}
  ${serif(cols[0] + 16, 556, '"AI internship"', { size: 19, fill: C.paperMuted, italic: true })}
  ${lineThrough(cols[0] + 15, cols[0] + 136, 550, C.paperMuted, 1.2)}
  ${micro(cols[0] + cw - 16, 556, 'TOO BROAD', C, { fill: C.paperFaint, anchor: 'end', size: 10, ls: 1.2 })}`;

    /* 02 — three shipped projects */
    const projects = ['Filings risk reader', 'Document retrieval tool', 'Deploy checklist'];
    const s2 = projects.map((name, i) => {
      const y = 424 + i * 54;
      return `
  ${paper(cols[1], y, cw, 44, C, { shadow: false })}
  <rect x="${cols[1] + 11}" y="${y + 11}" width="22" height="22" fill="${C.paperFill}"/>
  ${check(cols[1] + 22, y + 22, C, { stroke: C.paperAccent, scale: 0.78, width: 1.7 })}
  ${sans(cols[1] + 42, y + 19, name, { size: 12.8, fill: C.paperInk, weight: 700 })}
  ${mono(cols[1] + 42, y + 33, 'LIVE URL · PUBLIC REPO', { size: 8.4, fill: C.paperMuted, ls: 0.5 })}
  ${mono(cols[1] + cw - 11, y + 26, `0${i + 1}`, { size: 9.5, fill: C.paperFaint, anchor: 'end' })}`;
    }).join('');

    /* 03 — short, factual application email */
    const s3 = `
  ${paper(cols[2], 420, cw, 162, C)}
  <rect x="${cols[2]}" y="420" width="${cw}" height="30" fill="${C.paperChrome}"/>
  ${rule(cols[2], 450, cols[2] + cw, 450, C.paperRule)}
  ${micro(cols[2] + 16, 439, 'APPLICATION', C, { fill: C.paperMuted, size: 9.8, ls: 1.3 })}
  ${sans(cols[2] + 16, 474, 'Subject: Analyst internship', { size: 12.8, fill: C.paperInk, weight: 700 })}
  ${rule(cols[2] + 16, 484, cols[2] + cw - 16, 484, C.paperRule)}
  ${sans(cols[2] + 16, 507, 'Role: Data Analyst Intern.', { size: 13.2, fill: C.paperInk })}
  ${sans(cols[2] + 16, 528, 'Built: Filings Risk Reader', { size: 13.2, fill: C.paperInk })}
  ${rule(cols[2] + 16, 532, cols[2] + 192, 532, C.paperAccent, 1.5)}
  ${sans(cols[2] + 16, 549, 'Why you: one specific reason.', { size: 13.2, fill: C.paperInk })}
  ${micro(cols[2] + cw - 16, 439, 'SHORT · FACTUAL', C, { fill: C.paperAccent, anchor: 'end', size: 9.2, ls: 1 })}`;

    /* 04 — warm vs cold */
    const dotsCold = [];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 20; c++) dotsCold.push(`<circle cx="${(cols[3] + 22 + c * 10.5).toFixed(1)}" cy="${530 + r * 11}" r="2.15" fill="${C.paperInk}" fill-opacity="0.26"/>`);
    const dotsWarm = Array.from({ length: 10 }, (_, i) => `<circle cx="${cols[3] + 23 + i * 13.7}" cy="479" r="3.9" fill="${C.paperAccent}"/>`).join('');
    const s4 = `
  ${paper(cols[3], 420, cw, 162, C)}
  ${micro(cols[3] + 16, 442, '10 WARM CONVERSATIONS', C, { fill: C.paperMuted, size: 9.8, ls: 1.2 })}
  ${dotsWarm}
  ${rule(cols[3] + 16, 496, cols[3] + cw - 16, 496, C.paperRule)}
  ${micro(cols[3] + 16, 518, '100 COLD APPLICATIONS', C, { fill: C.paperFaint, size: 9.8, ls: 1.2 })}
  ${dotsCold.join('')}`;

    const captions = [
      ['A role that exists at companies', 'you can actually name.'],
      ['Live URL, public repo, 150-word', 'write-up for each.'],
      ['One line each: the role, the', 'proof, and why this company.'],
      ['Warm conversations are worth', 'more than cold applications.']
    ];

    return `
  ${route}
  ${s1}
  ${s2}
  ${s3}
  ${s4}
  ${captions.map((lines, i) => lines.map((line, j) => sans(centers[i], 608 + j * 22, line, { size: 15, fill: C.soft, anchor: 'middle' })).join('')).join('')}`;
  }
});

/* ================================================================== GUIDE 03
 * An annotated specimen job posting with three highlight styles and a legend.
 */
plates.push({
  file: 'guide-read-job-description.svg',
  group: 'guide',
  index: '03',
  kicker: 'Find the role behind the keywords',
  aria: 'An annotated specimen job posting with requirements highlighted in three tiers: the deal-breaker, the real shortlist and the wishlist',
  title: [
    [['Read the listing']],
    [['in ', false], ['three tiers.', true]]
  ],
  footer: 'Title · first three bullets · named tools · what is missing',
  body(C) {
    const sx = M, sy = 308, sw = 664, sh = 332;
    const px = 760, pw = R - px;

    function tag(num, y, filled, outlined, dashed) {
      const tx = sx + 614;
      const ty = y - 15;
      const fill = filled ? C.paperAccent : 'none';
      const stroke = filled ? C.paperAccent : outlined ? C.paperAccent : C.paperMuted;
      return `
  <rect x="${tx}" y="${ty}" width="18" height="18" fill="${fill}" stroke="${stroke}" stroke-width="1.1"${dashed ? ' stroke-dasharray="3 2"' : ''}/>
  ${sans(tx + 9, ty + 12.5, num, { size: 9.6, fill: filled ? C.paper : C.paperAccent, weight: 700, anchor: 'middle' })}`;
    }

    const textX = sx + 36;
    const row2 = [['Experience with PostgreSQL and query optimisation', 494], ['Build dashboards and present findings to stakeholders', 526]];
    const row3 = [['Familiarity with Python is a plus', 560], ['A self-starter with a passion for excellence', 594]];

    const rows2 = row2.map(([txt, base]) => {
      const tw = textWidth(txt, 15.6, 'sans');
      return `
  <rect x="${sx + 24}" y="${base - 21}" width="${sw - 48}" height="28" fill="${C.paperFillSoft}"/>
  ${sans(textX, base, txt, { size: 15.6, fill: C.paperInk })}
  ${rule(textX, base + 5, textX + tw, base + 5, C.paperAccent, 2)}
  ${tag('02', base, false, true, false)}`;
    }).join('');

    const rows3 = row3.map(([txt, base]) => `
  <rect x="${sx + 24}" y="${base - 21}" width="${sw - 48}" height="28" fill="none" stroke="${C.paperMuted}" stroke-width="1" stroke-dasharray="4 3"/>
  ${sans(textX, base, txt, { size: 15.6, fill: C.paperMuted })}
  ${tag('03', base, false, false, true)}`).join('');

    const sheet = `
  ${cropMarks(sx, sy, sw, sh, 'rgba(220, 229, 255, 0.3)', 9, 5)}
  ${paper(sx, sy, sw, sh, C)}
  <path d="M${sx} ${sy + 36} V${sy} H${sx + sw} V${sy + 36} Z" fill="${C.paperChrome}"/>
  ${rule(sx, sy + 36, sx + sw, sy + 36, C.paperRule)}
  ${sans(sx + 24, sy + 23.5, 'JOB POSTING', { size: 11.5, fill: C.paperInk, weight: 700, ls: 1.7 })}
  ${micro(sx + sw - 24, sy + 23.5, 'ANNOTATED SPECIMEN', C, { fill: C.paperMuted, anchor: 'end', size: 10, ls: 1.2 })}
  ${serif(sx + 24, sy + 80, 'Data Analyst', { size: 36, fill: C.paperInk })}
  ${sans(sx + sw - 24, sy + 76, 'Full-time · Hybrid · 2–4 yrs', { size: 12.5, fill: C.paperMuted, anchor: 'end' })}
  ${rule(sx + 24, sy + 96, sx + sw - 24, sy + 96, C.paperRule)}
  ${micro(sx + 24, sy + 118, "WHAT WE'RE LOOKING FOR", C, { fill: C.paperAccent, size: 10.5, ls: 1.5 })}

  <rect x="${sx + 24}" y="440" width="${sw - 48}" height="30" fill="${C.paperFill}"/>
  <rect x="${sx + 24}" y="440" width="3.5" height="30" fill="${C.paperAccent}"/>
  ${sans(textX, 460.5, 'Must be eligible to work in India', { size: 15.6, fill: C.paperInk, weight: 700 })}
  ${tag('01', 460.5, true, false, false)}
  ${rows2}
  ${rows3}
  ${serif(textX, 627, 'Specific nouns are requirements. Adjectives are atmosphere.', { size: 18, fill: C.paperAccent, italic: true })}`;

    const legend = [
      {
        n: '01', top: 336, title: 'The deal-breaker', desc: 'Clear it first, or nothing else matters.',
        swatch: `<rect x="${R - 40}" y="341" width="40" height="13" fill="${C.accent}"/>`
      },
      {
        n: '02', top: 448, title: 'The real shortlist', desc: 'Three to five capabilities tested at interview.',
        swatch: `<rect x="${R - 40}" y="453" width="40" height="13" fill="${C.accent}" fill-opacity="0.34" stroke="${C.accent}" stroke-width="1"/><rect x="${R - 40}" y="464" width="40" height="2.6" fill="${C.accent}"/>`
      },
      {
        n: '03', top: 558, title: 'The wishlist', desc: 'Nice-to-have. Nobody expects all of it.',
        swatch: `<rect x="${R - 40}" y="563" width="40" height="13" fill="none" stroke="${C.accent}" stroke-width="1" stroke-dasharray="4 3"/>`
      }
    ];

    const legendSvg = label(px, 324, 'THREE TIERS, NOT ONE LIST', C, { size: 12.5, ls: 1.6 }) + legend.map((b, i) => `
  ${i > 0 ? rule(px, b.top - 14, R, b.top - 14, C.rule) : ''}
  ${mono(px, b.top + 14, b.n, { size: 16, fill: C.accent })}
  ${b.swatch}
  ${serif(px, b.top + 48, b.title, { size: 29, fill: C.ink })}
  ${sans(px, b.top + 74, b.desc, { size: 15.6, fill: C.soft })}`).join('');

    return `
  ${sheet}
  ${legendSvg}`;
  }
});

/* ================================================================== GUIDE 04
 * The working loop as an actual circular loop with a paper label at the centre.
 */
plates.push({
  file: 'guide-work-with-ai.svg',
  group: 'guide',
  index: '04',
  kicker: 'The working loop · repeat for every task',
  aria: 'A four-station circular working loop: frame the job, supply context, ask for options and risks, verify and own, with the reminder that AI drafts and you sign off',
  title: [
    [['The loop that makes']],
    [['AI ', false], ['useful.', true]]
  ],
  footer: 'If you cannot explain it with the tool closed, it is not ready.',
  body(C) {
    const cx = 600, cy = 478, rr = 118;
    const deg = Math.PI / 180;
    const pt = (a, r = rr) => [cx + r * Math.cos(a * deg), cy + r * Math.sin(a * deg)];
    const nodes = [
      { a: 225, n: '01', title: 'Frame the job', lines: ['Say what you need, who it is for,', 'and what good looks like.'], side: 'left' },
      { a: 315, n: '02', title: 'Supply context', lines: ['Paste the source material and', 'the decisions already made.'], side: 'right' },
      { a: 45, n: '03', title: 'Ask for options & risks', lines: ['Request more than one version;', 'name the assumptions.'], side: 'right' },
      { a: 135, n: '04', title: 'Verify and own', lines: ['Check facts and numbers against', 'your sources. Then decide.'], side: 'left' }
    ];

    const arcs = [
      [225, 315], [315, 405], [405, 495], [495, 585]
    ].map(([a1, a2]) => {
      const s = a1 + 22;
      const e = a2 - 22;
      const [sx, sy] = pt(s);
      const [ex, ey] = pt(e);
      return `<path d="M${sx.toFixed(2)} ${sy.toFixed(2)} A ${rr} ${rr} 0 0 1 ${ex.toFixed(2)} ${ey.toFixed(2)}" fill="none" stroke="${C.accent}" stroke-opacity="0.62" stroke-width="1.6"/>` +
        arrowHead(ex, ey, e + 90, C.accent, 7.5);
    }).join('');

    const nodeMarks = nodes.map(({ a, n }) => {
      const [x, y] = pt(a);
      return `
  <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="23" fill="${C.accent}" stroke="${C.bg}" stroke-width="3"/>
  ${sans(x.toFixed(1), (y + 5.5).toFixed(1), n, { size: 15.5, fill: C.dark, weight: 700, anchor: 'middle' })}`;
    }).join('');

    const blocks = nodes.map(({ title, lines, side }, i) => {
      const top = i < 2;
      const baseY = top ? 390 : 554;
      const anchor = side === 'left' ? 'end' : 'start';
      const x = side === 'left' ? 474 : 726;
      const descY = baseY + 26;
      return `
  ${sans(x, baseY, title, { size: 23, fill: C.ink, weight: 700, anchor })}
  ${lines.map((l, j) => sans(x, descY + j * 22, l, { size: 16, fill: C.soft, anchor })).join('')}`;
    }).join('');

    return `
  ${sans(cx, 315, 'FOUR STEPS · ONE LOOP', { size: 11.5, fill: C.faint, weight: 700, ls: 1.7, anchor: 'middle' })}
  <circle cx="${cx}" cy="${cy}" r="${rr}" fill="none" stroke="${C.rule}" stroke-width="1"/>
  ${arcs}
  ${nodeMarks}
  <circle cx="${cx + 4}" cy="${cy + 5}" r="82" fill="#000000" fill-opacity="0.32"/>
  <circle cx="${cx}" cy="${cy}" r="82" fill="${C.paper}"/>
  ${micro(cx, cy - 34, 'THE LINE TO HOLD', C, { fill: C.paperAccent, anchor: 'middle', size: 10.3, ls: 1.5 })}
  ${serif(cx, cy - 4, 'AI drafts.', { size: 27, fill: C.paperInk, anchor: 'middle' })}
  ${rule(cx - 24, cy + 9, cx + 24, cy + 9, C.paperRule)}
  ${serif(cx, cy + 36, 'You sign off.', { size: 26, fill: C.paperInk, anchor: 'middle', italic: true })}
  ${blocks}`;
  }
});

/* ================================================================== GUIDE 05
 * Three interview AI policies as three strongly different panels, then the
 * five-step sequence along a progress line.
 */
plates.push({
  file: 'guide-ai-tools-interviews.svg',
  group: 'guide',
  index: '05',
  kicker: 'What interviewers watch for when AI is in the room',
  aria: 'Three interview AI policies — closed, disclosed and expected — followed by the sequence to practise: read, plan, generate, verify, disclose',
  title: [
    [['Judgement,']],
    [['not ', false], ['purity.', true]]
  ],
  footer: 'Name the tool · state the scope · show the correction · prove the test',
  body(C) {
    const top = 306, h = 208, w = 348;
    const xs = [56, 426, 796];

    /* 01 Closed — dim, locked */
    const p1 = `
  ${panel(xs[0], top, w, h, C, { fill: C.panel, stroke: C.rule })}
  ${micro(xs[0] + 26, top + 42, 'POLICY 01', C, { fill: C.faint, size: 12, ls: 1.6 })}
  ${slashCircle(xs[0] + w - 50, top + 42, 19, C.ghost)}
  ${serif(xs[0] + 26, top + 112, 'Closed', { size: 52, fill: C.ink })}
  ${sans(xs[0] + 26, top + 144, 'No AI at all.', { size: 18, fill: C.ink, weight: 700 })}
  ${sans(xs[0] + 26, top + 174, 'Proctored tasks and regulated roles.', { size: 15.6, fill: C.soft })}
  ${sans(xs[0] + 26, top + 196, 'Ask before the interview, in writing.', { size: 15.6, fill: C.soft })}`;

    /* 02 Disclosed — printed on paper */
    const p2 = `
  ${cropMarks(xs[1], top, w, h, 'rgba(220, 229, 255, 0.28)', 8, 4)}
  ${paper(xs[1], top, w, h, C)}
  <rect x="${xs[1]}" y="${top}" width="${w}" height="4" fill="${C.paperAccent}"/>
  ${micro(xs[1] + 26, top + 42, 'POLICY 02', C, { fill: C.paperAccent, size: 12, ls: 1.6 })}
  <rect x="${xs[1] + w - 74}" y="${top + 28}" width="40" height="27" rx="3" fill="none" stroke="${C.paperAccent}" stroke-width="2"/>
  <path d="M${xs[1] + w - 64} ${top + 55} l-5 8 v-8 Z" fill="${C.paperAccent}"/>
  <line x1="${xs[1] + w - 54}" y1="${top + 35}" x2="${xs[1] + w - 54}" y2="${top + 43}" stroke="${C.paperAccent}" stroke-width="2.2" stroke-linecap="round"/>
  <circle cx="${xs[1] + w - 54}" cy="${top + 48}" r="1.5" fill="${C.paperAccent}"/>
  ${serif(xs[1] + 26, top + 112, 'Disclosed', { size: 52, fill: C.paperInk })}
  ${sans(xs[1] + 26, top + 144, 'AI allowed. Declare it.', { size: 18, fill: C.paperInk, weight: 700 })}
  ${sans(xs[1] + 26, top + 174, 'Say which tool you used and', { size: 15.6, fill: C.paperMuted })}
  ${sans(xs[1] + 26, top + 196, 'be able to defend every line.', { size: 15.6, fill: C.paperMuted })}`;

    /* 03 Expected — full accent, terminal prompt */
    const p3 = `
  <rect x="${xs[2]}" y="${top}" width="${w}" height="${h}" fill="${C.accent}"/>
  ${micro(xs[2] + 26, top + 42, 'POLICY 03', C, { fill: 'rgba(18, 21, 31, 0.62)', size: 12, ls: 1.6 })}
  <rect x="${xs[2] + w - 74}" y="${top + 28}" width="40" height="27" rx="3" fill="none" stroke="${C.paperInk}" stroke-width="2"/>
  <path d="M${xs[2] + w - 62} ${top + 37} l6 5 l-6 5 M${xs[2] + w - 52} ${top + 49} h8" fill="none" stroke="${C.paperInk}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  ${serif(xs[2] + 26, top + 112, 'Expected', { size: 52, fill: C.paperInk })}
  ${sans(xs[2] + 26, top + 144, 'AI is part of the task.', { size: 18, fill: C.paperInk, weight: 700 })}
  ${sans(xs[2] + 26, top + 174, 'You are scored on finding the', { size: 15.6, fill: 'rgba(18, 21, 31, 0.78)' })}
  ${sans(xs[2] + 26, top + 196, 'error in the model output.', { size: 15.6, fill: 'rgba(18, 21, 31, 0.78)' })}`;

    /* Sequence panel */
    const py = 530, ph = 110, lineY = 598;
    const steps = [
      ['READ', 'the brief'],
      ['PLAN', 'the approach'],
      ['GENERATE', 'a draft'],
      ['VERIFY', 'against sources'],
      ['DISCLOSE', 'tool and scope']
    ];
    const nxs = [160, 380, 600, 820, 1040];
    const seqLine = rule(nxs[0], lineY, nxs[4], lineY, C.ruleStrong, 1.4);
    const seqArrows = [270, 490, 710, 930].map((x) => arrowHead(x, lineY, 0, C.accent, 6.5)).join('');
    const seqNodes = steps.map(([word, sub], i) => {
      const x = nxs[i];
      const last = i === steps.length - 1;
      return `
  ${sans(x, lineY - 24, word, { size: 13.5, fill: last ? C.accent : C.ink, weight: 700, ls: 1.3, anchor: 'middle' })}
  <circle cx="${x}" cy="${lineY}" r="15" fill="${last ? C.accent : C.bg}" stroke="${last ? C.accent : C.accent}" stroke-width="1.6"/>
  ${sans(x, lineY + 4.5, `0${i + 1}`, { size: 11.2, fill: last ? C.dark : C.accent, weight: 700, anchor: 'middle' })}
  ${sans(x, lineY + 35, sub, { size: 12.2, fill: C.soft, anchor: 'middle' })}`;
    }).join('');

    const sequence = `
  ${panel(M, py, SAFE_W, ph, C, { fill: C.panel, stroke: C.rule })}
  ${label(80, py + 28, 'THE SEQUENCE TO PRACTISE', C, { size: 12, ls: 1.6 })}
  ${seqLine}
  ${seqArrows}
  ${seqNodes}`;

    return `
  ${p1}
  ${p2}
  ${p3}
  ${sequence}`;
  }
});

module.exports = plates;

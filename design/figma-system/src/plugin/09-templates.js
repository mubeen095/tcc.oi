/* ============================================================================
 * Part 09 — Prep+, Roadmaps & Domains, Guides & Articles
 * ========================================================================== */

const PREP_COMPANIES = DATA.routes.filter((r) => /^\/prep\+\/companies\/[^/]+\/?$/.test(r.route));
const ROADMAPS = DATA.routes.filter((r) => r.family === 'roadmaps' && r.kind === 'roadmap');
const DOMAINS = DATA.routes.filter((r) => r.family === 'domains' && r.kind === 'detail');
const ARTICLES = DATA.routes.filter((r) => r.family === 'guides' && r.kind === 'article' && !r.route.includes('/category/'));

function shortName(r, fallback) {
  const t = (r.title || r.h1 || fallback || r.route).replace(/\s*[|—–-]\s*(TCC|The Coding Company).*$/i, '').trim();
  return t.length > 54 ? t.slice(0, 52).trim() + '…' : t;
}

function prepPage() {
  progress(64, 'Building Prep+');
  const page = createPage('10 · Prep+');
  pageTitle(page, 'Prep+', 'Practice hub, company hubs, timed papers, mock-test states and results — one template family across 320+ Prep+ routes.');

  const full = appFrame('Prep+ / Hub', {
    active: 'prep+',
    build: (content) => {
      eyebrow(content, 'TCC Prep+ · Interview practice', T.blueText);
      heading(content, 'Practice for the interview, not just the test.', { size: 46, w: 900 });
      body(content, 'Original TCC practice: 10 aptitude topics, 5 programming languages, 19 DSA problems, 30 technical MCQs, 71 company hubs, 213 timed papers and 4 mock tests.', { w: 900, size: 14, color: T.ink3 });
      const chips = stack(content, { row: true, gap: 8, wrap: true });
      chip(chips, '71 company hubs', { fill: T.blueSoft, color: T.blueText, dot: true, dotColor: T.blueBright });
      chip(chips, '213 timed papers');
      chip(chips, '4 mock tests');
      chip(chips, 'Browser-only progress');
      const search = state.comps.searchBar.createInstance();
      content.appendChild(search);
      divider(content, 1128);
      sectionTitle(content, 'Company hubs', 'Practice for the company you are interviewing with.', '', 1128);
      const grid = stack(content, { name: 'Company hubs grid', row: true, w: 1128, gap: 16, wrap: true, gapY: 16 });
      PREP_COMPANIES.slice(0, 9).forEach((r, i) => {
        const name = shortName(r, 'Company hub');
        const c = stack(grid, { name: 'Prep company / ' + name, w: 360, gap: 10, pad: [18, 18, 18, 18], radius: 14, fill: T.surface, stroke: T.line });
        const top = stack(c, { row: true, w: 324, gap: 10, align: 'CENTER' });
        const logo = stack(top, { w: 34, h: 34, radius: 8, fill: T.surface3, stroke: T.line, align: 'CENTER', justify: 'CENTER' });
        txt(logo, name.slice(0, 2).toUpperCase(), { role: 'bold', size: 11, color: T.white });
        const tt = stack(top, { w: 276, gap: 2 });
        txt(tt, name, { role: 'semibold', size: 14, color: T.white, w: 276 });
        caption(tt, r.kind === 'companies' ? 'Company practice hub' : 'Prep+', { color: T.ink4, size: 10 });
        caption(c, (r.desc || r.paragraphs[0] || 'Timed papers, aptitude and interview practice for this company.').slice(0, 110), { color: T.ink3, size: 11.5, w: 324 });
        const bar = stack(c, { w: 324, h: 4, radius: 999, fill: T.surface3 });
        rect(bar, { w: i % 3 === 0 ? 180 : i % 3 === 1 ? 90 : 4, h: 4, radius: 999, fill: T.blueBright });
        const f = stack(c, { row: true, w: 324, justify: 'SPACE_BETWEEN', align: 'CENTER' });
        caption(f, ['62% complete', '20% complete', 'Not started'][i % 3], { color: T.ink4, size: 10 });
        txt(f, 'Open hub →', { role: 'semibold', size: 10.5, color: T.blueText });
        state.compFrames['prep-card:' + r.route] = c;
      });
      const cta = stack(content, { w: 1128, pad: [24, 26, 24, 26], radius: 16, fill: T.blueSoft, stroke: 'rgba(156,196,255,0.2)', gap: 10 });
      heading(cta, 'Start with a full mock test.', { size: 28 });
      body(cta, 'Four mock tests mirror the section mix, timing and review flow of the real papers.', { w: 700, size: 13, color: T.ink3 });
      button(cta, 'Open mock tests', { kind: 'primary' });
    },
  });
  full.x = 0;
  full.y = 170;
  state.frames['prep-hub'] = full;
  state.frames['template-prep'] = full;

  let y = full.y + full.height + 90;
  const lbl = txt(page, 'Mock test · interface states', { name: 'Mock label', role: 'display', size: 34, color: T.white });
  lbl.x = 0;
  lbl.y = y;
  y += 60;
  const states = [];
  states.push(
    appFrame('Prep+ / Mock test — question', {
      active: 'prep+',
      build: (content) => {
        const bar = stack(content, { row: true, w: 1128, justify: 'SPACE_BETWEEN', align: 'CENTER' });
        txt(bar, 'TCS · Mock Test 01', { role: 'semibold', size: 13, color: T.white });
        const right = stack(bar, { row: true, gap: 8 });
        chip(right, 'Question 08 / 30', { fill: T.blueSoft, color: T.blueText });
        chip(right, '⏱ 14:32 remaining', { fill: T.surface2, color: T.white });
        chip(right, 'Pause', { fill: T.surface2 });
        const bodyRow = stack(content, { row: true, w: 1128, gap: 24, align: 'MIN' });
        const q = stack(bodyRow, { w: 780, gap: 16, pad: [26, 26, 26, 26], radius: 18, fill: T.surface, stroke: T.line });
        eyebrow(q, 'Quantitative aptitude · Percentages', T.blueText);
        heading(q, 'A shirt priced at ₹2,400 is discounted by 15% and then taxed at 8%. What is the final price?', { size: 28, w: 728, lh: 120 });
        ['₹2,203.20', '₹2,040.00', '₹2,203.20', '₹2,352.00'].forEach((opt, i) => {
          const sel = i === 0;
          const o = stack(q, { row: true, w: 728, gap: 12, pad: [13, 16, 13, 16], radius: 12, fill: sel ? T.blueSoft : T.surface2, stroke: sel ? T.blueBright : T.line, align: 'CENTER' });
          const k = stack(o, { w: 24, h: 24, radius: 999, fill: sel ? T.blueBright : null, stroke: sel ? null : T.line, align: 'CENTER', justify: 'CENTER' });
          txt(k, String.fromCharCode(65 + i), { role: 'bold', size: 10, color: sel ? T.white : T.ink3 });
          txt(o, opt, { role: 'body', size: 13, color: sel ? T.white : T.ink2 });
        });
        const nav = stack(q, { row: true, w: 728, justify: 'SPACE_BETWEEN', align: 'CENTER' });
        button(nav, '← Previous', { kind: 'ghost' });
        const nr = stack(nav, { row: true, gap: 8 });
        button(nr, 'Mark for review', { kind: 'ghost' });
        button(nr, 'Save & next →', { kind: 'primary' });
        const pal = stack(bodyRow, { w: 324, gap: 12, pad: [20, 20, 20, 20], radius: 16, fill: T.surface, stroke: T.line });
        eyebrow(pal, 'Question palette', T.ink3);
        const grid = stack(pal, { row: true, w: 284, gap: 6, wrap: true, gapY: 6 });
        for (let i = 1; i <= 30; i++) {
          const done = i < 8;
          const flagged = i === 5 || i === 12;
          const cur = i === 8;
          const c = stack(grid, { w: 30, h: 30, radius: 7, fill: cur ? T.blueBright : flagged ? 'rgba(207,169,53,0.2)' : done ? T.surface3 : null, stroke: cur ? null : T.line, align: 'CENTER', justify: 'CENTER' });
          txt(c, String(i), { role: 'semibold', size: 9.5, color: cur ? T.white : flagged ? T.goldText : done ? T.ink2 : T.ink4 });
        }
        const legend = stack(pal, { gap: 5, w: 284 });
        [['Answered', T.surface3], ['Current', T.blueBright], ['Marked for review', T.goldDeep], ['Not visited', T.line]].forEach(([l, c]) => {
          const r = stack(legend, { row: true, gap: 7, align: 'CENTER' });
          ellipse(r, { w: 7, h: 7, fill: c });
          caption(r, l, { color: T.ink4, size: 10 });
        });
        button(pal, 'Submit test', { kind: 'gold' });
      },
    })
  );
  states.push(
    appFrame('Prep+ / Mock test — review', {
      active: 'prep+',
      build: (content) => {
        eyebrow(content, 'Review before submitting', T.blueText);
        heading(content, 'Check your answers, then submit.', { size: 40 });
        const stats = stack(content, { row: true, w: 1128, gap: 12, wrap: true });
        [['30', 'Total questions'], ['22', 'Answered'], ['5', 'Marked for review'], ['3', 'Not visited']].forEach(([v, l]) => {
          const c = stack(stats, { w: 270, gap: 4, pad: [16, 18, 16, 18], radius: 12, fill: T.surface, stroke: T.line });
          txt(c, v, { role: 'display', size: 32, color: T.white });
          caption(c, l, { color: T.ink4, size: 10.5, ls: 4, upper: true });
        });
        const table = stack(content, { w: 1128, gap: 0, radius: 14, stroke: T.line, clip: true, fill: T.surface });
        for (let i = 1; i <= 8; i++) {
          const r = stack(table, { row: true, w: 1128, pad: [12, 18, 12, 18], fill: i % 2 ? T.surface : T.surface2, justify: 'SPACE_BETWEEN', align: 'CENTER' });
          const l = stack(r, { row: true, gap: 12, align: 'CENTER' });
          txt(l, String(i).padStart(2, '0'), { role: 'bold', size: 11, color: T.ink4, w: 28 });
          txt(l, i % 3 === 0 ? 'Quantitative aptitude · Percentages' : i % 2 ? 'Logical reasoning · Series' : 'Technical · DBMS normalisation', { role: 'body', size: 12, color: T.ink2, w: 560 });
          txt(r, i === 5 || i === 7 ? 'Marked for review' : i === 8 ? 'Current' : 'Answered', { role: 'semibold', size: 10.5, color: i === 5 || i === 7 ? T.goldText : i === 8 ? T.blueText : T.green });
        }
        const acts = stack(content, { row: true, gap: 12 });
        button(acts, 'Submit test', { kind: 'gold' });
        button(acts, 'Back to question 8', { kind: 'ghost' });
        caption(content, 'Submitting ends the timed attempt. Unanswered questions are marked zero.', { color: T.ink4, size: 11 });
      },
    })
  );
  states.push(
    appFrame('Prep+ / Mock test — results', {
      active: 'prep+',
      build: (content) => {
        eyebrow(content, 'Mock test 01 · results', T.blueText);
        heading(content, '22 / 30. Solid base, tighten percentages.', { size: 40, w: 1000 });
        body(content, 'Your score, time per section and topic breakdown are saved in this browser only.', { w: 800, size: 14, color: T.ink3 });
        const row = stack(content, { row: true, w: 1128, gap: 20, align: 'MIN' });
        const ring = stack(row, { w: 300, gap: 12, pad: [26, 26, 26, 26], radius: 18, fill: T.surface, stroke: T.line, align: 'CENTER' });
        const circle = stack(ring, { w: 128, h: 128, radius: 999, stroke: T.green, strokeWeight: 6, align: 'CENTER', justify: 'CENTER' });
        txt(circle, '73%', { role: 'display', size: 38, color: T.white });
        caption(ring, '22 correct · 6 incorrect · 2 skipped', { color: T.ink3, size: 11.5 });
        const breakdown = stack(row, { w: 808, gap: 12, pad: [22, 22, 22, 22], radius: 18, fill: T.surface, stroke: T.line });
        eyebrow(breakdown, 'Topic breakdown', T.blueText);
        [['Percentages', '6 / 10', 60, T.blueBright], ['Logical reasoning', '8 / 10', 80, T.green], ['Technical MCQs', '5 / 6', 83, T.green], ['Data interpretation', '3 / 4', 75, T.gold]].forEach(([t, s, pct, col]) => {
          const r = stack(breakdown, { w: 764, gap: 4 });
          const h = stack(r, { row: true, w: 764, justify: 'SPACE_BETWEEN' });
          txt(h, t, { role: 'medium', size: 11.5, color: T.white });
          caption(h, s, { color: T.ink4, size: 10.5 });
          const b = stack(r, { w: 764, h: 4, radius: 999, fill: T.surface3 });
          rect(b, { w: (764 * pct) / 100, h: 4, radius: 999, fill: col });
        });
        const acts = stack(content, { row: true, gap: 12 });
        button(acts, 'Retake test', { kind: 'primary' });
        button(acts, 'Review every answer', { kind: 'ghost' });
      },
    })
  );
  states.forEach((f) => {
    f.x = 0;
    f.y = y;
    y += f.height + 28;
  });
  return page;
}

/* ── roadmaps & domains ────────────────────────────────────────────────── */
function roadmapDetailFrame(r, active = 'roadmaps') {
  const name = shortName(r, 'Roadmap');
  return appFrame('Roadmap / ' + name, {
    active,
    build: (content) => {
      caption(content, 'Home / Roadmaps / ' + name, { color: T.ink4, size: 11 });
      eyebrow(content, 'Interactive roadmap', T.gold);
      heading(content, name, { size: 46, w: 900 });
      body(content, r.desc || 'Step-by-step nodes with notes, resources and browser-only progress. Mark each node as you go — nothing leaves your browser.', { w: 820, size: 14, color: T.ink3 });
      const chips = stack(content, { row: true, gap: 8, wrap: true });
      chip(chips, '12 nodes', { fill: T.goldSoft, color: T.goldText, dot: true });
      chip(chips, 'Browser-only progress');
      chip(chips, 'Free');
      const prog = stack(content, { w: 1128, gap: 6 });
      const ph = stack(prog, { row: true, w: 1128, justify: 'SPACE_BETWEEN' });
      caption(ph, 'Your progress', { color: T.ink3, size: 11 });
      caption(ph, '3 of 12 nodes complete · 25%', { color: T.goldText, size: 11 });
      const bar = stack(prog, { w: 1128, h: 5, radius: 999, fill: T.surface3 });
      rect(bar, { w: 282, h: 5, radius: 999, fill: T.gold });
      const row = stack(content, { row: true, w: 1128, gap: 24, align: 'MIN' });
      const list = stack(row, { w: 760, gap: 10 });
      [
        ['01', 'Internet basics', 'How the web works, HTTP, domains and browsers.', 'complete'],
        ['02', 'HTML foundations', 'Semantic structure, forms, accessibility landmarks.', 'complete'],
        ['03', 'CSS layout', 'Box model, flexbox, grid and responsive units.', 'complete'],
        ['04', 'JavaScript essentials', 'Values, functions, arrays, objects and the DOM.', 'current'],
        ['05', 'Git and GitHub', 'Branching, pull requests and readable history.', 'next'],
        ['06', 'Frontend framework', 'Components, state and routing in a modern framework.', 'next'],
      ].forEach(([n, t, d, state], i) => {
        const node = stack(list, { name: 'Node ' + n, row: true, w: 760, gap: 14, align: 'MIN' });
        const rail = stack(node, { w: 28, gap: 0, align: 'CENTER' });
        const dot = stack(rail, { w: 26, h: 26, radius: 999, fill: state === 'complete' ? T.gold : state === 'current' ? T.surface : T.surface2, stroke: state === 'complete' ? null : state === 'current' ? T.gold : T.line, align: 'CENTER', justify: 'CENTER' });
        txt(dot, state === 'complete' ? '✓' : n, { role: 'bold', size: 9.5, color: state === 'complete' ? T.ink : state === 'current' ? T.goldText : T.ink4 });
        const card = stack(node, { w: 718, gap: 6, pad: [14, 16, 14, 16], radius: 12, fill: T.surface, stroke: state === 'current' ? T.goldDeep : T.line });
        txt(card, t, { role: 'semibold', size: 13.5, color: state === 'next' ? T.ink3 : T.white });
        caption(card, d, { color: T.ink3, size: 11.5, w: 680 });
        const meta = stack(card, { row: true, w: 680, justify: 'SPACE_BETWEEN', align: 'CENTER' });
        caption(meta, state === 'complete' ? 'Completed' : state === 'current' ? 'In progress · 2 notes' : 'Not started', { color: state === 'complete' ? T.goldText : state === 'current' ? T.blueText : T.ink4, size: 10 });
        txt(meta, state === 'current' ? 'Mark complete →' : state === 'next' ? 'Open node →' : 'Review →', { role: 'semibold', size: 10, color: T.goldText });
      });
      const aside = stack(row, { w: 344, gap: 12, pad: [20, 20, 20, 20], radius: 16, fill: T.surface, stroke: T.line });
      eyebrow(aside, 'Current node · 04', T.gold);
      txt(aside, 'JavaScript essentials', { role: 'display', size: 26, color: T.white });
      caption(aside, 'Values, functions, arrays, objects and the DOM. Complete the practice task before marking this node done.', { color: T.ink3, size: 11.5, w: 304 });
      divider(aside, 304);
      eyebrow(aside, 'Node notes', T.ink3);
      ['Variables & scope', 'Array methods map / filter / reduce', 'DOM events and delegation'].forEach((n) => {
        const row2 = stack(aside, { row: true, w: 304, gap: 8, align: 'CENTER' });
        ellipse(row2, { w: 5, h: 5, fill: T.gold });
        txt(row2, n, { role: 'body', size: 11.5, color: T.ink2, w: 286 });
      });
      button(aside, 'Mark node complete', { kind: 'gold' });
      caption(aside, 'Progress stays in this browser. No account needed.', { color: T.ink4, size: 10, w: 304 });
      const cta = stack(content, { w: 1128, pad: [22, 26, 22, 26], radius: 16, fill: T.goldTint, stroke: 'rgba(207,169,53,0.25)', row: true, justify: 'SPACE_BETWEEN', align: 'CENTER' });
      const ct = stack(cta, { w: 760, gap: 6 });
      txt(ct, 'Want a credential that proves it?', { role: 'display', size: 26, color: T.white });
      caption(ct, 'Map this roadmap to a role-based CERT+ certification and submit the artifact as evidence.', { color: T.ink3, size: 12, w: 720 });
      button(cta, 'Find your certification →', { kind: 'gold' });
    },
  });
}

function roadmapsDomainsPage() {
  progress(70, 'Building roadmaps & domains');
  const page = createPage('11 · Roadmaps & Domains');
  pageTitle(page, 'Roadmaps & domains', '100 interactive study roadmaps and 67 domain pages: hub, detail template, node states and progress, all sharing the blue action accent.');

  const rmPrimary = ROADMAPS[0] || { route: '/roadmaps/', title: 'Roadmaps' };
  const rmHub = appFrame('Roadmaps / Hub', {
    active: 'roadmaps',
    build: (content) => {
      eyebrow(content, 'TCC Roadmaps', T.blueText);
      heading(content, '100 interactive study roadmaps.', { size: 46, w: 900 });
      body(content, 'Step-by-step nodes with notes and browser-only progress. Pick a path, mark nodes complete and come back where you left off.', { w: 860, size: 14, color: T.ink3 });
      const chips = stack(content, { row: true, gap: 8, wrap: true });
      chip(chips, '100 roadmaps', { fill: T.blueSoft, color: T.blueText, dot: true, dotColor: T.blueBright });
      chip(chips, 'No account needed');
      chip(chips, 'Progress stays in your browser');
      const search = state.comps.searchBar.createInstance();
      content.appendChild(search);
      divider(content, 1128);
      const grid = stack(content, { name: 'Roadmap grid', row: true, w: 1128, gap: 16, wrap: true, gapY: 16 });
      ROADMAPS.slice(0, 12).forEach((r, i) => {
        const name = shortName(r, 'Roadmap');
        const c = stack(grid, { name: 'Roadmap card / ' + name, w: 265, gap: 8, pad: [18, 18, 18, 18], radius: 14, fill: T.surface, stroke: T.line });
        const top = stack(c, { row: true, w: 229, justify: 'SPACE_BETWEEN', align: 'CENTER' });
        txt(top, String(i + 1).padStart(2, '0'), { role: 'display', size: 24, color: T.gold, lh: 100 });
        caption(top, '12 nodes', { color: T.ink4, size: 9.5 });
        txt(c, name, { role: 'display', size: 21, color: T.white, lh: 112, w: 229 });
        caption(c, (r.desc || 'Interactive study roadmap with notes and browser-only progress.').slice(0, 84), { color: T.ink3, size: 10.5, w: 229 });
        txt(c, 'Open roadmap →', { role: 'semibold', size: 10, color: T.blueText });
        state.compFrames['roadmap-card:' + r.route] = c;
      });
    },
  });
  rmHub.x = 0;
  rmHub.y = 170;
  state.frames['roadmaps-hub'] = rmHub;
  state.frames['template-roadmap-hub'] = rmHub;

  let y = rmHub.y + rmHub.height + 70;
  const rmDetail = roadmapDetailFrame(rmPrimary);
  rmDetail.x = 0;
  rmDetail.y = y;
  state.frames['template-roadmap'] = rmDetail;
  state.frames['roadmap:' + rmPrimary.route] = rmDetail;
  y += rmDetail.height + 100;

  // domains
  const dHub = appFrame('Domains / Hub', {
    active: 'domains',
    build: (content) => {
      eyebrow(content, 'TCC Domains', T.blueText);
      heading(content, '67 domains. Find your path.', { size: 46, w: 900 });
      body(content, 'Browse domains from AI and data to design, business and healthcare. Each domain page maps its pathways, skills and related certifications.', { w: 860, size: 14, color: T.ink3 });
      const search = state.comps.searchBar.createInstance();
      content.appendChild(search);
      divider(content, 1128);
      const grid = stack(content, { name: 'Domains grid', row: true, w: 1128, gap: 16, wrap: true, gapY: 16 });
      DOMAINS.slice(0, 12).forEach((r, i) => {
        const name = shortName(r, 'Domain');
        const c = stack(grid, { name: 'Domain card / ' + name, w: 265, gap: 8, pad: [18, 18, 18, 18], radius: 14, fill: T.surface, stroke: T.line });
        const ic = stack(c, { w: 34, h: 34, radius: 9, fill: T.blueSoft, stroke: 'rgba(156,196,255,0.2)', align: 'CENTER', justify: 'CENTER' });
        txt(ic, name.slice(0, 2).toUpperCase(), { role: 'bold', size: 10.5, color: T.blueText });
        txt(c, name, { role: 'display', size: 21, color: T.white, lh: 112, w: 229 });
        caption(c, (r.desc || r.paragraphs[0] || 'Skills, pathways and certifications in this domain.').slice(0, 84), { color: T.ink3, size: 10.5, w: 229 });
        txt(c, 'Explore domain →', { role: 'semibold', size: 10, color: T.blueText });
        state.compFrames['domain-card:' + r.route] = c;
      });
    },
  });
  dHub.x = 0;
  dHub.y = y;
  state.frames['domains-hub'] = dHub;
  state.frames['template-domain-hub'] = dHub;
  y += dHub.height + 70;

  const dPrimary = DOMAINS.find((r) => /\/domains\/ai\//.test(r.route)) || DOMAINS[0] || { route: '/domains/', title: 'AI & Machine Learning' };
  const dDetail = appFrame('Domain / ' + shortName(dPrimary, 'Domain'), {
    active: 'domains',
    build: (content) => {
      caption(content, 'Home / Domains / ' + shortName(dPrimary, 'Domain'), { color: T.ink4, size: 11 });
      eyebrow(content, 'Domain', T.blueText);
      heading(content, shortName(dPrimary, 'Domain'), { size: 46, w: 900 });
      body(content, dPrimary.desc || 'Core concepts, model behaviour, evaluation and applied workflows.', { w: 840, size: 14, color: T.ink3 });
      const chips = stack(content, { row: true, gap: 8, wrap: true });
      chip(chips, '14 pathways', { fill: T.blueSoft, color: T.blueText, dot: true, dotColor: T.blueBright });
      chip(chips, 'Related certifications');
      chip(chips, 'Prep+ practice');
      divider(content, 1128);
      sectionTitle(content, 'Pathways', 'Where this domain takes you.', '', 1128);
      const grid = stack(content, { row: true, w: 1128, gap: 16, wrap: true, gapY: 16 });
      [['Core foundations', 'The shared concepts every role in this domain needs.'], ['Applied workflows', 'How the work changes with AI in the loop.'], ['Evaluation and safety', 'How to check quality, bias and provenance.']].forEach(([t, d]) => {
        const c = stack(grid, { w: 360, gap: 8, pad: [20, 20, 20, 20], radius: 16, fill: T.surface, stroke: T.line });
        txt(c, t, { role: 'display', size: 25, color: T.white });
        caption(c, d, { color: T.ink3, size: 12, w: 316 });
        txt(c, 'View pathway →', { role: 'semibold', size: 10.5, color: T.blueText });
      });
      divider(content, 1128);
      sectionTitle(content, 'Related certifications', 'Prove capability in this domain.', '', 1128);
      certGrid(content, DATA.certCards.slice(3, 9), 3, 300);
    },
  });
  dDetail.x = 0;
  dDetail.y = y;
  state.frames['domain'] = dDetail;
  state.frames['template-domain'] = dDetail;
  return page;
}

/* ── guides & articles ─────────────────────────────────────────────────── */
function guidesPage() {
  progress(76, 'Building guides & articles');
  const page = createPage('12 · Guides & Articles');
  pageTitle(page, 'Guides & articles', 'The editorial layer: hub with topic pills and featured guide, plus a long-form article template with a readable measure, TOC and related guides.');

  const primary = ARTICLES.find((r) => r.route.includes('role-based-ai-certifications-vs-generic')) || ARTICLES[0] || { route: '/blog/', title: 'Guides' };
  const hub = appFrame('Guides / Hub', {
    active: 'home',
    build: (content) => {
      eyebrow(content, 'Guides & resources', T.blueText);
      heading(content, 'Practical guides. Evidence, not fluff.', { size: 46, w: 900 });
      body(content, 'Practical guides to help you choose a course, prepare for interviews and understand certifications.', { w: 840, size: 14, color: T.ink3 });
      const pills = stack(content, { row: true, gap: 8, wrap: true });
      ['All', 'Certification', 'Careers', 'Interviews', 'Placement', 'AI at work'].forEach((t, i) => chip(pills, t, { fill: i === 0 ? T.white : T.surface2, color: i === 0 ? T.ink : T.ink2 }));
      const feat = stack(content, { name: 'Featured guide', row: true, w: 1128, gap: 26, pad: [22, 22, 22, 22], radius: 20, fill: T.surface, stroke: T.line, align: 'CENTER' });
      const art = stack(feat, { w: 460, h: 250, radius: 14, fill: T.surface3, stroke: T.lineSoft, align: 'CENTER', justify: 'CENTER' });
      art.fills = [gradient('#121B33', '#1B1407', 'horizontal')];
      caption(art, 'Guide cover · 16:9', { color: T.ink4, size: 10.5 });
      const ftxt = stack(feat, { w: 596, gap: 10 });
      eyebrow(ftxt, 'Featured · Certification', T.gold);
      heading(ftxt, primary.title || 'Role-based AI certifications vs generic AI courses', { size: 34, w: 596, lh: 108 });
      body(ftxt, primary.desc || 'Why the job title, not the tool list, should decide what you study and how you are assessed.', { w: 580, size: 13, color: T.ink3 });
      const fmeta = stack(ftxt, { row: true, w: 596, justify: 'SPACE_BETWEEN', align: 'CENTER' });
      caption(fmeta, '8 min read · Updated 2026', { color: T.ink4, size: 10.5 });
      txt(fmeta, 'Read the guide →', { role: 'semibold', size: 11, color: T.goldText });
      divider(content, 1128);
      const grid = stack(content, { row: true, w: 1128, gap: 16, wrap: true, gapY: 16 });
      ARTICLES.slice(0, 6).forEach((r) => {
        const title = (r.title || r.h1 || 'Guide').replace(/\s*\|\s*TCC.*$/, '');
        const c = stack(grid, { name: 'Guide card / ' + title, w: 360, gap: 9, pad: [20, 20, 20, 20], radius: 16, fill: T.surface, stroke: T.line });
        txt(c, 'Guide', { role: 'bold', size: 9.5, color: T.blueText, ls: 12, upper: true });
        txt(c, title, { role: 'display', size: 23, color: T.white, lh: 112, w: 320 });
        caption(c, (r.desc || 'Practical guide from The Coding Company.').slice(0, 115), { color: T.ink3, size: 11.5, w: 320 });
        const f = stack(c, { row: true, w: 320, justify: 'SPACE_BETWEEN', align: 'CENTER' });
        caption(f, 'Updated 2026', { color: T.ink4, size: 10 });
        txt(f, 'Read →', { role: 'semibold', size: 10.5, color: T.goldText });
        state.compFrames['guide-card:' + r.route] = c;
      });
    },
  });
  hub.x = 0;
  hub.y = 170;
  state.frames['guides-hub'] = hub;
  state.frames['template-guides-hub'] = hub;

  const article = appFrame('Article / ' + (primary.title || 'Guide').replace(/\s*\|\s*TCC.*$/, ''), {
    active: 'home',
    build: (content) => {
      caption(content, 'Home / Guides / Certification', { color: T.ink4, size: 11 });
      eyebrow(content, 'Certification · 8 min read', T.blueText);
      heading(content, (primary.title || 'Role-based AI certifications vs generic AI courses').replace(/\s*\|\s*TCC.*$/, ''), { size: 48, w: 900, lh: 104 });
      body(content, primary.desc || 'Why the job title, not the tool list, should decide what you study and how you are assessed.', { w: 860, size: 16, color: T.ink2 });
      const meta = stack(content, { row: true, gap: 12, align: 'CENTER' });
      const avatar = stack(meta, { w: 30, h: 30, radius: 999, fill: T.surface3, stroke: T.line, align: 'CENTER', justify: 'CENTER' });
      txt(avatar, 'TC', { role: 'bold', size: 9.5, color: T.white });
      caption(meta, 'The Coding Company editorial team · Updated 2026', { color: T.ink3, size: 11.5 });
      const hero = stack(content, { w: 1128, h: 300, radius: 18, fill: T.surface3, stroke: T.line, align: 'CENTER', justify: 'CENTER' });
      hero.fills = [gradient('#121B33', '#1B1407', 'horizontal')];
      caption(hero, 'Article hero image · 3:1 crop', { color: T.ink4, size: 11 });
      divider(content, 1128);
      const row = stack(content, { row: true, w: 1128, gap: 44, align: 'MIN' });
      const toc = stack(row, { w: 250, gap: 8, pad: [16, 16, 16, 16], radius: 14, fill: T.surface, stroke: T.line });
      eyebrow(toc, 'On this page', T.ink4);
      ['Why role-based matters', 'What generic courses miss', 'How CERT+ is structured', 'What to check before paying'].forEach((t, i) => {
        const r = stack(toc, { row: true, w: 218, gap: 8, align: 'CENTER' });
        ellipse(r, { w: 5, h: 5, fill: i === 0 ? T.gold : T.ink4 });
        caption(r, t, { color: i === 0 ? T.white : T.ink3, size: 11, w: 200 });
      });
      const prose = stack(row, { w: 700, gap: 16 });
      heading(prose, 'Why role-based matters', { size: 30 });
      body(prose, primary.paragraphs[0] || 'A role-based AI certification is scoped to a specific job title rather than to AI in general. It teaches the AI workflows relevant to that role and assesses you by a deployed artifact instead of a multiple-choice test.', { w: 700, size: 15, color: T.ink2 });
      body(prose, 'Generic courses teach the same tools to everyone. They are useful for awareness, but they do not tell an employer what you can do in the job you are applying for.', { w: 700, size: 15, color: T.ink2 });
      const quote = stack(prose, { w: 700, pad: [4, 0, 4, 20], gap: 6, stroke: T.gold });
      txt(quote, '“The artifact is the evidence. The certificate only points to it.”', { role: 'displayItalic', size: 26, color: T.white, w: 660, lh: 120 });
      heading(prose, 'How CERT+ is structured', { size: 30 });
      body(prose, primary.paragraphs[1] || 'TCC CERT+ maps 70+ role-based AI certifications across 32 industries to four levels: Foundation, Practitioner, Strategist and Executive. Each credential is designed to be shareable and verifiable, with a three-year validity.', { w: 700, size: 15, color: T.ink2 });
      const cta = stack(content, { w: 1128, pad: [26, 28, 26, 28], radius: 18, fill: T.goldTint, stroke: 'rgba(207,169,53,0.25)', gap: 10 });
      eyebrow(cta, 'Next step', T.gold);
      heading(cta, 'Find the certification that names your job.', { size: 30 });
      body(cta, '70+ role-based AI certifications across 32 industries, in four tiers from Foundation to Executive.', { w: 680, size: 13, color: T.ink3 });
      button(cta, 'Explore CERT+ certifications', { kind: 'gold' });
      divider(content, 1128);
      sectionTitle(content, 'Related guides', 'Keep reading.', '', 1128);
      const rel = stack(content, { row: true, w: 1128, gap: 16, wrap: true, gapY: 16 });
      ARTICLES.slice(1, 4).forEach((r) => {
        const title = (r.title || r.h1 || 'Guide').replace(/\s*\|\s*TCC.*$/, '');
        const c = stack(rel, { w: 360, gap: 8, pad: [18, 18, 18, 18], radius: 14, fill: T.surface, stroke: T.line });
        txt(c, title, { role: 'display', size: 22, color: T.white, lh: 114, w: 324 });
        txt(c, 'Read →', { role: 'semibold', size: 10.5, color: T.goldText });
      });
    },
  });
  article.x = 0;
  article.y = hub.y + hub.height + 80;
  state.frames['article'] = article;
  state.frames['template-article'] = article;
  return page;
}

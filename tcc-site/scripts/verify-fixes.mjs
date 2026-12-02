/* Browser QA for the active diagram renderers.
 *
 *   node scripts/verify-fixes.mjs
 *
 * Requires a local site at http://localhost:3000 and Chrome CDP at
 * http://localhost:9250. The roadmap assertions follow the two-tree
 * renderer (.rmg-svg-desktop / .rmg-svg-mobile), not the retired list view.
 */
const CDP = process.env.CDP || 'http://localhost:9250';
const BASE = process.env.BASE || 'http://localhost:3000';

async function newTarget(u) {
  const r = await fetch(`${CDP}/json/new?${encodeURIComponent(u)}`, { method: 'PUT' });
  return r.json();
}
function connect(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let id = 0;
    const pending = new Map();
    const errors = [];
    const dialogs = [];
    ws.onopen = () => resolve({
      errors,
      dialogs,
      send(m, p = {}) {
        const mid = ++id;
        ws.send(JSON.stringify({ id: mid, method: m, params: p }));
        return new Promise((res, rej) => pending.set(mid, { res, rej }));
      },
      close() { ws.close(); },
    });
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.method === 'Runtime.exceptionThrown') {
        errors.push((m.params.exceptionDetails && (m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text)) || 'exception');
      }
      if (m.method === 'Page.javascriptDialogOpening') {
        dialogs.push(m.params.message);
        ws.send(JSON.stringify({ id: ++id, method: 'Page.handleJavaScriptDialog', params: { accept: true } }));
      }
      if (m.id && pending.has(m.id)) {
        const { res, rej } = pending.get(m.id);
        pending.delete(m.id);
        m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result);
      }
    };
    ws.onerror = reject;
  });
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const t = await newTarget('about:blank');
const c = await connect(t.webSocketDebuggerUrl);
await c.send('Page.enable');
await c.send('Runtime.enable');

async function evalx(expr, awaitPromise = false) {
  const { result, exceptionDetails } = await c.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise });
  if (exceptionDetails) throw new Error(JSON.stringify(exceptionDetails));
  return result.value;
}
async function viewport(width, height = 1000, mobile = false) {
  await c.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
}
async function nav(url, wait = 2200) {
  c.errors.length = 0;
  await c.send('Page.navigate', { url: BASE + url });
  await sleep(wait);
  await evalx('document.fonts.ready.then(() => true)', true).catch(() => {});
}

const results = [];
function check(name, cond, detail) {
  results.push({ name, ok: !!cond, detail });
  if (!cond) console.log('FAIL', name, JSON.stringify(detail));
}

const PAGES = [
  { name: 'program', url: '/domains/cse/', kind: 'program', p: 'tpr', sec: 'tcc-program-roadmap' },
  { name: 'course', url: '/domains/cse/fullstack/', kind: 'program', p: 'tpr', sec: 'tcc-program-roadmap' },
  { name: 'overview', url: '/domains/', kind: 'program', p: 'tpr', sec: 'tcc-program-roadmap' },
  { name: 'roadmap', url: '/roadmaps/frontend/', kind: 'roadmap', p: 'rmg', sec: 'roadmap-map' },
  { name: 'ai-red-teaming', url: '/roadmaps/ai-red-teaming/', kind: 'roadmap', p: 'rmg', sec: 'roadmap-map' },
];
const isRoadmap = (page) => page.kind === 'roadmap';
const activeSvg = (page) => isRoadmap(page)
  ? ".rmg-svg-" + (MOBILE ? 'mobile' : 'desktop')
  : '.tpr-svg';

let MOBILE = false;

for (const page of PAGES) {
  for (const width of [1440, 1280, 1024, 900, 768, 390, 320]) {
    const mobile = width < 768;
    MOBILE = mobile;
    await viewport(width, mobile ? 844 : 1000, width <= 390);
    await nav(page.url);
    const m = await evalx(`(() => {
      const p = ${JSON.stringify(page.p)};
      const kind = ${JSON.stringify(page.kind)};
      const mobile = ${JSON.stringify(mobile)};
      const sec = document.getElementById(${JSON.stringify(page.sec)});
      const q = (sel, root) => (root || sec || document).querySelector(sel);
      const h = (sel, root) => { const el = q(sel, root); return el ? Math.round(el.getBoundingClientRect().height) : -1; };
      const fs = (sel, root) => { const el = q(sel, root); return el ? parseFloat(getComputedStyle(el).fontSize) : -1; };
      const cs = (sel, prop) => { const el = q(sel); return el ? getComputedStyle(el)[prop] : ''; };
      const road = kind === 'roadmap';
      const activeCanvas = road ? document.getElementById(mobile ? 'rmg-canvas-mobile' : 'rmg-canvas') : document.getElementById('tpr-canvas');
      const inactiveCanvas = road ? document.getElementById(mobile ? 'rmg-canvas' : 'rmg-canvas-mobile') : null;
      const svg = road ? q(mobile ? '.rmg-svg-mobile' : '.rmg-svg-desktop') : q('.tpr-svg');
      const toolbar = q('.' + p + '-toolbar');
      const legend = q('.' + p + '-legend');
      const related = q('.' + p + '-related-mobile');
      let scale = 0;
      if (svg && svg.viewBox && svg.viewBox.baseVal.width) scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
      const firstNode = svg ? svg.querySelector('.rmg-node[data-node-id], .tpr-node[data-node-id]') : null;
      return {
        sec: !!sec,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        toolbarH: toolbar ? Math.round(toolbar.getBoundingClientRect().height) : -1,
        chipFont: fs('.' + p + '-chip'),
        legendFont: fs('.' + p + '-legend'),
        legendText: legend ? legend.textContent.replace(/\\s+/g, ' ').trim() : '',
        resetH: h('.' + p + '-reset'),
        zoomH: h('.' + p + '-zoom button'),
        findH: h('.' + p + '-find input'),
        canvasDisplay: activeCanvas ? getComputedStyle(activeCanvas).display : '',
        inactiveCanvasDisplay: inactiveCanvas ? getComputedStyle(inactiveCanvas).display : 'absent',
        svgW: svg ? Math.round(svg.getBoundingClientRect().width) : -1,
        canvasW: activeCanvas ? Math.round(activeCanvas.clientWidth) : -1,
        scale: +scale.toFixed(3),
        topicEffective: +(fs('.' + p + '-topic text', svg) * scale).toFixed(1),
        subEffective: +(fs('.' + p + '-subtopic text', svg) * scale).toFixed(1),
        nodeH: firstNode ? Math.round(firstNode.getBoundingClientRect().height) : -1,
        twoSvgTrees: road ? document.querySelectorAll('.rmg-svg-desktop, .rmg-svg-mobile').length === 2 : null,
        legacyList: road ? !!document.querySelector('.rmg-list') : null,
        legacyNodeHash: road ? !!document.querySelector('[id^="node-"]') : null,
        matchLive: road ? q('#rmg-match-count') && q('#rmg-match-count').getAttribute('aria-live') === 'polite' : null,
        stepTopicH: h('.tpr-step-topic'),
        stepSubH: h('.tpr-step-sub'),
        stepOutcomeDisplay: q('.tpr-step-outcome') ? getComputedStyle(q('.tpr-step-outcome')).display : '',
        phaseHeadH: h(road ? '.rmg-section-label' : '.tpr-step summary'),
        relatedDisplay: related ? getComputedStyle(related).display : '',
        headingFont: cs('.' + p + '-heading', 'fontFamily'),
        eyebrowFont: cs('.' + p + '-eyebrow', 'fontFamily'),
        subFont: cs('.' + p + '-sub', 'fontFamily'),
        byline: document.body.textContent.includes('Author: TCC Learning Team'),
        loadedFonts: [...new Set([...document.fonts].filter(f => f.status === 'loaded').map(f => f.family))],
      };
    })()`);
    const tag = `${page.name}@${width}`;
    check(`${tag} section mounted`, m.sec, m);
    check(`${tag} no horizontal overflow`, m.overflow === 0, m.overflow);
    check(`${tag} fonts loaded`, ['Instrument Serif', 'Inter', 'Gilroy', 'Inter', system-ui, sans-serif].every(f => m.loadedFonts.includes(f)), m.loadedFonts);
    check(`${tag} heading font`, /Instrument Serif/.test(m.headingFont), m.headingFont);
    if (isRoadmap(page)) {
      check(`${tag} eyebrow font`, m.eyebrowFont.length > 0, m.eyebrowFont);
      check(`${tag} byline visible`, m.byline, m.byline);
    } else {
      check(`${tag} eyebrow font`, /Gilroy/.test(m.eyebrowFont), m.eyebrowFont);
    }
    check(`${tag} body font`, /Inter/.test(m.subFont), m.subFont);
    check(`${tag} legend font >= 11`, m.legendFont >= 11, m.legendFont);
    check(`${tag} legend includes skip`, /skip/i.test(m.legendText), m.legendText);
    check(`${tag} reset >= 44`, m.resetH >= 44, m.resetH);
    check(`${tag} find >= 44`, m.findH >= 44, m.findH);
    if (isRoadmap(page)) {
      check(`${tag} both SVG trees mounted`, m.twoSvgTrees === true, m.twoSvgTrees);
      check(`${tag} no legacy list view`, m.legacyList === false, m.legacyList);
      check(`${tag} no legacy node IDs`, m.legacyNodeHash === false, m.legacyNodeHash);
      check(`${tag} filter count announces`, m.matchLive === true, m.matchLive);
      check(`${tag} active canvas visible`, m.canvasDisplay !== 'none', m.canvasDisplay);
      check(`${tag} inactive canvas hidden`, m.inactiveCanvasDisplay === 'none', m.inactiveCanvasDisplay);
      check(`${tag} topic effective >= 11`, m.topicEffective >= 11, m.topicEffective);
      check(`${tag} subtopic effective >= 11`, m.subEffective >= 11, m.subEffective);
      check(`${tag} node tap height >= 32`, m.nodeH >= 32, m.nodeH);
      check(`${tag} toolbar wrapped height sane`, m.toolbarH > 0 && m.toolbarH <= (mobile ? 190 : 76), m.toolbarH);
      if (!mobile) {
        check(`${tag} chip font >= 11`, m.chipFont >= 11, m.chipFont);
        check(`${tag} zoom >= 44`, m.zoomH >= 44, m.zoomH);
      }
    } else {
      check(`${tag} toolbar single row`, m.toolbarH > 0 && m.toolbarH <= 76, m.toolbarH);
      if (!mobile) {
        check(`${tag} chip font >= 11`, m.chipFont >= 11, m.chipFont);
        check(`${tag} zoom >= 44`, m.zoomH >= 44, m.zoomH);
      }
      if (mobile) {
        check(`${tag} step topic >= 44`, m.stepTopicH >= 44, m.stepTopicH);
        check(`${tag} step sub >= 44`, m.stepSubH >= 44, m.stepSubH);
        check(`${tag} outcome visible`, m.stepOutcomeDisplay !== 'none', m.stepOutcomeDisplay);
        check(`${tag} related block visible`, m.relatedDisplay !== 'none', m.relatedDisplay);
      } else {
        check(`${tag} canvas visible`, m.canvasDisplay !== 'none', m.canvasDisplay);
      }
    }
    check(`${tag} no runtime errors`, c.errors.length === 0, c.errors);
  }
}

// ── Interaction suite (program) ─────────────────────────────────────────────
MOBILE = false;
await viewport(1440, 1000, false);
await nav('/domains/cse/');

const firstId = await evalx(`document.querySelector('.tpr-node[data-node-id]').getAttribute('data-node-id')`);
const lastId = await evalx(`(() => { const n=document.querySelectorAll('.tpr-node[data-node-id]'); return n[n.length-1].getAttribute('data-node-id'); })()`);
const phase3Id = await evalx(`document.querySelectorAll('.tpr-step')[2].querySelector('[data-node-id]').getAttribute('data-node-id')`);

await evalx(`(() => { const n=document.querySelector('.tpr-node[data-node-id]'); n.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true})); return 'ok'; })()`);
await sleep(250);
let d = await evalx(`(() => ({ hidden: document.getElementById('tpr-drawer').hidden, hash: location.hash, closeH: Math.round(document.getElementById('tpr-drawer-close').getBoundingClientRect().height), statusH: Math.round(document.querySelector('.tpr-status button').getBoundingClientRect().height), navH: Math.round(document.getElementById('tpr-prev').getBoundingClientRect().height), prevDisabled: document.getElementById('tpr-prev').disabled, nextDisabled: document.getElementById('tpr-next').disabled }))()`);
check('program drawer opens', d.hidden === false, d);
check('program deep link hash', d.hash === '#node-' + firstId, d.hash);
check('program drawer close >= 44', d.closeH >= 44, d.closeH);
check('program status >= 44', d.statusH >= 44, d.statusH);
check('program nav >= 44', d.navH >= 44, d.navH);
check('program prev clamped at start', d.prevDisabled === true && d.nextDisabled === false, d);

await evalx(`document.querySelectorAll('.tpr-node[data-node-id]')[document.querySelectorAll('.tpr-node[data-node-id]').length-1].dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))`);
await sleep(250);
d = await evalx(`({ prev: document.getElementById('tpr-prev').disabled, next: document.getElementById('tpr-next').disabled })`);
check('program next clamped at end', d.next === true && d.prev === false, d);

await evalx(`document.querySelector('.tpr-status button[data-status="done"]').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))`);
await sleep(200);
await evalx(`window.confirm = () => false`);
await evalx(`document.getElementById('tpr-reset').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))`);
await sleep(200);
let done = await evalx(`document.getElementById('tpr-done').textContent`);
check('program reset cancelled keeps progress', done !== '0', done);
await evalx(`window.confirm = () => true`);
await evalx(`document.getElementById('tpr-reset').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))`);
await sleep(200);
done = await evalx(`document.getElementById('tpr-done').textContent`);
check('program reset confirmed clears progress', done === '0', done);

await evalx(`location.hash = '#tcc-program-roadmap'`);
await sleep(350);
d = await evalx(`({ hidden: document.getElementById('tpr-drawer').hidden, lock: document.body.style.overflow })`);
check('program hashchange closes drawer', d.hidden === true && d.lock === '', d);

await evalx(`(() => { const cv=document.getElementById('tpr-canvas'); cv.scrollTop = cv.scrollHeight; cv.dispatchEvent(new Event('scroll')); return 'ok'; })()`);
await sleep(500);
d = await evalx(`(() => { const chips=[...document.querySelectorAll('.tpr-chip')]; return { active: chips.findIndex(c=>c.classList.contains('is-active')), aria: chips.filter(c=>c.getAttribute('aria-current')==='true').length, count: chips.length }; })()`);
check('program scroll spy forces last chip', d.active === d.count - 1 && d.aria === 1, d);

await evalx(`document.getElementById('tpr-zoom-fit').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))`);
await sleep(350);
d = await evalx(`(() => { const cv=document.getElementById('tpr-canvas'); const svg=document.querySelector('.tpr-svg'); return { svgW: Math.round(svg.getBoundingClientRect().width), target: Math.round(cv.clientWidth-24) }; })()`);
check('program fit matches canvas width', Math.abs(d.svgW - d.target) <= 2, d);

MOBILE = true;
await viewport(390, 844, true);
await nav('/domains/cse/#node-' + phase3Id);
d = await evalx(`(() => { const steps=[...document.querySelectorAll('.tpr-step')]; return { hidden: document.getElementById('tpr-drawer').hidden, open: steps.map(s=>s.open), title: document.getElementById('tpr-drawer-title').textContent }; })()`);
check('program mobile deep link opens drawer', d.hidden === false && d.title.length > 0, d);
check('program mobile deep link expands phase', d.open[2] === true, d.open);

// ── Interaction suite (roadmap) ─────────────────────────────────────────────
MOBILE = false;
await viewport(1440, 1000, false);
await nav('/roadmaps/frontend/');

const rFirst = await evalx(`document.querySelector('.rmg-svg-desktop .rmg-node[data-node-id]').getAttribute('data-node-id')`);
const rPhase3 = await evalx(`(() => { const d=JSON.parse(document.getElementById('rmg-data').textContent); const p=d.phases[2].title; return d.topics.find(t => t.phase === p && !t.parent).id; })()`);
const historyBefore = await evalx(`history.length`);

await evalx(`document.querySelector('.rmg-svg-desktop .rmg-node[data-node-id]').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))`);
await sleep(250);
d = await evalx(`(() => ({ hidden: document.getElementById('rmg-drawer').hidden, hash: location.hash, history: history.length, inert: document.querySelector('.app-shell').inert, closeH: Math.round(document.getElementById('rmg-drawer-close').getBoundingClientRect().height), statusH: Math.round(document.querySelector('.rmg-status button').getBoundingClientRect().height), navH: Math.round(document.getElementById('rmg-prev').getBoundingClientRect().height), prev: document.getElementById('rmg-prev').disabled, next: document.getElementById('rmg-next').disabled }))()`);
check('roadmap drawer opens', d.hidden === false, d);
check('roadmap deep link hash', d.hash === '#topic-' + rFirst, d.hash);
check('roadmap deep link does not add history', d.history === historyBefore, { before: historyBefore, after: d.history });
check('roadmap background inert', d.inert === true, d.inert);
check('roadmap drawer close >= 44', d.closeH >= 44, d.closeH);
check('roadmap status >= 44', d.statusH >= 44, d.statusH);
check('roadmap nav >= 44', d.navH >= 44, d.navH);
check('roadmap prev clamped at start', d.prev === true && d.next === false, d);

await evalx(`(() => { const n=[...document.querySelectorAll('.rmg-svg-desktop .rmg-node[data-node-id]')]; n[n.length-1].dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true})); return 'ok'; })()`);
await sleep(250);
d = await evalx(`({ prev: document.getElementById('rmg-prev').disabled, next: document.getElementById('rmg-next').disabled })`);
check('roadmap next clamped at end', d.next === true && d.prev === false, d);

await evalx(`document.querySelector('.rmg-svg-desktop .rmg-node[data-node-id]').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))`);
await sleep(200);
await evalx(`document.querySelector('.rmg-status button[data-status="done"]').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))`);
await sleep(200);
d = await evalx(`(() => { const id=location.hash.replace('#topic-',''); const n=document.querySelector('.rmg-svg-desktop .rmg-node[data-node-id="' + id + '"]'); return { label: n && n.getAttribute('aria-label'), done: document.getElementById('rmg-done').textContent }; })()`);
check('roadmap status in accessible name', /Status: done/.test(d.label || ''), d);
await evalx(`window.confirm = () => false`);
await evalx(`document.getElementById('rmg-reset').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))`);
await sleep(200);
done = await evalx(`document.getElementById('rmg-done').textContent`);
check('roadmap reset cancelled keeps progress', done !== '0', done);
await evalx(`window.confirm = () => true`);
await evalx(`document.getElementById('rmg-reset').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))`);
await sleep(200);
done = await evalx(`document.getElementById('rmg-done').textContent`);
check('roadmap reset confirmed clears progress', done === '0', done);

// Typing in a field must not trigger the L/D/S status shortcuts.
await evalx(`(() => { const input=document.createElement('input'); input.id='rmg-typing-probe'; document.querySelector('.rmg-drawer-body').appendChild(input); input.focus(); input.dispatchEvent(new KeyboardEvent('keydown',{key:'l',bubbles:true,cancelable:true})); return 'ok'; })()`);
d = await evalx(`(() => { const id=location.hash.replace('#topic-',''); const n=document.querySelector('.rmg-svg-desktop .rmg-node[data-node-id="' + id + '"]'); return { status: n && (n.getAttribute('data-status') || '') }; })()`);
check('roadmap typing does not change status', d.status === '', d);
await evalx(`(() => { const input=document.getElementById('rmg-typing-probe'); if (input) input.remove(); return 'ok'; })()`);

await evalx(`location.hash = '#roadmap-map'`);
await sleep(350);
d = await evalx(`({ hidden: document.getElementById('rmg-drawer').hidden, lock: document.body.style.overflow, inert: document.querySelector('.app-shell').inert })`);
check('roadmap hashchange closes drawer', d.hidden === true && d.lock === '' && d.inert === false, d);

await evalx(`(() => { const cv=document.getElementById('rmg-canvas'); cv.scrollTop = cv.scrollHeight; cv.dispatchEvent(new Event('scroll')); return 'ok'; })()`);
await sleep(500);
d = await evalx(`(() => { const chips=[...document.querySelectorAll('.rmg-chip')]; return { active: chips.findIndex(c=>c.classList.contains('is-active')), aria: chips.filter(c=>c.getAttribute('aria-current')==='true').length, count: chips.length }; })()`);
check('roadmap scroll spy forces last chip', d.active === d.count - 1 && d.aria === 1, d);

await evalx(`document.getElementById('rmg-zoom-fit').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))`);
await sleep(350);
d = await evalx(`(() => { const cv=document.getElementById('rmg-canvas'); const svg=document.querySelector('.rmg-svg-desktop'); return { svgW: Math.round(svg.getBoundingClientRect().width), target: Math.round(cv.clientWidth-24) }; })()`);
check('roadmap desktop fit matches canvas width', Math.abs(d.svgW - d.target) <= 2, d);

MOBILE = true;
await viewport(390, 844, true);
await nav('/roadmaps/frontend/#topic-' + rPhase3);
d = await evalx(`(() => { const svg=document.querySelector('.rmg-svg-mobile'); const section=svg && svg.querySelector('[data-phase-index="3"]'); return { hidden: document.getElementById('rmg-drawer').hidden, hash: location.hash, visible: section ? section.getBoundingClientRect().width > 0 : false, title: document.getElementById('rmg-drawer-title').textContent }; })()`);
check('roadmap mobile deep link opens drawer', d.hidden === false && d.title.length > 0, d);
check('roadmap mobile deep link retains tree', d.visible === true && d.hash === '#topic-' + rPhase3, d);
await evalx(`document.getElementById('rmg-zoom-fit').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))`);
await sleep(350);
d = await evalx(`(() => { const cv=document.getElementById('rmg-canvas-mobile'); const svg=document.querySelector('.rmg-svg-mobile'); return { svgW: Math.round(svg.getBoundingClientRect().width), target: Math.round(cv.clientWidth-16) }; })()`);
check('roadmap mobile fit matches canvas width', Math.abs(d.svgW - d.target) <= 2, d);

// ── Light-mode diagram suite ────────────────────────────────────────────────
// Generated pages currently ship the TCC dark palette only. Run the light
// checks when a host page provides the theme API; do not invent a pass.
const hasThemeApi = await evalx(`!!window.tccTheme && document.querySelectorAll('[data-tcc-theme-toggle]').length > 0`);
const LUM = `(c) => {
  const m = /rgba?\\(([\\d.]+),\\s*([\\d.]+),\\s*([\\d.]+)/.exec(c || '');
  if (!m) return null;
  const f = (x) => { x = +x / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(m[1]) + 0.7152 * f(m[2]) + 0.0722 * f(m[3]);
}`;
const COMPOSITE = `(fg, bg, lum) => {
  const m = /rgba?\\(([\\d.]+),\\s*([\\d.]+),\\s*([\\d.]+)(?:,\\s*([\\d.]+))?\\)/.exec(fg || '');
  const b = /rgba?\\(([\\d.]+),\\s*([\\d.]+),\\s*([\\d.]+)/.exec(bg || '');
  if (!m || !b) return null;
  const a = m[4] === undefined ? 1 : +m[4];
  const mix = (x, y) => Math.round(x * a + y * (1 - a));
  return lum('rgb(' + mix(+m[1], +b[1]) + ',' + mix(+m[2], +b[2]) + ',' + mix(+m[3], +b[3]) + ')');
}`;

if (hasThemeApi) for (const page of PAGES) {
  for (const width of [1440, 390]) {
    MOBILE = width < 768;
    await viewport(width, width === 390 ? 844 : 1000, width === 390);
    await nav(page.url);
    await evalx(`window.tccTheme && window.tccTheme.set('light')`);
    await sleep(450);
    const m = await evalx(`(() => {
      const lum = ${LUM};
      const comp = ${COMPOSITE};
      const p = ${JSON.stringify(page.p)};
      const sec = document.getElementById(${JSON.stringify(page.sec)});
      const road = ${JSON.stringify(isRoadmap(page))};
      const mobile = ${JSON.stringify(MOBILE)};
      const svg = road ? sec.querySelector(mobile ? '.rmg-svg-mobile' : '.rmg-svg-desktop') : sec.querySelector('.tpr-svg');
      const q = (sel) => svg ? svg.querySelector(sel) : null;
      const sectionQ = (sel) => sec ? sec.querySelector(sel) : null;
      const pick = (sel, prop) => { const el = q(sel); return el ? getComputedStyle(el)[prop] : ''; };
      const canvas = getComputedStyle(document.body).backgroundColor;
      return {
        theme: document.documentElement.getAttribute('data-theme'),
        toggle: document.querySelectorAll('[data-tcc-theme-toggle]').length,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        canvas,
        canvasLum: lum(canvas),
        sectionFill: pick('.' + p + '-section rect', 'fill'),
        sectionLum: comp(pick('.' + p + '-section rect', 'fill'), canvas, lum),
        topicFill: pick('.' + p + '-topic text', 'fill'),
        topicLum: lum(pick('.' + p + '-topic text', 'fill')),
        subFill: pick('.' + p + '-subtopic text', 'fill'),
        subLum: lum(pick('.' + p + '-subtopic text', 'fill')),
        heading: sectionQ('.' + p + '-heading') ? getComputedStyle(sectionQ('.' + p + '-heading')).color : '',
        headingLum: lum(sectionQ('.' + p + '-heading') ? getComputedStyle(sectionQ('.' + p + '-heading')).color : ''),
        edgeStroke: pick('.' + p + '-svg path, .' + p + '-edge', 'stroke'),
        edgeLum: lum(pick('.' + p + '-svg path, .' + p + '-edge', 'stroke')),
      };
    })()`);
    const tag = `light ${page.name}@${width}`;
    check(`${tag} theme active`, m.theme === 'light', m.theme);
    check(`${tag} toggle present`, m.toggle > 0, m.toggle);
    check(`${tag} no horizontal overflow`, m.overflow === 0, m.overflow);
    check(`${tag} light canvas`, m.canvasLum !== null && m.canvasLum > 0.8, m.canvas);
    check(`${tag} section fill light`, m.sectionLum !== null && m.sectionLum > 0.6, m.sectionFill);
    check(`${tag} topic label dark`, m.topicLum !== null && m.topicLum < 0.5, m.topicFill);
    check(`${tag} subtopic label dark`, m.subLum !== null && m.subLum < 0.5, m.subFill);
    check(`${tag} heading dark`, m.headingLum !== null && m.headingLum < 0.5, m.heading);
    check(`${tag} edge visible on paper`, m.edgeLum !== null && m.edgeLum < 0.8, m.edgeStroke);
  }
} else {
  console.log('light-mode suite skipped: generated pages do not expose an active theme toggle');
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
if (failed.length) console.log(JSON.stringify(failed.slice(0, 20), null, 2));
c.close();
await fetch(`${CDP}/json/close/${t.id}`);
process.exit(failed.length ? 1 : 0);

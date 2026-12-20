/* ============================================================================
 * Part 12 — every route frame, every programme card, prototype wiring and main
 * ========================================================================== */

const normRoute = (r) => '/' + String(r || '/').replace(/^https?:\/\/thecodingcompany\.io/i, '').split('#')[0].split('?')[0].replace(/^\/+/, '').replace(/\/+$/, '');

function routeDisplayName(r) {
  if (r.route === '/') return 'Home';
  const t = (r.title || r.h1 || r.route).replace(/\s*\|\s*(TCC|The Coding Company).*$/i, '').trim();
  if (t && t.length <= 70) return t;
  const seg = r.route.split('/').filter(Boolean);
  return seg[seg.length - 1].replace(/-/g, ' ');
}

function familyMeta(family) {
  const map = {
    home: { page: 'Route · Home', label: 'Home' },
    'cert-plus': { page: 'Routes · CERT+', label: 'CERT+' },
    industry: { page: 'Routes · Industry', label: 'Industry hubs' },
    prep: { page: 'Routes · Prep+', label: 'Prep+' },
    roadmaps: { page: 'Routes · Roadmaps', label: 'Roadmaps' },
    domains: { page: 'Routes · Domains', label: 'Domains' },
    guides: { page: 'Routes · Guides', label: 'Guides & articles' },
    verify: { page: 'Routes · Verify', label: 'Verify & standards' },
    careers: { page: 'Routes · Careers', label: 'Careers & enrolment' },
    diagnostic: { page: 'Routes · Diagnostic', label: 'Diagnostic' },
    legal: { page: 'Routes · Legal', label: 'Legal & contact' },
    other: { page: 'Routes · Utility', label: 'Utility & account' },
  };
  return map[family] || { page: 'Routes · Other', label: family };
}

function rememberFrame(route, frame) {
  state.routeFrames[normRoute(route)] = frame;
}

/** Destination lookup: prefer rich template frames, then route frames. */
function destinationFor(rawHref, fromRoute) {
  let href = String(rawHref || '').trim();
  if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return null;
  if (/^https?:\/\//i.test(href) && !/thecodingcompany\.io/i.test(href)) return null;
  href = href.replace(/^https?:\/\/thecodingcompany\.io/i, '');
  if (!href.startsWith('/')) {
    const base = (fromRoute || '/').replace(/[^/]*$/, '');
    href = base + href;
  }
  href = href.replace(/\/index\.html$/, '/');
  const key = normRoute(href);
  const primary = {
    '': state.frames.home,
    '/cert-plus': state.frames['cert-hub'],
    '/cert-plus/certifications': state.frames.catalogue,
    '/prep+/companies': state.frames['prep-hub'],
    '/prep+': state.frames['prep-hub'],
    '/roadmaps': state.frames['roadmaps-hub'],
    '/domains': state.frames['domains-hub'],
    '/blog': state.frames['guides-hub'],
    '/verify': state.frames['verify-hub'],
    '/business-home': state.frames.business,
    '/careers': state.frames.careers,
    '/diagnostic': state.frames['diagnostic-intro'],
    '/enrol': state.frames.enrol,
  };
  if (primary[key]) return primary[key];
  if (state.routeFrames[key]) return state.routeFrames[key];
  // tolerate missing trailing slash variants and anchor-style targets
  for (const k of Object.keys(state.routeFrames)) {
    if (k && (k === key || k.replace(/\.html$/, '') === key)) return state.routeFrames[k];
  }
  return null;
}

function labelDestination(label) {
  const s = String(label || '').toLowerCase();
  if (/diagnostic/.test(s)) return state.frames['diagnostic-intro'];
  if (/mock test/.test(s)) return state.frames['prep-hub'];
  if (/verify a credential|open verification/.test(s)) return state.frames['verify-hub'];
  if (/talk to (us|our team)|contact/.test(s)) return destinationFor('/contact/');
  if (/catalogue|explore certifications|find your certification|explore tcc cert\+|explore foundation|choose this certification/.test(s))
    return state.frames.catalogue;
  if (/start this certification|get certified/.test(s)) return state.frames.catalogue;
  if (/prep\+/.test(s)) return state.frames['prep-hub'];
  if (/roadmap/.test(s)) return state.frames['roadmaps-hub'];
  if (/domain/.test(s)) return state.frames['domains-hub'];
  if (/business|partner/.test(s)) return state.frames.business;
  if (/sign in|login|log in/.test(s)) return state.frames.login;
  return null;
}

/** Attach a click → navigate reaction; all failures are non-fatal. */
function linkTo(node, destination, opts = {}) {
  if (!state.links || !node || !destination || node === destination) return false;
  try {
    const transition = opts.instant
      ? { type: 'INSTANT' }
      : {
          type: opts.transition || 'SMART_ANIMATE',
          duration: opts.duration == null ? 0.5 : opts.duration,
          easing: { type: 'EASE_OUT' },
        };
    node.reactions = [
      {
        trigger: { type: 'ON_CLICK' },
        actions: [
          {
            type: 'NODE',
            destinationId: destination.id,
            navigation: opts.nav || 'NAVIGATE',
            transition,
            preserveScrollPosition: false,
          },
        ],
      },
    ];
    state.counts.links++;
    return true;
  } catch (e) {
    return false;
  }
}

/** Wire every child whose name starts with "Link →" inside a frame. */
function wireLinkHotspots(root, destinationLookup) {
  if (!state.links) return;
  let wired = 0;
  const nodes = root.findAll((n) => n.reactions === undefined || n.name.startsWith('Hotspot / '));
  for (const n of nodes) {
    if (!n.name.startsWith('Hotspot / ')) continue;
    const target = destinationLookup(n.name.replace('Hotspot / ', ''));
    if (target && linkTo(n, target)) wired++;
  }
  return wired;
}

function hotspot(parent, label, opts = {}) {
  const h = stack(parent, {
    name: 'Hotspot / ' + label,
    w: opts.w,
    pad: opts.pad || [10, 14, 10, 14],
    radius: opts.radius == null ? 999 : opts.radius,
    fill: opts.fill || 'rgba(0,0,0,0.001)',
    align: 'CENTER',
    justify: 'CENTER',
  });
  h.fills = opts.fill ? [solid(opts.fill)] : [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 }, opacity: 0.001 }];
  return h;
}

function routeFrame(r, page, x, y) {
  const f = stack(page, {
    name: 'Route · ' + r.route,
    w: 716,
    pad: [20, 22, 20, 22],
    gap: 8,
    radius: 14,
    fill: T.surface,
    stroke: r.kind === 'credential' ? 'rgba(207,169,53,0.35)' : T.line,
  });
  f.x = x;
  f.y = y;
  rememberFrame(r.route, f);
  const top = stack(f, { row: true, w: 672, justify: 'SPACE_BETWEEN', align: 'CENTER' });
  caption(top, r.route, { color: T.ink4, size: 10, w: 520 });
  const badge = chip(top, familyMeta(r.family).label, {
    fill: r.family === 'cert-plus' ? T.goldSoft : r.family === 'prep' || r.family === 'domains' || r.family === 'roadmaps' ? T.blueSoft : T.surface2,
    color: r.family === 'cert-plus' ? T.goldText : r.family === 'prep' || r.family === 'domains' || r.family === 'roadmaps' ? T.blueText : T.ink3,
  });
  const title = routeDisplayName(r);
  txt(f, title, { name: 'Page title', role: 'display', size: 24, color: T.white, lh: 110, w: 672 });
  const desc = (r.desc || r.paragraphs[0] || '').replace(/\s+/g, ' ').trim();
  if (desc) caption(f, desc.slice(0, 190) + (desc.length > 190 ? '…' : ''), { color: T.ink3, size: 11.5, w: 672 });
  const heads = (r.h2s || []).slice(0, 3);
  if (heads.length) {
    const list = stack(f, { w: 672, gap: 3 });
    heads.forEach((h) => {
      const row = stack(list, { row: true, w: 672, gap: 7, align: 'CENTER' });
      ellipse(row, { w: 4, h: 4, fill: r.family === 'cert-plus' ? T.gold : T.blueBright });
      txt(row, h.slice(0, 96), { role: 'body', size: 11.5, color: T.ink2, w: 640 });
    });
  }
  const ctaList = (r.ctas || []).filter((c) => c.text && c.text.length > 1).slice(0, 4);
  if (ctaList.length) {
    const row = stack(f, { row: true, w: 672, gap: 8, wrap: true, gapY: 6, align: 'CENTER' });
    ctaList.forEach((c) => {
      const dest = destinationFor(c.href, r.route) || (r.route !== c.href ? destinationFor(r.route) : null);
      const b = stack(row, {
        name: 'CTA / ' + c.text + ' → ' + c.href,
        pad: [7, 12, 7, 12],
        radius: 999,
        fill: T.surface2,
        stroke: T.lineSoft,
      });
      txt(b, c.text, { role: 'semibold', size: 10.5, color: T.goldText });
      // destination is resolved after every route frame exists (see wireRoutes)
      state.pendingLinks.push({ node: b, href: c.href, from: r.route });
    });
  }
  return f;
}

function buildRoutePages() {
  progress(95, 'Building route frames');
  const families = [...new Set(DATA.routes.map((r) => r.family))];
  const order = ['home', 'cert-plus', 'industry', 'prep', 'roadmaps', 'domains', 'guides', 'verify', 'careers', 'diagnostic', 'legal', 'other'];
  families.sort((a, b) => (order.indexOf(a) < 0 ? 99 : order.indexOf(a)) - (order.indexOf(b) < 0 ? 99 : order.indexOf(b)));
  state.pendingLinks = [];
  for (const family of families) {
    const rs = DATA.routes.filter((r) => r.family === family);
    const meta = familyMeta(family);
    const page = createPage(meta.page);
    board(page, meta.label + ' routes', `${rs.length} routes in this family. Each frame is named “Route · /path/” and carries the live title, description, headings and CTAs. CTAs are wired to their destination frames.`, {
      kicker: 'Every route · ' + meta.label,
      w: 1540,
      titleSize: 46,
    });
    const head = page.children[0];
    head.x = 0;
    head.y = 0;
    let y = head.height + 30;
    let x = 0;
    let col = 0;
    rs.forEach((r) => {
      const f = routeFrame(r, page, x, y);
      if (col === 1) {
        x = 0;
        col = 0;
        // row height = tallest of the two frames already placed
        const rowNodes = page.children.filter((n) => n !== head && n.y === y);
        const tallest = Math.max(...rowNodes.map((n) => n.height), f.height);
        y += tallest + 18;
      } else {
        x = 760;
        col = 1;
      }
    });
    if (col === 1) y += 600;
    page.setPluginData('family', family);
    page.setPluginData('count', String(rs.length));
  }
  log(`Route frames: ${Object.keys(state.routeFrames).length} across ${families.length} pages`);
}

function primaryDestinationKey(frame) {
  const map = new Map();
  const add = (key, dest) => {
    if (dest) map.set(normRoute(key), dest);
  };
  add('/', state.frames.home);
  add('/cert-plus/', state.frames['cert-hub']);
  add('/cert-plus/certifications/', state.frames.catalogue);
  add('/prep+/companies/', state.frames['prep-hub']);
  add('/roadmaps/', state.frames['roadmaps-hub']);
  add('/domains/', state.frames['domains-hub']);
  add('/blog/', state.frames['guides-hub']);
  add('/verify/', state.frames['verify-hub']);
  add('/careers/', state.frames.careers);
  add('/contact/', destinationFor('/contact/'));
  return map;
}

function resolveDestination(href, from, primary) {
  let h = String(href || '').trim();
  if (!h || h.startsWith('#') || /^(mailto:|tel:|javascript:)/i.test(h)) return null;
  if (/^https?:\/\//i.test(h) && !/thecodingcompany\.io/i.test(h)) return null;
  h = h.replace(/^https?:\/\/thecodingcompany\.io/i, '');
  if (!h.startsWith('/')) {
    const base = normRoute(from);
    h = base.replace(/\/[^/]*$/, '/') + h;
  }
  const key = normRoute(h);
  if (primary.has(key)) return primary.get(key);
  if (state.routeFrames[key]) return state.routeFrames[key];
  const noHtml = key.replace(/\.html$/, '');
  if (state.routeFrames[noHtml]) return state.routeFrames[noHtml];
  return null;
}

function wireRoutes() {
  if (!state.links) return;
  const primary = primaryDestinationKey();
  for (const p of state.pendingLinks) {
    const dest = resolveDestination(p.href, p.from, primary);
    if (dest) linkTo(p.node, dest, { duration: 0.3 });
  }
  // nav / CTA labels across exemplar screens
  const labelRoots = [
    state.frames.home,
    state.frames['cert-hub'],
    state.frames.catalogue,
    state.frames.credential,
    state.frames.industry,
    state.frames['prep-hub'],
    state.frames['roadmaps-hub'],
    state.frames['domains-hub'],
    state.frames['guides-hub'],
    state.frames['verify-hub'],
    state.frames.business,
    state.frames.enrol,
    state.frames['diagnostic-intro'],
    state.frames['diagnostic-question'],
    state.frames['diagnostic-result'],
  ].filter((f) => f && typeof f.findAll === 'function');
  for (const root of labelRoots) {
    const nodes = root.findAll((n) => n.type === 'FRAME' && n.name.startsWith('Button /') || (n.type === 'TEXT' && n.name === 'Label'));
    const seen = new Set();
    for (const n of nodes) {
      const label = n.type === 'TEXT' ? n.characters : '';
      const dest = labelDestination(label);
      if (!dest) continue;
      // prefer the button frame so the whole pill is clickable
      const target = n.type === 'TEXT' ? n.parent : n;
      if (!target || seen.has(target.id)) continue;
      seen.add(target.id);
      linkTo(target, dest, { duration: 0.4 });
    }
  }
  // cards → credential detail where a route frame exists
  Object.entries(state.compFrames || {}).forEach(([key, node]) => {
    const [kind, href] = key.split(':');
    if (!href || !node) return;
    const dest = destinationFor(href);
    if (dest) linkTo(node, dest, { duration: 0.5 });
  });
}

/* ── cards index pages ─────────────────────────────────────────────────── */
const CERTIFICATE_CARD_MASTER = () => state.comps.certCard;

function cardIndexHeader(page, title, subtitle) {
  const head = pageTitle(page, title, subtitle);
  head.x = 0;
  head.y = 0;
  return head;
}

function buildCardPages() {
  if (!state.opts.cardIndex) return;
  progress(97, 'Building programme card instances');
  const cards = DATA.certCards;
  const certPage = createPage('Cards · Certifications');
  cardIndexHeader(
    certPage,
    'Programme cards · ' + cards.length + ' certifications',
    'One component instance per published certification. Every instance is overridable (Tag, Title, Description, Level, Initials, Code, Art gradient) with its unique gold seal/cover and linked to its credential route frame in prototype mode.'
  );
  {
    const boardWrap = stack(certPage, { name: 'Cards / Certifications', w: 1440, fill: T.canvas, pad: [36, 56, 48, 56], gap: 20, radius: 20, stroke: T.line });
    boardWrap.x = 0;
    boardWrap.y = 170;
    const meta = stack(boardWrap, { row: true, w: 1328, justify: 'SPACE_BETWEEN', align: 'CENTER' });
    caption(meta, cards.length + ' instances · 4 levels · ' + DATA.categories.length + ' categories', { color: T.ink3, size: 11.5 });
    chip(meta, 'Linked to credential route frames', { fill: T.surface2, color: T.goldText, dot: true });
    const grid = stack(boardWrap, { row: true, w: 1328, gap: 16, wrap: true, gapY: 16 });
    cards.forEach((c) => {
      const i = inst(grid, 'certCard', {
        Tag: c.tag || 'CERT+',
        Title: c.title,
        Description: c.desc || '',
        Level: c.level || 'Foundation',
        Initials: c.initials || c.title.slice(0, 2).toUpperCase(),
        Code: c.code || 'CERT+',
        Art: [c.coverA || '#1B1407', c.coverB || '#090704', 'diagonal'],
      }, { name: 'Certification card / ' + c.title });
      state.compFrames['cert-card:' + c.href] = i;
      state.cardsBuilt = (state.cardsBuilt || 0) + 1;
    });
  }

  // categories
  const catPage = createPage('Cards · Categories');
  cardIndexHeader(catPage, 'Category cards · ' + DATA.categories.length + ' categories', 'Catalogue category cards and their child certifications. Category frames map straight to the catalogue filters they represent.');
  {
    const wrap = stack(catPage, { name: 'Cards / Categories', w: 1440, fill: T.canvas, pad: [36, 56, 48, 56], gap: 18, radius: 20, stroke: T.line });
    wrap.x = 0;
    wrap.y = 170;
    const grid = stack(wrap, { row: true, w: 1328, gap: 14, wrap: true, gapY: 14 });
    DATA.categories.forEach((cat) => {
      const n = cards.filter((c) => c.href.replace(/\/$/, '').startsWith(cat.href.replace(/\/$/, ''))).length;
      const card = stack(grid, { name: 'Category card / ' + cat.title, w: 320, gap: 8, pad: [18, 18, 18, 18], radius: 14, fill: T.surface, stroke: T.line });
      txt(card, 'Category', { role: 'bold', size: 9.5, color: T.goldText, ls: 12, upper: true });
      txt(card, cat.title, { role: 'display', size: 24, color: T.white, lh: 112, w: 284 });
      caption(card, (cat.desc || 'Role-based certifications in this category.').slice(0, 108), { color: T.ink3, size: 11, w: 284 });
      const f = stack(card, { row: true, w: 284, justify: 'SPACE_BETWEEN', align: 'CENTER' });
      caption(f, n ? n + ' published cards' : 'Category template', { color: T.ink4, size: 10 });
      txt(f, 'Open category →', { role: 'semibold', size: 10.5, color: T.goldText });
      state.compFrames['category-card:' + cat.href] = card;
      const dest = destinationFor(cat.href);
      if (dest) linkTo(card, dest, { duration: 0.4 });
    });
  }

  // industries
  const inds = DATA.routes.filter((r) => r.family === 'industry' && r.kind === 'industry-hub' && r.route !== '/ai-courses-for/');
  const indPage = createPage('Cards · Industries');
  cardIndexHeader(indPage, 'Industry cards · ' + inds.length + ' hubs', 'One card per industry hub. Industry name, description and role-track metadata are overridden on the Card / Industry master.');
  {
    const wrap = stack(indPage, { name: 'Cards / Industries', w: 1440, fill: T.canvas, pad: [36, 56, 48, 56], gap: 18, radius: 20, stroke: T.line });
    wrap.x = 0;
    wrap.y = 170;
    const grid = stack(wrap, { row: true, w: 1328, gap: 16, wrap: true, gapY: 16 });
    inds.forEach((r) => {
      const seg = r.route.split('/').filter(Boolean);
      const slug = seg[1] || 'industry';
      const name = (r.title || r.h1 || slug).replace(/\s*\|\s*TCC.*$/i, '').replace(/^AI (Courses|Certifications).*$/i, '').trim() || slug.replace(/-/g, ' ');
      const i = inst(grid, 'industryCard', {
        Eyebrow: 'Industry hub',
        Title: name.length > 46 ? name.slice(0, 44) + '…' : name,
        Description: (r.desc || r.paragraphs[0] || 'Role tracks, AI workflows and certifications for this industry.').slice(0, 130),
        Meta: 'Role tracks',
        CTA: 'Explore →',
      }, { w: 320, name: 'Industry card / ' + name });
      state.compFrames['industry-card:' + r.route] = i;
      state.cardsBuilt = (state.cardsBuilt || 0) + 1;
    });
  }

  // prep+
  const prep = DATA.routes.filter((r) => r.family === 'prep');
  const prepPage = createPage('Cards · Prep+');
  cardIndexHeader(prepPage, 'Prep+ cards · ' + prep.length + ' routes', 'Company hubs, timed papers and mock-test cards. Progress is illustrative of the browser-only progress state.');
  {
    const wrap = stack(prepPage, { name: 'Cards / Prep+', w: 1440, fill: T.canvas, pad: [36, 56, 48, 56], gap: 18, radius: 20, stroke: T.line });
    wrap.x = 0;
    wrap.y = 170;
    const grid = stack(wrap, { row: true, w: 1328, gap: 16, wrap: true, gapY: 16 });
    prep.forEach((r, idx) => {
      const name = shortName(r, 'Prep+');
      const title = r.h1 && r.h1.length < 46 ? r.h1 : name;
      const i = inst(grid, 'prepCard', {
        Title: title.length > 42 ? title.slice(0, 40) + '…' : title,
        Meta: r.kind === 'companies' ? 'Company hub' : 'Prep+ · ' + r.kind,
        Description: (r.desc || r.paragraphs[0] || 'Timed papers, aptitude and interview practice.').slice(0, 92),
        ProgressLabel: idx % 3 === 0 ? '62% complete' : idx % 3 === 1 ? '20% complete' : 'Not started',
        CTA: 'Open →',
      }, { w: 300, name: 'Prep+ card / ' + name });
      state.compFrames['prep-card:' + r.route] = i;
      state.cardsBuilt = (state.cardsBuilt || 0) + 1;
    });
  }

  // roadmaps
  const rms = DATA.routes.filter((r) => r.family === 'roadmaps' && r.kind === 'roadmap');
  const rmPage = createPage('Cards · Roadmaps');
  cardIndexHeader(rmPage, 'Roadmap cards · ' + rms.length + ' roadmaps', 'Each interactive roadmap is represented as a card instance with number, title, description and progress.');
  {
    const wrap = stack(rmPage, { name: 'Cards / Roadmaps', w: 1440, fill: T.canvas, pad: [36, 56, 48, 56], gap: 18, radius: 20, stroke: T.line });
    wrap.x = 0;
    wrap.y = 170;
    const grid = stack(wrap, { row: true, w: 1328, gap: 16, wrap: true, gapY: 16 });
    rms.forEach((r, idx) => {
      const name = shortName(r, 'Roadmap');
      const i = inst(wrap && grid, 'roadmapCard', {
        Number: String(idx + 1).padStart(2, '0'),
        Meta: '12 nodes',
        Title: name.length > 40 ? name.slice(0, 38) + '…' : name,
        Description: (r.desc || 'Step-by-step nodes with notes and browser-only progress.').slice(0, 80),
      }, { w: 300, name: 'Roadmap card / ' + name });
      state.compFrames['roadmap-card:' + r.route] = i;
      state.cardsBuilt = (state.cardsBuilt || 0) + 1;
    });
  }

  // domains
  const doms = DATA.routes.filter((r) => r.family === 'domains' && r.kind !== 'hub');
  const domPage = createPage('Cards · Domains');
  cardIndexHeader(domPage, 'Domain cards · ' + doms.length + ' domains', 'Domain detail and sub-domain instances from the Card / Domain master.');
  {
    const wrap = stack(domPage, { name: 'Cards / Domains', w: 1440, fill: T.canvas, pad: [36, 56, 48, 56], gap: 18, radius: 20, stroke: T.line });
    wrap.x = 0;
    wrap.y = 170;
    const grid = stack(wrap, { row: true, w: 1328, gap: 16, wrap: true, gapY: 16 });
    doms.forEach((r) => {
      const name = shortName(r, 'Domain');
      const i = inst(grid, 'domainCard', {
        Initials: name.replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).slice(0, 2).map((w) => w.slice(0, 1).toUpperCase()).join('') || 'DM',
        Title: name.length > 40 ? name.slice(0, 38) + '…' : name,
        Description: (r.desc || r.paragraphs[0] || 'Skills, pathways and certifications in this domain.').slice(0, 82),
        Meta: r.kind === 'sub' ? 'Sub-domain →' : 'Explore →',
      }, { w: 300, name: 'Domain card / ' + name });
      state.compFrames['domain-card:' + r.route] = i;
      state.cardsBuilt = (state.cardsBuilt || 0) + 1;
    });
  }

  // guides
  const guides = DATA.routes.filter((r) => r.family === 'guides' && r.kind === 'article');
  const guidePage = createPage('Cards · Guides');
  cardIndexHeader(guidePage, 'Guide cards · ' + guides.length + ' articles', 'Editorial guide cards with category, title, description, read time and CTA.');
  {
    const wrap = stack(guidePage, { name: 'Cards / Guides', w: 1440, fill: T.canvas, pad: [36, 56, 48, 56], gap: 18, radius: 20, stroke: T.line });
    wrap.x = 0;
    wrap.y = 170;
    const grid = stack(wrap, { row: true, w: 1328, gap: 16, wrap: true, gapY: 16 });
    guides.forEach((r, idx) => {
      const name = (r.title || r.h1 || 'Guide').replace(/\s*\|\s*TCC.*$/i, '');
      const i = inst(grid, 'guideCard', {
        Category: idx % 3 === 0 ? 'Certification' : idx % 3 === 1 ? 'Careers' : 'Placement',
        Title: name.length > 62 ? name.slice(0, 60) + '…' : name,
        Description: (r.desc || r.paragraphs[0] || 'Practical guide from The Coding Company.').slice(0, 130),
        Meta: 6 + (idx % 5) + ' min read',
        CTA: 'Read →',
      }, { w: 320, name: 'Guide card / ' + name });
      state.compFrames['guide-card:' + r.route] = i;
      state.cardsBuilt = (state.cardsBuilt || 0) + 1;
    });
  }
  log(`Cards: ${state.cardsBuilt || 0} programme instances created`);
}

/* ── prototype starts & final wiring ───────────────────────────────────── */
function wirePrimaryFlows() {
  if (!state.links) return;
  const n = state.journeyNodes || {};
  const flow = [
    ['home', state.frames.home],
    ['diagnostic', state.frames['diagnostic-intro']],
    ['result', state.frames['diagnostic-result']],
    ['hub', state.frames['cert-hub']],
    ['catalogue', state.frames.catalogue],
    ['credential', state.frames.credential],
    ['prep', state.frames['prep-hub']],
    ['verify', state.frames['verify-hub']],
    ['enrol', state.frames.enrol],
  ];
  flow.forEach(([key, dest]) => {
    if (n[key] && dest) linkTo(n[key], dest, { duration: 0.5 });
  });
  const map = {
    'diagnostic-intro': state.frames['diagnostic-question'],
    'diagnostic-question': state.frames['diagnostic-result'],
    'diagnostic-result': state.frames.catalogue,
  };
  // in-frame primary buttons already wired by label; set flow starting points on their physical pages
  try {
    if (figma.setFlowStartingPoints) {
      const startsByPage = new Map();
      const addStart = (logicalName, dest, label) => {
        const phys = state.pages[logicalName] && shelfState.physOf[logicalName];
        if (!phys || !dest) return;
        if (!startsByPage.has(phys)) startsByPage.set(phys, []);
        startsByPage.get(phys).push({ nodeId: dest.id, name: label });
      };
      addStart('05 · Homepage', state.frames.home, 'Core learner journey — Home');
      addStart('07 · Catalogue & Category', state.frames.catalogue, 'Catalogue → credential');
      for (const [phys, list] of startsByPage.entries()) {
        figma.currentPage = phys;
        figma.setFlowStartingPoints(list);
      }
    }
  } catch (e) {}
  log(`Prototype links: ${state.counts.links}`);
}

/* ── entry point ───────────────────────────────────────────────────────── */
async function runBuild(opts) {
  state.opts = opts || { fullRoutes: true, cardIndex: true, links: true };
  state.links = state.opts.links !== false;
  state.counts = { components: 0, routeFrames: 0, cards: 0, screens: 0, links: 0 };
  state.pendingLinks = [];
  const t0 = Date.now();
  progress(1, 'Starting build');
  await initFonts();
  makeVariables();
  makeStyles();
  coverPage();
  await tick();
  foundationsPage();
  await tick();
  motionPage();
  await tick();
  componentsPage();
  shellPage();
  await tick();
  log('Shell + component masters built');
  homepagePage();
  await tick();
  certHubPage();
  await tick();
  cataloguePage();
  await tick();
  credentialPage();
  await tick();
  industryPage();
  await tick();
  prepPage();
  await tick();
  roadmapsDomainsPage();
  await tick();
  guidesPage();
  await tick();
  verifyLegalPage();
  await tick();
  businessPage();
  await tick();
  diagnosticUtilityPage();
  await tick();
  prototypeFlowsPage();
  await tick();
  responsivePage();
  await tick();
  if (state.opts.fullRoutes !== false) {
    buildRoutePages();
    await tick();
  }
  buildCardPages();
  await tick();
  wireRoutes();
  wirePrimaryFlows();
  finalizeActivePages();
  progress(100, 'Done');
  const secs = ((Date.now() - t0) / 1000).toFixed(1);
  const summary = `Built ${Object.keys(state.pages).length} pages · ${Object.keys(state.routeFrames).length} route frames · ${state.cardsBuilt || 0} card instances · ${state.counts.links} prototype links · ${state.counts.components} components · ${secs}s`;
  state.counts.routeFrames = Object.keys(state.routeFrames).length;
  log(summary);
  post({ type: 'done', summary, counts: state.counts });
  try {
    figma.notify('TCC design system built: ' + summary, { timeout: 8000 });
  } catch (e) {}
}

figma.showUI(__html__, { width: 380, height: 610, themeColors: true });
figma.ui.onmessage = async (msg) => {
  if (!msg || msg.type !== 'build') return;
  try {
    await runBuild(msg.opts || {});
  } catch (e) {
    log('ERROR: ' + (e && e.stack ? e.stack : e));
    post({ type: 'error', message: (e && e.message) || String(e) });
    try {
      figma.notify('Build failed: ' + (e.message || e), { error: true });
    } catch (err) {}
  }
};

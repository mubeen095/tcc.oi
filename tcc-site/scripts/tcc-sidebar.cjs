/* ============================================================================
 * tcc-sidebar.cjs — canonical site-wide sidebar for every TCC page family.
 *
 * The same inner markup is used by:
 *   - the static pages migrated by scripts/unify-sidebar.mjs
 *   - the page generators (Prep+, Roadmaps, Blog, Projects)
 *   - the shared CERT+ and site-shell partials
 *   - public/assets/js/tcc-sidebar.js (React-rendered Domains/Webinars shell)
 *
 * Root classes stay family-specific so existing layout wrappers keep working:
 *   .sidebar          app-shell flex child (home, Prep+, Roadmaps, Blog, Projects)
 *   .tcc-sidebar      CERT+ fixed shell (body.certplus-shell padding-left)
 *   .tcc-site-sidebar content pages fixed shell (body.tcc-has-shell padding-left)
 * ==========================================================================*/
'use strict';

const PRIMARY = [
  { key: 'home', href: '/', label: 'Home' },
  { key: 'cert-plus', href: '/cert-plus/', label: 'CERT+' },
  { key: 'prep', href: '/prep+/companies/', label: 'Prep+' },
  { key: 'placement', href: '/placement/', label: 'Placement' },
  { key: 'projects', href: '/projects/', label: 'Projects' },
  { key: 'domains', href: '/domains/', label: 'Domains' },
  { key: 'roadmaps', href: '/roadmaps/', label: 'Roadmaps' },
  { key: 'blog', href: '/blog/', label: 'Blog' },
  { key: 'assessment', href: '/assessment/', label: 'Assessment' },
];

const BOTTOM = [
  { key: 'webinars', href: '/webinars/', label: 'Webinars', cls: 'tcc-sidebar-webinars' },
  { key: 'login', href: '/login/', label: 'Member Login', cls: 'tcc-sidebar-login' },
];

const ROUTES = [
  ['home', (p) => p === '/' || p === '/index.html'],
  ['cert-plus', (p) => p === '/cert-plus' || p.startsWith('/cert-plus/')],
  ['prep', (p) => p === '/prep+' || p.startsWith('/prep+/')],
  ['placement', (p) => p === '/placement' || p.startsWith('/placement/')],
  ['projects', (p) => p === '/projects' || p.startsWith('/projects/')],
  ['domains', (p) => p === '/domains' || p.startsWith('/domains/')],
  ['roadmaps', (p) => p === '/roadmaps' || p.startsWith('/roadmaps/')],
  ['blog', (p) => p === '/blog' || p.startsWith('/blog/')],
  ['assessment', (p) => p === '/assessment' || p.startsWith('/assessment/')],
  ['webinars', (p) => p === '/webinars' || p.startsWith('/webinars/')],
  ['login', (p) => p === '/login' || p.startsWith('/login/')],
];

function activeKeyFor(route) {
  let p = String(route || '/').split('#')[0].split('?')[0];
  if (!p.startsWith('/')) p = '/' + p;
  p = p.replace(/\/index\.html$/, '/');
  for (const [key, match] of ROUTES) {
    if (match(p)) return key;
  }
  return '';
}


/**
 * Canonical inner HTML. `indent` is the whitespace before direct children of
 * the <aside>; nested elements add two spaces per level.
 */
function sidebarInner(route = '/', indent = '    ') {
  const activeKey = activeKeyFor(route);
  const linkIndent = indent + '  ';
  const links = PRIMARY.map((item) => {
    const active = item.key === activeKey;
    const current = active ? ' aria-current="page"' : '';
    return `${linkIndent}<a href="${item.href}" class="tcc-sidebar-link${active ? ' active' : ''}" data-nav="${item.key}"${current}><span class="tcc-sidebar-label">${item.label}</span></a>`;
  }).join('\n');
  const bottom = BOTTOM.map((item) => {
    const active = item.key === activeKey;
    const current = active ? ' aria-current="page"' : '';
    return `${linkIndent}<a href="${item.href}" class="${item.cls}${active ? ' active' : ''}" data-nav="${item.key}"${current}><span class="tcc-sidebar-label">${item.label}</span></a>`;
  }).join('\n');

  return `${indent}<div class="tcc-sidebar-head">
${indent}  <a href="/" class="tcc-sidebar-brand">thecodingcompany</a>
${indent}  <button type="button" class="tcc-sidebar-toggle" title="Collapse sidebar" aria-label="Collapse sidebar" aria-expanded="true" aria-controls="tcc-sidebar">&lsaquo;</button>
${indent}  <button type="button" class="tcc-sidebar-mark" title="Expand sidebar" aria-label="Expand sidebar" aria-expanded="false" aria-controls="tcc-sidebar">T</button>
${indent}</div>
${indent}<nav class="tcc-sidebar-nav" aria-label="Primary">
${links}
${indent}</nav>
${indent}<div class="tcc-sidebar-bottom">
${bottom}
${indent}</div>`;
}

/**
 * Full <aside> markup. `rootClass` keeps the family layout hook:
 * 'sidebar' (app-shell), 'tcc-sidebar' (CERT+), 'tcc-site-sidebar' (site shell).
 * `indent` is the whitespace before the <aside> tag itself.
 */
function sidebarAside({ rootClass = 'sidebar', route = '/', indent = '' } = {}) {
  return `${indent}<aside class="${rootClass}" id="tcc-sidebar" aria-label="The Coding Company">
${sidebarInner(route, indent + '  ')}
${indent}</aside>`;
}

module.exports = {
  PRIMARY,
  BOTTOM,
  activeKeyFor,
  sidebarInner,
  sidebarAside,
};

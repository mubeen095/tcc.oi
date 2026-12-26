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

const ICON_ATTRS =
  'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h5v-6h4v6h5V9.5"/>',
  'cert-plus':
    '<path d="M12 2.5 20 6v6c0 5-3.4 8.2-8 9.5-4.6-1.3-8-4.5-8-9.5V6l8-3.5Z"/><path d="m9 12 2 2 4-4.5"/>',
  prep:
    '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5V5.5Z"/><path d="M8 8h8M8 12h5"/>',
  placement:
    '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 12h18"/>',
  projects:
    '<path d="M8 21h8m-4-5v5"/><path d="M12 4a5 5 0 0 1 5 5c0 2.1-1.3 3.9-3 4.7V16h-4v-2.3C8.3 12.9 7 11.1 7 9a5 5 0 0 1 5-5Z"/>',
  domains:
    '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  roadmaps:
    '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14M15 6v14"/>',
  blog:
    '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Z"/><path d="M14 3v6h6M8 13h8M8 17h6"/>',
  webinars:
    '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3V9Z"/>',
  login:
    '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  toggle: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/><path d="m16 10-2 2 2 2"/>',
};

const PRIMARY = [
  { key: 'home', href: '/', label: 'Home' },
  { key: 'cert-plus', href: '/cert-plus/', label: 'CERT+' },
  { key: 'prep', href: '/prep+/companies/', label: 'Prep+' },
  { key: 'placement', href: '/placement/', label: 'Placement' },
  { key: 'projects', href: '/projects/', label: 'Projects' },
  { key: 'domains', href: '/domains/', label: 'Domains' },
  { key: 'roadmaps', href: '/roadmaps/', label: 'Roadmaps' },
  { key: 'blog', href: '/blog/', label: 'Blog' },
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

function svg(name) {
  return `<svg ${ICON_ATTRS}>${ICONS[name] || ''}</svg>`;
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
    return `${linkIndent}<a href="${item.href}" class="tcc-sidebar-link${active ? ' active' : ''}" data-nav="${item.key}"${current}>${svg(item.key)}<span class="tcc-sidebar-label">${item.label}</span></a>`;
  }).join('\n');
  const bottom = BOTTOM.map((item) => {
    const active = item.key === activeKey;
    const current = active ? ' aria-current="page"' : '';
    return `${linkIndent}<a href="${item.href}" class="${item.cls}${active ? ' active' : ''}" data-nav="${item.key}"${current}>${svg(item.key)}<span class="tcc-sidebar-label">${item.label}</span></a>`;
  }).join('\n');

  return `${indent}<div class="tcc-sidebar-head">
${indent}  <a href="/" class="tcc-sidebar-brand">thecodingcompany</a>
${indent}  <button type="button" class="tcc-sidebar-toggle" title="Collapse sidebar" aria-label="Collapse sidebar" aria-expanded="true" aria-controls="tcc-sidebar">${svg('toggle')}</button>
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
  ICONS,
  activeKeyFor,
  sidebarInner,
  sidebarAside,
};

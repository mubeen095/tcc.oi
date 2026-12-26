/* ============================================================================
 * TCC shared sidebar behaviour
 *   - active navigation state from location.pathname (all page families)
 *   - collapse/expand 200px ⇄ 64px rail, persisted across pages
 *   - canonicalisation of client-rendered (React) and legacy sidebars
 * Mirrors scripts/tcc-sidebar.cjs (static markup) and tcc-sidebar.css.
 * ==========================================================================*/
(function () {
  'use strict';

  var STORAGE_KEY = 'tcc-sidebar-collapsed';
  var LEGACY_KEY = 'tcc-sidebar';
  var ROOT_SELECTOR = 'aside.sidebar, aside.tcc-sidebar, aside.tcc-site-sidebar';

  var PRIMARY = [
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
  var BOTTOM = [
    { key: 'webinars', href: '/webinars/', label: 'Webinars', cls: 'tcc-sidebar-webinars' },
    { key: 'login', href: '/login/', label: 'Member Login', cls: 'tcc-sidebar-login' },
  ];
  var ROUTES = [
    ['home', function (p) { return p === '/' || p === '/index.html'; }],
    ['cert-plus', function (p) { return p === '/cert-plus' || p.indexOf('/cert-plus/') === 0; }],
    ['prep', function (p) { return p === '/prep+' || p.indexOf('/prep+/') === 0; }],
    ['placement', function (p) { return p === '/placement' || p.indexOf('/placement/') === 0; }],
    ['projects', function (p) { return p === '/projects' || p.indexOf('/projects/') === 0; }],
    ['domains', function (p) { return p === '/domains' || p.indexOf('/domains/') === 0; }],
    ['roadmaps', function (p) { return p === '/roadmaps' || p.indexOf('/roadmaps/') === 0; }],
    ['blog', function (p) { return p === '/blog' || p.indexOf('/blog/') === 0; }],
    ['assessment', function (p) { return p === '/assessment' || p.indexOf('/assessment/') === 0; }],
    ['webinars', function (p) { return p === '/webinars' || p.indexOf('/webinars/') === 0; }],
    ['login', function (p) { return p === '/login' || p.indexOf('/login/') === 0; }],
  ];

  function activeKeyFor(pathname) {
    var p = String(pathname || '/');
    if (!p) p = '/';
    if (p.charAt(0) !== '/') p = '/' + p;
    p = p.replace(/\/index\.html$/, '/');
    for (var i = 0; i < ROUTES.length; i++) {
      if (ROUTES[i][1](p)) return ROUTES[i][0];
    }
    return '';
  }


  function renderInner(activeKey) {
    var links = PRIMARY.map(function (item) {
      var active = item.key === activeKey;
      return (
        '      <a href="' + item.href + '" class="tcc-sidebar-link' + (active ? ' active' : '') +
        '" data-nav="' + item.key + '"' + (active ? ' aria-current="page"' : '') + '>' +
        '<span class="tcc-sidebar-label">' + item.label + '</span></a>'
      );
    }).join('\n');
    var bottom = BOTTOM.map(function (item) {
      var active = item.key === activeKey;
      return (
        '      <a href="' + item.href + '" class="' + item.cls + (active ? ' active' : '') +
        '" data-nav="' + item.key + '"' + (active ? ' aria-current="page"' : '') + '>' +
        '<span class="tcc-sidebar-label">' + item.label + '</span></a>'
      );
    }).join('\n');
    return (
      '    <div class="tcc-sidebar-head">\n' +
      '      <a href="/" class="tcc-sidebar-brand">thecodingcompany</a>\n' +
      '      <button type="button" class="tcc-sidebar-toggle" title="Collapse sidebar" aria-label="Collapse sidebar" aria-expanded="true" aria-controls="tcc-sidebar">' +
      '      &lsaquo;' + '</button>\n' +
      '      <button type="button" class="tcc-sidebar-mark" title="Expand sidebar" aria-label="Expand sidebar" aria-expanded="false" aria-controls="tcc-sidebar">T</button>\n' +
      '    </div>\n' +
      '    <nav class="tcc-sidebar-nav" aria-label="Primary">\n' +
      links + '\n' +
      '    </nav>\n' +
      '    <div class="tcc-sidebar-bottom">\n' +
      bottom + '\n' +
      '    </div>'
    );
  }

  function applyActive(root) {
    var key = activeKeyFor(location.pathname);
    var scope = root || document;
    var links = scope.querySelectorAll(
      '.tcc-sidebar-link[data-nav], .tcc-sidebar-webinars[data-nav], .tcc-sidebar-login[data-nav]'
    );
    Array.prototype.forEach.call(links, function (link) {
      var on = link.getAttribute('data-nav') === key;
      link.classList.toggle('active', on);
      if (on) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  /* Client-rendered (React) pages own #root. Keep their DOM tree untouched:
     mount one canonical fixed rail on <body>, hide the React-rendered aside,
     and offset #root via tcc-sidebar.css. */
  function ensureExternalRail(activeKey) {
    var root = document.getElementById('root');
    if (!root || !document.body) return null;

    document.body.classList.add('tcc-react-sidebar');

    var rail = document.getElementById('tcc-sidebar');
    if (!rail || !rail.classList.contains('tcc-sidebar-fixed')) {
      if (rail) rail.removeAttribute('id');
      rail = document.createElement('aside');
      rail.className = 'sidebar tcc-sidebar-fixed';
      rail.id = 'tcc-sidebar';
      rail.setAttribute('aria-label', 'The Coding Company');
      rail.innerHTML = renderInner(activeKey);
      document.body.insertBefore(rail, document.body.firstChild);
    } else {
      applyActive(rail);
    }

    Array.prototype.forEach.call(root.querySelectorAll('aside.sidebar'), function (aside) {
      if (aside === rail) return;
      aside.setAttribute('data-tcc-sidebar-legacy', '1');
      if (aside.id === 'tcc-sidebar') aside.removeAttribute('id');
    });

    applyActive(rail);
    return rail;
  }

  function mountSidebar(aside, activeKey) {
    if (aside.hasAttribute('data-tcc-sidebar-legacy')) return;

    if (aside.closest && aside.closest('#root')) {
      ensureExternalRail(activeKey);
      return;
    }

    if (aside.querySelector('.tcc-sidebar-nav')) {
      aside.setAttribute('data-tcc-sidebar-ready', '1');
      if (!aside.id) aside.id = 'tcc-sidebar';
      if (!aside.getAttribute('aria-label')) {
        aside.setAttribute('aria-label', 'The Coding Company');
      }
      applyActive(aside);
      return;
    }

    // Static page generated before the migration: rewrite in place.
    aside.innerHTML = renderInner(activeKey);
    aside.setAttribute('data-tcc-sidebar-ready', '1');
    if (!aside.id) aside.id = 'tcc-sidebar';
    if (!aside.getAttribute('aria-label')) {
      aside.setAttribute('aria-label', 'The Coding Company');
    }
    applyActive(aside);
  }

  function updateCollapseUI(collapsed) {
    var toggle = document.querySelectorAll('.tcc-sidebar-toggle');
    var mark = document.querySelectorAll('.tcc-sidebar-mark');
    Array.prototype.forEach.call(toggle, function (btn) {
      btn.setAttribute('aria-expanded', String(!collapsed));
    });
    Array.prototype.forEach.call(mark, function (btn) {
      btn.setAttribute('aria-expanded', String(!collapsed));
    });
  }

  function readStoredCollapsed() {
    try {
      var v = localStorage.getItem(STORAGE_KEY);
      if (v === '1') return true;
      if (v === '0') return false;
      return localStorage.getItem(LEGACY_KEY) === 'collapsed';
    } catch (e) {
      return false;
    }
  }

  function setCollapsed(collapsed, persist) {
    collapsed = !!collapsed;
    if (!document.body) return;
    document.body.classList.toggle('sidebar-collapsed', collapsed);
    // The CERT+ shell CSS also knows a legacy collapsed class; keep it off so
    // only the shared rail rules (and their no-pseudo-icon treatment) apply.
    document.body.classList.remove('certplus-sidebar-collapsed');
    updateCollapseUI(collapsed);
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, collapsed ? '1' : '0');
        localStorage.setItem(LEGACY_KEY, collapsed ? 'collapsed' : 'open');
      } catch (e) {}
    }
  }

  function mountAll() {
    if (!document.body) return;
    var key = activeKeyFor(location.pathname);
    if (document.getElementById('root')) ensureExternalRail(key);

    var asides = document.querySelectorAll(ROOT_SELECTOR);
    Array.prototype.forEach.call(asides, function (aside) {
      mountSidebar(aside, key);
    });

    var rails = document.querySelectorAll('aside.sidebar, aside.tcc-sidebar, aside.tcc-site-sidebar');
    Array.prototype.forEach.call(rails, function (aside) {
      if (aside.querySelector('.tcc-sidebar-nav')) applyActive(aside);
    });

    updateCollapseUI(document.body.classList.contains('sidebar-collapsed'));
  }

  function syncState() {
    mountAll();
    setCollapsed(readStoredCollapsed(), true);
  }

  // Delegated controls survive DOM rewrites and React/legacy shells.
  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || !target.closest) return;
    if (target.closest('.tcc-sidebar-toggle')) {
      event.preventDefault();
      setCollapsed(true, true);
      return;
    }
    if (target.closest('.tcc-sidebar-mark')) {
      event.preventDefault();
      setCollapsed(false, true);
    }
  });

  function onRouteChange() {
    mountAll();
    applyActive(document);
  }

  window.addEventListener('popstate', onRouteChange);
  window.addEventListener('hashchange', onRouteChange);

  // Catch client-side (SPA) route changes made through the History API.
  try {
    ['pushState', 'replaceState'].forEach(function (method) {
      var original = window.history && window.history[method];
      if (typeof original !== 'function' || original.__tccSidebar) return;
      var wrapped = function () {
        var result = original.apply(this, arguments);
        onRouteChange();
        return result;
      };
      wrapped.__tccSidebar = true;
      window.history[method] = wrapped;
    });
  } catch (e) {}

  function boot() {
    syncState();
  }

  if (document.body) {
    boot();
  } else {
    document.addEventListener('DOMContentLoaded', boot);
  }

  if (document.readyState === 'loading') {
    // Deferred scripts (including the React shell) run before DOMContentLoaded.
    document.addEventListener('DOMContentLoaded', syncState);
  }
  window.addEventListener('load', syncState);

  // Catch sidebar markup mounted later (React Domains/Webinars shell) and
  // legacy pages rewritten by the shared script.
  if (window.MutationObserver && document.body) {
    var scheduled = false;
    var observer = new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        var added = mutations[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          var node = added[j];
          if (node.nodeType !== 1) continue;
          if (
            (node.matches && node.matches(ROOT_SELECTOR)) ||
            (node.querySelector && node.querySelector(ROOT_SELECTOR))
          ) {
            if (!scheduled) {
              scheduled = true;
              setTimeout(function () {
                scheduled = false;
                mountAll();
                updateCollapseUI(document.body.classList.contains('sidebar-collapsed'));
              }, 0);
            }
            i = mutations.length;
            break;
          }
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
})();

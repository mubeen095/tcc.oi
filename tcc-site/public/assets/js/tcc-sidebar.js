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
  var MOBILE_QUERY = '(max-width: 767px)';
  var HEADER_SELECTOR = '.tcc-site-mobile-header, .tcc-mobile-header, .mobile-header';
  var lastMobileFocus = null;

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

  /* Mirror the sidebar's active route onto every mobile quick-link bar,
     name unlabelled bars and flag seven-item bars for responsive sizing. */
  function markBottomNav() {
    var navs = document.querySelectorAll(
      'nav.bottom-nav, nav.tcc-site-bottom-nav, nav.tcc-bottom-nav'
    );
    if (!navs.length) return;
    var currentPath = String(location.pathname || '/').replace(/\/index\.html$/, '/');
    var currentKey = activeKeyFor(currentPath);
    Array.prototype.forEach.call(navs, function (nav) {
      if (!nav.getAttribute('aria-label')) nav.setAttribute('aria-label', 'Mobile');
      var links = nav.querySelectorAll('a[href]');
      nav.classList.toggle('tcc-bottom-nav-many', links.length >= 6);
      Array.prototype.forEach.call(links, function (link) {
        var href = link.getAttribute('href');
        if (!href) return;
        var path = href;
        try {
          path = new URL(href, location.origin).pathname;
        } catch (e) {}
        path = path.replace(/\/index\.html$/, '/');
        var key = activeKeyFor(path) || path;
        var on;
        if (currentKey) {
          on = key === currentKey;
        } else {
          on =
            key === currentPath ||
            (key.length > 1 && key.charAt(key.length - 1) === '/' && currentPath.indexOf(key) === 0);
        }
        link.classList.toggle('active', on);
        if (on) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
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

  function isMobileViewport() {
    if (window.matchMedia) return window.matchMedia(MOBILE_QUERY).matches;
    return window.innerWidth <= 767;
  }

  function getPrimaryAside() {
    var asides = document.querySelectorAll(ROOT_SELECTOR);
    for (var i = 0; i < asides.length; i++) {
      if (!asides[i].hasAttribute('data-tcc-sidebar-legacy')) return asides[i];
    }
    return asides[0] || null;
  }

  function ensureMobileBackdrop() {
    var backdrop = document.getElementById('tcc-mobile-nav-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'tcc-mobile-nav-backdrop';
      backdrop.className = 'tcc-mobile-nav-backdrop';
      backdrop.hidden = true;
      backdrop.setAttribute('aria-hidden', 'true');
      document.body.appendChild(backdrop);
    }
    return backdrop;
  }

  function syncMobileNavState() {
    if (!document.body) return;
    var open = document.body.classList.contains('tcc-mobile-nav-open');
    var buttons = document.querySelectorAll('.tcc-mobile-menu-btn');
    Array.prototype.forEach.call(buttons, function (btn) {
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    });
    var backdrop = document.getElementById('tcc-mobile-nav-backdrop');
    if (backdrop) backdrop.hidden = !open;
  }

  function ensureMobileControls() {
    if (!document.body) return;
    var aside = getPrimaryAside();
    if (!aside) return;

    if (!aside.querySelector('.tcc-mobile-nav-close')) {
      var close = document.createElement('button');
      close.type = 'button';
      close.className = 'tcc-mobile-nav-close';
      close.setAttribute('aria-label', 'Close navigation');
      close.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">' +
        '<path d="M6 6l12 12M18 6 6 18"/></svg>';
      var head = aside.querySelector('.tcc-sidebar-head');
      if (head) head.appendChild(close);
      else aside.insertBefore(close, aside.firstChild);
    }

    var headers = document.querySelectorAll(HEADER_SELECTOR);
    var hasButton = false;
    Array.prototype.forEach.call(headers, function (header) {
      var actions = header.querySelector('.tcc-site-mobile-actions, .tcc-mobile-actions, .mobile-actions') || header;
      var btn = header.querySelector('.tcc-mobile-menu-btn');
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tcc-mobile-menu-btn';
        btn.setAttribute('aria-controls', 'tcc-sidebar');
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-label', 'Open navigation');
        btn.innerHTML =
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">' +
          '<path d="M4 7h16M4 12h16M4 17h16"/></svg>';
        actions.insertBefore(btn, actions.firstChild);
      }
      hasButton = true;
    });
    if (hasButton) document.body.classList.add('tcc-mobile-nav-ready');

    ensureMobileBackdrop();
    syncMobileNavState();
  }

  function focusableIn(root) {
    var nodes = root.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
    var out = [];
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (node.getClientRects().length && window.getComputedStyle(node).visibility !== 'hidden') {
        out.push(node);
      }
    }
    return out;
  }

  function openMobileNav() {
    if (!isMobileViewport() || !document.body) return;
    ensureMobileControls();
    var aside = getPrimaryAside();
    if (!aside) return;
    lastMobileFocus = document.activeElement;
    document.documentElement.classList.add('tcc-mobile-nav-open');
    document.body.classList.add('tcc-mobile-nav-open');
    ensureMobileBackdrop().hidden = false;
    syncMobileNavState();
    var focusables = focusableIn(aside);
    var initialFocus = aside.querySelector('.tcc-mobile-nav-close') || focusables[0];
    if (initialFocus) {
      try { initialFocus.focus({ preventScroll: true }); } catch (e) { initialFocus.focus(); }
    }
  }

  function closeMobileNav(restoreFocus) {
    if (!document.body || !document.body.classList.contains('tcc-mobile-nav-open')) return;
    document.documentElement.classList.remove('tcc-mobile-nav-open');
    document.body.classList.remove('tcc-mobile-nav-open');
    syncMobileNavState();
    if (restoreFocus && lastMobileFocus && lastMobileFocus.focus) {
      try { lastMobileFocus.focus({ preventScroll: true }); } catch (e) { lastMobileFocus.focus(); }
    }
    lastMobileFocus = null;
  }

  function closeMobileNavIfDesktop() {
    if (!isMobileViewport()) closeMobileNav(false);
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
    ensureMobileControls();
    markBottomNav();
  }

  function syncState() {
    mountAll();
    setCollapsed(readStoredCollapsed(), true);
  }

  // Delegated controls survive DOM rewrites and React/legacy shells.
  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || !target.closest) return;
    if (target.closest('.tcc-mobile-menu-btn')) {
      event.preventDefault();
      if (document.body.classList.contains('tcc-mobile-nav-open')) closeMobileNav(true);
      else openMobileNav();
      return;
    }
    if (target.closest('.tcc-mobile-nav-close')) {
      event.preventDefault();
      closeMobileNav(true);
      return;
    }
    if (target.closest('.tcc-mobile-nav-backdrop')) {
      event.preventDefault();
      closeMobileNav(true);
      return;
    }
    if (
      document.body.classList.contains('tcc-mobile-nav-open') &&
      target.closest('aside a[href]')
    ) {
      closeMobileNav(false);
      return;
    }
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

  document.addEventListener('keydown', function (event) {
    if (!document.body || !document.body.classList.contains('tcc-mobile-nav-open')) return;
    if (event.key === 'Escape' || event.key === 'Esc') {
      event.preventDefault();
      closeMobileNav(true);
      return;
    }
    if (event.key !== 'Tab') return;
    var aside = getPrimaryAside();
    if (!aside) return;
    var focusables = focusableIn(aside);
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (!aside.contains(document.activeElement)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
      return;
    }
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  window.addEventListener('resize', closeMobileNavIfDesktop);
  if (window.matchMedia) {
    var mobileMedia = window.matchMedia(MOBILE_QUERY);
    if (mobileMedia.addEventListener) mobileMedia.addEventListener('change', closeMobileNavIfDesktop);
    else if (mobileMedia.addListener) mobileMedia.addListener(closeMobileNavIfDesktop);
  }

  function onRouteChange() {
    closeMobileNav(false);
    mountAll();
    applyActive(document);
    ensureMobileControls();
    markBottomNav();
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
    var scheduledMobile = false;
    var scheduledBottomNav = false;
    function scheduleMobileControls() {
      if (scheduledMobile) return;
      scheduledMobile = true;
      setTimeout(function () {
        scheduledMobile = false;
        ensureMobileControls();
      }, 0);
    }
    function scheduleBottomNav() {
      if (scheduledBottomNav) return;
      scheduledBottomNav = true;
      setTimeout(function () {
        scheduledBottomNav = false;
        markBottomNav();
      }, 0);
    }
    var observer = new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        var added = mutations[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          var node = added[j];
          if (node.nodeType !== 1) continue;
          var isSidebar =
            (node.matches && node.matches(ROOT_SELECTOR)) ||
            (node.querySelector && node.querySelector(ROOT_SELECTOR));
          var isMobileChrome =
            (node.matches && node.matches(HEADER_SELECTOR + ', .tcc-site-mobile-actions, .tcc-mobile-actions, .mobile-actions')) ||
            (node.querySelector && node.querySelector(HEADER_SELECTOR + ', .tcc-site-mobile-actions, .tcc-mobile-actions, .mobile-actions'));
          var isBottomNav =
            (node.matches && node.matches('.bottom-nav, .tcc-site-bottom-nav, .tcc-bottom-nav, .bottom-link')) ||
            (node.querySelector && node.querySelector('.bottom-nav, .tcc-site-bottom-nav, .tcc-bottom-nav, .bottom-link'));
          if (isSidebar) {
            if (!scheduled) {
              scheduled = true;
              setTimeout(function () {
                scheduled = false;
                mountAll();
                updateCollapseUI(document.body.classList.contains('sidebar-collapsed'));
              }, 0);
            }
          }
          if (isSidebar || isMobileChrome) {
            scheduleMobileControls();
            break;
          }
          if (isBottomNav) scheduleBottomNav();
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
})();

/* TCC Projects directory — progressive search over the full snapshot index.
   Static HTML remains complete without JavaScript; the first filter action
   loads data/search-index.json and renders matching records locally. */
(function () {
  'use strict';

  function bootProjectMotion() {
    if (window.__tccProjectMotion) return window.__tccProjectMotion;
    var doc = document;
    var root = doc.documentElement;
    var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    var io = null;
    var mo = null;
    var timer = null;
    var observed = [];
    function reduced() { return !!mq.matches || root.classList.contains('force-reduced'); }
    function shouldSkip(el) {
      if (!el || el.nodeType !== 1) return true;
      if (el.classList.contains('tcc-pj-reveal-pending') || el.classList.contains('tcc-pj-reveal-in')) return true;
      if (el.closest('[data-tcc-no-motion]')) return true;
      return false;
    }
    function reveal(el) {
      if (!el || !el.classList) return;
      el.classList.remove('tcc-pj-reveal-pending');
      el.classList.add('tcc-pj-reveal-in');
      if (io) io.unobserve(el);
    }
    function collect() {
      return Array.prototype.slice.call(doc.querySelectorAll('.pj-hero .pj-container, .pj-hero, .pj-section, .pj-grid > .pj-card, .pj-list > .pj-card, .pj-card, .pj-metric, .pj-empty, .pj-footer-cta, .pj-related, .pj-toolbar, .pj-category-card'));
    }
    function observe() {
      if (reduced() || !('IntersectionObserver' in window)) {
        observed.forEach(function (el) { el.classList.remove('tcc-pj-reveal-pending'); el.classList.add('tcc-pj-reveal-in'); });
        observed = [];
        return;
      }
      if (!io) {
        io = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting || entry.intersectionRatio > 0.04) reveal(entry.target);
          });
        }, { threshold: [0, 0.04], rootMargin: '0px 0px -6% 0px' });
      }
      var vh = window.innerHeight || root.clientHeight || 800;
      collect().forEach(function (el, index) {
        if (shouldSkip(el)) return;
        var r = el.getBoundingClientRect();
        if (index === 0 || (r.top < vh * 0.92 && r.bottom > 0)) return;
        el.classList.add('tcc-pj-reveal-pending');
        observed.push(el);
        io.observe(el);
      });
    }
    function refresh() {
      if (io) { io.disconnect(); io = null; }
      observed = [];
      observe();
    }
    function schedule() {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(function () { timer = null; refresh(); }, 80);
    }
    observe();
    doc.addEventListener('focusin', function (event) {
      var t = event && event.target;
      var pending = t && t.closest ? t.closest('.tcc-pj-reveal-pending') : null;
      if (pending) reveal(pending);
    });
    if ('MutationObserver' in window) {
      mo = new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
          var m = mutations[i];
          if (m.type === 'childList' && (m.addedNodes.length || m.removedNodes.length)) { schedule(); return; }
        }
      });
      mo.observe(doc.body, { childList: true, subtree: true });
    }
    if (mq.addEventListener) mq.addEventListener('change', function () { if (reduced()) refresh(); else refresh(); });
    else if (mq.addListener) mq.addListener(function () { refresh(); });
    window.__tccProjectMotion = { refresh: refresh, reduced: reduced };
    return window.__tccProjectMotion;
  }
  bootProjectMotion();

  var scope = document.querySelector('[data-pj-filter-page]') || document;
  var cards = Array.prototype.slice.call(scope.querySelectorAll('[data-pj-card]'));
  if (!cards.length) return;

  var search = document.getElementById('pj-search');
  var type = document.getElementById('pj-type');
  var sort = document.getElementById('pj-sort');
  var minStars = document.getElementById('pj-min-stars');
  var category = document.getElementById('pj-category');
  var tag = document.getElementById('pj-tag');
  var clear = document.getElementById('pj-clear');
  var count = document.getElementById('pj-count');
  var grid = scope.querySelector('[data-pj-grid]') || scope;

  var index = null;
  var loading = null;
  var timer = null;
  var MAX_RENDER = 240;

  var ICONS = {
    external: '<svg class="pj-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M14 5h5v5M19 5l-8 8"/><path d="M18 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4"/></svg>',
    star: '<svg class="pj-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8 6.8 19.6l1-5.8L3.5 9.7l5.9-.8L12 3.5Z"/></svg>',
  };

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function fmt(n) {
    n = Number(n || 0);
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'm';
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return String(n || 0);
  }

  function initials(name) {
    return String(name || '·').split(/[\s-]+/).filter(Boolean).slice(0, 2)
      .map(function (s) { return s.charAt(0).toUpperCase(); }).join('') || '·';
  }

  function card(record) {
    var slug = record[0];
    var title = record[1];
    var description = record[2] || 'No published description in the source snapshot.';
    var stars = Number(record[3] || 0);
    var language = record[4] || '';
    var repo = record[7] || '';
    var kind = record[8] || 'project';
    var href = kind === 'awesome'
      ? '/projects/awesome/' + encodeURIComponent(slug) + '/'
      : '/projects/projects/' + encodeURIComponent(slug) + '/';
    return '<a class="pj-card" data-pj-card data-pj-type="' + esc(kind) + '" data-stars="' + stars + '"' +
      ' href="' + esc(href) + '">' +
      '<div class="pj-card-top"><span class="pj-card-mark">' + esc(initials(title)) + '</span><h3>' + esc(title) + '</h3></div>' +
      '<p>' + esc(description) + '</p>' +
      '<div class="pj-card-meta"><span class="pj-badge pj-badge-metric" aria-label="' + esc(fmt(stars)) + ' GitHub stars">' + ICONS.star + '<span>' + esc(fmt(stars)) + '</span></span>' +
      (language ? '<span class="pj-badge">' + esc(language) + '</span>' : '') +
      (kind === 'awesome' ? '<span class="pj-badge pj-badge-meta">Awesome list</span>' : '') +
      (repo ? '<span class="pj-badge">GitHub ' + ICONS.external + '</span>' : '') + '</div></a>';
  }

  function setCount(text) {
    if (count) count.textContent = text;
  }

  function loadIndex() {
    if (index) return Promise.resolve(index);
    if (!loading) {
      setCount('Loading the full snapshot index…');
      if (grid) grid.setAttribute('aria-busy', 'true');
      loading = fetch('/projects/data/search-index.json').then(function (r) {
        if (!r.ok) throw new Error('Search index unavailable');
        return r.json();
      }).then(function (data) {
        index = data;
        return index;
      }).catch(function () {
        loading = null;
        return null;
      }).then(function (data) {
        if (grid) grid.removeAttribute('aria-busy');
        return data;
      });
    }
    return loading;
  }

  function passiveFilter() {
    var q = (search && search.value || '').trim().toLowerCase();
    var typeVal = type && type.value || '';
    var minVal = minStars && Number(minStars.value || 0) || 0;
    var catVal = category && category.value || '';
    var tagVal = tag && tag.value || '';
    var shown = 0;
    cards.forEach(function (el) {
      var ok = true;
      if (q && (el.getAttribute('data-pj-search') || el.textContent || '').toLowerCase().indexOf(q) === -1) ok = false;
      if (typeVal && el.getAttribute('data-pj-type') !== typeVal) ok = false;
      if (minVal && Number(el.getAttribute('data-stars') || 0) < minVal) ok = false;
      if (catVal && (el.getAttribute('data-pj-categories') || '').indexOf(catVal) === -1) ok = false;
      if (tagVal && (el.getAttribute('data-pj-tags') || '').indexOf(tagVal) === -1) ok = false;
      el.classList.toggle('pj-hidden', !ok);
      if (ok) shown++;
    });
    setCount(shown + ' record' + (shown === 1 ? '' : 's') + ' shown');
    if (sort && sort.value === 'stars') {
      cards.sort(function (a, b) {
        return Number(b.getAttribute('data-stars') || 0) - Number(a.getAttribute('data-stars') || 0);
      }).forEach(function (el) { grid.appendChild(el); });
    }
  }

  function activeFilter() {
    return loadIndex().then(function (data) {
      if (!data) { passiveFilter(); return; }
      var q = (search && search.value || '').trim().toLowerCase();
      var typeVal = type && type.value || '';
      var minVal = minStars && Number(minStars.value || 0) || 0;
      var catVal = category && category.value || '';
      var tagVal = tag && tag.value || '';
      var matches = data.filter(function (r) {
        var haystack = (r[1] + ' ' + r[2] + ' ' + (r[5] || []).join(' ') + ' ' + (r[6] || []).join(' ') + ' ' + (r[4] || '')).toLowerCase();
        if (q && haystack.indexOf(q) === -1) return false;
        if (typeVal && (r[8] || 'project') !== typeVal) return false;
        if (minVal && Number(r[3] || 0) < minVal) return false;
        if (catVal && (r[5] || []).indexOf(catVal) === -1) return false;
        if (tagVal && (r[6] || []).indexOf(tagVal) === -1) return false;
        return true;
      });
      if (sort && sort.value === 'stars') matches.sort(function (a, b) { return Number(b[3] || 0) - Number(a[3] || 0); });
      setCount(matches.length + ' match' + (matches.length === 1 ? '' : 'es') + (matches.length > MAX_RENDER ? ' · showing first ' + MAX_RENDER : ''));
      grid.innerHTML = matches.length
        ? matches.slice(0, MAX_RENDER).map(card).join('')
        : '<p class="pj-empty">No matching records in this snapshot. <button type="button" data-pj-reset>Clear filters</button></p>';
    });
  }

  function hasActiveFilters() {
    return Boolean((search && search.value) || (type && type.value) || (minStars && Number(minStars.value || 0)) ||
      (category && category.value) || (tag && tag.value) || (sort && sort.value === 'stars'));
  }

  function apply() {
    var done = hasActiveFilters() ? activeFilter() : Promise.resolve(passiveFilter());
    Promise.resolve(done).then(function () {
      if (window.__tccProjectMotion && window.__tccProjectMotion.refresh) window.__tccProjectMotion.refresh();
    }).catch(function () {
      if (window.__tccProjectMotion && window.__tccProjectMotion.refresh) window.__tccProjectMotion.refresh();
    });
  }

  function scheduleApply() {
    if (timer) clearTimeout(timer);
    timer = setTimeout(apply, 120);
  }

  function reset() {
    [search, type, minStars, category, tag].forEach(function (el) { if (el) el.value = ''; });
    if (sort) sort.value = 'relevance';
    apply();
  }

  [search, category, tag, minStars].forEach(function (el) {
    if (!el) return;
    el.addEventListener('input', scheduleApply);
    el.addEventListener('change', scheduleApply);
  });
  [type, sort].forEach(function (el) {
    if (el) el.addEventListener('change', apply);
  });
  if (clear) clear.addEventListener('click', reset);
  grid.addEventListener('click', function (event) {
    if (event.target && event.target.hasAttribute('data-pj-reset')) reset();
  });
})();

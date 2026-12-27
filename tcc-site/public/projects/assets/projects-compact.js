/* TCC Projects directory, compact edition.
   Search, discipline/language filtering, sorting and URL state for the
   static 144-project catalogue. Without JavaScript every card remains in
   the document and the toolbar is hidden. */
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
      return Array.prototype.slice.call(doc.querySelectorAll('.pj-hero .pj-container, .pj-hero, .pj-section, #pj-grid > .pj-card, .pj-card, .pj-metric, .pj-empty, .pj-footer-cta, .pj-toolbar, .pj-category-card'));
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
    if (mq.addEventListener) mq.addEventListener('change', function () { refresh(); });
    else if (mq.addListener) mq.addListener(function () { refresh(); });
    window.__tccProjectMotion = { refresh: refresh, reduced: reduced };
    return window.__tccProjectMotion;
  }
  bootProjectMotion();

  var grid = document.getElementById('pj-grid');
  if (!grid) return;

  var cards = Array.prototype.slice.call(grid.querySelectorAll('[data-pj-card]'));
  if (!cards.length) return;

  var search = document.getElementById('pj-search');
  var category = document.getElementById('pj-category');
  var language = document.getElementById('pj-language');
  var sort = document.getElementById('pj-sort');
  var clear = document.getElementById('pj-clear');
  var count = document.getElementById('pj-count');
  var empty = document.getElementById('pj-empty');
  var tiles = Array.prototype.slice.call(document.querySelectorAll('[data-pj-tile]'));
  var total = cards.length;
  var DEFAULT_SORT = 'stars';
  var collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });
  var urlTimer = null;

  var categoryValues = {};
  Array.prototype.forEach.call(category.options, function (option) { categoryValues[option.value] = true; });
  var languageValues = {};
  Array.prototype.forEach.call(language.options, function (option) { languageValues[option.value] = true; });
  var sortValues = { stars: true, name: true, updated: true };

  cards.forEach(function (card) {
    card._pjWords = normalize(card.getAttribute('data-search') || '').split(' ').filter(Boolean);
  });

  var state = { q: '', category: 'all', language: '', sort: DEFAULT_SORT };

  function normalize(value) {
    var text = String(value || '').toLowerCase();
    if (text.normalize) text = text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
    return text.replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function readUrl() {
    var params;
    try { params = new URLSearchParams(window.location.search); } catch (e) { return; }
    state.q = (params.get('q') || '').trim();
    var cat = params.get('category') || 'all';
    state.category = categoryValues[cat] ? cat : 'all';
    var lang = params.get('language') || '';
    state.language = languageValues[lang] ? lang : '';
    var order = params.get('sort') || DEFAULT_SORT;
    state.sort = sortValues[order] ? order : DEFAULT_SORT;
  }

  function syncControls() {
    search.value = state.q;
    category.value = state.category;
    language.value = state.language;
    sort.value = state.sort;
  }

  function syncUrl() {
    if (urlTimer) { clearTimeout(urlTimer); urlTimer = null; }
    var url;
    try { url = new URL(window.location.href); } catch (e) { return; }
    var params = url.searchParams;
    params.delete('q');
    params.delete('category');
    params.delete('language');
    params.delete('sort');
    if (state.q) params.set('q', state.q);
    if (state.category !== 'all') params.set('category', state.category);
    if (state.language) params.set('language', state.language);
    if (state.sort !== DEFAULT_SORT) params.set('sort', state.sort);
    url.search = params.toString();
    try { window.history.replaceState(window.history.state, '', url.href); } catch (e) { /* Safari can throttle rapid writes. */ }
  }

  function queueUrl() {
    if (urlTimer) clearTimeout(urlTimer);
    urlTimer = setTimeout(syncUrl, 320);
  }

  function syncTiles() {
    tiles.forEach(function (tile) {
      var on = tile.getAttribute('data-pj-tile') === state.category;
      tile.classList.toggle('is-active', on);
      tile.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function sortCards(order) {
    var sorted = cards.slice();
    if (order === 'name') {
      sorted.sort(function (a, b) {
        return collator.compare(a.getAttribute('data-name'), b.getAttribute('data-name'));
      });
    } else if (order === 'updated') {
      sorted.sort(function (a, b) {
        return String(b.getAttribute('data-updated')).localeCompare(String(a.getAttribute('data-updated'))) ||
          Number(b.getAttribute('data-stars')) - Number(a.getAttribute('data-stars')) ||
          collator.compare(a.getAttribute('data-name'), b.getAttribute('data-name'));
      });
    } else {
      sorted.sort(function (a, b) {
        return Number(b.getAttribute('data-stars')) - Number(a.getAttribute('data-stars')) ||
          collator.compare(a.getAttribute('data-name'), b.getAttribute('data-name'));
      });
    }
    var fragment = document.createDocumentFragment();
    sorted.forEach(function (card) { fragment.appendChild(card); });
    grid.insertBefore(fragment, empty);
  }

  function matches(card, tokens) {
    if (state.category !== 'all' && card.getAttribute('data-category') !== state.category) return false;
    if (state.language && card.getAttribute('data-language') !== state.language) return false;
    if (!tokens.length) return true;
    var words = card._pjWords;
    for (var i = 0; i < tokens.length; i++) {
      var token = tokens[i];
      var found = false;
      for (var j = 0; j < words.length; j++) {
        if (words[j].indexOf(token) === 0) { found = true; break; }
      }
      if (!found) return false;
    }
    return true;
  }

  function apply(writeUrl) {
    var tokens = normalize(state.q).split(' ').filter(Boolean);
    var visible = 0;
    cards.forEach(function (card) {
      var show = matches(card, tokens);
      card.hidden = !show;
      if (show) visible++;
    });
    count.textContent = visible === total
      ? 'Showing all ' + total + ' projects'
      : 'Showing ' + visible + ' of ' + total + ' projects';
    if (empty) empty.hidden = visible !== 0;
    syncTiles();
    if (writeUrl !== false) syncUrl();
    if (window.__tccProjectMotion && window.__tccProjectMotion.refresh) window.__tccProjectMotion.refresh();
  }

  function setCategory(value, scroll) {
    state.category = categoryValues[value] ? value : 'all';
    category.value = state.category;
    apply(true);
    if (scroll) {
      var catalog = document.getElementById('catalog');
      if (catalog) {
        var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        catalog.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }
    }
  }

  function reset() {
    state.q = '';
    state.category = 'all';
    state.language = '';
    state.sort = DEFAULT_SORT;
    search.value = '';
    category.value = 'all';
    language.value = '';
    sort.value = DEFAULT_SORT;
    sortCards(DEFAULT_SORT);
    apply(true);
  }

  search.addEventListener('input', function () {
    state.q = search.value.trim();
    apply(false);
    queueUrl();
  });

  category.addEventListener('change', function () {
    state.category = categoryValues[category.value] ? category.value : 'all';
    apply(true);
  });

  language.addEventListener('change', function () {
    state.language = languageValues[language.value] ? language.value : '';
    apply(true);
  });

  sort.addEventListener('change', function () {
    state.sort = sortValues[sort.value] ? sort.value : DEFAULT_SORT;
    sortCards(state.sort);
    apply(true);
  });

  if (clear) clear.addEventListener('click', reset);
  if (empty) {
    var emptyReset = empty.querySelector('[data-pj-empty-reset]');
    if (emptyReset) emptyReset.addEventListener('click', reset);
  }

  tiles.forEach(function (tile) {
    tile.addEventListener('click', function () {
      var value = tile.getAttribute('data-pj-tile');
      setCategory(state.category === value ? 'all' : value, true);
    });
  });

  window.addEventListener('popstate', function () {
    if (urlTimer) { clearTimeout(urlTimer); urlTimer = null; }
    readUrl();
    syncControls();
    sortCards(state.sort);
    apply(false);
  });

  readUrl();
  syncControls();
  sortCards(state.sort);
  apply(false);
})();

/* TCC CERT+ — certification directory filters, detail tabs and FAQ. */
(function () {
  'use strict';

  /* ------------------------------ directory filters */
  var grid = document.querySelector('[data-cp-grid]');
  if (grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll('[data-cp-card]'));
    var search = document.querySelector('[data-cp-search]');
    var filterBtns = Array.prototype.slice.call(document.querySelectorAll('[data-cp-filter]'));
    var note = document.querySelector('[data-cp-count]');
    var empty = document.querySelector('[data-cp-empty]');
    var activeDomain = 'all';

    function apply() {
      var q = search ? search.value.trim().toLowerCase() : '';
      var shown = 0;
      cards.forEach(function (card) {
        var hay = (card.getAttribute('data-name') || '') + ' ' + (card.getAttribute('data-domain') || '') + ' ' + (card.getAttribute('data-level') || '');
        var okDomain = activeDomain === 'all' || card.getAttribute('data-domain') === activeDomain;
        var okQuery = !q || hay.toLowerCase().indexOf(q) !== -1;
        var on = okDomain && okQuery;
        card.style.display = on ? '' : 'none';
        if (on) shown++;
      });
      if (note) note.textContent = shown + (shown === 1 ? ' role track' : ' role tracks');
      if (empty) empty.style.display = shown ? 'none' : 'block';
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeDomain = btn.getAttribute('data-cp-filter');
        filterBtns.forEach(function (b) { b.classList.toggle('on', b === btn); });
        apply();
      });
    });
    if (search) search.addEventListener('input', apply);
    apply();
  }

  /* ------------------------------ detail tabs */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-cp-tab]'));
  var sections = tabs.map(function (tab) {
    return document.getElementById(tab.getAttribute('data-cp-tab'));
  }).filter(Boolean);

  function setActive(id) {
    tabs.forEach(function (tab) {
      var on = tab.getAttribute('data-cp-tab') === id;
      tab.classList.toggle('on', on);
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var el = document.getElementById(tab.getAttribute('data-cp-tab'));
      if (!el) return;
      setActive(tab.getAttribute('data-cp-tab'));
      el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    });
  });

  if (sections.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      var visible = entries.filter(function (e) { return e.isIntersecting; })
        .sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; });
      if (visible[0]) setActive(visible[0].target.id);
    }, { rootMargin: '-130px 0px -58% 0px', threshold: [0, .15, .5] });
    sections.forEach(function (section) { io.observe(section); });
  }

  /* ------------------------------ FAQ is bound by cert-plus.js */
})();

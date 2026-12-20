/* ============================================================================
 * TCC GOLD THEME — live behaviour
 *
 *   1. Live students-trained counter (GET/POST /api/student-count)
 *   2. Hero constellation parallax + reduced-motion guard
 *   3. Homepage course card filter, search, show-all + pointer spotlight
 *   4. Footer live count / accessible status updates
 *
 * Progressive enhancement: every page is complete without this file.
 * --------------------------------------------------------------------------*/
(function () {
  'use strict';

  if (window.tccGoldTheme) return;

  var doc = document;
  var root = doc.documentElement;
  var reduceMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function reduced() { return !!reduceMQ.matches || root.classList.contains('force-reduced'); }
  function fmt(n) { return Math.round(Number(n) || 0).toLocaleString('en-US'); }

  /* ------------------------------------------------------------ 1. counter */

  var counter = (function () {
    var els = [];
    var base = 12386;
    var current = base;
    var status = doc.querySelector('[data-tcc-count-status]');
    var pollTimer = null;
    var started = false;

    function collect() {
      els = Array.prototype.slice.call(doc.querySelectorAll('[data-tcc-student-count]'));
      if (els.length) {
        var b = Number(els[0].getAttribute('data-base'));
        if (isFinite(b) && b > 0) base = b;
      }
      current = base;
      status = doc.querySelector('[data-tcc-count-status]');
    }

    function paint(value, tick) {
      current = value;
      els.forEach(function (el) {
        el.textContent = fmt(value);
        el.setAttribute('data-value', String(value));
        if (tick && !reduced()) {
          el.classList.remove('is-ticking');
          void el.offsetWidth;
          el.classList.add('is-ticking');
          window.setTimeout(function () { el.classList.remove('is-ticking'); }, 1600);
          var card = el.closest('[data-tcc-count-card]');
          if (card) {
            card.classList.remove('is-ticking');
            void card.offsetWidth;
            card.classList.add('is-ticking');
            window.setTimeout(function () { card.classList.remove('is-ticking'); }, 1000);
          }
        }
      });
      if (status) {
        status.textContent = fmt(value) + ' students trained and counting.';
      }
    }

    function animateTo(target, tick) {
      target = Math.max(base, Math.round(Number(target) || base));
      var from = current;
      if (target === from) { paint(target, false); return; }
      if (reduced() || Math.abs(target - from) > 50) { paint(target, tick); return; }
      var start = null;
      var dur = 1100;
      function frame(ts) {
        if (!start) start = ts;
        var p = Math.min(1, (ts - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        var val = Math.round(from + (target - from) * eased);
        els.forEach(function (el) { el.textContent = fmt(val); });
        if (p < 1) {
          window.requestAnimationFrame(frame);
        } else {
          paint(target, tick);
        }
      }
      window.requestAnimationFrame(frame);
    }

    function request(method) {
      return fetch('/api/student-count', {
        method: method,
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { 'Accept': 'application/json' }
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      });
    }

    function start() {
      if (started) return;
      collect();
      if (!els.length) return;
      started = true;
      paint(base, false);
      // Each new browser session hits POST. The server dedupes per session
      // cookie (and ignores crawlers), then returns the shared live total.
      request('POST').then(function (data) {
        var count = Number(data && data.count);
        if (!isFinite(count) || count < base) count = base;
        animateTo(count, !!(data && (data.incremented || count !== base)));
        schedulePoll();
      }).catch(function () {
        request('GET').then(function (data) {
          var count = Number(data && data.count);
          if (isFinite(count) && count >= base) animateTo(count, count > base);
          schedulePoll();
        }).catch(function () { /* static preview: keep baked-in 12,386 */ });
      });
    }

    function schedulePoll() {
      if (pollTimer) window.clearInterval(pollTimer);
      pollTimer = window.setInterval(function () {
        if (doc.hidden) return;
        request('GET').then(function (data) {
          var count = Number(data && data.count);
          if (isFinite(count) && count > current) animateTo(count, true);
        }).catch(function () {});
      }, 45000);
    }

    return { start: start, refresh: function () { started = false; start(); } };
  })();

  /* ------------------------------------------------------------ 2. hero fx */

  function initHero() {
    var hero = doc.querySelector('.tcc-gold-hero');
    if (!hero) return;
    var media = hero.querySelector('.tcc-gold-hero-media');
    if (!media) return;

    var raf = 0, lastEvt = null;
    function onMove(e) {
      if (reduced()) return;
      lastEvt = e;
      if (raf) return;
      raf = window.requestAnimationFrame(function () {
        raf = 0;
        if (!lastEvt) return;
        var r = hero.getBoundingClientRect();
        var mx = ((lastEvt.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
        var my = ((lastEvt.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
        media.style.setProperty('--hero-mx', mx.toFixed(3));
        media.style.setProperty('--hero-my', my.toFixed(3));
      });
    }
    function onLeave() {
      media.style.setProperty('--hero-mx', '0');
      media.style.setProperty('--hero-my', '0');
    }
    if (!reduced()) {
      hero.addEventListener('pointermove', onMove, { passive: true });
      hero.addEventListener('pointerleave', onLeave, { passive: true });
      hero.addEventListener('pointercancel', onLeave, { passive: true });
    }

    // Soft scroll parallax on the background while the hero is on screen.
    var scroller = doc.querySelector('.main-scroll');
    var ticking = false;
    function onScroll() {
      if (reduced() || ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        var top = scroller ? scroller.scrollTop : (window.scrollY || 0);
        if (top < 0 || top > hero.offsetHeight * 1.2) return;
        hero.style.setProperty('--hero-scroll', Math.min(1, top / Math.max(1, hero.offsetHeight)).toFixed(3));
        media.style.transform = 'translate3d(0,' + (top * 0.08).toFixed(1) + 'px,0)';
      });
    }
    if (!reduced()) {
      var target = scroller || window;
      target.addEventListener('scroll', onScroll, { passive: true });
    }
  }

  /* ---------------------------------------------------------- 3. courses */

  function initCourses() {
    var grid = doc.querySelector('[data-tcc-course-grid]');
    if (!grid) return;
    var cards = Array.prototype.slice.call(grid.querySelectorAll('[data-course-card]'));
    if (!cards.length) return;

    var searchInput = doc.querySelector('[data-tcc-course-search]');
    var levelBtns = Array.prototype.slice.call(doc.querySelectorAll('[data-tcc-course-level]'));
    var domainBtns = Array.prototype.slice.call(doc.querySelectorAll('[data-tcc-course-domain]'));
    var countEl = doc.querySelector('[data-tcc-course-count]');
    var visibleEl = doc.querySelector('[data-tcc-course-visible]');
    var emptyEl = doc.querySelector('[data-tcc-course-empty]');
    var clearBtn = doc.querySelector('[data-tcc-course-clear]');
    var moreBtn = doc.querySelector('[data-tcc-course-more]');
    var total = cards.length;
    var COLLAPSED = 12;
    var state = { level: 'all', domain: 'all', q: '', expanded: false };

    cards.forEach(function (card, i) { card.setAttribute('data-card-index', String(i)); });

    function matches(card) {
      if (state.level !== 'all' && card.getAttribute('data-level') !== state.level) return false;
      if (state.domain !== 'all' && card.getAttribute('data-domain') !== state.domain) return false;
      if (state.q) {
        var hay = card.getAttribute('data-search') || '';
        var terms = state.q.toLowerCase().split(/\s+/).filter(Boolean);
        for (var i = 0; i < terms.length; i++) {
          if (hay.indexOf(terms[i]) === -1) return false;
        }
      }
      return true;
    }

    function filtered() {
      return state.level !== 'all' || state.domain !== 'all' || !!state.q;
    }

    function render() {
      var matched = [];
      cards.forEach(function (card) {
        if (matches(card)) matched.push(card);
      });
      var cutoff = (!filtered() && !state.expanded) ? COLLAPSED : matched.length;
      cards.forEach(function (card) { card.hidden = true; });
      matched.forEach(function (card, i) {
        card.hidden = i >= cutoff;
      });

      if (visibleEl) visibleEl.textContent = String(Math.min(cutoff, matched.length));
      if (countEl) {
        var full = countEl.innerHTML;
        // Rebuild cleanly so screen readers only read the live result once.
        var label = matched.length === 0
          ? 'No matching credentials'
          : filtered()
            ? matched.length + (matched.length === 1 ? ' matching credential' : ' matching credentials')
            : Math.min(cutoff, matched.length) + ' of ' + total + ' published credentials';
        countEl.textContent = label;
        if (!filtered() && state.expanded && matched.length === total) {
          countEl.textContent = 'All ' + total + ' published credentials';
        }
      }
      if (emptyEl) emptyEl.hidden = matched.length !== 0;

      if (moreBtn) {
        var hasMore = !filtered() && !state.expanded && total > COLLAPSED;
        moreBtn.hidden = !hasMore;
        if (hasMore) moreBtn.textContent = 'Show all ' + total + ' credentials';
      }
      if (clearBtn) clearBtn.hidden = !filtered();

      levelBtns.forEach(function (b) {
        var on = b.getAttribute('data-tcc-course-level') === state.level;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      domainBtns.forEach(function (b) {
        var on = b.getAttribute('data-tcc-course-domain') === state.domain;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }

    levelBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.level = btn.getAttribute('data-tcc-course-level') || 'all';
        state.expanded = false;
        render();
      });
    });
    domainBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.domain = btn.getAttribute('data-tcc-course-domain') || 'all';
        state.expanded = false;
        render();
      });
    });
    if (searchInput) {
      var t = 0;
      searchInput.addEventListener('input', function () {
        window.clearTimeout(t);
        t = window.setTimeout(function () {
          state.q = searchInput.value.trim();
          state.expanded = false;
          render();
        }, 70);
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        state.level = 'all'; state.domain = 'all'; state.q = ''; state.expanded = false;
        if (searchInput) searchInput.value = '';
        render();
      });
    }
    if (moreBtn) {
      moreBtn.addEventListener('click', function () {
        state.expanded = true;
        render();
      });
    }

    // Pointer-follow spotlight on each card (GPU-light, single rAF per move).
    if (!reduced() && window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      cards.forEach(function (card) {
        var raf = 0, mx = 50, my = 50;
        card.addEventListener('pointermove', function (e) {
          var r = card.getBoundingClientRect();
          mx = ((e.clientX - r.left) / r.width) * 100;
          my = ((e.clientY - r.top) / r.height) * 100;
          if (raf) return;
          raf = window.requestAnimationFrame(function () {
            raf = 0;
            card.style.setProperty('--mx', mx.toFixed(1) + '%');
            card.style.setProperty('--my', my.toFixed(1) + '%');
          });
        }, { passive: true });
      });
    }

    render();
  }

  /* ------------------------------------------------------------- 4. boot */

  function boot() {
    counter.start();
    initHero();
    initCourses();
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }

  window.tccGoldTheme = {
    getCount: function () { return counter; },
    refreshCounter: function () { counter.refresh(); }
  };
})();

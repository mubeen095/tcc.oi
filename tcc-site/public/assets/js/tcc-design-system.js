/* ============================================================================
 * TCC Design System v1 — live behaviour
 *
 * Progressive enhancement for the additive design-system layer:
 *   1. builds the connected-dot journey rail from the page's real sections
 *      (works with both window scroll and the app shell's .main-scroll);
 *   2. reveals sections as they enter the viewport (skipped for reduced motion);
 *   3. marks sections with data-journey-step so deep links and QA can target
 *      them directly.
 *
 * No dependencies. Safe on every page: pages with fewer than three meaningful
 * sections get no rail and no reveal. Exposes window.tccDesignSystem.
 * ==========================================================================*/
(function () {
  'use strict';

  if (window.tccDesignSystem) return;

  var doc = document;
  var root = doc.documentElement;
  var mq = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false, addEventListener: null, addListener: null };

  var MAX_STOPS = 10;
  var MIN_STOPS = 3;
  var EXISTING_MOTION_SELECTOR = '.reveal, [data-aos], .assess-reveal-pending, .tcc-pj-reveal-pending, [data-tcc-no-motion]';
  var motionObserver = null;
  var mutationObserver = null;
  var refreshTimer = null;
  var suppressMutation = false;
  var pendingMotion = [];

  function reduced() {
    return !!mq.matches || root.classList.contains('force-reduced');
  }

  function pageExcludesMotion() {
    if (root.hasAttribute('data-tcc-no-motion') || doc.body.hasAttribute('data-tcc-no-motion')) return true;
    if (doc.body.classList.contains('tcc-ds-no-journey')) return false;
    return !!doc.querySelector('.assessment-page, .pj-content, [data-tcc-no-motion]');
  }

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  /* ---------------------------------------------------------------- scroller */

  function findScroller() {
    var candidates = doc.querySelectorAll('.main-scroll');
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      var cs = window.getComputedStyle(el);
      if (
        (cs.overflowY === 'auto' || cs.overflowY === 'scroll') &&
        el.scrollHeight > el.clientHeight + 40
      ) {
        return el;
      }
    }
    return null;
  }

  /* ---------------------------------------------------------------- sections */

  function sectionScope(scroller) {
    if (scroller && scroller.tagName === 'MAIN') return scroller;
    var main = doc.querySelector('main');
    if (main && (!scroller || scroller.contains(main) || doc.body.contains(main))) return main;
    return scroller || doc.body;
  }

  function headingText(sec) {
    if (sec.hasAttribute('data-journey-label')) {
      return sec.getAttribute('data-journey-label') || '';
    }
    var candidates = sec.querySelectorAll('h2, h1, h3, .section-title, .cp-h2');
    for (var i = 0; i < candidates.length; i++) {
      var h = candidates[i];
      if (h.closest('.visually-hidden, .sr-only, [hidden]')) continue;
      var text = (h.textContent || '').replace(/\s+/g, ' ').trim();
      if (text) return text;
    }
    return '';
  }

  function shortLabel(raw, fallback) {
    var text = (raw || '').replace(/\s+/g, ' ').trim();
    if (!text) return fallback || 'Section';
    if (text.length <= 26) return text;
    var cut = text.slice(0, 26);
    var lastSpace = cut.lastIndexOf(' ');
    if (lastSpace > 12) cut = cut.slice(0, lastSpace);
    return cut.replace(/[\s,.;:–—&-]+$/, '') + '…';
  }

  function collectSections(scroller) {
    var scope = sectionScope(scroller);
    var explicit = [];
    var auto = [];
    var nodes = scope.querySelectorAll('section');

    for (var i = 0; i < nodes.length; i++) {
      var sec = nodes[i];
      if (sec.closest('footer, .footer, aside, nav, .sidebar, .tcc-site-sidebar, .bottom-nav, .tcc-site-bottom-nav, .modal, .drawer, .offcanvas, .rmg-drawer, .tcc-journey')) {
        continue;
      }
      // Ignore sections nested inside another section in scope.
      var parentSection = sec.parentElement ? sec.parentElement.closest('section') : null;
      if (parentSection && scope.contains(parentSection)) continue;
      if (sec.hasAttribute('data-tcc-no-journey') || sec.hidden) continue;
      var rect = sec.getBoundingClientRect();
      if (rect.height < 100) continue;

      if (sec.hasAttribute('data-journey-step')) {
        explicit.push({ el: sec, rawLabel: headingText(sec) || sec.getAttribute('data-journey-label') || '' });
        continue;
      }

      var heading = headingText(sec);
      if (!heading) continue;
      auto.push({ el: sec, rawLabel: heading });
    }

    var items = explicit.length >= MIN_STOPS ? explicit : auto;
    if (items.length > MAX_STOPS) {
      var first = items[0];
      var last = items[items.length - 1];
      var inner = items.slice(1, -1);
      var picked = [first];
      var slots = MAX_STOPS - 2;
      for (var k = 0; k < slots; k++) {
        var at = Math.round(((k + 0.5) * inner.length) / slots - 0.5);
        at = clamp(at, 0, inner.length - 1);
        var candidate = inner[at];
        if (picked.indexOf(candidate) === -1) picked.push(candidate);
      }
      if (picked.indexOf(last) === -1) picked.push(last);
      picked.sort(function (a, b) {
        return items.indexOf(a) - items.indexOf(b);
      });
      items = picked;
    }

    items.forEach(function (item, index) {
      item.index = index;
      item.label = shortLabel(item.rawLabel, 'Section ' + (index + 1));
      item.el.setAttribute('data-journey-step', String(index + 1));
      if (!item.el.hasAttribute('data-journey-label')) {
        item.el.setAttribute('data-journey-label', item.label);
      }
    });
    return items;
  }

  /* ---------------------------------------------------------------- journey */

  function createJourney(items, scroller) {
    var nav = doc.createElement('nav');
    nav.className = 'tcc-journey';
    nav.setAttribute('data-tcc-journey', '');
    nav.setAttribute('aria-label', 'On this page');

    var inner = doc.createElement('div');
    inner.className = 'tcc-journey-inner';

    var track = doc.createElement('span');
    track.className = 'tcc-journey-track';
    track.setAttribute('aria-hidden', 'true');
    var fill = doc.createElement('span');
    fill.className = 'tcc-journey-fill';
    track.appendChild(fill);

    var list = doc.createElement('ol');
    list.className = 'tcc-journey-list';

    var buttons = items.map(function (item, index) {
      var li = doc.createElement('li');
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'tcc-journey-dot';
      btn.setAttribute('data-tcc-journey-target', String(item.index));
      btn.setAttribute('aria-label', 'Jump to ' + item.label);
      btn.setAttribute('aria-current', 'false');

      var mark = doc.createElement('span');
      mark.className = 'tcc-journey-mark';
      mark.setAttribute('aria-hidden', 'true');

      var label = doc.createElement('span');
      label.className = 'tcc-journey-label';
      label.setAttribute('aria-hidden', 'true');
      label.textContent = item.label;

      btn.appendChild(mark);
      btn.appendChild(label);
      btn.addEventListener('click', function () {
        goTo(item);
      });

      li.appendChild(btn);
      list.appendChild(li);
      return btn;
    });

    inner.appendChild(track);
    inner.appendChild(list);
    nav.appendChild(inner);

    doc.body.appendChild(nav);

    // Wait one frame so the opacity transition runs from 0 → 1.
    if (window.requestAnimationFrame) {
      window.requestAnimationFrame(function () {
        nav.classList.add('is-ready');
      });
    } else {
      nav.classList.add('is-ready');
    }

    var win = window;

    function scrollTop() {
      if (scroller) return scroller.scrollTop;
      return win.pageYOffset || root.scrollTop || doc.body.scrollTop || 0;
    }

    function viewportHeight() {
      return scroller ? scroller.clientHeight : win.innerHeight || root.clientHeight;
    }

    function absTop(el) {
      if (scroller) {
        return el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
      }
      return el.getBoundingClientRect().top + (win.pageYOffset || root.scrollTop || 0);
    }

    function goTo(item) {
      // 'instant' overrides any CSS scroll-behavior: smooth on the page when
      // reduced motion is requested; 'smooth' is the default journey motion.
      var behavior = reduced() ? 'instant' : 'smooth';
      var target = Math.max(0, absTop(item.el) - 16);
      if (scroller) {
        scroller.scrollTo({ top: target, behavior: behavior });
      } else {
        win.scrollTo({ top: target, behavior: behavior });
      }
      setActive(item.index, true);
    }

    var activeIndex = -1;

    function setActive(index, immediate) {
      if (index === activeIndex && !immediate) return;
      activeIndex = index;
      for (var i = 0; i < buttons.length; i++) {
        var on = i === index;
        buttons[i].classList.toggle('is-active', on);
        buttons[i].classList.toggle('is-passed', i < index);
        buttons[i].setAttribute('aria-current', on ? 'step' : 'false');
      }
    }

    var ticking = false;
    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      var run = function () {
        ticking = false;
        update();
      };
      if (window.requestAnimationFrame) window.requestAnimationFrame(run);
      else run();
    }

    function update() {
      var vh = viewportHeight();
      var st = scrollTop();
      var focusLine = (scroller ? scroller.getBoundingClientRect().top : 0) + vh * 0.42;

      // Read pass
      var tops = [];
      for (var i = 0; i < items.length; i++) {
        tops.push(items[i].el.getBoundingClientRect().top);
      }
      var scrollHeight = scroller
        ? scroller.scrollHeight
        : Math.max(doc.body.scrollHeight, root.scrollHeight);
      var atBottom = st + vh >= scrollHeight - 12;

      // Decide active section
      var next = 0;
      for (var j = 0; j < tops.length; j++) {
        if (tops[j] <= focusLine) next = j;
        else break;
      }
      if (atBottom) next = items.length - 1;

      // Progress from first section top to last section top.
      var firstAbs = absTop(items[0].el);
      var lastAbs = absTop(items[items.length - 1].el);
      var pos = st + vh * 0.42;
      var p = lastAbs > firstAbs ? clamp((pos - firstAbs) / (lastAbs - firstAbs), 0, 1) : 0;
      if (atBottom && lastAbs > firstAbs) p = 1;

      // Write pass
      setActive(next, false);
      nav.style.setProperty('--tcc-journey-p', p.toFixed(4));
    }

    var scrollerTarget = scroller || win;
    scrollerTarget.addEventListener('scroll', requestUpdate, { passive: true });
    if (scroller) win.addEventListener('scroll', requestUpdate, { passive: true });
    win.addEventListener('resize', requestUpdate);
    win.addEventListener('orientationchange', requestUpdate);
    win.addEventListener('load', requestUpdate);

    update();

    return {
      nav: nav,
      update: update,
      destroy: function () {
        scrollerTarget.removeEventListener('scroll', requestUpdate);
        if (scroller) win.removeEventListener('scroll', requestUpdate);
        win.removeEventListener('resize', requestUpdate);
        win.removeEventListener('orientationchange', requestUpdate);
        win.removeEventListener('load', requestUpdate);
        if (nav.parentNode) nav.parentNode.removeChild(nav);
      }
    };
  }

  /* ---------------------------------------------------------------- reveal */

  function ownsMotion(el) {
    if (!el || el === root || el === doc.body) return false;
    if (el.classList && (el.classList.contains('tcc-ds-reveal-pending') || el.classList.contains('tcc-ds-reveal-in'))) return true;
    if (el.closest && el.closest(EXISTING_MOTION_SELECTOR)) return true;
    if (el.matches && el.matches(EXISTING_MOTION_SELECTOR)) return true;
    return false;
  }

  function alreadyRevealed(el) {
    return !!(el && el.classList && el.classList.contains('tcc-ds-reveal-in'));
  }

  function markReveal(el) {
    if (!el || !el.classList) return;
    el.classList.remove('tcc-ds-reveal-pending');
    el.classList.add('tcc-ds-reveal-in');
    if (motionObserver) motionObserver.unobserve(el);
  }

  function revealAll() {
    pendingMotion.forEach(function (el) { markReveal(el); });
    pendingMotion = [];
  }

  function setupReveal(items, scroller) {
    if (pageExcludesMotion() || reduced() || !('IntersectionObserver' in window)) return null;

    var vh = window.innerHeight || root.clientHeight;
    var rootTop = scroller ? scroller.getBoundingClientRect().top : 0;

    motionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting && entry.intersectionRatio < 0.04) return;
          markReveal(entry.target);
          pendingMotion = pendingMotion.filter(function (el) { return el !== entry.target; });
        });
      },
      {
        root: scroller || null,
        rootMargin: '0px 0px -6% 0px',
        threshold: [0, 0.04]
      }
    );

    items.forEach(function (item, index) {
      if (index === 0) return;
      var el = item.el;
      if (!el || alreadyRevealed(el) || ownsMotion(el)) return;
      var r = el.getBoundingClientRect();
      var inView = r.top < rootTop + vh * 0.92 && r.bottom > rootTop;
      if (inView) return;
      el.classList.add('tcc-ds-reveal-pending');
      pendingMotion.push(el);
      motionObserver.observe(el);
    });

    return motionObserver;
  }

  /* ---------------------------------------------------------------- init */

  var journey = null;

  function hasMeaningfulMotion(items) {
    if (!items || items.length < MIN_STOPS) return false;
    var vh = window.innerHeight || root.clientHeight;
    var scroller = findScroller();
    var scrollHeight = scroller
      ? scroller.scrollHeight
      : Math.max(doc.body.scrollHeight, root.scrollHeight);
    return scrollHeight >= vh * 1.25;
  }

  function initMotion() {
    if (pageExcludesMotion()) return;
    var scroller = findScroller();
    var items = collectSections(scroller);
    if (!hasMeaningfulMotion(items)) return;
    root.classList.add('tcc-ds-ready');
    if (!(root.hasAttribute('data-tcc-no-journey') || doc.body.hasAttribute('data-tcc-no-journey') || doc.body.classList.contains('tcc-ds-no-journey'))) {
      journey = createJourney(items, scroller);
    }
    setupReveal(items, scroller);
  }

  function init() {
    if (root.hasAttribute('data-tcc-no-journey') || doc.body.hasAttribute('data-tcc-no-journey')) return;

    initMotion();
    bindMotionListeners();

    if (mq.addEventListener) {
      mq.addEventListener('change', onMotionChange);
    } else if (mq.addListener) {
      mq.addListener(onMotionChange);
    }
  }

  function bindMotionListeners() {
    doc.addEventListener('focusin', function (event) {
      if (reduced()) return;
      var target = event && event.target;
      if (!target || !target.closest) return;
      var pending = target.closest('.tcc-ds-reveal-pending');
      if (pending) markReveal(pending);
    });

    if (!('MutationObserver' in window) || mutationObserver) return;
    mutationObserver = new MutationObserver(function (mutations) {
      if (suppressMutation || reduced() || pageExcludesMotion()) return;
      var needsRefresh = false;
      for (var i = 0; i < mutations.length; i++) {
        var m = mutations[i];
        if (!m || (m.type !== 'childList' && m.type !== 'attributes')) continue;
        var target = m.target;
        if (target && target.closest && target.closest('.tcc-journey')) continue;
        if (m.type === 'childList') {
          if ((m.addedNodes && m.addedNodes.length) || (m.removedNodes && m.removedNodes.length)) {
            needsRefresh = true;
            break;
          }
        } else if (m.type === 'attributes') {
          var el = m.target;
          if (el && el.nodeType === 1 && (el.matches('section,[data-journey-step],[data-journey-label]') || (el.querySelector && el.querySelector('section,[data-journey-step]')))) {
            needsRefresh = true;
            break;
          }
        }
      }
      if (!needsRefresh) return;
      if (refreshTimer) window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(function () {
        refreshTimer = null;
        refresh();
      }, 120);
    });
    mutationObserver.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-journey-step', 'data-journey-label', 'hidden'] });
  }

  function onMotionChange() {
    if (reduced()) {
      revealAll();
      if (journey) { journey.destroy(); journey = null; }
      return;
    }
    refresh();
  }

  function refresh() {
    suppressMutation = true;
    try {
      if (journey) { journey.destroy(); journey = null; }
      if (motionObserver) { motionObserver.disconnect(); motionObserver = null; }
      pendingMotion = [];
      // Keep existing revealed state; only (re)observe sections not yet revealed.
      var scroller = findScroller();
      var items = collectSections(scroller);
      if (pageExcludesMotion() || !hasMeaningfulMotion(items)) {
        return;
      }
      if (!reduced()) {
        root.classList.add('tcc-ds-ready');
        if (!(root.hasAttribute('data-tcc-no-journey') || doc.body.hasAttribute('data-tcc-no-journey') || doc.body.classList.contains('tcc-ds-no-journey'))) {
          journey = createJourney(items, scroller);
        }
        setupReveal(items, scroller);
      }
    } finally {
      suppressMutation = false;
    }
  }

  window.tccDesignSystem = {
    version: '1.0.0',
    reduced: reduced,
    refresh: refresh
  };

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* ==========================================================================
   TCC CERT+ home interactions — header, catalog directory, carousels, counters,
   honeycomb wave, globe. No dependencies.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var desktop = function () { return window.matchMedia('(min-width: 992px)').matches; };

  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function formatNumber(value, decimals) {
    var fixed = Number(value).toFixed(decimals || 0);
    var parts = fixed.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  }

  /* ------------------------------------------------------------------ header */
  var header = $('#siteHeader');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('sticky', window.scrollY > 60);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    var searchToggle = $('.search-toggle', header);
    var searchPanel = $('#searchPanel');
    var searchInput = $('#siteSearch');
    var searchClose = $('.search-close', header);

    function closeSearch() {
      header.classList.remove('search-open');
      if (searchToggle) searchToggle.setAttribute('aria-expanded', 'false');
    }
    if (searchToggle && searchPanel) {
      searchToggle.addEventListener('click', function () {
        var open = header.classList.toggle('search-open');
        searchToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open && searchInput) setTimeout(function () { searchInput.focus(); }, 60);
      });
    }
    if (searchClose) searchClose.addEventListener('click', closeSearch);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeSearch();
    });
    document.addEventListener('click', function (e) {
      if (!header.classList.contains('search-open')) return;
      if (!header.contains(e.target)) closeSearch();
    });
  }

  /* --------------------------------------------------------------- mobile nav */
  var menu = $('#mobileMenu');
  var openMenu = $('.menu-btn');
  var closeMenu = $('.mobile-close');

  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    if (openMenu) openMenu.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      var first = menu.querySelector('a, button');
      if (first) setTimeout(function () { first.focus(); }, 180);
    }
  }
  if (openMenu) openMenu.addEventListener('click', function () { setMenu(true); });
  if (closeMenu) closeMenu.addEventListener('click', function () { setMenu(false); });
  $$('.m-group', menu).forEach(function (btn) {
    btn.addEventListener('click', function () {
      var sub = document.getElementById(btn.getAttribute('aria-controls'));
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
      if (sub) sub.classList.toggle('open', !open);
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu && menu.classList.contains('open')) setMenu(false);
  });

  /* ------------------------------------------------------------------- year */
  var year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* --------------------------------------------------------------- newsletter */
  $$('.newsletter-form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = form.querySelector('input[type="email"]');
      var note = form.parentNode.querySelector('.newsletter-note');
      if (!input || !note) return;
      var email = input.value.trim();
      var ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
      note.classList.remove('ok', 'err');
      if (!ok) {
        note.textContent = 'Please enter a valid email address.';
        note.classList.add('err');
        input.focus();
        return;
      }
      note.textContent = 'You are on the list. First brief arrives next week.';
      note.classList.add('ok');
      form.reset();
    });
  });

  /* --------------------------------------------------------------- honeycomb */
  (function honeycombWave() {
    var hive = $('.honeycomb');
    if (!hive) return;
    var hexes = $$('.hex.named', hive);
    if (!hexes.length) return;
    hexes.forEach(function (hex) {
      var row = hex.closest('.hive-row');
      var rowIndex = row ? Array.prototype.indexOf.call(hive.children, row) : 0;
      hex.dataset.row = String(rowIndex);
    });
    if (reduceMotion) return;

    var running = false;
    var rafId = 0;
    var speed = 2.8;
    var amp = 2;
    var rowOffset = 0.6;

    function frame(now) {
      if (!running) return;
      var t = now / 1000;
      for (var i = 0; i < hexes.length; i++) {
        var hex = hexes[i];
        var phase = t * speed - Number(hex.dataset.row || 0) * rowOffset - (i % 8) * 0.22;
        var wave = Math.sin(phase);
        hex.style.setProperty('--wave-y', (wave * amp).toFixed(2) + 'px');
        hex.style.setProperty('--wave-o', (0.72 + 0.28 * (0.5 + wave * 0.5)).toFixed(3));
      }
      rafId = requestAnimationFrame(frame);
    }

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !running) {
            running = true;
            rafId = requestAnimationFrame(frame);
          } else if (!entry.isIntersecting && running) {
            running = false;
            cancelAnimationFrame(rafId);
          }
        });
      }, { threshold: 0.01 });
      io.observe(hive);
    } else {
      running = true;
      rafId = requestAnimationFrame(frame);
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(rafId);
      } else if (hive.getBoundingClientRect().top < window.innerHeight && hive.getBoundingClientRect().bottom > 0) {
        running = true;
        rafId = requestAnimationFrame(frame);
      }
    });
  })();

  /* ---------------------------------------------------------------- counters */
  (function counters() {
    var nodes = $$('[data-count]');
    if (!nodes.length) return;

    function run(el) {
      if (el.dataset.done === '1') return;
      el.dataset.done = '1';
      var target = parseFloat(el.dataset.count);
      var decimals = parseInt(el.dataset.decimals || '0', 10);
      var suffix = el.dataset.suffix || '';
      var prefix = el.dataset.prefix || '';
      var duration = 3000;
      var delay = 500;
      var start = null;

      function tick(now) {
        if (start === null) start = now;
        var progress = clamp((now - start) / duration, 0, 1);
        var value = target * easeOutCubic(progress);
        el.textContent = prefix + formatNumber(value, decimals) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      }
      setTimeout(function () { requestAnimationFrame(tick); }, delay);
    }

    if (reduceMotion || !('IntersectionObserver' in window)) {
      nodes.forEach(function (el) {
        var decimals = parseInt(el.dataset.decimals || '0', 10);
        el.textContent = (el.dataset.prefix || '') + formatNumber(parseFloat(el.dataset.count), decimals) + (el.dataset.suffix || '');
      });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          run(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    nodes.forEach(function (el) { io.observe(el); });
  })();

  /* --------------------------------------------------------- catalog directory */
  (function catalog() {
    var grid = $('[data-cp-grid]');
    if (!grid) return;

    var cards = $$('[data-cp-card]', grid);
    var search = $('[data-cp-search]');
    var filters = $$('[data-cp-filter]');
    var countEl = $('[data-cp-count]');
    var empty = $('[data-cp-empty]');
    var more = $('[data-cp-more]');
    var activeDomain = 'all';
    var step = 9;
    var limit = step;
    var matched = [];

    function matches(card) {
      var q = search ? search.value.trim().toLowerCase() : '';
      var hay = ((card.getAttribute('data-name') || '') + ' ' +
        (card.getAttribute('data-domain') || '') + ' ' +
        (card.getAttribute('data-level') || '')).toLowerCase().replace(/-/g, ' ');
      var domains = (card.getAttribute('data-domain') || '').split(/\s+/);
      return (activeDomain === 'all' || domains.indexOf(activeDomain) !== -1) &&
        (!q || hay.indexOf(q) !== -1);
    }

    function apply(reset) {
      if (reset) limit = step;
      matched = [];
      cards.forEach(function (card) {
        if (matches(card)) {
          matched.push(card);
        } else {
          card.classList.add('is-hidden');
        }
      });
      matched.forEach(function (card, i) {
        card.classList.toggle('is-hidden', i >= limit);
      });
      if (countEl) countEl.textContent = matched.length + (matched.length === 1 ? ' role track' : ' role tracks');
      if (empty) empty.style.display = matched.length ? 'none' : 'block';
      if (more) {
        var left = Math.max(0, matched.length - limit);
        more.style.display = left ? '' : 'none';
        var next = Math.min(step, left);
        more.textContent = left ? 'Show ' + next + ' more certification' + (next === 1 ? '' : 's') : 'Show more certifications';
      }
    }

    filters.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeDomain = btn.getAttribute('data-cp-filter');
        filters.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('on', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        apply(true);
      });
    });

    if (search) search.addEventListener('input', function () { apply(true); });
    if (more) more.addEventListener('click', function () { limit += step; apply(false); });

    apply(true);
  })();

  /* ---------------------------------------------------------------- carousels */
  function initCarousel(root, options) {
    var track = $('[data-track]', root);
    if (!track) return null;
    var slides = $$('.resource-slide', track);
    var prev = $('[data-dir="prev"]', root);
    var next = $('[data-dir="next"]', root);
    var dotsWrap = $('[data-dots]', root);
    var index = 0;

    function maxIndex() { return Math.max(0, slides.length - 1); }

    function update() {
      track.style.transform = 'translateX(' + (-index * 100) + '%)';
      if (dotsWrap) {
        $$('.resource-dot', dotsWrap).forEach(function (dot, i) {
          dot.classList.toggle('on', i === index);
          dot.setAttribute('aria-current', i === index ? 'true' : 'false');
        });
      }
      if (prev) prev.disabled = index === 0;
      if (next) next.disabled = index === maxIndex();
    }

    function go(to) {
      index = clamp(to, 0, maxIndex());
      update();
    }

    if (dotsWrap && slides.length > 1) {
      dotsWrap.innerHTML = slides.map(function (_, i) {
        return '<button class="resource-dot' + (i === 0 ? ' on' : '') + '" type="button" aria-label="Go to slide ' + (i + 1) + '" aria-current="' + (i === 0 ? 'true' : 'false') + '"></button>';
      }).join('');
      $$('.resource-dot', dotsWrap).forEach(function (dot, i) {
        dot.addEventListener('click', function () { go(i); });
      });
    }
    if (prev) prev.addEventListener('click', function () { go(index - 1); });
    if (next) next.addEventListener('click', function () { go(index + 1); });

    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
    });

    update();
    return { go: go, next: function () { go(index + 1); }, prev: function () { go(index - 1); }, get index() { return index; } };
  }

  var carousels = new Map();
  $$('[data-carousel]').forEach(function (root) {
    var instance = initCarousel(root);
    if (instance) carousels.set(root, instance);
  });

  /* ------------------------------------------------------------ resource tabs */
  (function resourceTabs() {
    var tabs = $$('[data-resource-tab]');
    var desc = $('#enterprise-use-description');
    if (!tabs.length) return;

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var name = tab.dataset.resourceTab;
        tabs.forEach(function (t) {
          var on = t === tab;
          t.classList.toggle('on', on);
          t.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        $$('[data-resource-pane]').forEach(function (pane) {
          pane.classList.toggle('on', pane.dataset.resourcePane === name);
        });
        var pane = $('[data-resource-pane="' + name + '"]');
        if (pane) {
          var root = $('[data-carousel]', pane);
          var instance = root && carousels.get(root);
          if (instance && instance.index > 0) instance.go(0);
        }
        if (desc) {
          var d = tab.dataset.desc;
          if (d) desc.textContent = d;
        }
      });
    });
  })();

  /* -------------------------------------------------------------- testi tabs */
  (function testimonials() {
    var tabs = $$('[data-testi-tab]');
    var groups = $$('[data-testi-group]');
    if (!tabs.length) return;

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var name = tab.dataset.testiTab;
        tabs.forEach(function (t) {
          var on = t === tab;
          t.classList.toggle('on', on);
          t.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        groups.forEach(function (group) {
          group.classList.toggle('on', group.dataset.testiGroup === name);
        });
      });
    });

    $$('[data-testi-scroller]').forEach(function (wrap) {
      var track = $('[data-testi-track]', wrap);
      if (!track) return;
      var prev = $('[data-testi-prev]', wrap);
      var next = $('[data-testi-next]', wrap);

      function step() {
        var card = $('.testi-card', track);
        return card ? card.getBoundingClientRect().width + 24 : 360;
      }
      function refresh() {
        var max = track.scrollWidth - track.clientWidth - 4;
        if (prev) prev.disabled = track.scrollLeft <= 4;
        if (next) next.disabled = track.scrollLeft >= max;
      }
      if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: reduceMotion ? 'auto' : 'smooth' }); });
      if (next) next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: reduceMotion ? 'auto' : 'smooth' }); });
      track.addEventListener('scroll', refresh, { passive: true });
      window.addEventListener('resize', refresh);
      refresh();
    });
  })();

  /* ------------------------------------------------------------------- events */
  (function events() {
    var track = $('#eventsTrack');
    if (!track) return;
    var prev = $('#eventsPrev');
    var next = $('#eventsNext');
    var step = function () {
      var card = $('.event-card', track);
      return card ? card.getBoundingClientRect().width + 24 : 380;
    };
    function refresh() {
      var max = track.scrollWidth - track.clientWidth - 4;
      if (prev) prev.disabled = track.scrollLeft <= 4;
      if (next) next.disabled = track.scrollLeft >= max;
    }
    if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: reduceMotion ? 'auto' : 'smooth' }); });
    if (next) next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: reduceMotion ? 'auto' : 'smooth' }); });
    track.addEventListener('scroll', refresh, { passive: true });
    window.addEventListener('resize', refresh);
    refresh();
  })();

  /* ------------------------------------------------------------------- globe */
  (function globe() {
    var canvas = $('#globeCanvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var wrap = canvas.parentNode;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var size = 560;
    var radius = 218;
    var points = [];
    var rotation = 0;
    var targetRotation = 0;
    var hoverBoost = 0;

    function resize() {
      size = Math.min(wrap.clientWidth, wrap.clientHeight) || 560;
      radius = size * 0.39;
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      canvas.style.width = size + 'px';
      canvas.style.height = size + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    var N = 100;
    var golden = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < N; i++) {
      var y = 1 - (i / (N - 1)) * 2;
      var r = Math.sqrt(1 - y * y);
      var theta = golden * i;
      points.push({ x: Math.cos(theta) * r, y: y, z: Math.sin(theta) * r, seed: (i % 7) / 7 });
    }

    function draw() {
      ctx.clearRect(0, 0, size, size);
      var cx = size / 2;
      var cy = size / 2;
      var tilt = -0.32;

      var glow = ctx.createRadialGradient(cx, cy, radius * 0.45, cx, cy, radius * 1.35);
      glow.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
      glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      for (var i = 0; i < points.length; i++) {
        var p = points[i];
        var x = p.x * Math.cos(rotation) - p.z * Math.sin(rotation);
        var z = p.x * Math.sin(rotation) + p.z * Math.cos(rotation);
        var y2 = p.y * Math.cos(tilt) - z * Math.sin(tilt);
        var z2 = p.y * Math.sin(tilt) + z * Math.cos(tilt);
        var scale = (z2 + 2) / 3;
        var px = cx + x * radius;
        var py = cy + y2 * radius;
        var alpha = 0.14 + scale * 0.6;
        var rad = 1.2 + scale * 2.4;
        ctx.beginPath();
        ctx.fillStyle = 'rgba(91, 124, 250,' + alpha.toFixed(3) + ')';
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
        if (scale > 0.86) {
          ctx.beginPath();
          ctx.fillStyle = 'rgba(255,229,150,' + (alpha * 0.5).toFixed(3) + ')';
          ctx.arc(px, py, rad * 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!reduceMotion) {
        hoverBoost *= 0.94;
        rotation += 0.0016 + hoverBoost;
        var diff = targetRotation - rotation;
        rotation += diff * 0.02;
      }
    }

    function loop() {
      draw();
      requestAnimationFrame(loop);
    }

    resize();
    window.addEventListener('resize', resize);
    if (reduceMotion) {
      rotation = 0.4;
      draw();
    } else {
      requestAnimationFrame(loop);
    }

    $$('.result-stat').forEach(function (stat, index) {
      stat.addEventListener('mouseenter', function () {
        hoverBoost = 0.012;
        targetRotation = rotation + (index + 1) * Math.PI * 0.4;
      });
      stat.addEventListener('mouseleave', function () {
        targetRotation = rotation;
      });
    });
  })();

  /* ------------------------------------------------------- escape closes navs */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu && menu.classList.contains('open')) setMenu(false);
  });

  /* Keep the demo honest in console: mark the gold theme. */
  document.documentElement.setAttribute('data-cert-plus', 'home');
})();
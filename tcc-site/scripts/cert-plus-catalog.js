/* TCC CERT+ catalogue: search, industry tiles, sort and pagination. */
(function () {
  var PAGE_SIZE = 12;
  var grid = document.getElementById('tccCatalogGrid');
  if (!grid) return;

  var cards = Array.prototype.slice.call(grid.querySelectorAll('.tcc-cred-card'));
  var search = document.getElementById('tccCatalogSearch');
  var count = document.getElementById('tccCatalogCount');
  var empty = document.getElementById('tccCatalogEmpty');
  var pagination = document.getElementById('tccPagination');
  var tiles = Array.prototype.slice.call(document.querySelectorAll('.tcc-tile'));
  var industrySelect = document.getElementById('tccIndustrySelect');
  var levelSelect = document.getElementById('tccLevelSelect');
  var sortSelect = document.getElementById('tccSortSelect');
  var reset = document.getElementById('tccCatalogReset');
  var chipsWrap = document.getElementById('tccCatalogChips');
  var rail = document.getElementById('tccIndustryTiles');
  var navButtons = Array.prototype.slice.call(document.querySelectorAll('.tcc-tile-nav'));

  var LEVELS = ['foundation', 'practitioner', 'strategist', 'executive'];
  var SORTS = ['industry', 'role-asc', 'role-desc'];
  var state = { q: '', industry: 'all', level: 'all', sort: 'industry', page: 1 };

  function optionExists(select, value) {
    if (!select) return false;
    return Array.prototype.some.call(select.options, function (o) { return o.value === value; });
  }

  function industryLabel(id) {
    if (!industrySelect) return id;
    var opt = industrySelect.querySelector('option[value="' + id + '"]');
    return opt ? opt.textContent.replace(/\s*\(\d+\)\s*$/, '') : id;
  }

  function readUrl() {
    var params = new URLSearchParams(window.location.search);
    var page = parseInt(params.get('page') || '1', 10);
    var industry = params.get('industry') || 'all';
    var level = params.get('level') || 'all';
    var sort = params.get('sort') || 'industry';

    state.q = params.get('q') || '';
    state.industry = optionExists(industrySelect, industry) ? industry : 'all';
    state.level = LEVELS.indexOf(level) !== -1 ? level : 'all';
    state.sort = SORTS.indexOf(sort) !== -1 ? sort : 'industry';
    state.page = isFinite(page) && page > 0 ? page : 1;
  }

  function syncControls() {
    if (search) search.value = state.q;
    if (industrySelect) industrySelect.value = state.industry;
    if (levelSelect) levelSelect.value = state.level;
    if (sortSelect) sortSelect.value = state.sort;
  }

  function syncUrl() {
    var params = new URLSearchParams();
    if (state.q) params.set('q', state.q);
    if (state.industry !== 'all') params.set('industry', state.industry);
    if (state.level !== 'all') params.set('level', state.level);
    if (state.sort !== 'industry') params.set('sort', state.sort);
    if (state.page > 1) params.set('page', String(state.page));
    var qs = params.toString();
    try {
      history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : '') + window.location.hash);
    } catch (e) { /* file:// or blocked history */ }
  }

  function matches(card) {
    if (state.industry !== 'all' && card.getAttribute('data-industry') !== state.industry) return false;
    if (!state.q) return true;
    var q = state.q.toLowerCase().replace(/[^a-z0-9+]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!q) return true;
    var hay = card.getAttribute('data-search') || '';
    if (hay.indexOf(q) !== -1) return true;
    var tokens = hay.split(' ');
    var parts = q.split(' ');
    var everyPart = parts.every(function (part) {
      return tokens.some(function (token) { return token.indexOf(part) === 0; });
    });
    if (everyPart) return true;
    if (parts.length > 1) {
      var joined = parts.join('');
      return tokens.some(function (token) { return token.indexOf(joined) === 0; });
    }
    return false;
  }

  function compare(a, b) {
    var ar = (a.getAttribute('data-role') || '').toLowerCase();
    var br = (b.getAttribute('data-role') || '').toLowerCase();
    if (state.sort === 'role-desc') return br.localeCompare(ar);
    if (state.sort === 'role-asc') return ar.localeCompare(br);
    var ai = (a.getAttribute('data-industry-name') || '').toLowerCase();
    var bi = (b.getAttribute('data-industry-name') || '').toLowerCase();
    return ai === bi ? ar.localeCompare(br) : ai.localeCompare(bi);
  }

  function applyLevel() {
    cards.forEach(function (card) {
      var base = card.getAttribute('data-href');
      var cta = card.querySelector('.tcc-cred-cta');
      if (cta && base) {
        cta.setAttribute('href', state.level === 'all' ? base : base + '#' + state.level);
        var label = cta.querySelector('.tcc-cred-cta-label');
        if (label) {
          label.textContent = state.level === 'all'
            ? 'View role path'
            : 'Start at ' + state.level.charAt(0).toUpperCase() + state.level.slice(1);
        }
      }
      var pills = card.querySelectorAll('.tcc-level-pill');
      Array.prototype.forEach.call(pills, function (pill) {
        pill.classList.toggle('is-current', state.level !== 'all' && pill.getAttribute('data-tier') === state.level);
      });
    });
  }

  function syncTiles() {
    tiles.forEach(function (tile) {
      var active = (tile.getAttribute('data-industry') || 'all') === state.industry;
      tile.classList.toggle('is-active', active);
      tile.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function pageList(total, current) {
    var out = [];
    if (total <= 7) {
      for (var i = 1; i <= total; i += 1) out.push(i);
      return out;
    }
    var start = Math.max(2, current - 2);
    var end = Math.min(total - 1, current + 2);
    out.push(1);
    if (start > 2) out.push('…');
    for (var j = start; j <= end; j += 1) out.push(j);
    if (end < total - 1) out.push('…');
    out.push(total);
    return out;
  }

  function goTo(page) {
    if (page === state.page) return;
    state.page = page;
    render(true);
  }

  function renderPagination(pages) {
    if (!pagination) return;
    var hadFocus = pagination.contains(document.activeElement);
    pagination.innerHTML = '';
    pagination.hidden = pages <= 1;
    if (pages <= 1) return;

    var frag = document.createDocumentFragment();

    function addButton(label, page, opts) {
      opts = opts || {};
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tcc-page';
      btn.textContent = label;
      if (opts.aria) btn.setAttribute('aria-label', opts.aria);
      if (opts.current) btn.setAttribute('aria-current', 'page');
      if (opts.disabled) btn.disabled = true;
      if (!opts.disabled) {
        btn.addEventListener('click', function () { goTo(page); });
      }
      frag.appendChild(btn);
    }

    addButton('‹', state.page - 1, { aria: 'Previous page', disabled: state.page === 1 });
    pageList(pages, state.page).forEach(function (item) {
      if (item === '…') {
        var dots = document.createElement('span');
        dots.className = 'tcc-page-dots';
        dots.setAttribute('aria-hidden', 'true');
        dots.textContent = '…';
        frag.appendChild(dots);
      } else {
        addButton(String(item), item, {
          aria: 'Page ' + item,
          current: item === state.page
        });
      }
    });
    addButton('›', state.page + 1, { aria: 'Next page', disabled: state.page === pages });

    pagination.appendChild(frag);
    if (hadFocus) {
      var current = pagination.querySelector('[aria-current="page"]');
      if (current) current.focus({ preventScroll: true });
    }
  }

  function addChip(label, onRemove) {
    if (!chipsWrap) return;
    var chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'tcc-cat-chip';
    chip.setAttribute('aria-label', 'Remove filter: ' + label);
    chip.appendChild(document.createTextNode(label));
    var x = document.createElement('span');
    x.setAttribute('aria-hidden', 'true');
    x.textContent = '×';
    chip.appendChild(x);
    chip.addEventListener('click', onRemove);
    chipsWrap.appendChild(chip);
  }

  function renderChips() {
    if (!chipsWrap) return;
    chipsWrap.innerHTML = '';
    var active = false;

    if (state.industry !== 'all') {
      active = true;
      (function (label) {
        addChip('Industry: ' + label, function () {
          state.industry = 'all';
          if (industrySelect) industrySelect.value = 'all';
          state.page = 1;
          syncTiles();
          render();
        });
      })(industryLabel(state.industry));
    }

    if (state.q) {
      active = true;
      (function (query) {
        addChip('Search: “' + query + '”', function () {
          state.q = '';
          if (search) search.value = '';
          state.page = 1;
          render();
        });
      })(state.q);
    }

    if (state.level !== 'all') {
      active = true;
      (function (level) {
        addChip('Start at: ' + level.charAt(0).toUpperCase() + level.slice(1), function () {
          state.level = 'all';
          if (levelSelect) levelSelect.value = 'all';
          render();
        });
      })(state.level);
    }

    chipsWrap.hidden = !active;
    if (reset) reset.disabled = !active && state.sort === 'industry' && state.page === 1;
  }

  function render(scroll) {
    var list = cards.filter(matches).sort(compare);
    list.forEach(function (card) { grid.appendChild(card); });

    var total = list.length;
    var pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (state.page > pages) state.page = pages;
    if (state.page < 1) state.page = 1;

    var start = (state.page - 1) * PAGE_SIZE;
    var shown = list.slice(start, start + PAGE_SIZE);

    cards.forEach(function (card) { card.hidden = true; });
    shown.forEach(function (card) { card.hidden = false; });

    if (count) {
      if (total === 0) {
        count.textContent = '0 roles';
      } else {
        count.innerHTML = 'Showing <strong>' + (start + 1) + '–' + (start + shown.length) + '</strong> of ' + total + ' roles';
      }
    }

    if (empty) empty.hidden = total !== 0;
    renderPagination(pages);
    renderChips();
    applyLevel();
    syncUrl();

    if (scroll) {
      grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function resetAll() {
    state.q = '';
    state.industry = 'all';
    state.level = 'all';
    state.sort = 'industry';
    state.page = 1;
    syncControls();
    syncTiles();
    render();
  }

  if (search) {
    search.addEventListener('input', function () {
      state.q = search.value.trim();
      state.page = 1;
      render();
    });
  }

  tiles.forEach(function (tile) {
    tile.addEventListener('click', function () {
      state.industry = tile.getAttribute('data-industry') || 'all';
      if (industrySelect) industrySelect.value = state.industry;
      state.page = 1;
      syncTiles();
      render();
    });
  });

  if (industrySelect) {
    industrySelect.addEventListener('change', function () {
      state.industry = industrySelect.value;
      state.page = 1;
      syncTiles();
      render();
    });
  }

  if (levelSelect) {
    levelSelect.addEventListener('change', function () {
      state.level = levelSelect.value;
      render();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', function () {
      state.sort = sortSelect.value;
      state.page = 1;
      render();
    });
  }

  if (reset) reset.addEventListener('click', resetAll);

  function updateNav() {
    if (!rail) return;
    var max = rail.scrollWidth - rail.clientWidth;
    navButtons.forEach(function (btn) {
      var dir = parseInt(btn.getAttribute('data-scroll'), 10) || 1;
      btn.disabled = dir < 0 ? rail.scrollLeft <= 4 : rail.scrollLeft >= max - 4;
    });
  }

  navButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var dir = parseInt(btn.getAttribute('data-scroll'), 10) || 1;
      rail.scrollBy({ left: dir * 460, behavior: 'smooth' });
    });
  });

  if (rail) rail.addEventListener('scroll', updateNav, { passive: true });
  window.addEventListener('resize', updateNav);
  updateNav();

  window.addEventListener('popstate', function () {
    readUrl();
    syncControls();
    syncTiles();
    render();
  });

  readUrl();
  syncControls();
  syncTiles();
  render();
})();

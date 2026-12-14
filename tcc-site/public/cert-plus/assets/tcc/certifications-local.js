/* Serve the AICerts certificate catalogue from the embedded snapshot. */
(function ($) {
  if (!$ || !window.__TCC_CERTS__) return;
  var originalAjax = $.ajax;
  var PER_PAGE = 12;

  function pageNumbers(current, total) {
    var out = [];
    if (total <= 7) {
      for (var i = 1; i <= total; i++) out.push(i);
      return out;
    }
    out.push(1);
    if (current > 4) out.push('...');
    for (var j = Math.max(2, current - 1); j <= Math.min(total - 1, current + 1); j++) out.push(j);
    if (current < total - 3) out.push('...');
    out.push(total);
    return out;
  }

  function pagination(current, total) {
    if (total <= 1) return '';
    var html = '<div class="col-12"><div class="pagination blog-pagination new-certificate-pagination">';
    html += current > 1
      ? '<a href="#" class="page-numbers prev" data-page="' + (current - 1) + '">&laquo;</a>'
      : '<span class="page-numbers prev disabled">&laquo;</span>';
    pageNumbers(current, total).forEach(function (n) {
      if (n === '...') {
        html += '<span class="page-numbers dots">&hellip;</span>';
      } else if (n === current) {
        html += '<span class="page-numbers current">' + n + '</span>';
      } else {
        html += '<a href="#" class="page-numbers" data-page="' + n + '">' + n + '</a>';
      }
    });
    html += current < total
      ? '<a href="#" class="page-numbers next" data-page="' + (current + 1) + '">&raquo;</a>'
      : '<span class="page-numbers next disabled">&raquo;</span>';
    html += '</div></div>';
    return html;
  }

  function selected(value) {
    if (!value) return [];
    return Array.isArray(value) ? value.map(String) : [String(value)];
  }

  function matches(card, data) {
    var search = String(data.search || '').trim().toLowerCase();
    if (search) {
      var haystack = [card.title].concat(card.categories, card.languages).join(' ').toLowerCase();
      if (haystack.indexOf(search) === -1) return false;
    }
    var selectedCategories = selected(data.categories).map(function (id) {
      return window.__TCC_CERTS__.categories[id] || '';
    }).filter(Boolean);
    if (selectedCategories.length &&
        !selectedCategories.some(function (name) { return card.categories.indexOf(name) !== -1; })) {
      return false;
    }
    var levels = selected(data.levels);
    if (levels.length && levels.indexOf(card.level) === -1) return false;
    var statuses = selected(data.statuses);
    if (statuses.length && statuses.indexOf(card.status) === -1) return false;
    var languages = selected(data.languages);
    if (languages.length &&
        !languages.some(function (lang) { return card.languages.indexOf(lang) !== -1; })) {
      return false;
    }
    return true;
  }

  $.ajax = function (options) {
    if (!options || !options.data || options.data.action !== 'load_new_certificate_catalog') {
      return originalAjax.apply(this, arguments);
    }
    var data = options.data;
    var cards = window.__TCC_CERTS__.cards.slice();
    var sort = data.sort || 'az';
    if (sort === 'za') {
      cards.reverse();
    } else if (sort === 'newest') {
      cards.reverse();
    }
    cards = cards.filter(function (card) { return matches(card, data); });
    var perPage = PER_PAGE;
    var totalPages = Math.max(1, Math.ceil(cards.length / perPage));
    var page = Math.max(1, Math.min(parseInt(data.paged, 10) || 1, totalPages));
    var slice = cards.slice((page - 1) * perPage, page * perPage);
    var html = slice.map(function (card) { return card.html; }).join('');
    if (!slice.length) {
      html = '<div class="col-12"><p class="text-center">No certifications match your filters.</p></div>';
    }
    html += pagination(page, totalPages);
    var request = { abort: function () {} };
    setTimeout(function () {
      if (options.beforeSend) options.beforeSend();
      if (options.success) options.success(html);
    }, 30);
    return request;
  };
})(window.jQuery);

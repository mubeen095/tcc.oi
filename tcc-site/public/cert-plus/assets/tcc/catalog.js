/* TCC CERT+ catalogue: search + industry filter. */
(function () {
  var search = document.getElementById('tccCatalogSearch');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.tcc-filter-chip'));
  var groups = Array.prototype.slice.call(document.querySelectorAll('.tcc-cred-group'));
  var count = document.getElementById('tccCatalogCount');
  var empty = document.getElementById('tccCatalogEmpty');
  if (!search || !groups.length) return;

  var active = 'all';

  function apply() {
    var q = search.value.trim().toLowerCase();
    var visible = 0;

    groups.forEach(function (group) {
      var groupMatches = active === 'all' || group.getAttribute('data-industry') === active;
      var cards = Array.prototype.slice.call(group.querySelectorAll('.tcc-cred-card'));
      var shown = 0;
      cards.forEach(function (card) {
        var text = card.getAttribute('data-search') || '';
        var match = groupMatches && (!q || text.indexOf(q) !== -1);
        card.hidden = !match;
        if (match) shown += 1;
      });
      group.hidden = shown === 0;
      visible += shown;
    });

    if (count) count.textContent = visible + (visible === 1 ? ' role' : ' roles');
    if (empty) empty.hidden = visible !== 0;
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      active = chip.getAttribute('data-industry') || 'all';
      chips.forEach(function (c) {
        var on = c === chip;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      apply();
    });
  });

  search.addEventListener('input', apply);
  apply();
})();
/* TCC CERT+ shared navigation behaviour. One nav, every /cert-plus/ page. */
(function () {
  'use strict';

  var header = document.getElementById('tccNav');
  var menu = document.getElementById('tccMobileMenu');
  if (!header) return;

  function onScroll() {
    header.classList.toggle('sticky', window.scrollY > 60);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  var searchToggle = header.querySelector('.search-toggle');
  var searchPanel = header.querySelector('.search-panel');
  var searchInput = header.querySelector('#tccSiteSearch');
  var searchClose = header.querySelector('.search-close');

  function closeSearch() {
    header.classList.remove('search-open');
    if (searchToggle) searchToggle.setAttribute('aria-expanded', 'false');
  }
  if (searchToggle && searchPanel) {
    searchToggle.addEventListener('click', function () {
      var open = header.classList.toggle('search-open');
      searchToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && searchInput) {
        setTimeout(function () { searchInput.focus(); }, 60);
      }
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

  var openMenu = header.querySelector('.menu-btn');
  var closeMenu = menu ? menu.querySelector('.mobile-close') : null;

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
  if (menu) {
    Array.prototype.forEach.call(menu.querySelectorAll('.m-group'), function (btn) {
      btn.addEventListener('click', function () {
        var sub = document.getElementById(btn.getAttribute('aria-controls'));
        var open = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', open ? 'false' : 'true');
        if (sub) sub.classList.toggle('open', !open);
      });
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu && menu.classList.contains('open')) setMenu(false);
  });
})();

/* TCC shared site shell: active navigation state. */
(function () {
  var body = document.body;
  if (!body) return;
  body.classList.add('tcc-has-shell');

  var path = location.pathname.replace(/\/index\.html$/, '/');
  if (path.length > 1) path = path.replace(/\/$/, '');

  document.querySelectorAll('.tcc-site-link, .tcc-site-bottom-link').forEach(function (link) {
    var href = (link.getAttribute('href') || '').replace(/\/index\.html$/, '/');
    if (href.length > 1) href = href.replace(/\/$/, '');
    if (!href) return;
    var active = path === href || (href !== '/' && path.indexOf(href + '/') === 0);
    if (active) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });
})();

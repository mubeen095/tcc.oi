/* TCC CERT+ shared shell behaviour: active nav state. */
(function () {
  var body = document.body;
  if (!body) return;
  body.classList.add('certplus-shell');

  if (!document.getElementById('main')) body.setAttribute('id', 'main');

  var path = location.pathname.replace(/\/index\.html$/, '/');
  if (path.length > 1) path = path.replace(/\/$/, '');

  document.querySelectorAll('.tcc-sidebar-link, .tcc-bottom-link').forEach(function (link) {
    var href = (link.getAttribute('href') || '').replace(/\/index\.html$/, '/');
    if (href.length > 1) href = href.replace(/\/$/, '');
    if (!href) return;
    var active = path === href || (href !== '' && href !== '/' && path.indexOf(href + '/') === 0);
    if (active) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });
})();

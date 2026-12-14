/* CERT+ shared behavior */
(function(){
  // mobile menu
  var btn = document.querySelector('[data-menu-btn]');
  var drawer = document.querySelector('[data-mobile-drawer]');
  if(btn && drawer){
    btn.addEventListener('click', function(){
      var open = drawer.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  // reveal
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function(entries){
    entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target);} });
  }, {threshold:0.08}) : null;
  document.querySelectorAll('.reveal').forEach(function(el){ if(io) io.observe(el); else el.classList.add('in'); });
  // counters
  var counters = document.querySelectorAll('[data-count]');
  function countUp(el){
    var target = parseInt(el.getAttribute('data-count'),10) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches){ el.textContent = target + suffix; return; }
    var start=null; function step(ts){ if(!start) start=ts; var p=Math.min((ts-start)/1400,1); var eased=1-Math.pow(1-p,3); el.textContent=Math.round(target*eased)+suffix; if(p<1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  if('IntersectionObserver' in window){
    var cio = new IntersectionObserver(function(entries){ entries.forEach(function(en){ if(en.isIntersecting){ countUp(en.target); cio.unobserve(en.target);} }); },{threshold:0.4});
    counters.forEach(function(c){ cio.observe(c); });
  } else { counters.forEach(countUp); }
  // faq
  document.querySelectorAll('.faq-q').forEach(function(q){
    if (q.getAttribute('data-faq-bound')) return;
    q.setAttribute('data-faq-bound', '1');
    q.addEventListener('click', function(){
      var item = q.closest('.faq-item');
      var open = item.classList.toggle('open');
      q.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
})();

// Finpartners: sisseminek ja plokkide ilmumine kerimisel. Ilma JS-ita on kõik kohe nähtav.
(function () {
  var root = document.documentElement;
  var heroImg = document.querySelector('.hero-photo img');
  function ready() { root.classList.add('ready'); }
  if (heroImg && !heroImg.complete) {
    heroImg.addEventListener('load', function () { requestAnimationFrame(ready); }, { once: true });
    heroImg.addEventListener('error', ready, { once: true });
    setTimeout(ready, 1200);
  } else {
    requestAnimationFrame(ready);
  }

  var items = document.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach(function (el) { io.observe(el); });

  // Ankrulingid: fokus sihtplokile (klaviatuur, ekraanilugeja)
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function () {
      var id = a.getAttribute('href').slice(1);
      var t = id && document.getElementById(id);
      if (t) { t.setAttribute('tabindex', '-1'); setTimeout(function () { t.focus({ preventScroll: true }); }, 400); }
    });
  });
})();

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

// Hinnapäring: kontroll, failid (fotod vähendatakse 1600 px JPEG-iks), saatmine vormide releele; tõrke korral e-kiri.
(function () {
  var d = document, W = window;
  var form = d.getElementById('askForm');
  if (!form) return;
  var RELAY = form.getAttribute('data-relay') || '', SITE = form.getAttribute('data-site') || '', MAIL = form.getAttribute('data-mail') || '';
  var t0 = Date.now(), MAX_N = 6, MAX_TOTAL = 17 * 1024 * 1024, MAX_PDF = 10 * 1024 * 1024;
  var $ = function (id) { return d.getElementById(id); };
  var nameEl = $('fName'), telEl = $('fTel'), mailEl = $('fMail'), svcEl = $('fSvc'), placeEl = $('fPlace'), msgEl = $('fMsg');
  var filesEl = $('fFiles'), fList = $('fList'), fErr = $('eFiles'), hp = $('fHp'), send = $('fSend');
  var wrap = $('pakkumine'), done = $('askDone'), fail = $('askFail'), failMail = $('failMail'), again = $('askNew');
  var files = [];
  var reduce = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function val(el, max) { return String(el && el.value || '').replace(/\s+$/,'').replace(/^\s+/,'').slice(0, max || 4000); }
  function okMail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
  function okTel(v) { var n = v.replace(/\D/g, ''); return /^[\d\s()+\-./]+$/.test(v) && n.length >= 7 && n.length <= 15; }
  var rules = [
    [nameEl, 'eName', function (v) { return v ? '' : 'Kirjutage oma nimi.'; }],
    [telEl, 'eTel', function (v) { return !v ? 'Kirjutage telefoninumber.' : (okTel(v) ? '' : 'Kontrollige telefoninumbrit.'); }],
    [mailEl, 'eMail', function (v) { return !v ? 'Kirjutage e-posti aadress.' : (okMail(v) ? '' : 'Kontrollige e-posti aadressi.'); }],
    [svcEl, 'eSvc', function (v) { return v ? '' : 'Valige teenuse liik.'; }],
    [msgEl, 'eMsg', function (v) { return v.length >= 3 ? '' : 'Kirjeldage lühidalt, mis tööd vajate.'; }]
  ];
  function check(r, show) {
    var el = r[0], e = $(r[1]), f = el.closest('.f'), m = r[2](val(el));
    if (m && !show) return false;
    f.classList.toggle('is-bad', !!m);
    if (m) { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', r[1]); e.textContent = m; e.hidden = false; }
    else { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); e.hidden = true; }
    return !m;
  }
  rules.forEach(function (r) {
    r[0].addEventListener('blur', function () { if (val(r[0]) || r[0].closest('.f').classList.contains('is-bad')) check(r, true); });
    r[0].addEventListener('input', function () { if (r[0].closest('.f').classList.contains('is-bad')) check(r, true); });
    r[0].addEventListener('change', function () { if (r[0].closest('.f').classList.contains('is-bad')) check(r, true); });
  });

  // failid
  var I_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  function showFileErr(t) { fErr.textContent = t || ''; fErr.hidden = !t; }
  function draw() {
    fList.innerHTML = '';
    files.forEach(function (p, i) {
      var li = d.createElement('li');
      if (p.url) { var im = d.createElement('img'); im.src = p.url; im.alt = ''; li.appendChild(im); }
      var nm = d.createElement('span'); nm.className = 'nm'; nm.textContent = p.file.name; li.appendChild(nm);
      var b = d.createElement('button'); b.type = 'button'; b.innerHTML = I_X;
      b.setAttribute('aria-label', 'Eemalda fail: ' + p.file.name);
      b.addEventListener('click', function () {
        if (p.url) URL.revokeObjectURL(p.url);
        files.splice(i, 1); draw(); showFileErr(''); filesEl.focus();
      });
      li.appendChild(b); fList.appendChild(li);
    });
  }
  filesEl.addEventListener('change', function () {
    var err = '';
    [].slice.call(filesEl.files || []).forEach(function (f) {
      if (files.length >= MAX_N) { err = 'Lisada saab kuni 6 faili.'; return; }
      var isPdf = /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name);
      var isImg = /^image\//i.test(f.type) || /\.(heic|heif|jpe?g|png|webp)$/i.test(f.name);
      if (!isPdf && !isImg) { err = 'Lisada saab fotosid ja PDF-faile.'; return; }
      var resizable = /^image\/(jpeg|png|webp)$/i.test(f.type);
      if ((!resizable && f.size > MAX_PDF) || f.size > 40 * 1024 * 1024) { err = 'Fail „' + f.name + '“ on liiga suur.'; return; }
      files.push({ file: f, pdf: isPdf, url: resizable && W.URL ? URL.createObjectURL(f) : '' });
    });
    filesEl.value = '';
    showFileErr(err); draw();
  });
  function readRaw(f) {
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onload = function () { var u = String(r.result); res({ name: f.name, type: f.type || (/\.pdf$/i.test(f.name) ? 'application/pdf' : 'image/jpeg'), data: u.slice(u.indexOf(',') + 1) }); };
      r.onerror = rej; r.readAsDataURL(f);
    });
  }
  function encode(p) {
    var f = p.file;
    if (/^image\/(jpeg|png|webp)$/i.test(f.type) && W.createImageBitmap) {
      return createImageBitmap(f, { imageOrientation: 'from-image' }).then(function (bm) {
        var s = Math.min(1, 1600 / Math.max(bm.width, bm.height));
        var c = d.createElement('canvas');
        c.width = Math.max(1, Math.round(bm.width * s)); c.height = Math.max(1, Math.round(bm.height * s));
        var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bm, 0, 0, c.width, c.height);
        if (bm.close) bm.close();
        var u = c.toDataURL('image/jpeg', 0.82);
        return { name: f.name.replace(/\.[^.]+$/, '') + '.jpg', type: 'image/jpeg', data: u.slice(u.indexOf(',') + 1) };
      }).catch(function () { return readRaw(f); });
    }
    return readRaw(f);
  }
  function encodeAll() {
    var out = [], total = 0;
    return files.reduce(function (pr, p) {
      return pr.then(function () {
        return encode(p).then(function (x) {
          var n = Math.floor(x.data.length * 3 / 4);
          if (total + n <= MAX_TOTAL) { total += n; out.push(x); }
        }, function () {});
      });
    }, Promise.resolve()).then(function () { return out; });
  }

  function mailtoHref() {
    var body = 'Nimi: ' + val(nameEl) + '\nTelefon: ' + val(telEl) + '\nE-post: ' + val(mailEl) + '\nTeenuse liik: ' + val(svcEl) +
      (val(placeEl) ? '\nAsukoht: ' + val(placeEl) : '') + '\n\n' + val(msgEl);
    return 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Hinnapäring: ' + (val(svcEl) || val(nameEl))) + '&body=' + encodeURIComponent(body);
  }
  function busy(on) {
    var l = send.querySelector('[data-lbl]');
    send.disabled = on;
    if (on) { send.setAttribute('aria-busy', 'true'); l.setAttribute('data-old', l.textContent); l.textContent = 'Saadan…'; }
    else { send.removeAttribute('aria-busy'); if (l.getAttribute('data-old')) l.textContent = l.getAttribute('data-old'); }
  }
  function showDone() {
    busy(false); fail.hidden = true; form.hidden = true; done.hidden = false;
    done.focus({ preventScroll: true });
    if (wrap.getBoundingClientRect().top < 0) wrap.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
  }
  function showFail() {
    busy(false); failMail.setAttribute('href', mailtoHref()); fail.hidden = false;
    if (fail.getBoundingClientRect().bottom > W.innerHeight) fail.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (send.disabled) return;
    var firstBad = null;
    rules.forEach(function (r) { if (!check(r, true) && !firstBad) firstBad = r[0]; });
    if (firstBad) { firstBad.focus(); return; }
    if (!RELAY || !W.fetch || !W.Promise) { W.location.href = mailtoHref(); return; }
    busy(true); fail.hidden = true;
    encodeAll().then(function (enc) {
      var msg = 'Telefon: ' + val(telEl) + '\n\n' + val(msgEl);
      var payload = { site: SITE, name: val(nameEl, 120), contact: val(mailEl, 160), svc: val(svcEl, 120), place: val(placeEl, 160),
                      msg: msg, hp: hp ? hp.value : '', t: Date.now() - t0, photos: enc };
      var ctrl = W.AbortController ? new AbortController() : null;
      var tm = setTimeout(function () { if (ctrl) ctrl.abort(); }, 60000);
      return fetch(RELAY, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload), signal: ctrl ? ctrl.signal : undefined })
        .then(function (r) { return r.json(); })
        .then(function (j) { clearTimeout(tm); if (j && j.ok) showDone(); else showFail(); },
              function () { clearTimeout(tm); showFail(); });
    }).catch(showFail);
  });
  failMail.addEventListener('click', function () { failMail.setAttribute('href', mailtoHref()); });

  again.addEventListener('click', function () {
    form.reset();
    files.forEach(function (p) { if (p.url) URL.revokeObjectURL(p.url); }); files = []; draw(); showFileErr('');
    rules.forEach(function (r) { r[0].closest('.f').classList.remove('is-bad'); r[0].removeAttribute('aria-invalid'); $(r[1]).hidden = true; });
    done.hidden = true; form.hidden = false; t0 = Date.now(); nameEl.focus();
  });

  // ?teenus=... või hash-link teenuse juurest: eelvalik
  var q = (W.location.search.match(/[?&]teenus=([^&]+)/) || [])[1];
  if (q) { q = decodeURIComponent(q.replace(/\+/g, ' ')); [].slice.call(svcEl.options).forEach(function (o) { if (o.text === q) svcEl.value = q; }); }
})();

// Teenuste aknad: kaardilt või jaluse lingilt avaneb kirjeldus, sealt edasi päringuvormi eelvalitud teenusega.
(function () {
  var d = document, root = d.documentElement, svc = d.getElementById('fSvc'), last = null;
  if (!('showModal' in d.createElement('dialog'))) { root.classList.remove('js'); return; }
  function close(x) { x.close(); }
  d.querySelectorAll('[data-dlg]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault(); e.stopImmediatePropagation();
      last = a; var x = d.getElementById(a.getAttribute('data-dlg')); x.showModal(); x.scrollTop = 0; root.classList.add('dlg-on');
    }, true);
  });
  d.querySelectorAll('.dlg').forEach(function (x) {
    x.addEventListener('close', function () { root.classList.remove('dlg-on'); if (last) last.focus({ preventScroll: true }); });
    x.addEventListener('click', function (e) { if (e.target === x) close(x); });
    x.querySelector('.dlg-x').addEventListener('click', function () { close(x); });
    x.querySelector('[data-svc]').addEventListener('click', function (e) {
      e.preventDefault(); last = null; close(x);
      svc.value = this.getAttribute('data-svc'); svc.dispatchEvent(new Event('change'));
      var t = d.getElementById('pakkumine'); t.setAttribute('tabindex', '-1');
      t.scrollIntoView({ block: 'start' }); t.focus({ preventScroll: true });
    });
  });
})();

// Avapilt: päev läheb korra sujuvalt õhtuks, edasi saab ise valida. Õhtused pildid laaditakse alles pärast lehte.
(function () {
  var d = document, W = window, hero = d.querySelector('.hero'), box = d.querySelector('.light');
  if (!hero || !box) return;
  var reduce = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var save = navigator.connection && navigator.connection.saveData, got = null, timer = 0, bs = box.querySelectorAll('button');
  function load() {
    if (got) return got;
    got = Promise.all([].map.call(d.querySelectorAll('.ev'), function (p) {
      return new Promise(function (ok, no) {
        var s = d.createElement('source'), i = new Image(), one = p.dataset.src.indexOf(' ') < 0;
        s.media = '(max-width: 860px)'; s.srcset = p.dataset.m; s.sizes = '100vw'; i.alt = ''; i.sizes = '100vw';
        i.onload = function () { (i.decode ? i.decode().catch(function () {}) : Promise.resolve()).then(ok); }; i.onerror = no;
        p.appendChild(s); p.appendChild(i);
        if (one) i.src = p.dataset.src; else { i.srcset = p.dataset.src; i.src = p.dataset.src.split(' ')[0]; }
      });
    }));
    return got;
  }
  function set(on) {
    clearTimeout(timer);
    [].forEach.call(bs, function (b) { b.setAttribute('aria-pressed', String((b.dataset.l === '1') === on)); });
    if (!on) { hero.classList.remove('dusk'); return; }
    load().then(function () { if (bs[1].getAttribute('aria-pressed') === 'true') hero.classList.add('dusk'); }, function () { box.hidden = true; });
  }
  [].forEach.call(bs, function (b) { b.addEventListener('click', function () { set(b.dataset.l === '1'); }); });
  box.hidden = false;
  if (!reduce && !save) {
    var go = function () { load().then(function () { timer = setTimeout(function () { set(true); }, 1700); }, function () { box.hidden = true; }); };
    if (d.readyState === 'complete') go(); else W.addEventListener('load', go);
  }
})();

// Päis: pärast avaekraani jääb kitsas riba üles nähtavale.
(function () {
  var d = document, top = d.querySelector('.top'), hero = d.querySelector('.hero');
  if (!top || !hero || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (e) {
    var out = !e[0].isIntersecting && e[0].boundingClientRect.top < 0;
    if (out) { top.classList.add('fix'); top.offsetWidth; top.classList.add('on'); }
    else top.classList.remove('fix', 'on');
  }).observe(hero);
})();

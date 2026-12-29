/* K&H Looming OÜ · 29.12.2026: tööde suur vaade, päringuvorm (relee, varuks mailto) */
(function () {
  var d = document, W = window;
  var EN = (d.documentElement.lang || '').slice(0, 2) === 'en';
  var T = EN ? {
    name: 'Please enter your name.', mail0: 'Please enter your e-mail address.', mail1: 'Please check the e-mail address.',
    topic: 'Please choose a topic.', msg: 'Please tell us briefly how we can help.', sending: 'Sending…', send: 'Send enquiry',
    subj: 'Enquiry from the website', lName: 'Name', lMail: 'E-mail', lTopic: 'Topic',
    ph: { '': 'Tell us briefly how we can help.', pulmad: 'Wedding date and venue, and what you would like: bouquet, table decorations, venue decoration…',
          sise: 'Which room, what you would like to change and when. You can send photos later by e-mail.', muu: 'Tell us briefly how we can help.' },
    svc: { pulmad: 'Pulmad (EN)', sise: 'Siseviimistlus (EN)', muu: 'Muu (EN)' }
  } : {
    name: 'Kirjutage oma nimi.', mail0: 'Kirjutage e-posti aadress.', mail1: 'Kontrollige e-posti aadressi.',
    topic: 'Valige teema.', msg: 'Kirjutage lühidalt, millega saame aidata.', sending: 'Saadan…', send: 'Saada päring',
    subj: 'Päring kodulehelt', lName: 'Nimi', lMail: 'E-post', lTopic: 'Teema',
    ph: { '': 'Kirjutage lühidalt, millega saame aidata.', pulmad: 'Pulma kuupäev ja koht ning mida soovite: kimp, lauakaunistused, ruumi dekoratsioon…',
          sise: 'Mis ruum, mida soovite muuta ja millal. Pildid võite saata hiljem e-kirjaga.', muu: 'Kirjutage lühidalt, millega saame aidata.' },
    svc: { pulmad: 'Pulmad', sise: 'Siseviimistlus', muu: 'Muu' }
  };

  // Tehtud tööd: suur vaade avab just selle pildi, millele vajutati
  var dlg = d.querySelector('.suurelt');
  if (dlg && dlg.showModal) {
    var links = [].slice.call(d.querySelectorAll('.galerii a')), big = dlg.querySelector('img'), cap = dlg.querySelector('p'), cur = 0, sx = null;
    links.sort(function (a, b) { return a.parentNode.offsetTop - b.parentNode.offsetTop || a.parentNode.offsetLeft - b.parentNode.offsetLeft; });
    var show = function (i) {
      cur = (i + links.length) % links.length; var a = links[cur], th = a.querySelector('img');
      big.src = th.currentSrc || th.src; big.width = a.getAttribute('data-w'); big.height = a.getAttribute('data-h'); big.alt = th.alt; cap.textContent = th.alt;
      var full = new Image(); full.onload = function () { if (links[cur] === a) big.src = full.src; }; full.src = a.href;
    };
    links.forEach(function (a, i) { a.addEventListener('click', function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); show(i); dlg.showModal(); d.documentElement.style.overflow = 'hidden'; }); });
    dlg.querySelector('.kinni').addEventListener('click', function () { dlg.close(); });
    dlg.querySelector('.eel').addEventListener('click', function () { show(cur - 1); });
    dlg.querySelector('.jar').addEventListener('click', function () { show(cur + 1); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { d.documentElement.style.overflow = ''; links[cur].focus({ preventScroll: true }); });
    dlg.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
    dlg.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    dlg.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 45) show(cur + (dx < 0 ? 1 : -1)); });
  }

  var form = d.getElementById('askForm');
  if (!form) return;
  var $ = function (id) { return d.getElementById(id); };
  var RELAY = form.getAttribute('data-relay') || '', SITE = form.getAttribute('data-site') || '', MAIL = form.getAttribute('data-mail') || '';
  var nameEl = $('fName'), mailEl = $('fMail'), topicEl = $('fTopic'), msgEl = $('fMsg'), hp = $('fHp'), send = $('fSend');
  var box = $('paring'), done = $('askDone'), fail = $('askFail'), failMail = $('failMail'), again = $('askNew');
  var t0 = Date.now(), sending = false;
  var reduce = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function val(el, max) { return String(el && el.value || '').trim().slice(0, max || 4000); }
  function okMail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
  function setPh() { msgEl.setAttribute('placeholder', T.ph[topicEl.value] || T.ph['']); }
  topicEl.addEventListener('change', function () { setPh(); if (topicEl.closest('.f').classList.contains('bad')) check(rules[2], true); });
  setPh();

  // "Küsi pakkumist" buttons preselect the topic
  [].forEach.call(d.querySelectorAll('[data-topic]'), function (a) {
    a.addEventListener('click', function () { topicEl.value = a.getAttribute('data-topic'); setPh(); var f = topicEl.closest('.f'); if (f.classList.contains('bad')) check(rules[2], true); });
  });

  var rules = [
    [nameEl, 'eName', function (v) { return v ? '' : T.name; }],
    [mailEl, 'eMail', function (v) { return !v ? T.mail0 : (okMail(v) ? '' : T.mail1); }],
    [topicEl, 'eTopic', function (v) { return v ? '' : T.topic; }],
    [msgEl, 'eMsg', function (v) { return v.length >= 3 ? '' : T.msg; }]
  ];
  function check(r, show) {
    var el = r[0], e = $(r[1]), f = el.closest('.f'), m = r[2](val(el));
    if (m && !show) return false;
    f.classList.toggle('bad', !!m);
    if (m) { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', r[1]); e.textContent = m; e.hidden = false; }
    else { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); e.hidden = true; }
    return !m;
  }
  rules.forEach(function (r) {
    r[0].addEventListener('blur', function () { if (val(r[0]) || r[0].closest('.f').classList.contains('bad')) check(r, true); });
    r[0].addEventListener('input', function () { if (r[0].closest('.f').classList.contains('bad')) check(r, true); });
  });

  function topicLabel() { var o = topicEl.options[topicEl.selectedIndex]; return topicEl.value && o ? o.text : ''; }
  function mailtoHref() {
    var body = T.lName + ': ' + val(nameEl) + '\n' + T.lMail + ': ' + val(mailEl) + (topicLabel() ? '\n' + T.lTopic + ': ' + topicLabel() : '') + '\n\n' + val(msgEl);
    return 'mailto:' + MAIL + '?subject=' + encodeURIComponent(T.subj + (topicLabel() ? ': ' + topicLabel() : '')) + '&body=' + encodeURIComponent(body);
  }
  function busy(on) {
    var l = send.querySelector('[data-lbl]');
    sending = on; send.disabled = on;
    if (on) { send.setAttribute('aria-busy', 'true'); l.textContent = T.sending; }
    else { send.removeAttribute('aria-busy'); l.textContent = T.send; }
  }
  function showDone() {
    busy(false); fail.hidden = true; form.hidden = true; done.hidden = false;
    done.focus({ preventScroll: true });
    if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
  }
  function showFail() {
    busy(false); failMail.setAttribute('href', mailtoHref()); fail.hidden = false;
    if (fail.getBoundingClientRect().bottom > W.innerHeight) fail.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    var firstBad = null;
    rules.forEach(function (r) { if (!check(r, true) && !firstBad) firstBad = r[0]; });
    if (firstBad) { firstBad.focus(); return; }
    if (!RELAY || !SITE || !W.fetch) { W.location.href = mailtoHref(); return; }
    busy(true); fail.hidden = true;
    var payload = { site: SITE, name: val(nameEl, 120), contact: val(mailEl, 160), svc: T.svc[topicEl.value] || '', place: '',
                    msg: val(msgEl), hp: hp ? hp.value : '', t: Date.now() - t0, photos: [] };
    var ctrl = W.AbortController ? new AbortController() : null;
    var tm = setTimeout(function () { if (ctrl) ctrl.abort(); }, 30000);
    fetch(RELAY, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload), signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { return r.json(); })
      .then(function (j) { clearTimeout(tm); if (j && j.ok) { form.reset(); setPh(); showDone(); } else showFail(); },
            function () { clearTimeout(tm); showFail(); });
  });
  failMail.addEventListener('click', function () { failMail.setAttribute('href', mailtoHref()); });
  again.addEventListener('click', function () {
    form.reset(); setPh();
    rules.forEach(function (r) { r[0].closest('.f').classList.remove('bad'); r[0].removeAttribute('aria-invalid'); r[0].removeAttribute('aria-describedby'); $(r[1]).hidden = true; });
    done.hidden = true; fail.hidden = true; form.hidden = false; t0 = Date.now(); nameEl.focus();
  });
})();

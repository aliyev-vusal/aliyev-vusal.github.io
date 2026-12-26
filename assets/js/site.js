(function () {
  var doc = document, $ = function (s) { return doc.querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var T = window.TEXTS, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, typed = null, lang = 'de', round = 0, first = true;
  var store = { get: function () { try { return localStorage.getItem('portfolio_lang'); } catch (e) { return null; } }, set: function (v) { try { localStorage.setItem('portfolio_lang', v); } catch (e) {} } };

  function moreLabel(b) { b.textContent = T[lang][b.parentNode.classList.contains('open') ? 'less' : 'more']; }
  window.setLang = function (l) {
    if (!T[l]) l = 'de';
    lang = l; store.set(l); doc.documentElement.lang = l; doc.title = T[l].page_title;
    $('meta[name=description]').content = T[l].page_desc;
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lang === l); });
    $$('[data-i18n]').forEach(function (e) { var t = T[l][e.dataset.i18n]; if (t !== undefined && e.textContent !== t) e.textContent = t; });
    $$('[data-i18n-alt]').forEach(function (e) { e.alt = T[l][e.dataset.i18nAlt]; });
    $$('[data-i18n-label]').forEach(function (e) { e.setAttribute('aria-label', T[l][e.dataset.i18nLabel]); });
    $$('.more').forEach(moreLabel);
    var r = $('#role'); if (typed) { typed.destroy(); typed = null; } r.textContent = T[l].typed_items[0];
    var gen = ++round; if (!calm && window.Typed) setTimeout(function () { if (gen !== round) return; r.textContent = ''; typed = new Typed(r, { strings: T[l].typed_items, typeSpeed: 55, backSpeed: 30, backDelay: 2600, loop: true }); }, first ? 2500 : 0); first = false;
  };
  $$('.lang button').forEach(function (b) { b.addEventListener('click', function () { setLang(b.dataset.lang); }); });

  // Lebenslauf: ab der vierten Aufgabe einklappen
  $$('.job').forEach(function (j) {
    if (j.querySelectorAll('li').length < 4) return;
    var b = doc.createElement('button'); b.type = 'button'; b.className = 'more'; b.setAttribute('aria-expanded', 'false'); j.appendChild(b);
    b.addEventListener('click', function () { b.setAttribute('aria-expanded', j.classList.toggle('open')); moreLabel(b); });
  });

  // Navigation
  var burger = $('.burger'), nav = function (o) { doc.body.classList.toggle('nav-open', o); burger.setAttribute('aria-expanded', o); };
  burger.addEventListener('click', function () { nav(!doc.body.classList.contains('nav-open')); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') nav(false); });
  var links = $$('.rail li a'), secs = links.map(function (a) { return $(a.getAttribute('href')); });
  links.forEach(function (a) { a.addEventListener('click', function () { nav(false); }); });
  function spy() {
    var y = innerHeight * 0.4, k = 0; secs.forEach(function (s, i) { if (s.getBoundingClientRect().top <= y) k = i; });
    if (scrollY < 60) k = 0;
    if (innerHeight + scrollY >= doc.documentElement.scrollHeight - 4) k = secs.length - 1;
    links.forEach(function (a, i) { i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
    $('.up').classList.toggle('on', scrollY > 600);
  }
  addEventListener('scroll', spy, { passive: true }); addEventListener('resize', spy); spy();

  // Bleibt in der letzten Reihe eine Karte allein, füllt sie die Breite
  function fill() {
    var v = $$('.item').filter(function (i) { return !i.hidden; }), n = innerWidth > 991 ? 3 : 2;
    $$('.item').forEach(function (i) { i.classList.remove('full'); });
    if (v.length > 1 && v.length % n === 1) v[v.length - 1].classList.add('full');
  }
  addEventListener('resize', fill); fill();

  // Projekte: Filter, Videos, Fenster
  $$('.filter button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.filter button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      $('.grid').classList.toggle('all', b.dataset.cat !== 'all');
      $$('.item').forEach(function (i) { i.hidden = b.dataset.cat !== 'all' && i.dataset.cat !== b.dataset.cat; });
      fill();
    });
  });
  $('.all13').addEventListener('click', function () { $('.grid').classList.add('all'); });
  var play = function (v) { var r = v.play(); if (r) r.catch(function () {}); };
  if (!calm && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) {
      var v = e.target; if (!e.isIntersecting) return v.pause();
      if (!v.src) { v.src = v.dataset.src; v.addEventListener('playing', function () { v.classList.add('on'); }, { once: true }); }
      play(v);
    }); }, { threshold: 0.35 });
    // erst nach dem Laden der Seite, damit der Aufbau nicht gebremst wird
    var start = function () { setTimeout(function () { $$('.vid video').forEach(function (v) { io.observe(v); }); }, 1500); };
    if (!(navigator.connection && navigator.connection.saveData)) doc.readyState === 'complete' ? start() : addEventListener('load', start);
  }
  $$('[data-dialog]').forEach(function (b) {
    b.addEventListener('click', function () { var d = doc.getElementById(b.dataset.dialog), v = d.querySelector('video'); if (!v.src) { v.poster = v.dataset.poster; v.src = v.dataset.src; } d.showModal(); doc.body.style.overflow = 'hidden'; if (!calm) play(v); });
  });
  $$('dialog.pd').forEach(function (d) {
    d.querySelector('.pd-x').addEventListener('click', function () { d.close(); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    d.addEventListener('close', function () { doc.body.style.overflow = ''; d.querySelector('video').pause(); });
  });
  // Hintergrund: ruhig bewegtes 3D-Säulenfeld
  (function () {
    var c = $('#bg'), x = c.getContext('2d'), W, H, k, on = true, last = 0, N = 44, w = 30, h = 15.5;
    var mix = function (a, b, t) { return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }).join() + ')'; };
    function size() { k = Math.min(devicePixelRatio || 1, 1.5); W = c.clientWidth; H = c.clientHeight; c.width = W * k; c.height = H * k; }
    function face(p, f) { x.fillStyle = f; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(p[2], p[3]); x.lineTo(p[4], p[5]); x.lineTo(p[6], p[7]); x.closePath(); x.fill(); }
    function draw(t) {
      x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H);
      var ox = W < 700 ? W * 0.62 : W * 0.8, oy = H * 0.62 - N * h;
      for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) {
        var v = 0.5 + 0.24 * Math.sin(i * 0.42 + t * 0.35) + 0.2 * Math.cos(j * 0.36 - t * 0.27) + 0.1 * Math.sin((i * 7 + j * 13) % 11);
        v = Math.max(0.05, Math.min(1, v));
        var z = v * 120, X = ox + (i - j) * w, Y = oy + (i + j) * h, a = w * 0.8, b = h * 0.8, T = Y - z;
        if (X < -w || X > W + w || T > H || Y + b < 0) continue;
        face([X - a, T, X, T + b, X, Y + b, X - a, Y], mix([10, 52, 96], [18, 92, 164], v));
        face([X + a, T, X, T + b, X, Y + b, X + a, Y], mix([8, 42, 78], [12, 72, 134], v));
        face([X, T - b, X + a, T, X, T + b, X - a, T], mix([24, 84, 146], [143, 199, 248], v * v));
      }
    }
    function loop(n) { if (!on) return; if (n - last > (W < 700 ? 80 : 40)) { last = n; draw(n / 1000); } requestAnimationFrame(loop); }
    // startet erst, wenn die Seite fertig aufgebaut ist
    function begin() {
      size(); draw(0); c.classList.add('on'); addEventListener('resize', function () { size(); draw(last / 1000); });
      if (calm || !('IntersectionObserver' in window)) return;
      setTimeout(function () {
        on = false; new IntersectionObserver(function (e) { var v = e[0].isIntersecting; if (v && !on) { on = true; requestAnimationFrame(loop); } else on = v; }).observe(c);
      }, 1500);
    }
    var idle = window.requestIdleCallback || function (f) { setTimeout(f, 200); };
    doc.readyState === 'complete' ? idle(begin) : addEventListener('load', function () { idle(begin); });
  })();

  setLang(store.get() || 'de');
})();

/* Staying Calm – kleine Animationen & Interaktionen (kein Framework nötig) */
(function () {
  document.documentElement.classList.remove('no-js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Navigation: Glas-Linie beim Scrollen + Mobile-Menü ---- */
  var nav = document.querySelector('.nav');
  if (nav) {
    var onScrollNav = function () { nav.classList.toggle('scrolled', window.scrollY > 8); };
    onScrollNav();
    window.addEventListener('scroll', onScrollNav, { passive: true });
    var toggle = nav.querySelector('.nav-toggle');
    if (toggle) toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* ---- Glas: Lichtreflex folgt der Maus ---- */
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    document.addEventListener('pointermove', function (e) {
      var el = e.target.closest && e.target.closest('.glass');
      if (!el) return;
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  /* ---- Elemente beim Reinscrollen einblenden ---- */
  var revealEls = document.querySelectorAll('.reveal, .reveal-scale, .meter, [data-count]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        if (e.target.hasAttribute('data-count')) countUp(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- Zahl hochzählen, z.B. data-count="25" data-to="40" ---- */
  function countUp(el) {
    var from = +el.getAttribute('data-count'), to = +el.getAttribute('data-to'), suffix = el.getAttribute('data-suffix') || '';
    var t0 = null, dur = 1400;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from * e) + '–' + Math.round(to * e) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---- Startseite: Punkt schrumpft beim Scrollen in das Logo oben links ---- */
  var dot = document.querySelector('.calm-dot');
  var brandDot = document.querySelector('.nav .brand-dot');
  if (dot && brandDot) {
    var heroEl = dot.closest('.hero');
    var dotTick = function () {
      var p = Math.max(0, Math.min(1, window.scrollY / (heroEl.offsetHeight * 0.85)));
      if (nav) nav.classList.toggle('scrolled-past', window.scrollY > heroEl.offsetHeight + (document.querySelector('.story') ? document.querySelector('.story').offsetHeight : 0) - 60);
      if (reduce) return;
      dot.style.animationPlayState = p > 0.02 ? 'paused' : 'running';
      var a = dot.getBoundingClientRect(), b = brandDot.getBoundingClientRect();
      // Ausgangsposition ohne Transform berechnen
      dot.style.transform = 'none';
      a = dot.getBoundingClientRect();
      var e = p * p * (3 - 2 * p);
      var dx = (b.left + b.width / 2) - (a.left + a.width / 2);
      var dy = (b.top + b.height / 2) - (a.top + a.height / 2);
      var sc = 1 + (b.width / a.width - 1) * e;
      dot.style.transform = 'translate(' + dx * e + 'px,' + dy * e + 'px) scale(' + sc + ')';
      dot.style.opacity = String(1 - Math.max(0, (p - 0.75) / 0.25));
    };
    dotTick();
    window.addEventListener('scroll', function () { requestAnimationFrame(dotTick); }, { passive: true });
    window.addEventListener('resize', dotTick);
  }

  /* ---- Hero: Text wird beim Runterscrollen kleiner und blasser ---- */
  var heroInner = document.querySelector('.hero .hero-inner');
  if (heroInner && !reduce) {
    var hero = heroInner.closest('.hero');
    var heroTick = function () {
      var h = hero.offsetHeight, y = Math.min(window.scrollY, h);
      var p = y / h;
      heroInner.style.transform = 'translateY(' + (p * 120) + 'px) scale(' + (1 - p * 0.12) + ')';
      heroInner.style.opacity = String(1 - p * 1.3);
    };
    heroTick();
    window.addEventListener('scroll', function () { requestAnimationFrame(heroTick); }, { passive: true });
  }

  /* ---- Story: Sätze leuchten nacheinander auf ---- */
  document.querySelectorAll('.story').forEach(function (story) {
    var lines = story.querySelectorAll('.story-line');
    if (reduce) { lines.forEach(function (l) { l.style.opacity = 1; }); return; }
    var tick = function () {
      var r = story.getBoundingClientRect();
      var total = story.offsetHeight - window.innerHeight;
      var p = Math.max(0, Math.min(1, -r.top / total));
      var n = lines.length;
      lines.forEach(function (l, i) {
        var start = i / (n + 0.4), local = (p - start) * (n + 0.4) * 1.6;
        l.style.opacity = String(0.16 + 0.84 * Math.max(0, Math.min(1, local)));
      });
    };
    tick();
    window.addEventListener('scroll', function () { requestAnimationFrame(tick); }, { passive: true });
    window.addEventListener('resize', tick);
  });

  /* ---- Segment-Schalter / Tabs ---- */
  document.querySelectorAll('[data-tabs]').forEach(function (box) {
    var btns = box.querySelectorAll('[data-tab]');
    var panels = box.querySelectorAll('[data-panel]');
    function show(key) {
      btns.forEach(function (b) {
        var on = b.getAttribute('data-tab') === key;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      panels.forEach(function (p) {
        var on = p.getAttribute('data-panel') === key;
        p.hidden = !on;
        if (on) { p.classList.remove('fade-swap'); void p.offsetWidth; p.classList.add('fade-swap'); }
      });
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-tab')); }); });
    if (btns[0]) show(btns[0].getAttribute('data-tab'));
  });

  /* ---- Panik-Kreislauf: aktiver Schritt folgt dem Scrollen ---- */
  var loop = document.querySelector('.loop');
  if (loop) {
    var nodes = loop.querySelectorAll('.loop-node');
    var steps = loop.querySelectorAll('.loop-step');
    var n = nodes.length;
    nodes.forEach(function (node, i) {
      var a = (i / n) * Math.PI * 2 - Math.PI / 2;
      node.style.left = (50 + Math.cos(a) * 38) + '%';
      node.style.top = (50 + Math.sin(a) * 38) + '%';
    });
    var setActive = function (i) {
      steps.forEach(function (s, k) { s.classList.toggle('active', k === i); });
      nodes.forEach(function (s, k) { s.classList.toggle('active', k === i); });
    };
    setActive(0);
    if ('IntersectionObserver' in window) {
      var lo = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) setActive([].indexOf.call(steps, e.target)); });
      }, { rootMargin: '-45% 0px -45% 0px' });
      steps.forEach(function (s) { lo.observe(s); });
    }
  }

  /* ---- Atemübung (4 Sek. ein – 4 halten – 6 aus) ---- */
  document.querySelectorAll('[data-breath]').forEach(function (box) {
    var circle = box.querySelector('.breath-circle');
    var label = box.querySelector('.breath-label');
    var btn = box.querySelector('button');
    var phases = [
      { t: 'Breathe in', s: 4, scale: 1 },
      { t: 'Hold', s: 4, scale: 1 },
      { t: 'Breathe out', s: 6, scale: 0.45 }
    ];
    var running = false, timer = null, i = 0, rounds = 0;
    function run() {
      var ph = phases[i];
      circle.style.transition = 'transform ' + ph.s + 's cubic-bezier(.45,0,.55,1)';
      circle.style.transform = 'scale(' + ph.scale + ')';
      var left = ph.s;
      label.innerHTML = ph.t + '<small>' + left + '</small>';
      var count = setInterval(function () {
        left--; if (left > 0) label.innerHTML = ph.t + '<small>' + left + '</small>';
      }, 1000);
      timer = setTimeout(function () {
        clearInterval(count);
        i = (i + 1) % phases.length;
        if (i === 0) rounds++;
        if (rounds >= 4) { stop('Well done.<small>Feeling a bit calmer?</small>'); return; }
        if (running) run();
      }, ph.s * 1000);
      timer.count = count;
    }
    function stop(msg) {
      running = false; clearTimeout(timer); if (timer) clearInterval(timer.count);
      circle.style.transition = 'transform 1.2s ease'; circle.style.transform = 'scale(.45)';
      label.innerHTML = msg || 'Ready?<small>4 rounds · about 1 minute</small>';
      btn.textContent = 'Start'; i = 0; rounds = 0;
    }
    btn.addEventListener('click', function () {
      if (running) { stop(); return; }
      running = true; btn.textContent = 'Stop'; run();
    });
  });
})();

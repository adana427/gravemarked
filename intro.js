// The opening: light runs down the crack in the crest, the shield breaks along it and the screen opens onto the fight.
// Loaded in <head>, so the page never flashes first. Without scripts there is no opening and the page is simply there.
(function () {
  'use strict';
  // Language: a Spanish or Portuguese browser lands on its own page, unless the visitor chose a language before.
  var choice = null;
  try { choice = localStorage.getItem('gm-lang'); } catch (e) { /* storage blocked */ }
  if (/[?&]lang=en\b/.test(location.search)) {
    try { localStorage.setItem('gm-lang', 'en'); } catch (e) { /* storage blocked */ }
  } else if (location.pathname === '/' || location.pathname === '/index.html') {
    var speak = choice || (navigator.language || '').slice(0, 2).toLowerCase();
    if (speak === 'es' || speak === 'pt' || speak === 'zh' || speak === 'ru') { location.replace('/' + speak + '/' + location.search + location.hash); return; }
  }
  var root = document.documentElement, KEY = 'gm-intro';
  var seen = false;
  try { seen = sessionStorage.getItem(KEY) === '1'; } catch (e) { /* storage blocked: show it */ }
  // A link to a section, a second visit and reduced motion go straight to the page.
  if (location.hash.length > 1 || seen || matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
  root.classList.add('gated');

  // The crack as it is painted on the crest, in pixels of crest.webp (720 x 508).
  var CRACK = [[190, 150], [235, 205], [269, 237], [299, 262], [330, 287], [354, 312], [378, 337], [411, 362], [421, 387], [450, 412], [468, 455], [500, 500]];
  // Sideways steps of the crack outside the crest, so it looks torn and not ruled.
  var TEAR = [0, 16, -9, 22, 5, -18, 12, -6, 20, -12, 8, 0];

  document.addEventListener('DOMContentLoaded', function () {
    var gate = document.getElementById('gate'), button = document.getElementById('gate-enter');
    var halves = gate.querySelectorAll('.half'), crest = gate.querySelector('.half img');
    var lines = gate.querySelectorAll('.crack path'), rest = document.querySelectorAll('body > :not(#gate):not(script)');
    var progress = 0, opened = false, idle, frame, touchY = null, light = 0, length = 1, inside = [0, 1];
    rest.forEach(function (el) { el.inert = true; });

    function shape() {
      var w = innerWidth, h = innerHeight, r = crest.getBoundingClientRect(), k = r.width / 720;
      var pts = CRACK.map(function (p) { return [r.left + p[0] * k, r.top + p[1] * k]; });
      var a = pts[0], z = pts[pts.length - 1], len = Math.hypot(z[0] - a[0], z[1] - a[1]);
      var ux = (z[0] - a[0]) / len, uy = (z[1] - a[1]) / len, far = Math.hypot(w, h), before = [], after = [], i, d;
      for (i = TEAR.length - 1; i > 0; i--) { d = far * i / TEAR.length; before.push([a[0] - ux * d - uy * TEAR[i], a[1] - uy * d + ux * TEAR[i]]); }
      for (i = 1; i < TEAR.length; i++) { d = far * i / TEAR.length; after.push([z[0] + ux * d + uy * TEAR[i], z[1] + uy * d - ux * TEAR[i]]); }
      var all = before.concat(pts, after);
      var px = all.map(function (p) { return p[0].toFixed(1) + 'px ' + p[1].toFixed(1) + 'px'; });
      var last = all[all.length - 1], first = all[0];
      halves[0].style.clipPath = 'polygon(' + px.join(',') + ',' + (last[0] + far) + 'px ' + (last[1] - far) + 'px,' + (first[0] + far) + 'px ' + (first[1] - far) + 'px)';
      halves[1].style.clipPath = 'polygon(' + px.join(',') + ',' + (last[0] - far) + 'px ' + (last[1] + far) + 'px,' + (first[0] - far) + 'px ' + (first[1] + far) + 'px)';
      var path = 'M' + all.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L');
      lines.forEach(function (l) { l.setAttribute('d', path); });
      length = lines[0].getTotalLength();
      // Where the crest begins and ends along the whole line.
      function run(list) { var s = 0; for (var n = 1; n < list.length; n++) { s += Math.hypot(list[n][0] - list[n - 1][0], list[n][1] - list[n - 1][1]); } return s; }
      inside = [run(before.concat([a])), run(before.concat(pts))];
      paint();
    }
    // 0 to 0.7: light fills the crack in the crest. 0.7 to 1: it tears on to both edges of the screen.
    function paint() {
      var grow = Math.min(1, light / 0.7), out = Math.max(0, (light - 0.7) / 0.3);
      var from = inside[0] * (1 - out), to = inside[0] + (inside[1] - inside[0]) * grow + (length - inside[1]) * out;
      lines.forEach(function (l) { l.style.strokeDasharray = '0 ' + from + ' ' + Math.max(0, to - from) + ' ' + length; });
      gate.style.setProperty('--gap', (light * 5).toFixed(2) + 'px');
    }

    // Sparks rise from the crack while the opening is on the screen.
    var canvas = gate.querySelector('canvas'), ctx = canvas.getContext('2d'), sparks = [];
    function size() { var d = Math.min(2, devicePixelRatio || 1); canvas.width = innerWidth * d; canvas.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0); shape(); }
    function spark() {
      var r = crest.getBoundingClientRect(), p = CRACK[1 + Math.floor(Math.random() * 10)], k = r.width / 720, teal = Math.random() < 0.65;
      return { x: r.left + p[0] * k, y: r.top + p[1] * k, vx: (Math.random() - 0.5) * 0.7, vy: -0.25 - Math.random() * 0.9, r: 0.6 + Math.random() * 1.7, life: 1, fade: 0.004 + Math.random() * 0.008, c: teal ? '82,224,208' : '243,196,110' };
    }
    function tick() {
      light += (progress - light) * (opened ? 0.24 : 0.07); paint();
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      if (sparks.length < 70 && Math.random() < 0.15 + light * 0.8) { sparks.push(spark()); }
      sparks = sparks.filter(function (s) { return s.life > 0; });
      sparks.forEach(function (s) { s.x += s.vx + Math.sin(s.y / 24) * 0.25; s.y += s.vy; s.life -= s.fade; ctx.fillStyle = 'rgba(' + s.c + ',' + Math.max(0, s.life) + ')'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill(); });
      frame = requestAnimationFrame(tick);
    }

    function open() {
      if (opened) { return; }
      opened = true; progress = 1; clearTimeout(idle);
      gate.classList.add('break');
      setTimeout(function () { gate.classList.add('open'); root.classList.add('entering'); }, 380);
      setTimeout(function () {
        cancelAnimationFrame(frame); gate.remove();
        root.classList.remove('gated', 'entering'); rest.forEach(function (el) { el.inert = false; });
        try { sessionStorage.setItem(KEY, '1'); } catch (e) { /* storage blocked */ }
        document.dispatchEvent(new Event('gm:done')); removeEventListener('resize', size); removeEventListener('keydown', key);
        var title = document.getElementById('title'); if (title) { title.focus({ preventScroll: true }); }
      }, 1650);
    }
    function wait() { clearTimeout(idle); idle = setTimeout(open, 7000); }
    function push(by) { if (opened) { return; } progress = Math.max(0.34, Math.min(1, progress + by)); wait(); if (progress >= 1) { open(); } }
    function key(e) { if (e.key === 'Escape' || e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); open(); } }

    button.addEventListener('click', open);
    gate.addEventListener('wheel', function (e) { e.preventDefault(); if (e.deltaY > 0) { push(Math.min(0.2, e.deltaY / 700)); } }, { passive: false });
    gate.addEventListener('touchstart', function (e) { touchY = e.touches[0].clientY; }, { passive: true });
    gate.addEventListener('touchmove', function (e) { e.preventDefault(); var y = e.touches[0].clientY; push(Math.abs(y - touchY) / 260); touchY = y; }, { passive: false });
    addEventListener('keydown', key); addEventListener('resize', size);
    function start() { size(); gate.classList.add('ready'); progress = 0.34; tick(); wait(); button.focus({ preventScroll: true }); }
    if (crest.complete) { start(); } else { crest.onload = start; crest.onerror = open; }
  });
}());

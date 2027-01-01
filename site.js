(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  document.documentElement.classList.add('js');

  /* The few words the scripts write themselves, in the page's language. */
  var WORDS = {
    en: { play: 'Play the film', pause: 'Pause the film', day: 'Day', sunset: 'Sunset', night: 'Night', send: 'Sign up for testing', sending: 'Sending', preview: 'This is a preview, so nothing was sent. On the real site the thank-you message shows here.' },
    es: { play: 'Reproducir la pel\u00edcula', pause: 'Pausar la pel\u00edcula', day: 'D\u00eda', sunset: 'Atardecer', night: 'Noche', send: 'Inscr\u00edbete para las pruebas', sending: 'Enviando', preview: 'Esto es una vista previa, as\u00ed que no se envi\u00f3 nada. En el sitio real aqu\u00ed aparece el mensaje de agradecimiento.' },
    pt: { play: 'Reproduzir o filme', pause: 'Pausar o filme', day: 'Dia', sunset: 'P\u00f4r do sol', night: 'Noite', send: 'Inscreva-se para os testes', sending: 'Enviando', preview: 'Isto \u00e9 uma pr\u00e9via, ent\u00e3o nada foi enviado. No site real a mensagem de agradecimento aparece aqui.' },
    zh: { play: '\u64ad\u653e\u5f71\u7247', pause: '\u6682\u505c\u5f71\u7247', day: '\u767d\u5929', sunset: '\u65e5\u843d', night: '\u591c\u665a', send: '\u62a5\u540d\u53c2\u52a0\u6d4b\u8bd5', sending: '\u53d1\u9001\u4e2d', preview: '\u8fd9\u662f\u9884\u89c8\uff0c\u6ca1\u6709\u53d1\u9001\u4efb\u4f55\u5185\u5bb9\u3002' },
    ru: { play: '\u0412\u043a\u043b\u044e\u0447\u0438\u0442\u044c \u0444\u0438\u043b\u044c\u043c', pause: '\u041e\u0441\u0442\u0430\u043d\u043e\u0432\u0438\u0442\u044c \u0444\u0438\u043b\u044c\u043c', day: '\u0414\u0435\u043d\u044c', sunset: '\u0417\u0430\u043a\u0430\u0442', night: '\u041d\u043e\u0447\u044c', send: '\u0417\u0430\u043f\u0438\u0441\u0430\u0442\u044c\u0441\u044f \u043d\u0430 \u0442\u0435\u0441\u0442', sending: '\u041e\u0442\u043f\u0440\u0430\u0432\u043a\u0430', preview: '\u042d\u0442\u043e \u043f\u0440\u0435\u0434\u043f\u0440\u043e\u0441\u043c\u043e\u0442\u0440, \u043d\u0438\u0447\u0435\u0433\u043e \u043d\u0435 \u043e\u0442\u043f\u0440\u0430\u0432\u043b\u0435\u043d\u043e.' }
  };
  var W = WORDS[(document.documentElement.lang || 'en').slice(0, 2)] || WORDS.en;

  /* Hero film: the picture first, the film after the page has loaded, only while it is on the screen. */
  var film = $('#fight'), toggle = $('#film-toggle'), stopped = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (navigator.connection && navigator.connection.saveData) { stopped = true; }
  var near = true;
  function sync() {
    if (!stopped && near && !document.hidden) {
      if (!film.src) { film.src = matchMedia('(max-width: 820px)').matches ? '/assets/fight-phone.mp4' : '/assets/fight-wide.mp4'; }
      film.play().catch(function () {});
    } else { film.pause(); }
    toggle.setAttribute('aria-label', stopped ? W.play : W.pause);
    toggle.classList.toggle('stopped', stopped);
  }
  toggle.hidden = false;
  toggle.onclick = function () { stopped = !stopped; sync(); };
  film.addEventListener('playing', function () { film.classList.add('on'); });
  new IntersectionObserver(function (e) { near = e[0].isIntersecting; sync(); }).observe(film);
  document.addEventListener('visibilitychange', sync);
  if (document.readyState === 'complete') { sync(); } else { near = false; addEventListener('load', function () { near = film.getBoundingClientRect().bottom > 0; sync(); }); }

  /* The whole fight with sound, and pictures in full size. */
  var show = $('#show');
  function present(el) {
    show.querySelector('.stage').replaceChildren(el); show.showModal(); document.dispatchEvent(new Event('gm:show'));
  }
  show.addEventListener('close', function () { show.querySelector('.stage').replaceChildren(); near = film.getBoundingClientRect().bottom > 0; sync(); });
  show.addEventListener('click', function (e) { if (e.target === show || e.target.closest('.close')) { show.close(); } });
  $('#watch').addEventListener('click', function (e) {
    e.preventDefault();
    var v = document.createElement('video');
    v.src = this.getAttribute('href'); v.controls = true; v.playsInline = true; v.poster = '/assets/poster-wide.webp';
    present(v); near = false; sync(); v.play().catch(function () {});
  });
  document.querySelectorAll('a.zoom').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault(); var i = new Image(); i.src = a.getAttribute('href'); i.alt = a.querySelector('img').alt; present(i);
    });
  });

  /* Day, sunset, night: three pictures from the same spot, one slider. */
  var hour = $('#hour'), sunset = $('#hour-sunset'), night = $('#hour-night');
  if (hour) {
    hour.parentElement.hidden = false;
    function turn() {
      var v = hour.value / 50;
      sunset.style.opacity = Math.min(1, v); night.style.opacity = Math.max(0, v - 1);
      hour.setAttribute('aria-valuetext', v < 0.5 ? W.day : v < 1.5 ? W.sunset : W.night);
    }
    hour.addEventListener('input', turn); turn();
  }

  /* Smooth wheel scrolling with a mouse; phones keep their own touch scrolling. */
  if (window.Lenis && matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
    var lenis = new Lenis({ duration: 1.15, easing: function (t) { return 1 - Math.pow(2, -10 * t); }, smoothWheel: true, anchors: { offset: -60 }, autoRaf: true });
    if (document.documentElement.classList.contains('gated')) { lenis.stop(); }
    document.addEventListener('gm:done', function () { lenis.start(); });
    show.addEventListener('close', function () { lenis.start(); });
    document.addEventListener('gm:show', function () { lenis.stop(); });
  }

  /* Phone menu: closes after a tap on a link, a tap outside and Escape. */
  var menu = $('#menu');
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) { menu.open = false; } });
  document.addEventListener('click', function (e) { if (!menu.contains(e.target)) { menu.open = false; } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });

  /* A class card takes you to the form with that class already chosen. */
  var pick = $('#signup-class');
  document.querySelectorAll('[data-class]').forEach(function (a) { a.addEventListener('click', function () { pick.value = a.dataset.class; }); });

  /* Sections rise once. */
  var rise = new IntersectionObserver(function (list) { list.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rise.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rise').forEach(function (el) { rise.observe(el); });

  /* Sign-up: known source, simple bot trap, and thanks only after Google has answered. */
  var form = $('#signup-form'), heard = $('#signup-heard'), sink = $('#signup-sink'), send = form.querySelector('button'), late = $('#signup-late'), sent = false, timer;
  var known = { tiktok: 'TikTok', instagram: 'Instagram', youtube: 'YouTube', facebook: 'Facebook', x: 'X', twitter: 'X', discord: 'Discord', reddit: 'Reddit', friend: 'A friend' };
  var from = (new URLSearchParams(location.search).get('from') || '').toLowerCase();
  if (known[from]) { heard.value = known[from]; }

  /* Language switch: remembers the choice and keeps the "from" of a social link. */
  document.querySelectorAll('.lang a').forEach(function (a) {
    if (known[from]) { a.href = a.getAttribute('href') + (a.getAttribute('href').indexOf('?') < 0 ? '?' : '&') + 'from=' + from; }
    a.addEventListener('click', function (e) { e.stopPropagation(); try { localStorage.setItem('gm-lang', a.lang.slice(0, 2)); } catch (e) { /* storage blocked */ } });
  });
  function thanks() { clearTimeout(timer); form.hidden = true; var t = $('#signup-thanks'); t.hidden = false; t.focus(); }
  sink.addEventListener('load', function () { if (sent) { thanks(); } });
  $('#signup-lang').value = (document.documentElement.lang || 'en').slice(0, 2);
  form.addEventListener('submit', function (e) {
    if ($('#signup-site').value) { e.preventDefault(); return; }
    // Remove data-preview from the form to go live.
    if (form.hasAttribute('data-preview')) { e.preventDefault(); $('#signup-thanks p').textContent = W.preview; thanks(); return; }
    sent = true; send.disabled = true; send.textContent = W.sending; late.hidden = true;
    timer = setTimeout(function () { sent = false; send.disabled = false; send.textContent = W.send; late.hidden = false; late.focus(); }, 15000);
  });
}());

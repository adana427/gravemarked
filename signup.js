// Sign-up form: preselects where the visitor came from, blocks simple bots, shows the thank-you.
(function () {
  'use strict';
  var form = document.getElementById('signup-form');
  if (!form) { return; }
  var heard = document.getElementById('signup-heard');
  var known = { tiktok: 'TikTok', instagram: 'Instagram', youtube: 'YouTube', facebook: 'Facebook', x: 'X', twitter: 'X', discord: 'Discord', reddit: 'Reddit', friend: 'A friend' };
  try {
    var from = (new URLSearchParams(window.location.search).get('from') || '').toLowerCase();
    if (known[from] && heard) { heard.value = known[from]; }
  } catch (e) { /* older browser: the visitor picks it by hand */ }
  form.addEventListener('submit', function (ev) {
    var trap = document.getElementById('signup-site');
    if (trap && trap.value) { ev.preventDefault(); return; }
    window.setTimeout(function () {
      form.hidden = true;
      var thanks = document.getElementById('signup-thanks');
      if (thanks) { thanks.hidden = false; thanks.scrollIntoView({ block: 'center' }); }
    }, 600);
  });
}());
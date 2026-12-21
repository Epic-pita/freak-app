/* The trial copy only. Loaded before everything else. The trial pages sit on the same site as the real ones, so everything they keep on the
   phone gets a name of its own: the real app and the real schedule on this phone never see it, and it never sees theirs. */
(function () {
  'use strict';
  var WORKER = location.pathname.indexOf('/t2-worker/') !== -1, P = WORKER ? 't2w:' : 't2m:', API = 'https://script.google.com/macros/s/AKfycbxbWor-Av_lBUTIy5UvDgQmNnxOcXkFsmvTYISqKyDYt4N99wOk8XjUwZdUNz15heVdzA/exec';
  var S = Storage.prototype, g = S.getItem, s = S.setItem, r = S.removeItem;
  S.getItem = function (k) { return g.call(this, P + k); };
  S.setItem = function (k, v) { return s.call(this, P + k, v); };
  S.removeItem = function (k) { return r.call(this, P + k); };
  try { if (navigator.serviceWorker) navigator.serviceWorker.register = function () { return new Promise(function () {}); }; } catch (e) { /* none here */ }
  function line(text) {
    var d = document.getElementById('tryLine');
    if (!d) {
      d = document.createElement('div'); d.id = 'tryLine'; d.dir = 'rtl';
      d.style.cssText = 'background:#7a4b00;color:#fff;font:14px/1.5 system-ui,sans-serif;padding:6px 12px;text-align:center;position:relative;z-index:5';
      document.body.insertBefore(d, document.body.firstChild);
    }
    d.textContent = text;
  }
  var isApp = !/\/schedule\/[^/]*$/.test(location.pathname);
  document.addEventListener('DOMContentLoaded', function () {
    line(WORKER ? 'ניסיון, בתור עובד רגיל. האנשים מומצאים ושום דבר לא נרשם במערכת האמיתית.' : 'ניסיון, בתור מנהל. האנשים מומצאים ושום דבר לא נרשם במערכת האמיתית.');
    if (!WORKER || !isApp || localStorage.getItem('freak_app_session')) return;
    line('נכנסים בתור עובד לדוגמה…');
    var tries = 0;
    (function go() {
      tries++;
      fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ a: 'tryas' }) })
        .then(function (x) { return x.json(); })
        .then(function (a) {
          if (a && a.ok && a.sid) { localStorage.setItem('freak_app_session', JSON.stringify(a.sid)); location.reload(); return; }
          throw new Error('no');
        })
        .catch(function () { if (tries < 3) setTimeout(go, 1500); else line('לא הצלחנו להיכנס בתור עובד לדוגמה. לרענן את הדף.'); });
    })();
  });
})();

/* The trial copy only. Loaded before everything else. The trial pages sit on the same site as the real ones, so everything they keep on the
   phone gets a name of its own: the real app and the real schedule on this phone never see it, and it never sees theirs. */
(function () {
  'use strict';
  var WORKER = /\/t\d-worker\//.test(location.pathname), P = WORKER ? 't2w:' : 't2m:', API = 'https://script.google.com/macros/s/AKfycbycDfj596vsJ1Q6YhwkTsmvcdHRgrmSeVVEQJPhWI4Krf1-iD4XOOCooyCIMx92AWQaWA/exec';
  var S = Storage.prototype, g = S.getItem, s = S.setItem, r = S.removeItem;
  S.getItem = function (k) { return g.call(this, P + k); };
  S.setItem = function (k, v) { return s.call(this, P + k, v); };
  S.removeItem = function (k) { return r.call(this, P + k); };
  try { if (navigator.serviceWorker) if (!/\/schedule\/push\//.test(location.pathname)) navigator.serviceWorker.register = function () { return new Promise(function () {}); }; } catch (e) { /* none here */ }
  function line(text) {
    var d = document.getElementById('tryLine');
    if (!d) {
      d = document.createElement('div'); d.id = 'tryLine'; d.dir = 'rtl';
      d.style.cssText = 'background:#7a4b00;color:#fff;font:14px/1.5 system-ui,sans-serif;padding:6px 12px;text-align:center;position:relative;z-index:5';
      document.body.insertBefore(d, document.body.firstChild);
    }
    d.textContent = text;
  }
  // What the sign-in service answered to this page, in the strip: one picture of the screen then tells what happened. No name, no number, no key.
  var said = 'שירות הכניסה: עוד לא ענה', first = '', f0 = window.fetch;
  function strip() { if (first) line(first + ' [גרסה 02:12 · ' + said + ']'); }
  if (!/\/schedule\//.test(location.pathname)) window.fetch = function (u, o) {
    var out = f0.apply(this, arguments), isMe = false;
    try { isMe = JSON.parse(o.body).a === 'me'; } catch (e) { /* another request */ }
    if (isMe) out.then(function (x) { return x.clone().json(); }).then(function (a) {
      said = a && a.ok === true ? 'שירות הכניסה: ענה · ניהול הרשאות: ' + (a.me && a.me.admin === true ? 'כן' : 'לא') : 'שירות הכניסה: תקלה (' + String(a && a.code).slice(0, 20) + ')'; strip();
    }).catch(function () { said = 'שירות הכניסה: לא ענה'; strip(); });
    return out;
  };
  var isApp = !/\/schedule\//.test(location.pathname);
  document.addEventListener('DOMContentLoaded', function () {
    first = WORKER ? 'ניסיון, בתור עובד רגיל. האנשים מומצאים ושום דבר לא נרשם במערכת האמיתית.' : 'ניסיון, בתור מנהל. האנשים מומצאים ושום דבר לא נרשם במערכת האמיתית.'; if (isApp) strip(); else line(first);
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

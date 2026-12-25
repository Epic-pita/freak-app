/*
 * FREAK צוות: the admin screen (b1.11, 21/12/2026). One line per active staff member; inside, a switch per thing the sign-in service really opens or
 * closes. The page holds no list and keeps nothing on the phone: every opening and every change is answered by the service with what is written now.
 *   - a switch moves only after the service says it is written; there is no "looks saved";
 *   - no answer (no signal, a slow Google) = the page asks again what is written, and says saved, not saved, or not known;
 *   - the service refuses whoever is not an admin; hiding this page protects nothing and is not meant to.
 * Nodes are built with createElement / textContent only.
 */
(function () {
  'use strict';
  if (window.top !== window.self) return;
  var L = window.FreakLogic, CFG = window.FREAK_CONFIG || {};
  var APP_URL = 'https://epic-pita.github.io/freak-app/';
  var $ = function (id) { return document.getElementById(id); };
  var data = null, order = [], opened = {}, busy = '', ask = null, stale = false, timer = 0, back = '', drawn = {};

  // t = the switch, s = what it holds today, on / off = what the person will see. Only what a server enforces is here.
  var SW = {
    manager: { t: 'רואה את מסך הניהול', s: 'מסך הניהול, הלוח, משימות ספקים, דף ההזמנה, אישורים בסידור ועריכה של גיליונות הניהול', short: 'ניהול', name: 'מסך הניהול',
      on: 'מסך הניהול ייפתח בפתיחה הבאה של האפליקציה. בסידור: תוך חמש דקות.',
      off: 'מסך הניהול ייסגר בפתיחה הבאה של האפליקציה. בסידור: תוך חמש דקות. קוד אישי ישן או רישום קבוע כמאשר בסידור לא נסגרים מכאן. גישה שניתנה ביד בדרייב לא נסגרת מכאן.' },
    dm: { t: 'רואה את מסך המנחים', s: 'הקבוצות, הנוכחות והשעות של המנחים', short: 'מנחים', name: 'מסך המנחים',
      on: 'מסך המנחים ייפתח בפתיחה הבאה של האפליקציה.', off: 'מסך המנחים ייסגר בפתיחה הבאה של האפליקציה. האפליקציה הישנה של המנחים עוד נפתחת עם הקוד המשותף.' },
    owner: { t: 'רואה את המסכים של הבעלים', s: 'כל מה שבמסך הניהול וגם שינוי היעד החודשי, תקציר המייל והשאלות הפתוחות', short: 'בעלים', name: 'המסכים של הבעלים', sure: 'on', opened: 'נפתחו', closed: 'נסגרו',
      on: 'המסכים של הבעלים ייפתחו בפתיחה הבאה של האפליקציה.', off: 'המסכים של הבעלים ייסגרו בפתיחה הבאה של האפליקציה. בסידור: תוך חמש דקות. קוד אישי ישן לא נסגר מכאן.' },
    admin: { t: 'משנה הרשאות', s: 'נכנס למסך הזה ופותח או סוגר לכל אחד', short: 'הרשאות', name: 'שינוי ההרשאות', sure: 'both',
      on: 'מסך ההרשאות ייפתח בפתיחה הבאה של האפליקציה.', off: 'מסך ההרשאות נסגר עכשיו.' }
  };
  var DEP = {
    all: { t: 'פועל בכל החנות', s: 'בלי הגבלה למחלקה', name: 'ההרשאה לפעול בכל החנות' }, cards: { t: 'פועל בקלפים ובחנות', s: '', name: 'ההרשאה לפעול בקלפים ובחנות' },
    roleplay: { t: 'פועל במשחקי תפקידים ובפעילויות', s: 'חוגים, ימי כיף ומנחים', name: 'ההרשאה לפעול במשחקי תפקידים ובפעילויות' },
    board: { t: 'פועל במשחקי לוח', s: '', name: 'ההרשאה לפעול במשחקי לוח' }
  };
  var DEP_ORDER = ['all', 'cards', 'roleplay', 'board'];
  DEP_ORDER.forEach(function (d) {
    var w = DEP[d];
    w.opened = 'נפתחה'; w.closed = 'נסגרה'; w.on = 'נרשם. זה תקף בפתיחה הבאה של כל מסך.'; w.off = w.on;
  });
  /** Sheets of a person that are still open: tried again by every opening, unless the list of sheets is empty (then nothing tries). */
  function leftText() {
    return 'עריכת הגיליונות עוד לא נסגרה. ' + (data && data.noRetry ? 'רשימת הגיליונות לשיתוף ריקה ולכן זה לא ינוסה שוב מכאן: סוגרים את הגישה ביד בדרייב.' : 'זה ינוסה שוב בכל פתיחה של המסך הזה.');
  }
  function has(o, k) { return typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k); }
  function word(what) { return has(SW, what) ? SW[what] : has(DEP, what) ? DEP[what] : null; }

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function btn(text, cls, fn) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function show(id, on) { $(id).classList.toggle('hide', !on); }
  function say(text, bad) {
    clearTimeout(timer);
    $('msg').textContent = text; $('msg').className = bad ? 'bad' : '';
    if (!text) $('msg').className = 'hide'; else if (!bad) timer = setTimeout(function () { say(''); }, 9000);
  }

  /* ---------- the service ---------- */
  function sid() { try { return L.cleanSid(JSON.parse(localStorage.getItem('freak_app_session'))); } catch (e) { return ''; } }
  function post(body, ms) {
    var tries = 0;
    function once() {
      var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, ms);
      return fetch(CFG.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), redirect: 'follow', signal: ctl.signal })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j && j.code === 'GET_NOT_POST' && ++tries < 3) return once();   // Google sometimes hands a POST over as a bare GET
          return j && typeof j === 'object' ? j : { ok: false, code: 'retry', net: true };
        })
        // no answer at all (no signal, a timeout, a page that is not the service's): `net`. A "retry" the service answered has no `net`.
        .catch(function () { return { ok: false, code: 'retry', net: true }; })
        .finally(function () { clearTimeout(t); });
    }
    return once();
  }
  /** The answer, checked field by field; null when it is not the screen's answer. */
  function clean(a) {
    if (!a || a.ok !== true || !Array.isArray(a.people) || !Array.isArray(a.log)) return null;
    return {
      me: String(a.me), departments: a.departments === true,
      people: a.people.filter(function (p) { return p && /^EMP-\d{2,6}$/.test(p.emp); }).map(function (p) {
        return { emp: p.emp, name: L.cleanName(p.name) || p.emp, manager: p.manager === true, dm: p.dm === true, owner: p.owner === true, admin: p.admin === true,
          deps: Array.isArray(p.deps) ? p.deps.filter(function (d) { return has(DEP, d); }) : [], mail: p.mail === true, entered: p.entered === true, other: p.other === true };
      }),
      left: Array.isArray(a.sheetsLeft) ? a.sheetsLeft.filter(function (e) { return /^EMP-\d{2,6}$/.test(e); }) : [], noRetry: a.sheetsNoRetry === true,
      gone: Array.isArray(a.adminsGone) ? a.adminsGone.filter(function (g) { return g && /^EMP-\d{2,6}$/.test(g.emp); }).map(function (g) { return { emp: g.emp, name: L.cleanName(g.name) || g.emp, gone: true }; }) : [],
      log: a.log.filter(function (c) { return c && word(c.what) && /^\d{4}-\d\d-\d\d \d\d:\d\d/.test(c.at); })
    };
  }
  function person(emp) { return data ? data.people.filter(function (p) { return p.emp === emp; })[0] || null : null; }
  /** An admin who is not active any more: the screen can only close their right. */
  function goneAdmin(emp) { return data ? data.gone.filter(function (g) { return g.emp === emp; })[0] || null : null; }
  function isOn(p, what) { return has(DEP, what) ? p.deps.indexOf(what) >= 0 : p[what] === true; }
  /** The first name; with the staff number beside it where two active people share it, and always for an admin who left (the list is not theirs). */
  function label(p) {
    if (p.gone) return p.name === p.emp ? p.emp : p.name + ' (' + p.emp + ')';
    return p.name + (data.people.filter(function (x) { return x.name === p.name; }).length > 1 ? ' (' + p.emp + ')' : '');
  }

  /** Nothing of the shop stays on the screen. */
  function shut(text) {
    data = null; ask = null; show('screen', false); $('state').textContent = text; show('way', true); say('');
    clear($('people')); clear($('log'));
  }
  /** true = the answer was drawn. */
  function take(ans) {
    var d = clean(ans);
    if (d) {
      data = d; stale = false;
      // The order is set once: people with something open first, then by name. A line never jumps after a switch.
      var rank = function (p) { return p.owner || p.manager || p.admin ? 0 : p.dm ? 1 : 2; };
      var fresh = d.people.filter(function (p) { return order.indexOf(p.emp) < 0; });
      fresh.sort(function (a, b) { return rank(a) - rank(b) || a.name.localeCompare(b.name, 'he') || (a.emp < b.emp ? -1 : 1); });
      order = order.concat(fresh.map(function (p) { return p.emp; }));
      $('state').textContent = ''; show('way', false); show('screen', true); draw();
      return true;
    }
    var code = ans && ans.code;
    if (L.sessionFate(ans) === 'drop') shut(code === 'not_active' ? 'הכניסה סגורה כרגע.' : 'צריך להיכנס שוב דרך FREAK צוות ואז לחזור לכאן.');
    else if (code === 'not_allowed') shut('המסך הזה פתוח רק למי שמנהל את ההרשאות.');
    return false;
  }
  function load() {
    if (busy) return Promise.resolve();
    var s = sid();
    if (!CFG.api || !s) { shut('למסך ההרשאות נכנסים פעם אחת דרך FREAK צוות עם חשבון הגוגל ואז חוזרים לכאן.'); return Promise.resolve(); }
    busy = 'load'; $('refresh').disabled = true;
    if (!data) $('state').textContent = 'טוען…'; else draw();
    return post({ a: 'perms', sid: s }, 40000).then(function (ans) {
      busy = ''; $('refresh').disabled = false;
      if (take(ans)) return;
      if (ans.code !== 'retry') { if (!data && $('state').textContent === 'טוען…') $('state').textContent = 'המסך הזה לא זמין כרגע.'; return; }
      if (data) { draw(); say('לא הצלחתי לרענן. מוצג מה שהיה כתוב קודם.', true); } else $('state').textContent = 'לא הצלחתי לטעון. לבדוק קליטה וללחוץ "רענון".';
    });
  }

  var WHY = { self_admin: 'אי אפשר לסגור את זה לעצמך. רק מנהל הרשאות אחר יכול.', no_person: 'לא נשמר: העובד כבר לא פעיל ברשימת העובדים.', bad_request: 'לא נשמר: המתג הזה לא מופעל עדיין.' };
  function set(emp, what, on) {
    var s = sid(), p = person(emp) || (what === 'admin' && !on ? goneAdmin(emp) : null);
    if (busy || stale || !s || !p) return Promise.resolve();
    back = emp + ' ' + what;                                           // where the keyboard goes back to after the redraws
    var who = label(p);
    busy = emp + ' ' + what; ask = null; say(''); draw();
    var body = { a: 'perm_set', sid: s, emp: emp, what: what, on: on };
    function answered(ans) {
      if (clean(ans)) { busy = ''; take(ans); told(emp, what, on, who); return true; }
      if (ans.code !== 'retry') {                                      // a refusal: nothing was written
        busy = '';
        if (!take(ans) && data) { draw(); say(has(WHY, ans.code) ? WHY[ans.code] : 'לא נשמר. לנסות שוב.', true); }
        return true;
      }
      return false;
    }
    /** The service answered "retry": it has finished with this request, so what is written can be read now and said. */
    function readBack() {
      return post({ a: 'perms', sid: s }, 40000).then(function (now) {
        busy = '';
        if (take(now)) return told(emp, what, on, who);
        unknown(now.net);
      });
    }
    function unknown(net) {
      if (!data) return;
      stale = true; draw();
      say('לא ידוע אם השינוי של ' + who + ' נשמר' + (net ? ', כי אין חיבור. ללחוץ "רענון" כשיש קליטה.' : '. ללחוץ "רענון" בעוד רגע.'), true);
    }
    return post(body, 60000).then(function (ans) {
      if (answered(ans)) return;
      if (!ans.net) return readBack();
      // No answer at all: the first request may still be running on the server. The same request again waits for its lock and is answered with
      // what is written then (a wanted state, so it changes once and writes one line). Reading at once instead could say "not saved" a second too early.
      return post(body, 60000).then(function (again) {
        if (answered(again)) return;
        if (!again.net) return readBack();
        busy = '';
        unknown(true);
      });
    });
  }
  /** After an answer that shows what is written: saved or not, and what the person will see. */
  function told(emp, what, on, who) {
    var p = person(emp), w = word(what);
    if (!data) return;
    if (!p && what === 'admin' && !on) {               // an admin who left: saved when the screen no longer lists them
      return goneAdmin(emp) ? say('לא נשמר: ' + w.name + ' אצל ' + who + '. לנסות שוב.', true) : say('נשמר. ' + who + ': ' + w.off);
    }
    var sheetsLeft = data.left.indexOf(emp) >= 0;
    if (!p || isOn(p, what) !== on) return say('לא נשמר: ' + w.name + ' אצל ' + who + '. לנסות שוב.', true);
    var text = on ? w.on : w.off;
    if (!on && what === 'manager' && p.owner) text = 'מסך הניהול נשאר פתוח, כי המסכים של הבעלים פתוחים.';
    if (!on && what === 'owner' && p.manager) text = 'מסך הניהול נשאר פתוח. מה שיש רק לבעלים ייסגר בפתיחה הבאה של האפליקציה.';
    if (on && what === 'owner' && p.manager) text += ' העריכה של גיליונות הניהול שנפתחה דרך האפליקציה נסגרת למי שמסומן כבעלים.';
    say('נשמר. ' + who + ': ' + text + (sheetsLeft ? ' ' + leftText() : ''), sheetsLeft);
  }

  /* ---------- drawing ---------- */
  function draw() {
    drawPeople(); drawLog();
  }
  function wanted(p) {
    var q = L.cleanName($('q').value);
    return !q || p.name.indexOf(q) >= 0 || p.emp.toLowerCase().indexOf(q.toLowerCase()) >= 0;
  }
  function drawPeople() {
    var box = $('people'), y = window.scrollY, seen = 0;
    clear(box); drawn = {};
    order.forEach(function (emp) {
      var p = person(emp);
      if (!p || !wanted(p)) return;
      seen++; box.appendChild(rowNode(p));
    });
    show('none', seen === 0);
    drawGoneAdmins();
    var gone = data.left.filter(function (e) { return !person(e); });     // not active any more, and a sheet is still open
    show('gone', gone.length > 0);
    $('gone').textContent = gone.length ? 'מי שכבר לא ברשימת הפעילים (' + gone.join(', ') + '): ' + leftText() : '';
    if (back && !busy && !ask) { if (drawn[back] && !drawn[back].disabled) drawn[back].focus({ preventScroll: true }); back = ''; }
    if (window.scrollY !== y) window.scrollTo(0, y);
  }
  /** Admins who are not active any more: still in ADMINS, so an admin again if their status returns. Their one switch closes the right. */
  function drawGoneAdmins() {
    var box = $('goneAdmins');
    clear(box);
    data.gone.forEach(function (g) {
      var n = el('div', 'note'), wait = busy === g.emp + ' admin';
      n.appendChild(el('p', null, label(g) + ': לא ברשימת הפעילים ושינוי ההרשאות עוד פתוח. אם הסטטוס ברשימת העובדים יחזור לפעיל, מסך ההרשאות ייפתח שוב.'));
      var b = btn(wait ? 'שומר…' : 'לסגור את שינוי ההרשאות', 'quiet', function () { press(g, 'admin', true, 'gone'); });
      b.setAttribute('data-gone', g.emp);
      b.disabled = !!busy || stale;
      drawn[g.emp + ' admin'] = b;
      n.appendChild(b);
      if (asked(g.emp, 'admin', 'gone')) n.appendChild(askNode(g, 'admin', true));
      box.appendChild(n);
    });
    show('goneAdmins', data.gone.length > 0);
  }
  function rowNode(p) {
    var d = el('details', 'row'), sum = el('summary'), list = ['manager', 'dm', 'owner', 'admin'].filter(function (k) { return p[k]; }).map(function (k) { return SW[k].short; });
    d.setAttribute('data-emp', p.emp);
    if (opened[p.emp]) d.open = true;
    sum.appendChild(el('span', 'n', label(p)));
    sum.appendChild(el('span', 'has' + (list.length ? ' on' : ''), list.length ? list.join(', ') : 'צוות'));
    d.appendChild(sum);
    d.addEventListener('toggle', function () { opened[p.emp] = d.open; });
    if (data.left.indexOf(p.emp) >= 0) d.appendChild(el('p', 'note', leftText()));
    if (p.other) d.appendChild(el('p', 'note', 'השם של מספר העובד הזה השתנה מאז הכניסה האחרונה. לבדוק שהמתגים מתאימים למי שרשום שם היום.'));
    if (!p.entered) d.appendChild(notIn(p));
    d.appendChild(swNode(p, 'manager'));
    if (p.manager) {
      if (!data.departments) d.appendChild(el('p', 'dim', 'היום מי שמנהל פועל בכל החנות. הבחירה לפי מחלקה תופיע כאן כשהמסכים ידעו לפעול לפיה.'));
      else {
        if (!p.deps.length) d.appendChild(el('p', 'note', 'לא נבחרה מחלקה: רואים הכול ולא פועלים.'));
        DEP_ORDER.forEach(function (k) { if (k === 'all' || p.deps.indexOf('all') < 0) d.appendChild(swNode(p, k)); });   // the whole shop holds the three
      }
    }
    ['dm', 'owner', 'admin'].forEach(function (k) { d.appendChild(swNode(p, k)); });
    return d;
  }
  function notIn(p) {
    var n = el('div', 'note', p.mail ? 'עוד לא הייתה כניסה לאפליקציה עם גוגל. מה שפתוח כאן יופיע מהכניסה הראשונה.' : 'ברשימת העובדים אין מייל תקין ולכן אי אפשר להיכנס לאפליקציה. מוסיפים שם מייל.');
    if (p.mail) n.appendChild(btn('להעתיק את הקישור לאפליקציה', 'quiet', function () {
      var no = function () { say('הקישור לאפליקציה: ' + APP_URL, true); };
      try { navigator.clipboard.writeText(APP_URL).then(function () { say('הקישור הועתק. אפשר להדביק אותו בהודעה.'); }, no); } catch (e) { no(); }
    }));
    return n;
  }
  function swNode(p, what) {
    var w = word(what), on = isOn(p, what), self = what === 'admin' && on && p.emp === data.me, wait = busy === p.emp + ' ' + what;
    var box = el('div', 'sw' + (has(DEP, what) ? ' in' : '')), text = el('div'), id = 'sw_' + p.emp + '_' + what;
    var t = el('b', null, w.t); t.id = id;
    text.appendChild(t);
    if (self) text.appendChild(el('span', 'dim', 'אי אפשר לסגור לעצמך. רק מנהל הרשאות אחר יכול.'));
    else if (w.s) text.appendChild(el('span', 'dim', w.s));
    var b = btn('', 'tg', function () { press(p, what, on, 'sw'); });
    b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', on ? 'true' : 'false'); b.setAttribute('aria-labelledby', id); b.setAttribute('data-sw', what);
    b.appendChild(el('span', null, wait ? 'שומר…' : on ? 'פתוח' : 'סגור')); b.appendChild(el('i'));
    b.disabled = !!busy || stale || self;
    drawn[p.emp + ' ' + what] = b;
    box.appendChild(text); box.appendChild(b);
    if (!asked(p.emp, what, 'sw')) return box;
    var both = el('div');
    both.appendChild(box); both.appendChild(askNode(p, what, on));
    return both;
  }
  /** A press on a switch, on "להחזיר" or on the close of an admin who left: owner and admin ask once more (admin both ways, owner when it opens),
   *  beside the button that was pressed. `on` = what is written now; the wanted state is the other one. */
  function press(p, what, on, where) {
    var w = word(what);
    if (w.sure === 'both' || (w.sure === 'on' && !on)) { ask = { emp: p.emp, what: what, at: where }; draw(); } else set(p.emp, what, !on);
  }
  function asked(emp, what, where) { return !!ask && ask.emp === emp && ask.what === what && ask.at === where; }
  function askNode(p, what, on) {
    var q = el('div', 'ask', (on ? 'לסגור ל' : 'לפתוח ל') + label(p) + ' את ' + word(what).name + '?'), acts = el('div', 'acts');
    acts.appendChild(btn(on ? 'לסגור' : 'לפתוח', '', function () { set(p.emp, what, !on); }));
    acts.appendChild(btn('לא', 'quiet', function () { ask = null; draw(); }));
    q.appendChild(acts);
    return q;
  }
  function drawLog() {
    var box = $('log'), last = {};
    clear(box);
    if (!data.log.length) box.appendChild(el('p', 'dim', 'עוד לא היו שינויים מהמסך הזה.'));
    data.log.forEach(function (c) {
      var p = person(c.emp), key = c.emp + ' ' + c.what, newest = !has(last, key), w = word(c.what);
      last[key] = 1;
      var n = el('div', 'ch'), t = el('div');
      t.appendChild(el('span', null, (p ? label(p) : L.cleanName(c.name) || c.emp) + ': ' + w.name + ', ' + (c.to ? w.opened || 'נפתח' : w.closed || 'נסגר')));
      t.appendChild(el('span', 'dim', c.at.slice(8, 10) + '/' + c.at.slice(5, 7) + ' ' + c.at.slice(11, 16) + ', על ידי ' + (L.cleanName(c.by) || '?')));
      n.appendChild(t);
      // Put back: only the last change of this switch, while it still stands and may be changed from here.
      if (newest && p && isOn(p, c.what) === c.to && !(c.what === 'admin' && c.to && c.emp === data.me) && (!has(DEP, c.what) || data.departments)) {
        // isOn(p, c.what) === c.to here, so "now" is c.to and the way back is the same press as the switch's, with its question for owner and admin.
        var b = btn('להחזיר', 'quiet', function () { press(p, c.what, c.to, 'log'); });
        b.setAttribute('aria-label', 'להחזיר: ' + (c.to ? 'לסגור' : 'לפתוח') + ' ל' + label(p) + ' את ' + w.name);
        b.disabled = !!busy || stale;
        n.appendChild(b);
        if (asked(c.emp, c.what, 'log')) { box.appendChild(n); n = askNode(p, c.what, c.to); }
      }
      box.appendChild(n);
    });
  }

  // ---------- the "?" ----------
  var from = null;
  function helpShow(on, part) {
    show('help', on); document.body.classList.toggle('helpopen', on);
    if (!on) { if (from) from.focus({ preventScroll: true }); from = null; return; }
    $('help_' + part).scrollIntoView({ block: 'start' });
    if (part === 'start') $('help').firstElementChild.scrollTop = 0;
    $('helpClose').focus({ preventScroll: true });
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-help]'), function (b) { b.addEventListener('click', function () { from = b; helpShow(true, b.getAttribute('data-help')); }); });
  $('helpClose').addEventListener('click', function () { helpShow(false); });
  $('help').addEventListener('click', function (e) { if (e.target === $('help')) helpShow(false); });        // a tap on the dark area around the card
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('help').classList.contains('hide')) helpShow(false); });

  $('refresh').addEventListener('click', function () { say(''); load(); });
  $('q').addEventListener('input', function () { if (data) drawPeople(); });
  show('testnote', CFG.test === true);
  load();
})();

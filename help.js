/*
 * FREAK צוות: the "?" of the page (SCR-26, 22/12/2026).
 * One overlay with the page's functions as short numbered steps, and the two guide pages. The "?" in the header opens it at the
 * part that fits what the page shows now (the sign-in box, or the buttons); the small "?" in the sign-in box and in the adjust
 * panel open it at their own part. It reads nothing the page keeps and changes nothing of it: app.js runs exactly as before.
 * Nodes are built with createElement / textContent only (the page's rule), and the page's content policy needs no change.
 */
(function () {
  'use strict';
  if (window.top !== window.self) return;
  var $ = function (id) { return document.getElementById(id); };

  // A step is a list of pieces: a plain string, or { b: 'text' } for a name as it stands on the screen.
  var PARTS = [
    { id: 'signin', title: 'כניסה', steps: [
      ['לחצו על הכפתור הכחול של גוגל.'],
      ['בחרו את חשבון הגוגל שהמייל שלו רשום אצל המנהל ואשרו בחלון של גוגל.'],
      ['בפעם הראשונה, למי שהמייל שלו לא ג׳ימייל, מופיע שדה לקישור האישי של הסידור. הדביקו בו את הקישור ולחצו שוב על הכפתור של גוגל.'],
      ['מופיע ', { b: 'שלום' }, ' עם השם שלכם והכפתורים של התפקיד שלכם. נשארים מחוברים בטלפון הזה.']
    ] },
    { id: 'buttons', title: 'הכפתורים', steps: [
      [{ b: 'לכל הצוות' }, ': ', { b: 'סידור, שעון ומשימות' }, ', ', { b: 'ספירת מלאי' }, ', ', { b: 'קופת הדוכן' }, ', ', { b: 'אירועים' }, ' ו', { b: 'חוגים · צוות החנות' }, '.'],
      [{ b: 'מנחים' }, ': ', { b: 'אפליקציית המנחים' }, '. רק למי שמסומן מנחה.'],
      [{ b: 'מנהלים' }, ' ו', { b: 'ניהול העסק' }, ': מסך הניהול, דוחות הספירה והאירוע, מסך הבית, משימות הספקים והזמנה מספק. רק למנהלים.'],
      [{ b: 'עוד' }, ': כפתורים שהבעלים הוסיפו לכם. כפתור עם ↗ נפתח בלשונית חדשה.'],
      ['כפתור מקווקו עם ', { b: 'להדביק את הקישור פעם אחת' }, ': לחצו עליו והדביקו את הקישור שקיבלתם.'],
      ['אם חסר לכם כפתור, כתבו למנהל. אחרי שפותחים לכם אותו הוא מופיע בפתיחה הבאה.'],
      ['אם כתוב למעלה ', { b: 'הכפתורים כאן הם מהפעם הקודמת' }, ', בדקו קליטה ופתחו שוב בעוד דקה.']
    ] },
    { id: 'setup', title: 'התאמה ויציאה', steps: [
      [{ b: 'התאמה' }, ' למעלה פותח את הלוח. ', { b: 'סיימתי' }, ' סוגר אותו.'],
      [{ b: 'כפתור משלי' }, ': שם וקישור ואז ', { b: 'להוסיף' }, '. הכפתור נשמר רק בטלפון הזה.'],
      [{ b: 'יציאה' }, ': ', { b: 'מהטלפון הזה' }, ' בטלפון משותף, ', { b: 'מכל המכשירים' }, ' כשטלפון אבד.'],
      [{ b: 'להוסיף למסך הבית' }, ' שם את האפליקציה כאייקון. באייפון: כפתור השיתוף ואז "הוסף למסך הבית". באייקון החדש של אייפון נכנסים פעם אחת נוספת.']
    ] },
    { id: 'trouble', title: 'כשהכניסה לא עובדת', steps: [
      [{ b: 'המייל של החשבון הזה לא מופיע ברשימת העובדים' }, ': בדקו שבחרתם את החשבון הנכון. אם כן, תנו למנהל את המייל שאיתו נכנסתם.'],
      [{ b: 'לעובד הזה כבר מחובר חשבון גוגל אחר' }, ': היכנסו עם החשבון שאיתו נכנסתם בפעם הקודמת. אם אין לכם אותו, פנו לבעלים. רק הם יכולים לשחרר את החיבור הישן.'],
      [{ b: 'הקישור הזה לא התאים' }, ': הדביקו את הקישור האישי של הסידור כולו, כמו שקיבלתם מהמנהל.'],
      [{ b: 'הכניסה סגורה כרגע' }, ' או ', { b: 'המייל הזה מופיע אצל יותר מעובד אחד' }, ': רק המנהל יכול לתקן. שלחו לו את ההודעה כמו שהיא.'],
      [{ b: 'לא הצלחתי להתחבר כרגע' }, ', ', { b: 'לא הצלחתי לבדוק את הכניסה כרגע' }, ' או ', { b: 'הכפתור של גוגל לא נטען' }, ': בדקו קליטה ופתחו שוב בעוד דקה. הכניסה השמורה לא נמחקת.']
    ] }
  ];
  var ORDER = PARTS.map(function (p) { return p.id; });

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function stepNode(pieces) {
    var li = el('li');
    pieces.forEach(function (p) { li.appendChild(typeof p === 'string' ? document.createTextNode(p) : el('b', null, p.b)); });
    return li;
  }

  var box = null, opener = null;
  function build() {
    box = el('div', 'help hide');
    box.id = 'help';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-labelledby', 'helpTitle');
    var head = el('div', 'helphead');
    var h = el('h2', null, 'עזרה: FREAK צוות');
    h.id = 'helpTitle';
    var close = el('button', null, 'סגור');
    close.type = 'button';
    close.id = 'helpClose';
    close.addEventListener('click', hide);
    head.appendChild(h);
    head.appendChild(close);
    box.appendChild(head);
    var body = el('div', 'helpbody');
    PARTS.forEach(function (p) {
      var sec = el('section', 'helppart');
      sec.id = 'help_' + p.id;
      sec.appendChild(el('h3', null, p.title));
      var ol = el('ol');
      p.steps.forEach(function (s) { ol.appendChild(stepNode(s)); });
      sec.appendChild(ol);
      body.appendChild(sec);
    });
    var more = el('p', 'helpmore');
    var q = el('a', null, 'דף מהיר');
    q.href = './quickstart.html';
    var g = el('a', null, 'המדריך המלא');
    g.href = './guide.html';
    g.id = 'helpGuide';
    more.appendChild(q);
    more.appendChild(document.createTextNode(' · '));
    more.appendChild(g);
    body.appendChild(more);
    box.appendChild(body);
    document.body.appendChild(box);
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
  }
  /** Which part fits the page now: the sign-in box while it is shown, else the buttons. */
  function partNow() {
    var s = $('signin');
    return s && !s.classList.contains('hide') ? 'signin' : 'buttons';
  }
  function show(part, from) {
    if (!box) build();
    part = ORDER.indexOf(part) >= 0 ? part : partNow();
    opener = from || null;
    box.classList.remove('hide');
    document.body.classList.add('helpopen');
    $('helpGuide').href = './guide.html#' + part;
    var sec = $('help_' + part);
    if (sec && sec.scrollIntoView) sec.scrollIntoView({ block: 'start' });
    $('helpClose').focus();
  }
  function hide() {
    if (!box) return;
    box.classList.add('hide');
    document.body.classList.remove('helpopen');
    if (opener && opener.focus) opener.focus();
  }
  /** A small "?" beside a heading of the page, for one part. */
  function smallQ(host, part, label) {
    if (!host) return;
    var b = el('button', 'qsmall', '?');
    b.type = 'button';
    b.setAttribute('aria-label', 'עזרה: ' + label);
    b.addEventListener('click', function () { show(part, b); });
    host.appendChild(b);
  }

  var top = $('helpBtn');
  if (top) top.addEventListener('click', function () { show(partNow(), top); });
  smallQ(document.querySelector('#signin h2'), 'signin', 'כניסה');
  smallQ(document.querySelector('#roleBox h2'), 'setup', 'התאמה ויציאה');
  smallQ(document.querySelector('#pickBox h2'), 'setup', 'התאמה ויציאה');
})();

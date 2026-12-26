/*
 * FREAK צוות — the buttons catalog.
 *
 * PUBLIC FILE (GitHub Pages). Rules for every line here:
 *   - a button points only at a page that is already public on this origin (/freak-schedule/, /freak-pos/);
 *   - no key, token, code, deployment id, sheet id, name, phone or e-mail, ever;
 *   - a page whose address is not public (the D&D apps on Google's address) is a SLOT: the button exists, the address
 *     is pasted once on the phone and stays on that phone only. With the sign-in (part B) those addresses come from
 *     the sign-in service by role, still never from this file.
 *   - `old: true` (b1.18): the page is inside the app now. The button shows only on a phone that already holds its address; nobody is asked to paste one;
 *   - `unless: 'dm'` (b1.18): not drawn when that group is shown too, so a person never sees the same button twice;
 *   - `shop: true` (26/12/2026): not drawn for a guide who does not work in the shop, whom the page would refuse;
 *   - a button that belongs to one person (the management's own pages) is not in this file at all (b1.7): it comes
 *     from the sign-in service to that person's signed-in phone, with the label kept in the private sheet.
 * tests/part_a.test.js holds these rules as a contract.
 */
(function (root) {
  'use strict';

  var CATALOG = {
    version: 'b1.21',
    origin: 'https://epic-pita.github.io',
    groups: [
      { id: 'all', he: 'לכל הצוות', fixed: true, buttons: [
        { id: 'schedule', he: 'סידור, שעון ומשימות', sub: 'המשמרות שלי, החתמת שעון ומשימות הצוות', path: '/freak-schedule/' },
        { id: 'count', he: 'ספירת מלאי', sub: 'סריקה, ספירה ומשימות מלאי', path: '/freak-pos/count.html' },
        { id: 'till', he: 'קופת הדוכן', sub: 'מכירות בדוכן ובאירועים', path: '/freak-pos/' },
        { id: 'event', he: 'אירועים', sub: 'מה צריך להכין, ארגזים ומה נשאר לסגור', path: '/freak-pos/event.html' },
        { id: 'requests', he: 'הזמנות לקוחות', sub: 'מוצר שלקוח ביקש שנביא', path: '/freak-pos/requests.html' },
        { id: 'arrived', he: 'משלוחים שהגיעו', sub: 'לסמן מה הגיע מהספקים', path: '/freak-pos/arrived.html', shop: true },
        { id: 'cards', he: 'הצעות קלפים', sub: 'תמחור וקנייה מלקוחות', path: '/freak-pos/cards.html', shop: true },
        { id: 'fault', he: 'דיווח תקלה', sub: 'משהו לא עובד או אפשר לשפר', path: '/freak-schedule/?fault=home' },
        { id: 'dnd_staff', he: 'חוגים · צוות החנות', sub: 'תשלומים, שיבוצים ושחקנים', slot: 'gas', old: true }
      ] },
      { id: 'dm', he: 'מנחים', buttons: [
        { id: 'guides_tab', he: 'חוגים', sub: 'הקבוצות, הדיווח והשעות', path: '/freak-schedule/?tab=guides' },
        { id: 'dnd_dm', he: 'אפליקציית המנחים', sub: 'נוכחות, שעות והופעות', slot: 'gas', old: true }
      ] },
      { id: 'mgr', he: 'מנהלים', buttons: [
        { id: 'manage', he: 'ניהול', sub: 'החודש, מה מתקרב, משימות והצוות של היום', path: '/freak-pos/manage.html' },
        { id: 'guides_tab_mgr', he: 'חוגים', sub: 'הקבוצות, הדיווח והשעות', path: '/freak-schedule/?tab=guides', unless: 'dm' },
        { id: 'count_report', he: 'דוח הספירה', sub: 'התקדמות ופערים', path: '/freak-pos/count-report.html' },
        { id: 'count_print', he: 'משימות מלאי להדפסה', sub: 'דף להדפסה', path: '/freak-pos/count-tasks-print.html' },
        { id: 'event_report', he: 'סיכום האירוע', sub: 'סיכום, החזרות וביטולים', path: '/freak-pos/report.html' }
      ] },
      { id: 'owner', he: 'ניהול העסק', buttons: [
        { id: 'home', he: 'מסך הבית', sub: 'כל החנות בדף אחד', path: '/freak-pos/home.html' },
        { id: 'suppliers', he: 'משימות ספקים', sub: 'מה להזמין ומה בדרך', path: '/freak-pos/tasks.html' },
        { id: 'order', he: 'הזמנה מספק', sub: 'דף ההזמנה', path: '/freak-pos/order.html' }
      ] },
      { id: 'guides', he: 'מדריכים', fixed: true, folded: true, buttons: [
        { id: 'g_schedule', he: 'מדריך הסידור', path: '/freak-schedule/guide.html' },
        { id: 'g_schedule_q', he: 'הסידור בקצרה', path: '/freak-schedule/quickstart.html' },
        { id: 'g_till', he: 'מדריך הקופה', path: '/freak-pos/guide.html' },
        { id: 'g_till_q', he: 'הקופה בקצרה', path: '/freak-pos/quickstart.html' },
        { id: 'g_count', he: 'מדריך הספירה', path: '/freak-pos/count-guide.html' },
        { id: 'g_count_q', he: 'הספירה בקצרה', path: '/freak-pos/count-quickstart.html' },
        { id: 'g_event', he: 'מדריך כרטיס האירוע', path: '/freak-pos/event-guide.html' },
        { id: 'g_event_q', he: 'כרטיס האירוע בקצרה', path: '/freak-pos/event-quickstart.html' },
        { id: 'g_requests', he: 'מדריך הזמנות לקוחות', path: '/freak-pos/requests-guide.html' },
        { id: 'g_requests_q', he: 'הזמנות לקוחות בקצרה', path: '/freak-pos/requests-quickstart.html' },
        { id: 'g_cards', he: 'מדריך הצעות קלפים', path: '/freak-pos/cards-guide.html' },
        { id: 'g_cards_q', he: 'הצעות קלפים בקצרה', path: '/freak-pos/cards-quickstart.html' }
      ] }
    ],
    // What a pasted slot address must look like. Anything else is refused on save and again on every render.
    slotKinds: {
      gas: { re: /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,120}\/exec(\?[A-Za-z0-9_=&.-]{1,80})?$/,
             hint: 'הקישור של האפליקציה, כמו שהוא התקבל (מתחיל ב-https://script.google.com)' },
      // no button uses this kind since b1.7 (the two that did left this file); kept on purpose, it costs nothing
      claude: { re: /^https:\/\/claude\.ai\/artifact\/[A-Za-z0-9_-]{6,80}$/,
                hint: 'הקישור של הדף (מתחיל ב-https://claude.ai/artifact)' }
    },
    // Left out on purpose (v1): the joint order page (people who are not staff take part in it) and form 101.
    leftOut: ['joint-order.html', 'onboarding-101']
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = CATALOG;
  else root.FREAK_PAGES = CATALOG;
})(typeof self !== 'undefined' ? self : this);

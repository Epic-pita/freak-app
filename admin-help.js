/* The "?" of the permissions page: its help stands in admin.html as a pop-up, one part per subject (id="help_<part>"); a button with data-help opens it at
 * its part. It reads nothing the page keeps and changes nothing of it. */
(function () {
  'use strict';
  if (window.top !== window.self) return;
  var $ = function (id) { return document.getElementById(id); };
  var from = null;
  // the short guide and the full one, at the top of the pop-up as on the shop's other screens
  var more = document.createElement('p'), body = document.querySelector('#help .helpbody');
  more.className = 'helpmore';
  [['./admin-quickstart.html', 'הדף המהיר'], ['./admin-guide.html', 'המדריך המלא']].forEach(function (x) { var a = document.createElement('a'); a.href = x[0]; a.textContent = x[1]; more.appendChild(a); });
  body.insertBefore(more, body.firstChild);
  function helpShow(on, part) {
    $('help').classList.toggle('hide', !on); document.body.classList.toggle('helpopen', on);
    if (!on) { if (from) from.focus({ preventScroll: true }); from = null; return; }
    $('help_' + part).scrollIntoView({ block: 'start' });
    if (part === 'start') $('help').firstElementChild.scrollTop = 0;
    $('helpClose').focus({ preventScroll: true });
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-help]'), function (b) { b.addEventListener('click', function () { from = b; helpShow(true, b.getAttribute('data-help')); }); });
  $('helpClose').addEventListener('click', function () { helpShow(false); });
  $('help').addEventListener('click', function (e) { if (e.target === $('help')) helpShow(false); });        // a tap on the dark area around the card
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('help').classList.contains('hide')) helpShow(false); });
})();

/*! Klar 2.0.0 — window.Klar */
/* KLAR — behaviours, formatting and charts for Caritas Berlin apps.
   One classic script, no dependencies. Exposes window.Klar.
   Load after klar.css; it wires up everything inside elements with class "kl". */
(function (global) {
  'use strict';
  if (global.Klar && global.Klar.version) return; /* already loaded by another web part on this page */
  var ICONS = {"search":"<circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"M20 20l-4.2-4.2\"/>","plus":"<path d=\"M12 4v16M4 12h16\"/>","sliders":"<path d=\"M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1\"/><rect x=\"13\" y=\"4\" width=\"4\" height=\"4\"/><rect x=\"7\" y=\"10\" width=\"4\" height=\"4\"/><rect x=\"15\" y=\"16\" width=\"4\" height=\"4\"/>","close":"<path d=\"M6 6l12 12M18 6L6 18\"/>","chevron-left":"<path d=\"M15 5l-7 7 7 7\"/>","chevron-right":"<path d=\"M9 5l7 7-7 7\"/>","arrow-left":"<path d=\"M20 12H5M11 6l-6 6 6 6\"/>","download":"<path d=\"M12 4v11M7 10l5 5 5-5M5 20h14\"/>","upload":"<path d=\"M12 20V9M7 14l5-5 5 5M5 4h14\"/>","share":"<circle cx=\"18\" cy=\"5\" r=\"2.5\"/><circle cx=\"6\" cy=\"12\" r=\"2.5\"/><circle cx=\"18\" cy=\"19\" r=\"2.5\"/><path d=\"M8.3 10.8l7.4-4.4M8.3 13.2l7.4 4.4\"/>","edit":"<path d=\"M4 20h4L19 9l-4-4L4 16z\"/><path d=\"M13 7l4 4\"/>","link":"<path d=\"M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1\"/><path d=\"M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1\"/>","check":"<path d=\"M5 12.5l4.5 4.5L19 7\"/>","play":"<path d=\"M8 5l11 7-11 7z\" fill=\"currentColor\" stroke=\"none\"/>","lock":"<rect x=\"5\" y=\"11\" width=\"14\" height=\"9\"/><path d=\"M8 11V8a4 4 0 0 1 8 0v3\"/>","info":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v6M12 7v1\"/>","trash":"<path d=\"M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13\"/>","filter":"<path d=\"M4 6h16M7 12h10M10 18h4\"/>","copy":"<rect x=\"9\" y=\"9\" width=\"11\" height=\"11\"/><path d=\"M5 15V4h11\"/>","send":"<path d=\"M3 11l18-8-8 18-2-8z\"/>","warning":"<path d=\"M12 3l10 18H2z\"/><path d=\"M12 10v5M12 18v.5\"/>","stack":"<rect x=\"8\" y=\"8\" width=\"12\" height=\"12\"/><path d=\"M4 16V4h12\"/>","calendar":"<rect x=\"4\" y=\"5\" width=\"16\" height=\"15\"/><path d=\"M4 10h16M9 3v4M15 3v4\"/>","map-pin":"<path d=\"M12 21s-7-6.4-7-11a7 7 0 0 1 14 0c0 4.6-7 11-7 11z\"/><circle cx=\"12\" cy=\"10\" r=\"2.5\"/>","select":"<rect x=\"4\" y=\"4\" width=\"16\" height=\"16\"/><path d=\"M8 12l3 3 5-6\"/>","refresh":"<path d=\"M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5\"/>","folder":"<path d=\"M3 6h7l2 2h9v11H3z\"/>","camera":"<path d=\"M4 8h4l2-3h4l2 3h4v11H4z\"/><circle cx=\"12\" cy=\"13\" r=\"3.5\"/>","tag":"<path d=\"M3 12V3h9l9 9-9 9z\"/><circle cx=\"8\" cy=\"8\" r=\"1.5\"/>","users":"<circle cx=\"9\" cy=\"8\" r=\"3.5\"/><path d=\"M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c2.4.6 4 2.3 4 5.2\"/>","code":"<path d=\"M8 7l-5 5 5 5M16 7l5 5-5 5\"/>","image":"<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\"/><circle cx=\"9\" cy=\"10\" r=\"1.6\"/><path d=\"M21 16l-5-5-8 8\"/>","zip":"<path d=\"M6 3h9l4 4v14H6z\"/><path d=\"M11 3v2h2v2h-2v2h2v2h-2v3\"/>","minus":"<path d=\"M5 12h14\"/>","chevron-down":"<path d=\"M5 9l7 7 7-7\"/>","chevron-up":"<path d=\"M5 15l7-7 7 7\"/>","arrow-right":"<path d=\"M4 12h15M13 6l6 6-6 6\"/>","arrow-up":"<path d=\"M12 20V5M6 11l6-6 6 6\"/>","arrow-down":"<path d=\"M12 4v15M6 13l6 6 6-6\"/>","external":"<path d=\"M14 4h6v6M20 4l-9 9M18 14v6H4V6h6\"/>","menu":"<path d=\"M4 6h16M4 12h16M4 18h16\"/>","more":"<rect x=\"4\" y=\"10.5\" width=\"3\" height=\"3\" fill=\"currentColor\" stroke=\"none\"/><rect x=\"10.5\" y=\"10.5\" width=\"3\" height=\"3\" fill=\"currentColor\" stroke=\"none\"/><rect x=\"17\" y=\"10.5\" width=\"3\" height=\"3\" fill=\"currentColor\" stroke=\"none\"/>","sort":"<path d=\"M8 20V4M4 8l4-4 4 4M16 4v16M12 16l4 4 4-4\"/>","eye":"<path d=\"M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","shield":"<path d=\"M12 3l8 3v6c0 4.8-3.4 8-8 9-4.6-1-8-4.2-8-9V6z\"/>","help":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1 1-1.1 1.8v.5M12 17v.5\"/>","success":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M8 12.5l3 3 5-6\"/>","error":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9 9l6 6M15 9l-6 6\"/>","clock":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3.5 2\"/>","user":"<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21c0-4.2 3.6-6.5 8-6.5s8 2.3 8 6.5\"/>","building":"<path d=\"M3 21h18M5 21V4h10v17M15 9h4v12M8 8h4M8 12h4M8 16h4\"/>","mail":"<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\"/><path d=\"M3 6l9 7 9-7\"/>","phone":"<path d=\"M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2C10.7 21 3 13.3 3 5a2 2 0 0 1 2-2z\"/>","home":"<path d=\"M3 11l9-7 9 7M5 9.5V20h14V9.5M10 20v-6h4v6\"/>","bell":"<path d=\"M6 17v-6a6 6 0 0 1 12 0v6l2 2H4z\"/><path d=\"M10 21h4\"/>","list":"<path d=\"M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1\"/>","grid":"<rect x=\"4\" y=\"4\" width=\"7\" height=\"7\"/><rect x=\"13\" y=\"4\" width=\"7\" height=\"7\"/><rect x=\"4\" y=\"13\" width=\"7\" height=\"7\"/><rect x=\"13\" y=\"13\" width=\"7\" height=\"7\"/>","table":"<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\"/><path d=\"M3 10h18M3 14.5h18M9 10v9\"/>","chart-bar":"<path d=\"M4 20h16M7 16v-5M12 16V5M17 16V9\"/>","chart-line":"<path d=\"M4 20h16M4 15l5-5 4 3 7-8\"/>","layers":"<path d=\"M12 3l9 5-9 5-9-5z\"/><path d=\"M3 13l9 5 9-5\"/>","newspaper":"<path d=\"M4 4h12v16H6a2 2 0 0 1-2-2z\"/><path d=\"M16 8h4v10a2 2 0 0 1-4 0M7.5 8h5M7.5 12h5M7.5 16h3\"/>","globe":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M3 12h18M12 3c3.2 3.3 3.2 14.7 0 18M12 3c-3.2 3.3-3.2 14.7 0 18\"/>","video":"<rect x=\"3\" y=\"6\" width=\"13\" height=\"12\"/><path d=\"M16 10l5-3v10l-5-3\"/>","file":"<path d=\"M6 3h9l4 4v14H6z\"/><path d=\"M15 3v4h4\"/>","archive":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"4\"/><path d=\"M5 8v12h14V8M10 12h4\"/>","inbox":"<path d=\"M3 13l3-8h12l3 8v6H3z\"/><path d=\"M3 13h5l1.5 2.5h5L16 13h5\"/>","bookmark":"<path d=\"M6 3h12v18l-6-4.5L6 21z\"/>","print":"<path d=\"M7 9V4h10v5\"/><rect x=\"3\" y=\"9\" width=\"18\" height=\"8\"/><path d=\"M7 14h10v6H7z\"/>","map":"<path d=\"M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z\"/><path d=\"M9 4v14M15 6v14\"/>","euro":"<path d=\"M18 6.5A7 7 0 1 0 18 17.5M4 10h10M4 14h10\"/>","heart":"<path d=\"M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z\"/>","quote":"<path d=\"M4 18v-5c0-4 2-6.5 5-7.5M4 13h5v5H4M14 18v-5c0-4 2-6.5 5-7.5M14 13h5v5h-5\"/>","data-shield":"<path d=\"M12 3l7.5 2.8v5.4c0 4.6-3.1 8-7.5 9.8-4.4-1.8-7.5-5.2-7.5-9.8V5.8z\"/><circle cx=\"12\" cy=\"10\" r=\"2.2\"/><path d=\"M8.3 15.8c.8-1.7 2.1-2.4 3.7-2.4s2.9.7 3.7 2.4\"/>","chip":"<rect x=\"6.5\" y=\"6.5\" width=\"11\" height=\"11\" rx=\"1.6\"/><path d=\"M10 3v3.5M14 3v3.5M10 17.5V21M14 17.5V21M3 10h3.5M3 14h3.5M17.5 10H21M17.5 14H21\"/><path d=\"M10.5 14v-4M13.5 14v-4\"/>","database":"<ellipse cx=\"12\" cy=\"5.8\" rx=\"7.5\" ry=\"2.8\"/><path d=\"M4.5 5.8v12.4c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V5.8M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8\"/>","smartphone":"<rect x=\"7\" y=\"2.5\" width=\"10\" height=\"19\" rx=\"2\"/><path d=\"M10.8 18.5h2.4\"/>","login":"<path d=\"M13 4h6v16h-6M3 12h11M10 8l4 4-4 4\"/>","hammer":"<path d=\"M13.5 9.5L5 18l1.8 1.8 8.5-8.5M10.5 6.5l3-3 7 5-2.5 3.5-2-1-2.5-1.5z\"/>","wrench":"<path d=\"M14.6 6.4a4.3 4.3 0 0 1 5.3-1.2l-2.7 2.7 1.9 1.9 2.1-2.1M20.4 9.3a4.3 4.3 0 0 1-5.8 3.1l-7.2 7.2a2 2 0 0 1-2.9-2.9l7.2-7.2a4.3 4.3 0 0 1 2.9-5.6\"/>","brush":"<path d=\"M19.5 4.5c-3.5 1.5-7 5-9 8.5l2 2c3.5-2 7-5.5 8.5-9zM10 13.5c-2.5-.5-4 1-4.2 3-.1 1.5-.8 2.3-2.3 2.5 2.5 2 8 1.5 8-3.5\"/>","scale":"<path d=\"M12 4v16M8 20h8M5 7h14M5 7l-2.5 6.5h5zM19 7l-2.5 6.5h5z\"/>","sketch":"<path d=\"M4 19.5c3-1 3.5-4 1.5-5S3 8 7 7s5 4 3 7 1 5 4 3 2-6 5-7\"/>","car":"<path d=\"M4 16v-3.5l2.5-5h11l2.5 5V16M4 16h16M4 16v2.5h2.5V16M17.5 16v2.5H20V16M4 12.5h16M7.5 14.3h1.5M15 14.3h1.5\"/>","briefcase":"<rect x=\"4\" y=\"8\" width=\"16\" height=\"11\" rx=\"1\"/><path d=\"M9 8V5h6v3M4 12.5h16M12 11.5v2\"/>","door":"<path d=\"M6.5 20V4h11v16M4 20h16M14.5 11.5v1.5\"/>","clip":"<path d=\"M8 7v9.5a4 4 0 0 0 8 0V6a2.7 2.7 0 0 0-5.4 0v9.5a1.3 1.3 0 0 0 2.7 0V8\"/>","pin":"<path d=\"M9 3.5h6l-.8 6 3.3 3.5h-11l3.3-3.5zM12 13v7.5\"/>"};
  var doc = global.document;

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function $(sel, root) { return (root || doc).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); }
  function el(tag, attrs, html) { var e = doc.createElement(tag); if (attrs) for (var k in attrs) { if (attrs[k] != null) e.setAttribute(k, attrs[k]); } if (html != null) e.innerHTML = html; return e; }
  function svgEl(tag, attrs) { var e = doc.createElementNS('http://www.w3.org/2000/svg', tag); if (attrs) for (var k in attrs) { if (attrs[k] != null) e.setAttribute(k, attrs[k]); } return e; }
  function lum(hex) { var m = /^#?([0-9a-f]{6})$/i.exec(String(hex).trim()); if (!m) return 0.5; return [0, 2, 4].map(function (i) { var c = parseInt(m[1].substr(i, 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }).reduce(function (a, c, i) { return a + c * [0.2126, 0.7152, 0.0722][i]; }, 0); }
  /* text colour for a label set inside a coloured fill: white or ink, whichever contrasts more */
  function onColor(hex) { var L = lum(hex); return (1.05 / (L + 0.05)) >= ((L + 0.05) / 0.0611) ? '#ffffff' : '#1b1b1b'; }
  function token(name, from) { var v = getComputedStyle(from || doc.documentElement).getPropertyValue('--' + name).trim(); return v || null; }

  /* ---------- icons ---------- */
  function icon(name, cls, label) {
    var p = ICONS[name] || '';
    return '<svg class="kl-i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24"' + (label ? ' role="img" aria-label="' + esc(label) + '"' : ' aria-hidden="true"') + ' focusable="false">' + p + '</svg>';
  }
  function injectSprite() {
    if (!doc.body || doc.getElementById('kl-icon-sprite')) return;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" id="kl-icon-sprite" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden">';
    for (var k in ICONS) s += '<symbol id="kl-i-' + k + '" viewBox="0 0 24 24">' + ICONS[k] + '</symbol>';
    s += '</svg>';
    doc.body.insertAdjacentHTML('afterbegin', s);
  }
  function hydrateIcons(root) {
    $$('[data-kl-icon]', root).forEach(function (n) {
      var tmp = doc.createElement('div'); tmp.innerHTML = icon(n.getAttribute('data-kl-icon'), n.getAttribute('class'));
      n.replaceWith(tmp.firstChild);
    });
  }

  /* ---------- formatting (de-DE) ---------- */
  var LOC = 'de-DE';
  var MONTHS = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
  var MONTHS_SHORT = ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.'];
  var MONTHS_LONG = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  var WEEKDAYS = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  var DAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  function toDate(d) { if (d instanceof Date) return d; if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) { var p = d.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); } return new Date(d); }
  function day0(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
  function hhmm(d) { return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  var fmt = {
    num: function (v, digits) { if (v == null || isNaN(v)) return '–'; return Number(v).toLocaleString(LOC, {minimumFractionDigits: digits || 0, maximumFractionDigits: digits == null ? 1 : digits}); },
    pct: function (v, digits) { if (v == null || isNaN(v)) return '–'; return Number(v).toLocaleString(LOC, {maximumFractionDigits: digits == null ? 0 : digits}) + '\u202f%'; },
    compact: function (v) { if (v == null || isNaN(v)) return '–'; var a = Math.abs(v); if (a >= 1e6) return fmt.num(v / 1e6, a >= 1e7 ? 0 : 1) + '\u202fMio.'; if (a >= 1e4) return fmt.num(v / 1e3, a >= 1e5 ? 0 : 1) + '\u202fTsd.'; return fmt.num(v, 0); },
    signed: function (v, f) { f = f || fmt.num; return (v > 0 ? '+' : v < 0 ? '\u2013' : '\u00b1') + f(Math.abs(v)); },
    plural: function (n, one, many) { return fmt.num(n, 0) + ' ' + (n === 1 ? one : many); },
    /* styles: '' 08.12.2026 · 'short' 8. Dez. 2026 · 'long' 8. Dezember 2026 · 'weekday' Dienstag, 8. Dezember 2026
               'month' Dezember 2026 · 'day' Di, 8. Dez. · 'time' 14:14 Uhr */
    date: function (d, style) {
      d = toDate(d); if (isNaN(d)) return '';
      if (style === 'short') return d.getDate() + '. ' + MONTHS_SHORT[d.getMonth()] + ' ' + d.getFullYear();
      if (style === 'long') return d.getDate() + '. ' + MONTHS_LONG[d.getMonth()] + ' ' + d.getFullYear();
      if (style === 'weekday') return DAYS[d.getDay()] + ', ' + d.getDate() + '. ' + MONTHS_LONG[d.getMonth()] + ' ' + d.getFullYear();
      if (style === 'month') return MONTHS_LONG[d.getMonth()] + ' ' + d.getFullYear();
      if (style === 'day') return WEEKDAYS[d.getDay()] + ', ' + d.getDate() + '. ' + MONTHS_SHORT[d.getMonth()];
      if (style === 'time') return hhmm(d) + ' Uhr';
      return d.toLocaleDateString(LOC, {day: '2-digit', month: '2-digit', year: 'numeric'});
    },
    /* meta-line time as in the Presseschau: Heute, 06:40 · Gestern, 17:05 · Samstag, 11:00 · 2. Dez. */
    when: function (d, now) {
      d = toDate(d); now = now ? toDate(now) : new Date();
      var diff = Math.round((day0(now) - day0(d)) / 864e5);
      if (diff === 0) return 'Heute, ' + hhmm(d);
      if (diff === 1) return 'Gestern, ' + hhmm(d);
      if (diff > 1 && diff < 7) return DAYS[d.getDay()] + ', ' + hhmm(d);
      return d.getDate() + '. ' + MONTHS_SHORT[d.getMonth()] + (d.getFullYear() !== now.getFullYear() ? ' ' + d.getFullYear() : '');
    },
    relative: function (d) { return fmt.when(d); },
    /* 1.–24. Dezember 2026 · 28. Nov. – 3. Dez. 2026 (b is inclusive) */
    range: function (a, b) {
      a = toDate(a); b = toDate(b);
      if (a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()) return a.getDate() + '.\u2013' + b.getDate() + '. ' + MONTHS_LONG[a.getMonth()] + ' ' + a.getFullYear();
      return a.getDate() + '. ' + MONTHS_SHORT[a.getMonth()] + ' \u2013 ' + b.getDate() + '. ' + MONTHS_SHORT[b.getMonth()] + ' ' + b.getFullYear();
    },
    months: MONTHS, monthsShort: MONTHS_SHORT, monthsLong: MONTHS_LONG, weekdays: WEEKDAYS, days: DAYS
  };

  /* ---------- behaviours ---------- */
  function toast(text, opts) {
    opts = opts || {};
    var host = $('.kl-toasts');
    if (!host) { host = el('div', {'class': 'kl-toasts', 'role': 'status', 'aria-live': 'polite'}); (($('.kl') || doc.body)).appendChild(host); }
    var t = el('div', {'class': 'kl-toast' + (opts.type ? ' kl-toast--' + opts.type : '')});
    t.innerHTML = icon(opts.type === 'crit' ? 'error' : opts.type === 'ok' ? 'success' : 'info') + '<span></span>';
    t.querySelector('span').textContent = text;
    if (opts.action) { var b = el('button', {type: 'button'}); b.textContent = opts.action.label; b.onclick = function () { opts.action.fn(); t.remove(); }; t.appendChild(b); }
    host.appendChild(t);
    setTimeout(function () { t.remove(); }, opts.ms || 4500);
    return t;
  }
  function openDialog(d) { if (typeof d === 'string') d = doc.getElementById(d); if (d && !d.open) { d.showModal(); } return d; }
  function closeDialog(d) { if (typeof d === 'string') d = doc.getElementById(d); if (d && d.open) d.close(); }

  function initTabs(list) {
    var tabs = $$('[role="tab"]', list);
    function sel(t, focus) {
      tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; var p = doc.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; });
      if (focus) t.focus();
      list.dispatchEvent(new CustomEvent('kl-tab', {detail: {tab: t}}));
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { sel(t); });
      t.addEventListener('keydown', function (e) { var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (k) { e.preventDefault(); sel(tabs[(i + k + tabs.length) % tabs.length], true); } });
    });
    var cur = tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0];
    if (cur) sel(cur);
  }

  function init(root) {
    root = root || doc;
    injectSprite();
    hydrateIcons(root);
    $$('[data-kl-tabs]', root).forEach(function (l) { if (!l._kl) { l._kl = 1; initTabs(l); } });
    $$('.kl-search input', root).forEach(function (i) {
      if (i._kl) return; i._kl = 1;
      var w = i.closest('.kl-search'), sync = function () { w.classList.toggle('has-value', !!i.value); };
      i.addEventListener('input', sync); sync();
      var c = $('.kl-search__clear', w); if (c) c.addEventListener('click', function () { i.value = ''; sync(); i.dispatchEvent(new Event('input', {bubbles: true})); i.focus(); });
    });
    $$('.kl-filter select', root).forEach(function (s) {
      if (s._kl) return; s._kl = 1;
      var sync = function () { s.parentNode.classList.toggle('is-on', s.value !== ''); };
      s.addEventListener('change', sync); sync();
    });
    /* stacked tables: give every cell its column name, shown as a label on narrow containers */
    $$('.kl-table--stack', root).forEach(function (t) {
      var heads = $$('thead th', t).map(function (th) { return th.textContent.trim(); });
      $$('tbody tr', t).forEach(function (tr) { var i = 0; Array.prototype.forEach.call(tr.cells, function (td) { if (!td.hasAttribute('data-l')) td.setAttribute('data-l', heads[i] || ''); i += td.colSpan || 1; }); });
    });
    $$('.kl-dialog, .kl-drawer', root).forEach(function (d) {
      if (d._kl) return; d._kl = 1;
      d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    });
    $$('.kl-drop', root).forEach(function (z) {
      if (z._kl) return; z._kl = 1;
      ['dragenter', 'dragover'].forEach(function (t) { z.addEventListener(t, function (e) { e.preventDefault(); z.classList.add('is-over'); }); });
      ['dragleave', 'drop'].forEach(function (t) { z.addEventListener(t, function () { z.classList.remove('is-over'); }); });
    });
  }
  if (doc) {
    doc.addEventListener('click', function (e) {
      var o = e.target.closest('[data-kl-open]'); if (o) { e.preventDefault(); openDialog(o.getAttribute('data-kl-open')); return; }
      var c = e.target.closest('[data-kl-close]'); if (c) { var d = c.closest('dialog'); if (d) d.close(); return; }
      var t = e.target.closest('[data-kl-table-toggle]');
      if (t) { var ch = t.closest('.kl-chart'); if (ch) { var on = ch.classList.toggle('is-table'); t.setAttribute('aria-pressed', on); } }
    });
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', function () { init(); }); else init();
  }

  /* ============================================================
     CHARTS
     Each function draws into a plot element (ideally .kl-chart__plot
     inside a .kl-chart frame), redraws on resize, adds a tooltip,
     keyboard focus on marks, a legend where needed and a table view.
     Colours are read from the tokens at draw time.
     ============================================================ */
  var SLOTS = ['viz-1', 'viz-2', 'viz-3', 'viz-4', 'viz-5', 'viz-6', 'viz-7', 'viz-8'];
  function col(name, ctx) { return token(name, ctx) || {'viz-ink': '#2b2b2b', 'viz-context': '#bdbdbd', 'viz-focus': '#cc1517', 'red': '#cc1517', 'paper': '#ffffff', 'viz-mono-1': '#2b2b2b', 'viz-mono-2': '#8c8c8c', 'viz-mono-3': '#c9c9c9'}[name] || '#2b2b2b'; }
  function niceStep(span, count) { var raw = span / Math.max(1, count), mag = Math.pow(10, Math.floor(Math.log10(raw))), n = raw / mag; return (n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10) * mag; }
  function niceScale(min, max, count) {
    if (min === max) { max = min + 1; }
    var step = niceStep(max - min, count || 4), lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step, ticks = [];
    for (var v = lo; v <= hi + step / 2; v += step) ticks.push(+v.toFixed(10));
    return {min: lo, max: hi, ticks: ticks};
  }
  function barPath(x, y, w, h, r) { r = Math.max(0, Math.min(r, h, w / 2)); return 'M' + x + ' ' + (y + h) + 'V' + (y + r) + 'Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + 'H' + (x + w - r) + 'Q' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + r) + 'V' + (y + h) + 'Z'; }
  function tickFmt(v, f) { if (Math.abs(v) >= 1e4) return fmt.compact(v); if (Math.round(v) === v) return fmt.num(v, 0); return (f || fmt.num)(v); }
  function frameOf(plot) { return plot.closest('.kl-chart'); }
  function ensureTip(plot) { var t = $('.kl-tip', plot); if (!t) { t = el('div', {'class': 'kl-tip', 'aria-hidden': 'true'}); plot.appendChild(t); } return t; }
  function showTip(plot, tip, html, x, y) {
    tip.innerHTML = html; tip.classList.add('is-on');
    var pw = plot.clientWidth, tw = tip.offsetWidth, th = tip.offsetHeight;
    var left = x + 14; if (left + tw > pw) left = x - tw - 14; if (left < 0) left = Math.max(0, Math.min(pw - tw, x - tw / 2));
    var top = Math.max(-8, y - th - 12);
    tip.style.left = left + 'px'; tip.style.top = top + 'px';
  }
  function hideTip(tip) { tip.classList.remove('is-on'); }
  function tipRow(color, name, value, kind) { return '<div class="kl-tip__row"><span class="kl-tip__key' + (kind === 'dot' ? ' kl-tip__key--dot' : '') + '" style="background:' + color + '"></span><b>' + esc(value) + '</b><span>' + esc(name) + '</span></div>'; }
  function legend(plot, items) {
    var fr = frameOf(plot), host = fr || plot.parentNode, lg = $('.kl-legend', host);
    if (!items || !items.length) { if (lg) lg.remove(); return; }
    if (!lg) { lg = el('ul', {'class': 'kl-legend'}); host.insertBefore(lg, plot); }
    lg.innerHTML = items.map(function (it) { return '<li><i class="' + (it.kind === 'line' ? 'is-line' : it.kind === 'dash' ? 'is-dash' : '') + '" style="' + (it.kind === 'dash' ? '' : 'background:' + it.color) + '"></i>' + esc(it.name) + '</li>'; }).join('');
  }
  function tableView(plot, head, rows) {
    var fr = frameOf(plot); if (!fr) return;
    var w = $('.kl-chart__table', fr);
    if (!w) { w = el('div', {'class': 'kl-chart__table kl-tablewrap'}); plot.parentNode.insertBefore(w, plot.nextSibling); }
    w.innerHTML = '<table class="kl-table kl-table--dense"><thead><tr>' + head.map(function (h, i) { return '<th' + (i ? ' class="is-num"' : '') + '>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td' + (i ? ' class="is-num"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
    var tools = $('.kl-chart__tools', fr), head0 = $('.kl-chart__head', fr);
    if (!$('[data-kl-table-toggle]', fr) && head0) {
      if (!tools) { tools = el('div', {'class': 'kl-chart__tools'}); head0.appendChild(tools); }
      tools.insertAdjacentHTML('beforeend', '<button type="button" class="kl-chart__tablebtn" data-kl-table-toggle aria-pressed="false">Als Tabelle</button>');
    }
  }
  function observe(plot, draw) {
    if (plot._klRO) plot._klRO.disconnect();
    var w0 = 0;
    var ro = new ResizeObserver(function () { var w = plot.clientWidth; if (w && Math.abs(w - w0) > 1) { w0 = w; draw(w); } });
    ro.observe(plot); plot._klRO = ro;
    var w = plot.clientWidth; if (w) { w0 = w; draw(w); }
  }
  function axisLeftWidth(ticks, f) { var m = 0; ticks.forEach(function (t) { m = Math.max(m, tickFmt(t, f).length); }); return Math.max(24, m * 7 + 10); }
  function normFocus(focus, labels) {
    if (focus == null || focus === false) return -1;
    if (focus === 'last') return labels.length - 1;
    if (typeof focus === 'number') return focus;
    if (typeof focus === 'function') { for (var i = 0; i < labels.length; i++) if (focus(labels[i], i)) return i; return -1; }
    return labels.indexOf(focus);
  }

  /* columns: one value per category, typically months.
     opts: data [{label,value}] | labels+values; name; focus ('last'|index|label|fn);
           compare {name, values} drawn as a grey column beside each; format; unit; height; valueLabels ('focus'|'all'|'none'); onSelect(i) */
  function columns(plot, o) {
    var labels = o.labels || o.data.map(function (d) { return d.label; });
    var values = o.values || o.data.map(function (d) { return d.value; });
    var cmp = o.compare, f = o.format || fmt.num, name = o.name || 'Wert', H = o.height || 220;
    var fi = normFocus(o.focus, labels);
    var all = values.concat(cmp ? cmp.values : []).filter(function (v) { return v != null; });
    var sc = niceScale(Math.min(0, Math.min.apply(null, all)), Math.max.apply(null, all), o.ticks || 4);
    var tip = ensureTip(plot);
    var ink = col('viz-ink', plot), red = col('viz-focus', plot), ctx = col('viz-context', plot);
    /* emphasis: with a focus and no comparison, every other bar is grey (the Presseschau year bar) */
    var mainColor = function (i) { return i === fi ? red : (fi >= 0 && !cmp ? ctx : ink); };
    function draw(W) {
      $$('svg', plot).forEach(function (s) { s.remove(); });
      var padL = axisLeftWidth(sc.ticks, f), padB = 26, padT = 22, iw = W - padL, ih = H - padB - padT;
      var s = svgEl('svg', {'class': 'kl-viz', width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': o.label || name});
      var y = function (v) { return padT + ih - (v - sc.min) / (sc.max - sc.min) * ih; };
      sc.ticks.forEach(function (t) {
        if (t !== 0) s.appendChild(svgEl('line', {'class': 'kl-viz-grid', x1: padL, x2: W, y1: Math.round(y(t)) + .5, y2: Math.round(y(t)) + .5}));
        var tx = svgEl('text', {x: padL - 8, y: y(t) + 4, 'text-anchor': 'end'}); tx.textContent = tickFmt(t, f); s.appendChild(tx);
      });
      var n = labels.length, band = iw / n, groups = cmp ? 2 : 1;
      var bw = Math.min(cmp ? 14 : 24, (band - 6) / groups - (cmp ? 2 : 0)); bw = Math.max(2, bw);
      var every = Math.ceil(n / Math.max(1, Math.floor(iw / 34)));
      labels.forEach(function (lab, i) {
        var cx = padL + band * i + band / 2;
        var x0 = cx - (bw * groups + (groups - 1) * 2) / 2;
        if (cmp && cmp.values[i] != null) {
          var cv = cmp.values[i];
          s.appendChild(svgEl('path', {'class': 'kl-viz-mark', d: barPath(x0, Math.min(y(cv), y(0)), bw, Math.max(cv ? 1 : 0, Math.abs(y(cv) - y(0))), 2), fill: ctx}));
        }
        var v = values[i], bx = cmp ? x0 + bw + 2 : x0;
        if (v != null) {
          s.appendChild(svgEl('path', {'class': 'kl-viz-mark', 'data-i': i, d: barPath(bx, Math.min(y(v), y(0)), bw, Math.max(v ? 1 : 0, Math.abs(y(v) - y(0))), 2), fill: mainColor(i)}));
          var lab2 = o.valueLabels || 'focus';
          if (lab2 === 'all' || (lab2 === 'focus' && i === fi)) { var vt = svgEl('text', {'class': 'kl-viz-val' + (i === fi ? ' is-on' : ''), x: bx + bw / 2, y: y(v) - 6, 'text-anchor': 'middle'}); vt.textContent = f(v); s.appendChild(vt); }
        }
        if ((n - 1 - i) % every === 0 || (i === fi && Math.abs(fi - (n - 1)) % every >= every / 2)) { var lt = svgEl('text', {x: cx, y: H - 6, 'text-anchor': 'middle', 'class': i === fi ? 'kl-viz-lab is-on' : null}); lt.textContent = lab; s.appendChild(lt); }
        var hit = svgEl('rect', {'class': 'kl-viz-hit', x: padL + band * i, y: padT, width: band, height: ih, tabindex: 0, role: 'img', 'aria-label': lab + ': ' + (v == null ? 'keine Daten' : f(v) + (o.unit ? ' ' + o.unit : '')) + (cmp ? ', ' + cmp.name + ': ' + f(cmp.values[i]) : '')});
        var on = function () {
          $$('[data-i="' + i + '"]', s).forEach(function (m) { m.classList.add('is-hover'); });
          var html = '<div class="kl-tip__head">' + esc(o.tipLabel ? o.tipLabel(lab, i) : lab) + '</div>' + tipRow(mainColor(i), name, v == null ? '–' : f(v) + (o.unit ? ' ' + o.unit : '')) + (cmp ? tipRow(ctx, cmp.name, cmp.values[i] == null ? '–' : f(cmp.values[i]) + (o.unit ? ' ' + o.unit : '')) : '');
          showTip(plot, tip, html, cx, Math.min(y(v || 0), cmp ? y(cmp.values[i] || 0) : 1e9));
        };
        var off = function () { $$('.is-hover', s).forEach(function (m) { m.classList.remove('is-hover'); }); hideTip(tip); };
        hit.addEventListener('pointerenter', on); hit.addEventListener('pointerleave', off); hit.addEventListener('focus', on); hit.addEventListener('blur', off);
        if (o.onSelect) { hit.style.cursor = 'pointer'; hit.addEventListener('click', function () { o.onSelect(i, lab, v); }); hit.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); o.onSelect(i, lab, v); } }); }
        s.appendChild(hit);
      });
      s.appendChild(svgEl('line', {'class': 'kl-viz-base', x1: padL, x2: W, y1: Math.round(y(Math.max(0, sc.min))) + .5, y2: Math.round(y(Math.max(0, sc.min))) + .5}));
      plot.insertBefore(s, tip);
    }
    plot.style.setProperty('--h', H + 'px');
    observe(plot, draw);
    legend(plot, cmp ? [{name: name, color: ink}, {name: cmp.name, color: ctx}] : null);
    tableView(plot, cmp ? ['', name, cmp.name] : ['', name], labels.map(function (l, i) { return cmp ? [l, f(values[i]), f(cmp.values[i])] : [l, f(values[i])]; }));
  }

  /* line: one or more series over shared labels.
     opts: labels; series [{name, values, focus?, slot?}]; target {name, values|value}; area; format; unit; height; yMin */
  function line(plot, o) {
    var labels = o.labels, f = o.format || fmt.num, H = o.height || 240, series = o.series;
    var hasFocus = series.some(function (sr) { return sr.focus; });
    var colorOf = function (sr, i) {
      if (sr.color) return sr.color;
      if (hasFocus) return sr.focus ? col('viz-focus', plot) : col('viz-context', plot);
      if (series.length === 1) return col('viz-ink', plot);
      return col(SLOTS[(sr.slot ? sr.slot - 1 : i) % 8], plot);
    };
    var tgt = o.target, tv = tgt ? (tgt.values || labels.map(function () { return tgt.value; })) : null;
    var all = []; series.forEach(function (sr) { all = all.concat(sr.values); }); if (tv) all = all.concat(tv);
    all = all.filter(function (v) { return v != null; });
    var sc = niceScale(o.yMin != null ? o.yMin : Math.min(0, Math.min.apply(null, all)), Math.max.apply(null, all), o.ticks || 4);
    var tip = ensureTip(plot);
    var order = series.map(function (sr, i) { return i; }).sort(function (a, b) { return (series[a].focus ? 1 : 0) - (series[b].focus ? 1 : 0); });
    var endLabels = o.endLabels !== false && series.length > 1 && series.length <= 4;
    function draw(W) {
      $$('svg', plot).forEach(function (s) { s.remove(); });
      var padL = axisLeftWidth(sc.ticks, f), padR = endLabels ? Math.min(120, 12 + 7.2 * Math.max.apply(null, series.map(function (s) { return s.name.length; }))) : 16, padB = 26, padT = 16;
      var iw = W - padL - padR, ih = H - padB - padT, n = labels.length;
      var x = function (i) { return padL + (n === 1 ? iw / 2 : iw * i / (n - 1)); };
      var y = function (v) { return padT + ih - (v - sc.min) / (sc.max - sc.min) * ih; };
      var s = svgEl('svg', {'class': 'kl-viz', width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': o.label || series.map(function (s) { return s.name; }).join(', ')});
      sc.ticks.forEach(function (t) {
        if (t !== sc.min) s.appendChild(svgEl('line', {'class': 'kl-viz-grid', x1: padL, x2: padL + iw, y1: Math.round(y(t)) + .5, y2: Math.round(y(t)) + .5}));
        var tx = svgEl('text', {x: padL - 8, y: y(t) + 4, 'text-anchor': 'end'}); tx.textContent = tickFmt(t, f); s.appendChild(tx);
      });
      var every = Math.ceil(n / Math.max(1, Math.floor(iw / 44)));
      labels.forEach(function (l, i) { if ((n - 1 - i) % every === 0) { var t = svgEl('text', {x: x(i), y: H - 6, 'text-anchor': i === n - 1 && n > 1 ? 'end' : i === 0 && n > 1 ? 'start' : 'middle'}); t.textContent = l; s.appendChild(t); } });
      s.appendChild(svgEl('line', {'class': 'kl-viz-base', x1: padL, x2: padL + iw, y1: Math.round(y(sc.min)) + .5, y2: Math.round(y(sc.min)) + .5}));
      var path = function (vals) { var d = '', pen = false; vals.forEach(function (v, i) { if (v == null) { pen = false; return; } d += (pen ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); pen = true; }); return d; };
      if (tv) s.appendChild(svgEl('path', {'class': 'kl-viz-target', d: path(tv)}));
      var ends = [];
      order.forEach(function (si) {
        var sr = series[si], c = colorOf(sr, si), vals = sr.values;
        if (o.area && (sr.focus || series.length === 1)) {
          var first = vals.findIndex(function (v) { return v != null; }), last = vals.length - 1; while (last >= 0 && vals[last] == null) last--;
          if (first >= 0) s.appendChild(svgEl('path', {d: path(vals) + 'L' + x(last) + ' ' + y(sc.min) + 'L' + x(first) + ' ' + y(sc.min) + 'Z', fill: c, 'fill-opacity': .1, stroke: 'none'}));
        }
        s.appendChild(svgEl('path', {'class': 'kl-viz-mark', d: path(vals), fill: 'none', stroke: c, 'stroke-width': sr.focus || series.length === 1 ? 2.5 : 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round'}));
        var li = vals.length - 1; while (li >= 0 && vals[li] == null) li--;
        if (li >= 0) {
          s.appendChild(svgEl('circle', {cx: x(li), cy: y(vals[li]), r: 4.5, fill: c, stroke: col('paper', plot), 'stroke-width': 2}));
          ends.push({y: y(vals[li]), name: sr.name, v: vals[li], x: x(li), c: c, focus: sr.focus});
        }
      });
      if (endLabels) {
        ends.sort(function (a, b) { return a.y - b.y; });
        for (var k = 1; k < ends.length; k++) if (ends[k].y - ends[k - 1].y < 15) ends[k].ly = ends[k - 1].ly != null ? ends[k - 1].ly + 15 : ends[k - 1].y + 15;
        ends.forEach(function (e) { var ly = e.ly != null ? e.ly : e.y; var t = svgEl('text', {'class': 'kl-viz-lab', x: e.x + 10, y: ly + 4, 'font-weight': e.focus ? 600 : 400}); t.textContent = e.name; s.appendChild(t); });
      } else if (series.length === 1 && ends[0]) {
        var t1 = svgEl('text', {'class': 'kl-viz-val', x: ends[0].x, y: ends[0].y - 10, 'text-anchor': 'end'}); t1.textContent = f(ends[0].v); s.appendChild(t1);
      }
      var cross = svgEl('line', {'class': 'kl-viz-cross', y1: padT, y2: padT + ih, opacity: 0}); s.appendChild(cross);
      var hit = svgEl('rect', {'class': 'kl-viz-hit', x: padL - 6, y: 0, width: iw + 12, height: H - padB, tabindex: 0, role: 'img', 'aria-label': 'Werte anzeigen, Pfeiltasten zum Wechseln'});
      var cur = -1;
      var show = function (i) {
        cur = i; var cx = x(i); cross.setAttribute('x1', cx); cross.setAttribute('x2', cx); cross.setAttribute('opacity', 1);
        var rows = order.slice().reverse().map(function (si) { var sr = series[si]; return tipRow(colorOf(sr, si), sr.name, sr.values[i] == null ? '–' : f(sr.values[i]) + (o.unit ? ' ' + o.unit : '')); }).join('');
        if (tv) rows += '<div class="kl-tip__row"><span class="kl-tip__key" style="background:none;border-top:2px dashed var(--ink-2);height:0"></span><b>' + esc(f(tv[i])) + '</b><span>' + esc(tgt.name || 'Ziel') + '</span></div>';
        showTip(plot, tip, '<div class="kl-tip__head">' + esc(labels[i]) + '</div>' + rows, cx, padT + 10);
      };
      var hide = function () { cross.setAttribute('opacity', 0); hideTip(tip); cur = -1; };
      hit.addEventListener('pointermove', function (e) { var r = s.getBoundingClientRect(); var px = e.clientX - r.left; var i = Math.round((px - padL) / (iw / Math.max(1, n - 1))); show(Math.max(0, Math.min(n - 1, i))); });
      hit.addEventListener('pointerleave', hide); hit.addEventListener('blur', hide);
      hit.addEventListener('focus', function () { show(n - 1); });
      hit.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); show(Math.max(0, Math.min(n - 1, (cur < 0 ? n - 1 : cur) + (e.key === 'ArrowRight' ? 1 : -1)))); } });
      s.appendChild(hit);
      plot.insertBefore(s, tip);
    }
    plot.style.setProperty('--h', H + 'px');
    observe(plot, draw);
    var lg = endLabels && !tgt ? null : series.map(function (sr, i) { return {name: sr.name, color: colorOf(sr, i), kind: 'line'}; });
    if (series.length === 1 && !tgt) lg = null;
    if (lg && tgt) lg.push({name: tgt.name || 'Ziel', kind: 'dash'});
    legend(plot, lg);
    tableView(plot, [''].concat(series.map(function (s) { return s.name; })).concat(tv ? [tgt.name || 'Ziel'] : []), labels.map(function (l, i) { return [l].concat(series.map(function (s) { return f(s.values[i]); })).concat(tv ? [f(tv[i])] : []); }));
  }

  /* stacked: columns split into parts. opts: labels; series [{name, values, slot?}]; format; unit; height; total (label sum on top) */
  var MONO = ['viz-mono-1', 'viz-mono-2', 'viz-mono-3'];
  function slotColor(sr, i, palette, ctx) { if (sr.color) return sr.color; if (palette === 'mono' && i < 3) return col(MONO[i], ctx); return col(SLOTS[(sr.slot ? sr.slot - 1 : i) % 8], ctx); }
  function stacked(plot, o) {
    var labels = o.labels, series = o.series, f = o.format || fmt.num, H = o.height || 240;
    var pal = o.palette || (series.length <= 3 ? 'mono' : 'color');
    var colorOf = function (sr, i) { return slotColor(sr, i, pal, plot); };
    var sums = labels.map(function (l, i) { return series.reduce(function (a, s) { return a + (s.values[i] || 0); }, 0); });
    var sc = niceScale(0, Math.max.apply(null, sums), o.ticks || 4), tip = ensureTip(plot), surf = col('paper', plot);
    function draw(W) {
      $$('svg', plot).forEach(function (s) { s.remove(); });
      var padL = axisLeftWidth(sc.ticks, f), padB = 26, padT = 20, iw = W - padL, ih = H - padB - padT, n = labels.length, band = iw / n, bw = Math.max(4, Math.min(28, band - 8));
      var y = function (v) { return padT + ih - (v - sc.min) / (sc.max - sc.min) * ih; };
      var s = svgEl('svg', {'class': 'kl-viz', width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': o.label || 'Gestapelte Säulen'});
      sc.ticks.forEach(function (t) { if (t) s.appendChild(svgEl('line', {'class': 'kl-viz-grid', x1: padL, x2: W, y1: Math.round(y(t)) + .5, y2: Math.round(y(t)) + .5})); var tx = svgEl('text', {x: padL - 8, y: y(t) + 4, 'text-anchor': 'end'}); tx.textContent = tickFmt(t, f); s.appendChild(tx); });
      var every = Math.ceil(n / Math.max(1, Math.floor(iw / 34)));
      labels.forEach(function (lab, i) {
        var cx = padL + band * i + band / 2, acc = 0;
        series.forEach(function (sr, si) {
          var v = sr.values[i] || 0; if (!v) return;
          var y0 = y(acc), y1 = y(acc + v); acc += v;
          var h = Math.max(1, y0 - y1 - (acc < sums[i] ? 2 : 0)), top = acc >= sums[i];
          s.appendChild(svgEl('path', {'class': 'kl-viz-mark', 'data-i': i, d: barPath(cx - bw / 2, y1, bw, h, top ? 2 : 0), fill: colorOf(sr, si)}));
        });
        if (o.total) { var tt = svgEl('text', {'class': 'kl-viz-val', x: cx, y: y(sums[i]) - 6, 'text-anchor': 'middle'}); tt.textContent = f(sums[i]); s.appendChild(tt); }
        if ((n - 1 - i) % every === 0) { var lt = svgEl('text', {x: cx, y: H - 6, 'text-anchor': 'middle'}); lt.textContent = lab; s.appendChild(lt); }
        var hit = svgEl('rect', {'class': 'kl-viz-hit', x: padL + band * i, y: padT, width: band, height: ih, tabindex: 0, role: 'img', 'aria-label': lab + ': ' + series.map(function (sr) { return sr.name + ' ' + f(sr.values[i] || 0); }).join(', ')});
        var on = function () { $$('[data-i="' + i + '"]', s).forEach(function (m) { m.classList.add('is-hover'); }); showTip(plot, tip, '<div class="kl-tip__head">' + esc(lab) + ' · ' + esc(f(sums[i])) + '</div>' + series.slice().reverse().map(function (sr, ri) { var si = series.length - 1 - ri; return tipRow(colorOf(sr, si), sr.name, f(sr.values[i] || 0)); }).join(''), cx, y(sums[i])); };
        var off = function () { $$('.is-hover', s).forEach(function (m) { m.classList.remove('is-hover'); }); hideTip(tip); };
        hit.addEventListener('pointerenter', on); hit.addEventListener('pointerleave', off); hit.addEventListener('focus', on); hit.addEventListener('blur', off);
        s.appendChild(hit);
      });
      s.appendChild(svgEl('line', {'class': 'kl-viz-base', x1: padL, x2: W, y1: Math.round(y(0)) + .5, y2: Math.round(y(0)) + .5}));
      plot.insertBefore(s, tip);
      void surf;
    }
    plot.style.setProperty('--h', H + 'px');
    observe(plot, draw);
    legend(plot, series.map(function (sr, i) { return {name: sr.name, color: colorOf(sr, i)}; }));
    tableView(plot, [''].concat(series.map(function (s) { return s.name; })).concat(['Summe']), labels.map(function (l, i) { return [l].concat(series.map(function (s) { return f(s.values[i] || 0); })).concat([f(sums[i])]); }));
  }

  /* bars: a ranked bar list in HTML. opts: data [{label, value, note?}]; focus; sort (default true); limit + other; format; unit; max */
  function bars(host, o) {
    var f = o.format || fmt.num, data = o.data.slice();
    if (o.sort !== false) data.sort(function (a, b) { return b.value - a.value; });
    if (o.limit && data.length > o.limit) { var rest = data.slice(o.limit - 1); data = data.slice(0, o.limit - 1); data.push({label: o.other || 'Sonstige', value: rest.reduce(function (a, d) { return a + d.value; }, 0), other: true}); }
    var max = o.max || Math.max.apply(null, data.map(function (d) { return d.value; })) || 1;
    var labels = data.map(function (d) { return d.label; }), fi = normFocus(o.focus, labels);
    var ul = el('ul', {'class': 'kl-barlist', role: 'list'});
    if (o.labelWidth) ul.style.setProperty('--lab', o.labelWidth);
    data.forEach(function (d, i) {
      var li = el('li', {'class': i === fi ? 'is-focus' : d.other ? 'is-context' : null});
      li.innerHTML = '<span class="kl-barlist__name"></span><span class="kl-barlist__track" aria-hidden="true"><span class="kl-barlist__bar"></span></span><span class="kl-barlist__val"></span>';
      li.querySelector('.kl-barlist__name').textContent = d.label;
      if (d.note) { var sm = el('small'); sm.textContent = d.note; li.querySelector('.kl-barlist__name').appendChild(sm); }
      li.querySelector('.kl-barlist__val').textContent = f(d.value) + (o.unit ? ' ' + o.unit : '');
      li.querySelector('.kl-barlist__name').title = d.label;
      ul.appendChild(li);
      requestAnimationFrame(function () { li.querySelector('.kl-barlist__bar').style.setProperty('--v', (d.value / max * 100).toFixed(2) + '%'); });
    });
    host.innerHTML = ''; host.appendChild(ul);
    host.style.minHeight = '0';
    tableView(host, ['', o.name || 'Wert'], data.map(function (d) { return [d.label, f(d.value)]; }));
  }

  /* segbar: one whole split into parts (at most 6). opts: data [{label, value, slot?, color?}]; format (of the share); thin */
  function segbar(host, o) {
    var tot = o.data.reduce(function (a, d) { return a + d.value; }, 0) || 1;
    var pal = o.palette || (o.data.length <= 3 ? 'mono' : 'color');
    var colors = o.data.map(function (d, i) { return slotColor(d, i, pal, host); });
    var bar = el('div', {'class': 'kl-segbar' + (o.thin ? ' kl-segbar--thin' : ''), role: 'img', 'aria-label': o.data.map(function (d) { return d.label + ' ' + fmt.pct(d.value / tot * 100); }).join(', ')});
    o.data.forEach(function (d, i) {
      var share = d.value / tot * 100; if (!d.value) return;
      var sp = el('span', {title: d.label + ': ' + fmt.num(d.value) + ' (' + fmt.pct(share) + ')'});
      sp.style.flex = d.value + ' 1 0'; sp.style.background = colors[i]; sp.style.color = onColor(colors[i]);
      var txt = (o.format || function (p) { return fmt.pct(p); })(share, d.value);
      if (!o.thin && share >= 9) sp.textContent = txt;
      bar.appendChild(sp);
    });
    var wrap = el('div', {'class': 'kl-stack', style: '--gap:10px'});
    wrap.appendChild(bar);
    var lg = el('ul', {'class': 'kl-legend'});
    lg.innerHTML = o.data.map(function (d, i) { var share = d.value / tot * 100; return '<li><i style="background:' + colors[i] + '"></i>' + esc(d.label) + (o.thin || share < 9 ? ' <span class="kl-muted">' + esc(fmt.pct(share)) + '</span>' : '') + '</li>'; }).join('');
    wrap.appendChild(lg);
    host.innerHTML = ''; host.appendChild(wrap); host.style.minHeight = '0';
    tableView(host, ['', 'Anzahl', 'Anteil'], o.data.map(function (d) { return [d.label, fmt.num(d.value), fmt.pct(d.value / tot * 100)]; }));
  }

  /* spark: a small trend line, last point in red. opts: values; height; focus ('last'|'none') */
  function spark(host, o) {
    var vals = o.values, H = o.height || 32;
    function draw(W) {
      host.innerHTML = '';
      var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals); if (mn === mx) { mn -= 1; mx += 1; }
      var x = function (i) { return 4 + (W - 8) * i / (vals.length - 1); }, y = function (v) { return 4 + (H - 8) * (1 - (v - mn) / (mx - mn)); };
      var s = svgEl('svg', {width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true'});
      s.appendChild(svgEl('path', {d: vals.map(function (v, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); }).join(''), fill: 'none', stroke: col('ink-2', host) || '#5b5b5b', 'stroke-width': 1.5, 'stroke-linejoin': 'round'}));
      if (o.focus !== 'none') s.appendChild(svgEl('circle', {cx: x(vals.length - 1), cy: y(vals[vals.length - 1]), r: 3.5, fill: col('viz-focus', host), stroke: col('paper', host), 'stroke-width': 1.5}));
      host.appendChild(s);
    }
    observe(host, draw);
  }

  /* heat: a grid of cells on a sequential ramp. opts: rows, cols, values [[...]]; ramp 'red'|'blue'; classes (5); format; name */
  function heat(plot, o) {
    var f = o.format || fmt.num, rampName = o.ramp === 'blue' ? 'seqb' : 'seq';
    var flat = []; o.values.forEach(function (r) { r.forEach(function (v) { if (v != null) flat.push(v); }); });
    var mn = o.min != null ? o.min : 0, mx0 = o.max || Math.max.apply(null, flat);
    var step = o.step || niceStep(mx0 - mn, o.classes || 5), k = Math.max(3, Math.min(7, Math.ceil((mx0 - mn) / step))), mx = mn + step * k;
    var RAMPS = {3: [100, 400, 700], 4: [100, 300, 500, 700], 5: [100, 300, 500, 600, 800], 6: [100, 200, 400, 500, 600, 800], 7: [100, 200, 300, 400, 500, 600, 800]};
    var steps = RAMPS[k];
    var cls = function (v) { return Math.max(0, Math.min(k - 1, Math.floor((v - mn) / step))); };
    var colors = steps.map(function (st) { return col(rampName + '-' + st, plot); });
    var tip = ensureTip(plot), H0 = o.cell || 28;
    function draw(W) {
      $$('svg', plot).forEach(function (s) { s.remove(); });
      var padL = Math.max.apply(null, o.rows.map(function (r) { return String(r).length; })) * 7 + 12, padT = 20, gap = 2;
      var cw = Math.max(8, (W - padL) / o.cols.length), ch = H0, H = padT + o.rows.length * ch;
      var s = svgEl('svg', {'class': 'kl-viz', width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': o.label || o.name || 'Heatmap'});
      var every = Math.ceil(o.cols.length / Math.max(1, Math.floor((W - padL) / 30)));
      o.cols.forEach(function (c, j) { if (j % every === 0) { var t = svgEl('text', {x: padL + cw * j + cw / 2, y: 12, 'text-anchor': 'middle'}); t.textContent = c; s.appendChild(t); } });
      o.rows.forEach(function (r, i) {
        var t = svgEl('text', {x: padL - 8, y: padT + ch * i + ch / 2 + 4, 'text-anchor': 'end'}); t.textContent = r; s.appendChild(t);
        o.cols.forEach(function (c, j) {
          var v = o.values[i][j];
          var rect = svgEl('rect', {'class': 'kl-viz-mark', x: padL + cw * j, y: padT + ch * i, width: cw - gap, height: ch - gap, fill: v == null ? col('sunken', plot) : colors[cls(v)], tabindex: 0, role: 'img', 'aria-label': r + ', ' + c + ': ' + (v == null ? 'keine Daten' : f(v))});
          var on = function () { rect.classList.add('is-hover'); showTip(plot, tip, '<div class="kl-tip__head">' + esc(r) + ' · ' + esc(c) + '</div><div class="kl-tip__row"><b>' + esc(v == null ? '–' : f(v)) + '</b><span>' + esc(o.name || '') + '</span></div>', padL + cw * j + cw / 2, padT + ch * i); };
          var off = function () { rect.classList.remove('is-hover'); hideTip(tip); };
          rect.addEventListener('pointerenter', on); rect.addEventListener('pointerleave', off); rect.addEventListener('focus', on); rect.addEventListener('blur', off);
          s.appendChild(rect);
        });
      });
      plot.insertBefore(s, tip);
      plot.style.setProperty('--h', H + 'px');
    }
    observe(plot, draw);
    var fr = frameOf(plot), host = fr || plot.parentNode, sl = $('.kl-legend', host);
    if (!sl) { sl = el('ul', {'class': 'kl-legend'}); host.insertBefore(sl, plot); }
    var bounds = steps.map(function (_, i) { return mn + step * i; }); void mx;
    sl.innerHTML = colors.map(function (c, i) { return '<li><i style="background:' + c + '"></i>' + (i === 0 ? 'unter ' + esc(f(bounds[1])) : i === k - 1 ? 'ab ' + esc(f(bounds[i])) : esc(f(bounds[i])) + '–' + esc(f(bounds[i + 1]))) + '</li>'; }).join('');
    tableView(plot, [''].concat(o.cols), o.rows.map(function (r, i) { return [r].concat(o.values[i].map(function (v) { return v == null ? '–' : f(v); })); }));
  }

  /* months: the Presseschau month strip, in HTML. Grey bars, the shown month red, its value above every bar.
     opts: values (12), focus (index), year, now (Date, months after it are 'future'), name ('Berichte'),
           onSelect(i) makes past months buttons; height (bar area, default 48) */
  function months(host, o) {
    var vals = o.values, max = Math.max.apply(null, vals.concat([1])), now = o.now ? toDate(o.now) : new Date();
    var year = o.year || now.getFullYear(), fi = o.focus == null ? -1 : o.focus, nm = o.name || 'Wert';
    var wrap = el('div', {'class': 'kl-months'});
    if (o.height) wrap.style.setProperty('--mb-h', o.height + 'px');
    vals.forEach(function (n, m) {
      var future = year > now.getFullYear() || (year === now.getFullYear() && m > now.getMonth());
      var tag = future || !o.onSelect ? 'span' : 'button';
      var b = el(tag, {'class': 'kl-mb' + (m === fi ? ' is-on' : '') + (future ? ' is-future' : ''), type: tag === 'button' ? 'button' : null,
        'aria-label': tag === 'button' ? MONTHS_LONG[m] + ' ' + year + ': ' + fmt.plural(n, nm.replace(/e$/, ''), nm) : null, 'aria-current': m === fi && tag === 'button' ? 'true' : null, 'aria-hidden': tag === 'span' ? 'true' : null});
      b.innerHTML = '<span class="kl-mb__n">' + (future || n == null ? '' : esc(fmt.num(n, 0))) + '</span><span class="kl-mb__bar"><i style="height:' + (n ? Math.max(6, Math.round(100 * n / max)) : 0) + '%"></i></span><span class="kl-mb__m">' + MONTHS[m] + '</span>';
      if (tag === 'button') b.addEventListener('click', function () { o.onSelect(m); });
      wrap.appendChild(b);
    });
    host.innerHTML = ''; host.appendChild(wrap);
    if (!o.onSelect) host.setAttribute('role', 'img'), host.setAttribute('aria-label', nm + ' ' + year + ': ' + vals.map(function (v, m) { return MONTHS[m] + ' ' + v; }).join(', '));
  }

  /* shadow: render an app inside a shadow root (as the Presseschau does), so SharePoint's CSS cannot reach in.
     Returns the .kl root inside. The kit stylesheet and the font are linked from the folder klar.js was loaded from. */
  var BASE = (function () { var sc = doc && (doc.currentScript || Array.prototype.slice.call(doc.querySelectorAll('script[src*="klar"]')).pop()); return sc && sc.src ? sc.src.split('?')[0].replace(/[^/]*$/, '') : ''; })();
  function shadow(host, opts) {
    opts = opts || {};
    var base = opts.base || BASE;
    if (!doc.getElementById('kl-font')) { var fs = el('style', {id: 'kl-font'}); fs.textContent = "@font-face{font-family:'Klar Inter';src:url('" + base + "fonts/inter-latin-opsz-normal.woff2') format('woff2');font-weight:100 900;font-display:swap}"; doc.head.appendChild(fs); }
    var root = host.shadowRoot || host.attachShadow({mode: 'open'});
    root.innerHTML = '<style>:host{all:initial;display:block}</style><link rel="stylesheet" href="' + esc(opts.css || base + 'klar.css') + '"><div class="kl"></div>';
    return root.querySelector('.kl');
  }

  /* look: karton (default), klar, papier. Papier needs the hand-cut edge, an SVG filter that has to live in the same tree. */
  var LOOKS = ['karton', 'klar', 'papier'];
  function look(host, name) {
    name = LOOKS.indexOf(name) >= 0 ? name : 'karton';
    host.setAttribute('data-look', name);
    if (name === 'papier') {
      var root = host.getRootNode ? host.getRootNode() : doc, scope = root.querySelector ? root : doc;
      if (!scope.querySelector('#kl-cut')) {
        var box = doc.createElement('div'); box.setAttribute('aria-hidden', 'true'); box.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
        box.innerHTML = '<svg width="0" height="0"><filter id="kl-cut" color-interpolation-filters="sRGB" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="2.4" xChannelSelector="R" yChannelSelector="G"/></filter></svg>';
        (scope === doc ? doc.body : scope).appendChild(box);
      }
      host.classList.add('kl-cut');
    } else host.classList.remove('kl-cut');
    return name;
  }

  var Klar = {
    look: look, looks: LOOKS,
    version: '2.0.0',
    init: init, icon: icon, icons: ICONS, esc: esc, fmt: fmt, toast: toast,
    dialog: {open: openDialog, close: closeDialog},
    token: token, onColor: onColor,
    chart: {columns: columns, line: line, stacked: stacked, bars: bars, segbar: segbar, spark: spark, heat: heat, months: months},
    shadow: shadow, base: BASE
  };
  global.Klar = Klar;
})(typeof window !== 'undefined' ? window : this);

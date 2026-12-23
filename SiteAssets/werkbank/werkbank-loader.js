/*! Werkbank – Lader 3.0
 * Ein Skript für das Code-Editor-Webpart. Lädt Klar, die Methode, den Kern und die passende Ansicht
 * und hängt sie an jedes Element mit data-werkbank="werkbank" oder data-werkbank="projekte".
 *
 *   <div data-werkbank="werkbank"></div>
 *   <script>window.WERKBANK_CONFIG = {siteUrl: '/sites/Werkbank'};</script>
 *   <script src="/sites/Werkbank/SiteAssets/werkbank/werkbank-loader.js"></script>
 */
(function (W, D) {
  'use strict';
  var V = '4.5.0';
  var cfg = W.WERKBANK_CONFIG || {};
  var me = D.currentScript || [].slice.call(D.querySelectorAll('script[src*="werkbank-loader"]')).pop();
  var base = cfg.base || (me && me.src ? me.src.split('?')[0].replace(/[^/]*$/, '') : '');
  var klar = cfg.klarBase || base + '../klar/2.0/';

  W.WERKBANK_BASE = base;

  function css(href, id) { if (D.getElementById(id)) return; var l = D.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.id = id; D.head.appendChild(l); }
  function js(src) {
    return new Promise(function (ok, fail) {
      var s = D.createElement('script'); s.src = src; s.async = false;
      s.onload = ok; s.onerror = function () { fail(new Error('Nicht geladen: ' + src)); };
      D.head.appendChild(s);
    });
  }
  function fail(el, err) {
    el.innerHTML = '<div style="font:15px/1.5 system-ui,sans-serif;padding:16px 0;color:#141414"><b>Die Werkbank lädt nicht.</b><br>Prüf, ob die Dateien in den Websiteobjekten liegen und für dich lesbar sind.<pre style="background:#f4f4f4;padding:12px;border-radius:6px;white-space:pre-wrap;font-size:13px">' +
      String(err && err.message || err).replace(/</g, '&lt;') + '</pre></div>';
  }

  css(klar + 'klar.css', 'kl-css');
  css(base + 'werkbank.css?v=' + V, 'wb-css');

  var ready = W.__werkbankReady || (W.__werkbankReady = (W.Klar ? Promise.resolve() : js(klar + 'klar.js'))
    .then(function () { return js(base + 'werkbank-methode.js?v=' + V); })
    .then(function () { return js(base + 'werkbank-startdatei.js?v=' + V); })
    .then(function () { return js(base + 'werkbank-demo.js?v=' + V); })
    .then(function () { return js(base + 'werkbank-core.js?v=' + V); }));

  function start() {
    var els = [].slice.call(D.querySelectorAll('[data-werkbank]:not([data-wb-on])'));
    els.forEach(function (el) {
      el.setAttribute('data-wb-on', '1');
      var view = el.getAttribute('data-werkbank');
      var file = view === 'projekte' ? 'werkbank-projekte.js' : 'werkbank-app.js';
      var mount = view === 'projekte' ? 'mountPortal' : 'mountApp';
      ready.then(function () { return W.WB && W.WB[mount] ? null : (view === 'projekte' ? Promise.resolve() : js(base + 'werkbank-satz.js?v=' + V)).then(function () { return js(base + file + '?v=' + V); }); })
        .then(function () { return W.WB[mount](el); })
        .catch(function (e) { fail(el, e); if (W.console) console.error('[Werkbank]', e); });
    });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})(window, document);

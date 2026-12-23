/*! Werkbank – Satz 4.2
 * Der Prompt als Satz mit Lücken. In jede Lücke kann man direkt schreiben oder etwas Fertiges wählen.
 * Jede Wahl zeigt, was sie in den Prompt schreibt. Daneben liest man mit, was Claude bekommt.
 */
(function (W) {
  'use strict';
  var WB = W.WB, M = WB.method, K = W.Klar, U = WB.util, esc = K.esc;
  function I(n) { return n ? K.icon(n) : ''; }
  var ruhig = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function finger() { return !!(W.matchMedia && W.matchMedia('(hover:none)').matches); }

  /* o = {auf: offene Lücke, can} */
  function luecke(key, w, o) {
    var g = M.luecken[key], v = w[key], auf = o.auf === key, h = '', ro = o.can === false;
    function feld(text, leer, cls) {
      return '<span class="wb-l wb-l--' + g.farbe + (text ? '' : ' is-leer') + (g.frei ? ' is-frei' : '') + (auf ? ' is-auf' : '') + (cls || '') + '"' + (ro ? '' : ' data-luecke="' + key + '" role="textbox" tabindex="0" contenteditable="' + (auf ? 'plaintext-only' : 'false') + '" spellcheck="false" aria-label="' + esc(g.frage) + '"') + ' data-leer="' + esc(leer) + '">' + esc(text) + '</span>';
    }
    if (!g.viele) return '<span data-gruppe="' + key + '">' + (ro && !v ? '…' : feld(v || '', g.leer)) + '</span>';
    v.forEach(function (x, i) {
      var tx = U.trunc(x.k.replace(/\.$/, ''), x.idee ? 400 : 90), sp = tx.lastIndexOf(' ') + 1;
      h += '<span class="wb-l wb-l--' + g.farbe + (x.offen ? ' is-offen' : '') + '" data-stueck="' + esc(x.k) + '" title="' + esc(x.p) + '">' + esc(tx.slice(0, sp)) + '<span class="wb-nb">' + esc(tx.slice(sp)) + (ro ? '' : '<button type="button" data-weg="' + key + '" data-i="' + i + '" aria-label="' + esc(x.k) + ' entfernen">' + I('close') + '</button>') + '</span></span> ';
    });
    return '<span data-gruppe="' + key + '">' + h + (ro ? (v.length ? '' : '…') : feld('', v.length ? (auf ? g.mehr : '+') : g.leer, v.length ? ' is-mehr' : '')) + '</span>';
  }
  /* Punkte und Wörter dazwischen bleiben stehen; nur die Lücken ändern sich */
  function satz(p, w, o) {
    var t = WB.prompt.satz(p), h = '';
    for (var i = 0; i < t.length; i++) {
      if (typeof t[i] === 'string') { h += esc(t[i]); continue; }
      var nach = typeof t[i + 1] === 'string' ? (t[i + 1].match(/^[.,]/) || [''])[0] : ''; if (nach) t[i + 1] = t[i + 1].slice(1);
      h += nach && !M.luecken[t[i].luecke].viele ? '<span class="wb-zus">' + luecke(t[i].luecke, w, o) + nach + '</span>' : luecke(t[i].luecke, w, o) + nach;
    }
    return '<p class="wb-satz">' + h + '</p>';
  }

  /* Auswahl zur offenen Lücke */
  function wahl(key, liste, w, o) {
    if (!key) return '';
    var g = M.luecken[key], voll = g.viele ? w[key].length : w[key];
    return '<div class="wb-wahl"><div class="wb-wahl__kopf"><h2>' + esc(g.frage) + '</h2><button class="wb-zu" type="button" data-zu aria-label="Schließen">' + I('close') + '</button></div>' +
      '<button class="wb-selbst" type="button" data-selbst>' + I('edit') + 'Selbst schreiben</button>' + (liste.length ? '<div class="wb-wahl__liste">' + liste.map(function (x, i) {
        var an = !g.viele && x.k === w[key];
        return '<button class="wb-opt wb-opt--' + g.farbe + '" type="button" data-wahl="' + i + '" aria-pressed="' + an + '"><b>' + esc(U.trunc(x.k, 80)) + (x.von ? '<em>' + esc(x.von === 'Claude' ? 'Claudes Vorschlag' : x.von === 'Notiz' ? 'Aus den Notizen' : 'Aus der Beschreibung') + '</em>' : '') + '</b>' + (x.p === x.k ? '' : '<span>' + esc(x.p) + '</span>') + '</button>';
      }).join('') + '</div>' : '') +
      '<div class="wb-wahl__fuss"><button class="kl-btn" type="button" data-weiter>' + (voll ? 'Weiter' : 'Überspringen') + I('arrow-right') + '</button></div></div>';
  }

  /* Mitlesen: der echte Prompt, eingefärbt nach der Lücke, aus der eine Zeile kommt */
  function lesen(r, o) {
    return '<div class="wb-blatt' + (o.probe ? ' is-probe' : '') + '">' + r.teile.map(function (x) {
      var f = x.q === 'auto' ? '' : (M.luecken[x.q] || {}).farbe;
      return '<p class="' + (f ? 'wb-z wb-z--' + f : 'wb-z') + (x.kopf ? ' is-kopf' : '') + (o.probe === x.q ? ' is-neu' : '') + '" data-q="' + x.q + '">' + esc(x.t) + '</p>';
    }).join('') + '</div>';
  }

  /* h = {auf(key), schreib(key, text), fertig(key), nimm(key, option), weg(key, i), weiter(), probe(option|null), liste(), offen()} */
  function binden(box, h) {
    var gewaehlt = null;
    function feld() { return box.querySelector('.wb-l.is-auf[data-luecke]'); }
    function cursor() { var f = feld(); if (!f) return; f.focus({preventScroll: true}); var r = document.createRange(), s = W.getSelection(); r.selectNodeContents(f); r.collapse(false); s.removeAllRanges(); s.addRange(r); }
    function oeffne(k, tippen) { h.auf(k); if (tippen || !finger()) cursor(); else zeig(); }
    function zeig() { var w = box.querySelector('.wb-wahl'); if (!w) return; var b = w.getBoundingClientRect(); if (b.top > innerHeight - 180) W.scrollBy({top: Math.min(b.top - innerHeight * .5, b.top - 80), behavior: ruhig ? 'auto' : 'smooth'}); }
    /* Der gewählte Text fliegt aus der Liste in die Lücke und rastet ein */
    function einrasten(k, von) {
      var z = box.querySelectorAll('[data-gruppe="' + k + '"] .wb-l:not(.is-leer)'), e = z[z.length - 1]; if (!e || ruhig || !e.animate) return;
      var b = e.getBoundingClientRect(); e.style.display = 'inline-block';
      e.animate([{transform: 'translate(' + (von.left - b.left) + 'px,' + (von.top - b.top) + 'px)', opacity: .5}, {transform: 'translateY(-5px)', opacity: 1, offset: .7}, {transform: 'translateY(2px)', offset: .86}, {transform: 'none'}], {duration: 340, easing: 'cubic-bezier(.3,.7,.3,1)'}).onfinish = function () { e.style.display = ''; };
      try { if (navigator.vibrate) navigator.vibrate(8); } catch (x) { /* nicht überall */ }
    }
    function nimm(i) {
      var k = h.offen(), b = box.querySelector('[data-wahl="' + i + '"] b').getBoundingClientRect(), x = h.liste()[i]; if (!x) return;
      gewaehlt = k; if (document.activeElement && box.contains(document.activeElement)) document.activeElement.blur(); gewaehlt = null;
      h.nimm(k, x); einrasten(k, b); if (h.offen() && !finger()) cursor(); else if (h.offen()) zeig();
    }
    box.addEventListener('pointerdown', function (e) { if (e.target.closest('[data-wahl],[data-weiter],[data-zu],[data-weg]')) e.preventDefault(); });
    box.addEventListener('click', function (e) {
      var t = e.target, a = function (n) { var x = t.closest('[' + n + ']'); return x && box.contains(x) ? x : null; }, x;
      if ((x = a('data-weg'))) return h.weg(x.getAttribute('data-weg'), +x.getAttribute('data-i'));
      if ((x = a('data-wahl'))) return nimm(+x.getAttribute('data-wahl'));
      if (a('data-zu')) { h.fertig(); return h.auf(''); }
      if (a('data-weiter')) { h.fertig(); h.weiter(); if (h.offen() && !finger()) cursor(); return; }
      if (a('data-selbst')) return cursor();
      if ((x = a('data-luecke'))) { var k = x.getAttribute('data-luecke'); if (h.offen() === k) { if (document.activeElement !== feld()) cursor(); return; } h.fertig(); oeffne(k); }
    });
    box.addEventListener('focusin', function (e) { var x = e.target.closest && e.target.closest('[data-luecke]'); if (x && !gewaehlt && x.matches(':focus-visible') && h.offen() !== x.getAttribute('data-luecke') && box._tab) { box._tab = false; h.fertig(); oeffne(x.getAttribute('data-luecke'), true); } });
    box.addEventListener('keydown', function (e) {
      box._tab = e.key === 'Tab'; var x = e.target.closest && e.target.closest('[data-luecke]'); if (!x) { if (e.key === 'Escape' && h.offen()) h.auf(''); return; }
      if (e.key === 'Enter') { e.preventDefault(); if (h.offen() !== x.getAttribute('data-luecke')) return oeffne(x.getAttribute('data-luecke'), true); var viele = M.luecken[h.offen()].viele, voll = x.textContent.trim(); if (viele) { gewaehlt = 1; x.blur(); gewaehlt = null; } h.fertig(); if (viele && voll) { h.auf(h.offen()); cursor(); } else { h.weiter(); if (h.offen()) cursor(); } }
      else if (e.key === 'Escape') { e.preventDefault(); h.fertig(); h.auf(''); }
      else if (e.key === 'ArrowDown') { var b = box.querySelector('[data-wahl]'); if (b) { e.preventDefault(); b.focus(); } }
    });
    box.addEventListener('input', function (e) { var x = e.target.closest('[data-luecke]'); if (!x) return; var t = x.textContent.replace(/\s+/g, ' '); x.classList.toggle('is-leer', !t.trim()); if (!t.trim() && x.innerHTML) x.innerHTML = ''; h.schreib(x.getAttribute('data-luecke'), t.trimStart()); });
    box.addEventListener('focusout', function (e) { var x = e.target.closest && e.target.closest('[data-luecke]'); if (x && !gewaehlt && x.isConnected) h.fertig(true); });
    ['mouseover', 'focusin'].forEach(function (n) { box.addEventListener(n, function (e) { var x = e.target.closest && e.target.closest('[data-wahl]'); if (finger() || (n === 'mouseover' && !x && !box._probe)) return; var i = x ? +x.getAttribute('data-wahl') : -1; if (box._probe === i) return; box._probe = i; h.probe(x ? h.liste()[i] : null); }); });
    box.addEventListener('mouseleave', function () { box._probe = -1; h.probe(null); });
    return function () { if (!finger()) cursor(); };
  }
  /* Tauscht nur Lücken, die sich geändert haben; wo gerade geschrieben wird, bleibt alles stehen */
  function tausche(box, html) {
    var t = document.createElement('div'); t.innerHTML = html;
    var a = box.querySelectorAll('[data-gruppe]'), b = t.querySelectorAll('[data-gruppe]'); if (a.length !== b.length) { box.innerHTML = html; return; }
    [].forEach.call(b, function (n, i) {
      var e = a[i], f = document.activeElement; if (e.innerHTML === n.innerHTML) return; if (e.contains(f) && f.isContentEditable && f.classList.contains('is-auf') && n.querySelector('.is-auf')) return;
      var alt = [].map.call(e.querySelectorAll('[data-stueck]'), function (x) { return x.getAttribute('data-stueck'); }); e.innerHTML = n.innerHTML;
      if (!ruhig) [].forEach.call(e.querySelectorAll('[data-stueck]'), function (x) { if (alt.indexOf(x.getAttribute('data-stueck')) < 0) x.classList.add('is-frisch'); });
    });
  }
  WB.satz = {satz: satz, wahl: wahl, lesen: lesen, binden: binden, tausche: tausche};
})(window);

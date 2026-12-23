/*! Werkbank – Fragen und Satz 4.4
 * Eine Frage nach der anderen, beantwortet wie im Chat: schreiben und abschicken. Darunter stehen Abkürzungen.
 * Die Antworten werden zu einem Satz. Jedes farbige Wort lässt sich antippen und ändern.
 */
(function (W) {
  'use strict';
  var WB = W.WB, M = WB.method, K = W.Klar, U = WB.util, esc = K.esc;
  function I(n) { return n ? K.icon(n) : ''; }
  var ruhig = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function finger() { return !!(W.matchMedia && W.matchMedia('(hover:none)').matches); }

  /* ---------------------------------------------------------------- Satz: wächst mit jeder Antwort */
  function wort(key, w, o) {
    var g = M.luecken[key], v = w[key], auf = o.auf === key, ro = o.can === false, h = '';
    if (!g.viele) {
      if (!v) return '<span class="wb-l wb-l--' + g.farbe + ' is-leer" data-gruppe="' + key + '" aria-hidden="true"><i></i><i></i><i></i></span>';
      return '<span class="wb-l wb-l--' + g.farbe + (auf ? ' is-auf' : '') + '" data-gruppe="' + key + '" data-wert="' + esc(v) + '"' + (ro ? '' : ' data-luecke="' + key + '" role="button" tabindex="0" title="Ändern"') + '>' + esc(U.trunc(v, 160)) + '</span>';
    }
    v.forEach(function (x, i) {
      var tx = U.trunc(x.k.replace(/\.$/, ''), x.idee ? 400 : 90), sp = tx.lastIndexOf(' ') + 1;
      h += (i ? ' ' : '') + '<span class="wb-l wb-l--' + g.farbe + (x.offen ? ' is-offen' : '') + '" data-gruppe="' + key + '" data-wert="' + esc(x.k) + '" title="' + esc(x.p) + '">' + esc(tx.slice(0, sp)) + '<span class="wb-nb">' + esc(tx.slice(sp)) + (ro ? '' : '<button type="button" data-weg="' + key + '" data-i="' + i + '" aria-label="' + esc(x.k) + ' entfernen">' + I('close') + '</button>') + '</span></span>';
    });
    return h + (auf ? (v.length ? ' ' : '') + '<span class="wb-l wb-l--' + g.farbe + ' is-leer" aria-hidden="true"><i></i><i></i><i></i></span>' : '');
  }
  function satz(p, w, o) {
    var h = '', leer = [];
    function voll(k) { return M.luecken[k].viele ? w[k].length : w[k]; }
    WB.prompt.satz(p).forEach(function (teile) {
      var da = teile.filter(function (t) { if (voll(t[1]) || o.auf === t[1]) return true; if (M.luecken[t[1]].plus) leer.push(t[1]); return false; }); if (!da.length) return;
      h += '<span class="wb-s">' + da.map(function (t, i) { return esc(i || t === teile[0] ? t[0] : t[0].replace(/^, rund /, 'Die App nutzen rund ')) + wort(t[1], w, o) + esc(t[2] || ''); }).join('') + '.</span> ';
      da.forEach(function (t) { if (M.luecken[t[1]].viele) leer.push(t[1]); });
    });
    leer = leer.filter(function (k) { return k !== o.auf; });
    return '<div class="wb-satz' + (h ? '' : ' is-leer') + '">' + h + '</div>' + (o.can === false || !o.plus || !leer.length ? '' : '<div class="wb-plus">' + leer.map(function (k) { return '<button type="button" data-luecke="' + k + '">' + I('plus') + M.luecken[k].plus + '</button>'; }).join('') + '</div>');
  }

  /* Fragenleiste: zeigt, wo man ist, und führt mit einem Tipp überallhin */
  function leiste(w, auf, gesehen) {
    return '<ol class="wb-leiste" aria-label="Fragen">' + M.fragen.map(function (k) {
      var da = k === 'kontext' ? gesehen : !!w[k];
      return '<li><button type="button" data-luecke="' + k + '" class="' + (da ? 'is-da' : '') + '"' + (auf === k ? ' aria-current="step"' : '') + (!w.was && k !== 'was' ? ' disabled' : '') + '><i></i><span>' + esc(M.luecken[k].kopf) + '</span></button></li>';
    }).join('') + '</ol>';
  }

  /* ---------------------------------------------------------------- Bausteine: was der Prompt an Kontext mitbringt */
  /* liste = WB.kontext(p), o = {frage: Kopf und Fuß dazu, eigene: [], bib: Ansicht der Abteilung} */
  function karte(x, o) {
    var b = x.b, wahl = x.wahl.filter(function (w) { return w.an; }).length;
    return '<div class="wb-bst' + (x.an ? ' is-an' : '') + '" data-baustein="' + esc(b.key) + '"><div class="wb-bst__kopf"><label><input type="checkbox" data-bst="' + esc(b.key) + '"' + (x.an ? ' checked' : '') + (o.can === false ? ' disabled' : '') + '><i>' + I('check') + '</i><span><b>' + esc(b.name) + '</b><small>' + esc(b.kurz) + '</small></span></label><button class="wb-bst__info" type="button" data-act="bst" data-key="' + esc(b.key) + '" aria-label="' + esc(b.name) + ' ansehen" title="Ansehen">' + I('info') + '</button></div>' +
      (x.offen && !o.bib ? '<p class="wb-bst__offen">' + esc(x.zeile) + '</p>' : '') +
      (x.an && x.wahl.length && !o.bib ? '<div class="wb-bst__wahl" role="group" aria-label="' + esc(b.name) + '">' + x.wahl.map(function (w) { return '<button type="button" data-bwahl="' + b.key + '|' + w.w.key + '" aria-pressed="' + w.an + '" title="' + esc(w.w.satz) + '"' + (o.can === false ? ' disabled' : '') + '>' + I(w.an ? 'check' : 'plus') + esc(w.w.name) + '</button>'; }).join('') + '</div>' : o.bib && x.wahl.length ? '<p class="wb-bst__mehr">' + esc(x.wahl.map(function (w) { return w.w.name; }).join(', ')) + '</p>' : '') + '</div>';
  }
  function bausteine(liste, o) {
    return M.gruppen.map(function (g) {
      var l = liste.filter(function (x) { return x.b.gruppe === g.key; }); if (!l.length) return '';
      return '<section class="wb-gruppe"><h3>' + esc(g.name) + '</h3><div class="wb-gruppe__raster">' + l.map(function (x) { return karte(x, o); }).join('') + '</div></section>';
    }).join('');
  }
  function kontext(f) {
    var g = M.luecken.kontext;
    return '<div class="wb-frag wb-frag--kontext" data-frage="kontext">' + (f.echo ? '<p class="wb-echo">' + I('check') + '<span>' + esc(f.echo) + '</span></p>' : '') + '<h2 id="wb-frage-t">' + esc(g.frage) + '</h2><p class="wb-hilfe">' + esc(g.hilfe) + '</p>' + bausteine(f.liste, f) +
      '<section class="wb-gruppe"><h3>Noch etwas?</h3>' + (f.eigene.length ? '<ul class="wb-eigene">' + f.eigene.map(function (t, i) { return '<li><span>' + esc(t.k) + '</span><button type="button" data-weg="achte" data-i="' + i + '" aria-label="' + esc(t.k) + ' entfernen">' + I('close') + '</button></li>'; }).join('') + '</ul>' : '') +
      '<form class="wb-chat" data-chat><textarea data-schreib rows="1" aria-label="Eigene Vorgabe" placeholder="' + esc(g.bsp) + '">' + esc(f.text || '') + '</textarea><button type="submit" aria-label="Hinzufügen" title="Hinzufügen">' + I('send') + '</button></form></section>' +
      '<div class="wb-frag__fuss">' + (f.zurueck ? '<button class="kl-link" type="button" data-zurueck>Zurück</button>' : '<span></span>') + '<button class="kl-btn" type="button" data-weiter>Fertig</button></div></div>';
  }

  /* ---------------------------------------------------------------- Frage: Schreibfeld zuerst, darunter Abkürzungen */
  /* f = {key, frage, hilfe, bsp, text, liste, echo, zurueck, weiter} */
  function frage(f) {
    var g = M.luecken[f.key];
    return '<div class="wb-frag" data-frage="' + f.key + '">' + (f.echo ? '<p class="wb-echo">' + I('check') + '<span>' + esc(f.echo) + '</span></p>' : '') + '<h2 id="wb-frage-t">' + esc(f.frage) + '</h2>' + (f.hilfe ? '<p class="wb-hilfe">' + esc(f.hilfe) + '</p>' : '') +
      (g.nurWahl ? '' : '<form class="wb-chat' + (g.zahl ? ' wb-chat--zahl' : '') + '" data-chat>' + (g.zahl ? '<input data-schreib inputmode="decimal" autocomplete="off" aria-labelledby="wb-frage-t" placeholder="' + esc(f.bsp) + '" value="' + esc(f.text || '') + '"><span>' + g.zahl[1] + '</span>'
        : '<textarea data-schreib rows="1" aria-labelledby="wb-frage-t" placeholder="' + esc(f.bsp) + '">' + esc(f.text || '') + '</textarea>') + '<button type="submit" aria-label="Antworten" title="Antworten">' + I('send') + '</button></form>') +
      (f.liste.length ? '<div class="wb-kurz' + (g.zahl ? ' wb-kurz--zahl' : '') + '">' + f.liste.map(function (x, i) {
        return '<button class="wb-opt wb-opt--' + g.farbe + '" type="button" data-wahl="' + i + '" aria-pressed="' + !!x.an + '">' + (x.von ? '<em>' + esc(x.von === 'KI' ? 'Vorschlag' : x.von === 'Notiz' ? 'Aus den Notizen' : 'Aus der Beschreibung') + '</em>' : '') + '<b>' + esc(U.trunc(x.k, 80)) + (x.start ? ' …' : '') + '</b>' + (x.p && x.p !== x.k ? '<span>' + esc(x.p) + '</span>' : '') + '</button>';
      }).join('') + '</div>' : '') +
      '<div class="wb-frag__fuss">' + (f.zurueck ? '<button class="kl-link" type="button" data-zurueck>Zurück</button>' : '<span></span>') + (f.weiter ? '<button class="kl-link" type="button" data-weiter>' + esc(f.weiter) + '</button>' : '') + '</div></div>';
  }

  /* Mitlesen: der echte Prompt. Die Aufgabe liegt offen, eingefärbt nach Antwort; der Rest ist zugeklappt und lässt sich öffnen. */
  var offen = {};
  function lesen(r, o) {
    var h = '', teile = r.teile, seks = [], n = teile.filter(function (x) { return x.bst && x.bst !== 'links'; }).length; teile.forEach(function (x) { if (seks.indexOf(x.sek) < 0) seks.push(x.sek); });
    function zeile(x) {
      var f = x.q === 'auto' ? '' : (M.luecken[x.q] || {}).farbe, t = x.t.trim().replace(WB.prompt.MARKE, 'Klar-Kern (CSS) und lauffähiges Grundgerüst. Beim Kopieren wird der Code eingesetzt.'), m = x.bst && t.match(/^### (.*)\n([\s\S]*)$/);
      return '<p class="' + (f ? 'wb-z wb-z--' + f : 'wb-z') + (x.kopf ? ' is-kopf' : '') + (m ? ' is-block' : '') + (o.probe && o.probe === x.q ? ' is-neu' : '') + '" data-q="' + x.q + '">' + (m ? '<b>' + esc(m[1]) + '</b>\n' + esc(m[2]) : esc(t)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>') + '</p>';
    }
    var kb = Math.round((WB.startdatei || '').length / 1000);
    seks.forEach(function (k) {
      var l = teile.filter(function (x) { return x.sek === k; });
      if (k === 'kopf' || k === 'aufgabe' || !k) { h += l.filter(function (x) { return !(k === 'aufgabe' && x.kopf); }).map(zeile).join(''); return; }
      h += '<details data-sek="' + k + '"' + (offen[k] ? ' open' : '') + '><summary>' + esc(l[0].t.replace(/^\s*## /, '')) + (k === 'kontext' ? '<small>' + n + (n === 1 ? ' Baustein' : ' Bausteine') + '</small>' : k === 'start' ? '<small>' + kb + '.000 Zeichen Code</small>' : '') + I('chevron-down') + '</summary>' + l.slice(1).map(zeile).join('') + '</details>';
    });
    return '<div class="wb-blatt' + (o.probe ? ' is-probe' : '') + '">' + h + '</div>';
  }
  document.addEventListener('toggle', function (e) { var t = e.target; if (t.matches && t.matches('.wb-blatt details')) offen[t.getAttribute('data-sek')] = t.open; }, true);

  /* h = {antwort(text), nimm(i), auf(key), weg(key, i), weiter(), zurueck(), probe(option|text|null), liste()} */
  function binden(box, h) {
    function feld() { return box.querySelector('[data-schreib]'); }
    function hoch() { var f = feld(); if (f && f.tagName === 'TEXTAREA') { f.style.height = 'auto'; f.style.height = Math.min(f.scrollHeight, 220) + 'px'; } if (f) f.form.classList.toggle('is-voll', !!f.value.trim()); }
    function cursor(auch) { hoch(); var f = feld(); if (!f || (finger() && !auch)) return; f.focus({preventScroll: true}); if (f.setSelectionRange) try { f.setSelectionRange(f.value.length, f.value.length); } catch (e) { /* Zahlfeld */ } }
    function zeig() { var q = box.querySelector('.wb-frag,.wb-bereit'); if (!q) return; var b = q.getBoundingClientRect(); if (b.top < 0 || b.top > innerHeight * .6) W.scrollBy({top: b.top - Math.min(140, innerHeight * .18), behavior: ruhig ? 'auto' : 'smooth'}); }
    /* Die Antwort fliegt aus dem Schreibfeld in den Satz */
    function flug(von, tu) {
      var alt = {}; [].forEach.call(box.querySelectorAll('[data-wert]'), function (e) { alt[e.getAttribute('data-gruppe') + '|' + e.getAttribute('data-wert')] = 1; });
      tu(); if (ruhig) return;
      [].forEach.call(box.querySelectorAll('.wb-satz [data-wert]'), function (e, i) {
        if (alt[e.getAttribute('data-gruppe') + '|' + e.getAttribute('data-wert')] || !e.animate) return;
        var b = e.getBoundingClientRect(), dx = von ? von.left - b.left : 0, dy = von ? von.top - b.top : 14; e.style.display = 'inline-block';
        e.animate([{transform: 'translate(' + dx + 'px,' + dy + 'px)', opacity: .3}, {transform: 'translateY(-5px)', opacity: 1, offset: .72}, {transform: 'none'}], {duration: 380, easing: 'cubic-bezier(.3,.7,.3,1)'}).onfinish = function () { e.style.display = ''; };
      });
      var q = box.querySelector('.wb-frag,.wb-bereit'); if (q && q.animate) q.animate([{opacity: 0, transform: 'translateY(16px)'}, {opacity: 1, transform: 'none'}], {duration: 260, delay: 90, fill: 'backwards', easing: 'cubic-bezier(.2,.7,.2,1)'});
      try { if (navigator.vibrate) navigator.vibrate(8); } catch (x) { /* nicht überall */ }
    }
    function danach() { cursor(); zeig(); }
    function ab() { var f = feld(), t = f && f.value.trim(); if (!t) { if (f) f.focus(); return; } var b = f.getBoundingClientRect(), war = document.activeElement === f; var gut = true; flug(b, function () { gut = h.antwort(t) !== false; }); if (!gut) { var c = feld(); if (c) { c.form.classList.remove('is-nein'); void c.offsetWidth; c.form.classList.add('is-nein'); c.focus(); } return; } cursor(war && !!feld()); zeig(); }
    box.addEventListener('submit', function (e) { if (e.target.closest('[data-chat]')) { e.preventDefault(); e.stopPropagation(); ab(); } });
    box.addEventListener('click', function (e) {
      var t = e.target, a = function (n) { var x = t.closest('[' + n + ']'); return x && box.contains(x) ? x : null; }, x;
      if ((x = a('data-bwahl'))) { var bw = x.getAttribute('data-bwahl').split('|'); return h.bwahl(bw[0], bw[1]); }
      if ((x = a('data-weg'))) return h.weg(x.getAttribute('data-weg'), +x.getAttribute('data-i'));
      if ((x = a('data-wahl'))) {
        var o = h.liste()[+x.getAttribute('data-wahl')]; if (!o) return;
        if (o.start) { var f = feld(); f.value = f.value.trim() && f.value !== f.defaultValue && !h.liste().some(function (y) { return y.start && f.value.indexOf(y.start) === 0; }) ? o.start + f.value.trim() : o.start; h.probe(f.value); cursor(true); return; }
        var b = x.getBoundingClientRect(); flug(b, function () { h.nimm(o); }); return danach();
      }
      if (a('data-weiter')) { flug(null, h.weiter); return danach(); }
      if (a('data-zurueck')) { flug(null, h.zurueck); return danach(); }
      if ((x = a('data-luecke'))) { var k = x.getAttribute('data-luecke'); flug(null, function () { h.auf(k); }); return danach(); }
    });
    box.addEventListener('change', function (e) { if (e.target.hasAttribute('data-bst')) h.baustein(e.target.getAttribute('data-bst'), e.target.checked); });
    box.addEventListener('keydown', function (e) {
      if (e.target.matches('[data-schreib]') && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); return ab(); }
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('span[data-luecke]')) { e.preventDefault(); e.target.click(); }
    });
    box.addEventListener('input', function (e) { if (e.target.matches('[data-schreib]')) { hoch(); h.probe(e.target.value.trim() || null); } });
    ['mouseover', 'focusin'].forEach(function (n) { box.addEventListener(n, function (e) { if (finger()) return; var x = e.target.closest && e.target.closest('[data-wahl]'), i = x ? +x.getAttribute('data-wahl') : -1; if (box._probe === i || (i < 0 && box._probe == null)) return; box._probe = i; var o = x && h.liste()[i]; if (o) h.probe(o); else { var f = feld(); h.probe((f && f.value.trim()) || null); } }); });
    box.addEventListener('mouseleave', function () { if (box._probe == null || box._probe < 0) return; box._probe = -1; var f = feld(); h.probe((f && f.value.trim()) || null); });
    return {cursor: cursor, hoch: hoch};
  }
  WB.satz = {satz: satz, leiste: leiste, bausteine: bausteine, kontext: kontext, frage: frage, lesen: lesen, binden: binden};
})(window);

/*! Werkbank – Haus 4.1
 * Der Prompt als kleines Haus aus Bausteinen: unten, was Claude weiß. In der Mitte, was heute dran ist. Oben das Ziel.
 * Bausteine tippen oder ziehen, Fenster gehen beim Schreiben an. Tippen, Ziehen und Tastatur können dasselbe.
 */
(function (W) {
  'use strict';
  var WB = W.WB, K = W.Klar, U = WB.util, esc = K.esc;
  function I(n) { return n ? K.icon(n) : ''; }
  var ruhig = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tick(ms) { try { if (navigator.vibrate) navigator.vibrate(ms || 8); } catch (e) { /* nicht überall */ } }
  function reihe(name, inhalt, cls, attr) { return '<div class="' + (cls || '') + '" data-reihe="' + name + '"' + (attr || '') + '>' + inhalt + '</div>'; }

  /* ---------------------------------------------------------------- Kasten: Bausteine zur Auswahl */
  function kasten(r, o) {
    var w = r.karten.filter(function (x) { return x.vorschlag; }), f = r.karten.filter(function (x) { return !x.vorschlag; });
    function wahl(x) {
      var an = x.key === r.karte.key;
      return '<div class="wb-fach' + (an ? ' is-leer' : '') + '">' + (an ? '' : '<button class="wb-stein wb-wahl' + (x.vorschlag ? ' wb-wahl--gross' : '') + '" type="button" data-karte="' + x.key + '" data-flip="k-' + x.key + '">' + (x.vorschlag ? '' : I(x.icon)) + '<span>' + esc(x.label) + '</span></button>') + '</div>';
    }
    return (o.can === false ? '' : r.ab && o.notiz ? reihe('notiz', '<form id="wb-notiz-f" class="wb-notiz"><input name="t" autocomplete="off" aria-label="' + esc(o.notiz) + '" placeholder="' + esc(o.notiz) + '"><button type="submit" aria-label="Als Baustein dazulegen">' + I('plus') + '</button></form>', 'wb-notizzeile') : '') +
      (w.length ? reihe('vorschlaege', '<h3>Claude schlägt vor</h3><div class="wb-faecher wb-faecher--gross">' + w.map(wahl).join('') + '</div>', 'wb-gruppe') : '') +
      reihe('auswahl', (r.ab ? '<h3>' + (w.length ? 'Oder' : 'Zur Auswahl') + '</h3>' : '') + '<div class="wb-faecher">' + f.map(wahl).join('') + '</div>', 'wb-gruppe wb-gruppe--fest') +
      (r.ab ? '' : reihe('weiss', wissen(r), 'wb-wissen'));
  }
  /* Beschreiben: die Antworten, die schon da sind */
  function wissen(r) {
    var da = r.steine.filter(function (x) { return x.feld && x.text; }).map(function (x) { return '<button type="button" data-stein="' + x.key + '"><b>' + esc(x.feld.frage) + '</b>' + esc(U.trunc(x.text, 160)) + '</button>'; });
    if (r.ziel) da.push('<button type="button" data-stein="dach"><b>Woran merkst du, dass es klappt?</b>' + esc(U.trunc(r.ziel, 160)) + '</button>');
    return da.length ? '<div class="wb-gruppe"><h3>Das wissen wir schon</h3></div><div class="wb-weiss">' + da.join('') + '</div>' : '';
  }

  /* ---------------------------------------------------------------- Haus */
  function stein(x, o) {
    var auf = o.info === x.key;
    return '<button class="wb-stein wb-stein--' + x.reihe + (x.text ? '' : ' is-luecke') + (x.offen ? ' is-offen' : '') + (auf ? ' is-auf' : '') + '" type="button" data-stein="' + x.key + '" data-flip="s-' + (x.nkey || x.key) + '" aria-expanded="' + auf + '">' + I(x.icon) + '<span>' + esc(x.reihe === 'oben' ? U.trunc(x.label, 70) : x.label) + '</span></button>';
  }
  function dach(r, o) {
    return '<button class="wb-dach' + (r.ziel ? '' : ' is-luecke') + (o.info === 'dach' ? ' is-auf' : '') + '" type="button" data-stein="dach" data-flip="dach" aria-expanded="' + (o.info === 'dach') + '"><span class="wb-dach__form"></span><span class="wb-dach__text"><b>Klappt, wenn</b> ' + (r.ziel ? esc(U.trunc(r.ziel.replace(/^klappt,? wenn\s*/i, ''), 90)) : '…') + '</span></button><span class="wb-fahne" aria-hidden="true">Kopiert</span>';
  }
  /* Je drei Wörter ein Fenster. Erst dunkel, beim Schreiben geht das Licht an */
  function fensterzahl(r) { return r.karte.gross ? {an: Math.min(21, Math.ceil(r.eigen / 3)), alle: Math.max(7, Math.min(21, Math.ceil(Math.ceil(r.eigen / 3) / 7) * 7))} : {an: Math.min(14, Math.max(4, Math.ceil(r.worte / 2))), alle: Math.max(7, Math.min(14, Math.ceil(Math.ceil(r.worte / 2) / 7) * 7))}; }
  function fenster(r) { var n = fensterzahl(r), h = ''; for (var i = 0; i < n.alle; i++) h += '<i' + (i < n.an ? ' class="is-an"' : '') + '></i>'; return h; }
  function haus(r, o) {
    var k = r.karte, drin = r.steine.filter(function (x) { return x.drin || x.leer; }), raus = r.steine.filter(function (x) { return !x.drin && !x.leer; });
    function von(n) { return drin.filter(function (x) { return x.reihe === n; }); }
    var oben = von('oben'), wand = von('wand');
    return '<div class="wb-haus" data-zone="drin">' + reihe('dach', dach(r, o), 'wb-r wb-r--dach') +
      reihe('oben', oben.map(function (x) { return stein(x, o); }).join(''), 'wb-r wb-r--oben') +
      '<div class="wb-r wb-r--heute"><div class="wb-heute" data-flip="k-' + k.key + '">' +
        reihe('heute', (k.gross
          ? (r.ab ? '<span class="wb-heute__art">' + I(k.icon) + esc(k.label) + '</span>' : '') + '<textarea data-text rows="' + (r.ab ? 2 : 4) + '" aria-label="' + esc(o.frage || k.frage) + '" placeholder="' + esc(o.frage || k.frage) + '"' + (o.can === false ? ' readonly' : '') + '>' + esc(o.text || '') + '</textarea>'
          : '<span class="wb-heute__art">Heute</span><strong>' + esc(k.label) + '</strong>'), 'wb-heute__inhalt', ' data-karte-an="' + k.key + '"') +
        reihe('fenster', fenster(r), 'wb-fenster', ' aria-hidden="true"') + '</div></div>' +
      reihe('wand', (o.can === false ? '' : '<button class="wb-stein wb-stein--wand wb-stein--mehr' + (o.info === 'mehr' ? ' is-auf' : '') + '" type="button" data-stein="mehr" data-flip="mehr" aria-label="Besonderheit dazulegen" title="Besonderheit dazulegen">' + I('plus') + (wand.length ? '' : '<span>Besonderheiten</span>') + '</button>') + wand.map(function (x) { return stein(x, o); }).join(''), 'wb-r wb-r--wand') +
      reihe('grund', von('grund').map(function (x) { return stein(x, o); }).join(''), 'wb-r wb-r--grund') +
      '<div class="wb-boden"></div></div>' +
      reihe('info', info(r, o), 'wb-info' + (o.info ? ' is-auf' : ''), ' aria-live="polite"') +
      reihe('raus', raus.length ? '<span>Heute nicht dabei</span>' + raus.map(function (x) { return '<button type="button" data-rein="' + x.key + '" data-flip="s-' + (x.nkey || x.key) + '">' + I('plus') + esc(U.trunc(x.label, 34)) + '</button>'; }).join('') : '', 'wb-raus', ' data-zone="raus"');
  }
  /* Was hinter einem Stein steckt: lesen, ändern, weglassen */
  function info(r, o) {
    if (!o.info) return '';
    var zu = '<button class="wb-info__zu" type="button" data-info-zu aria-label="Schließen">' + I('close') + '</button>', ro = o.can === false;
    if (o.info === 'mehr') { var da = r.steine.map(function (x) { return x.merkmal; });
      return zu + '<b>Ist etwas davon besonders?</b><div class="wb-info__wahl">' + WB.method.merkmale.filter(function (m) { return da.indexOf(m.key) < 0; }).map(function (m) { return '<button type="button" data-merkmal="' + m.key + '">' + I(m.icon) + esc(m.label) + '</button>'; }).join('') + '</div>'; }
    if (o.info === 'dach') return zu + '<b>Woran merkst du, dass es klappt?</b>' + (ro ? '<p>' + esc(r.ziel) + '</p>' : '<textarea rows="2" ' + (r.ab ? 'data-ziel' : 'data-f="klaeren.fertig"') + ' aria-label="Klappt, wenn" placeholder="Zum Beispiel: eine Buchung in einer Minute fertig ist">' + esc(r.ziel) + '</textarea>');
    var x = r.steine.filter(function (y) { return y.key === o.info; })[0]; if (!x) return '';
    if (x.feld) return zu + '<b>' + esc(x.feld.frage) + '</b>' + (ro ? '<p>' + esc(x.text) + '</p>' : '<textarea rows="2" data-f="klaeren.' + x.feld.key + '" aria-label="' + esc(x.feld.frage) + '" placeholder="Schreib es selbst oder lass es Claude herausfinden">' + esc(x.text) + '</textarea>');
    return zu + '<b>' + esc(x.merkmal ? WB.method.merkmal(x.merkmal).label : x.notiz != null ? 'Notiz' : x.label) + '</b><p>' + esc(U.trunc(x.hilfe, 420)) + '</p>' + (ro ? '' : '<div class="wb-info__tun">' +
      (x.merkmal ? '<button type="button" data-raus="' + x.key + '">Trifft nicht zu</button>' : x.weg ? '<button type="button" data-raus="' + x.key + '">Heute weglassen</button>' : '') +
      (x.notiz != null ? '<button type="button" data-notiz-weg="' + x.notiz + '">Erledigt</button>' : '') + '</div>');
  }

  /* ---------------------------------------------------------------- Tauschen: nur was sich ändert, der Rest bleibt stehen */
  function merke(root) { var m = {}; [].forEach.call(root.querySelectorAll('[data-flip]'), function (e) { var b = e.getBoundingClientRect(); if (b.width) m[e.getAttribute('data-flip')] = b; }); return m; }
  function wandere(root, alt, held) {
    if (ruhig) return; var i = 0;
    [].forEach.call(root.querySelectorAll('[data-flip]'), function (e) {
      if (!e.animate) return; var id = e.getAttribute('data-flip'), a = alt[id], b = e.getBoundingClientRect(), star = id === held;
      if (!a) { if (e.closest('.wb-haus')) fallen(e, i++ * 70); return; }
      var dx = a.left - b.left, dy = a.top - b.top; if (Math.abs(dx) + Math.abs(dy) < 2) return;
      if (star) {
        e.classList.add('is-flug');
        e.animate([{transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + Math.min(1, a.width / b.width) + ')', transformOrigin: '0 0'}, {transform: 'translate(' + dx * .35 + 'px,' + (dy * .35 - 34) + 'px) rotate(' + (dx > 0 ? -3 : 3) + 'deg)', offset: .5}, {transform: 'translateY(5px)', offset: .84}, {transform: 'none'}], {duration: 460, easing: 'cubic-bezier(.3,.6,.3,1)'}).onfinish = function () { e.classList.remove('is-flug'); };
      } else e.animate([{transform: 'translate(' + dx + 'px,' + dy + 'px)'}, {transform: 'none'}], {duration: 240, easing: 'cubic-bezier(.2,.7,.2,1)'});
    });
  }
  function fallen(e, wait) {
    e.animate([{transform: 'translateY(-70px) rotate(-3deg)', opacity: 0}, {transform: 'translateY(-46px) rotate(-2deg)', opacity: 1, offset: .25}, {transform: 'none', offset: .62}, {transform: 'translateY(-6px) rotate(.6deg)', offset: .78}, {transform: 'none'}], {duration: 440, delay: wait || 0, fill: 'backwards', easing: 'cubic-bezier(.4,0,.6,1)'});
  }
  function licht(el, neu) {
    var t = document.createElement('div'); t.innerHTML = neu; var a = el.children, b = t.children;
    while (a.length > b.length) el.removeChild(el.lastChild);
    [].slice.call(b).forEach(function (n, i) { if (a[i]) a[i].className = n.className; else el.appendChild(n); });
  }
  function tausche(box, neu, held) {
    var alt = merke(box);
    Object.keys(neu).forEach(function (teil) {
      var ort = box.querySelector('[data-region="' + teil + '"]'); if (!ort) return;
      var t = document.createElement('div'); t.innerHTML = neu[teil];
      var a = [].slice.call(ort.querySelectorAll('[data-reihe]')), b = [].slice.call(t.querySelectorAll('[data-reihe]')), name = function (n) { return n.getAttribute('data-reihe'); };
      if (a.map(name).join() !== b.map(name).join()) { ort.innerHTML = neu[teil]; return; }
      b.forEach(function (n, i) {
        var e = a[i]; if (e.className !== n.className) e.className = n.className;
        if (name(n) === 'fenster') return licht(e, n.innerHTML);
        var schreibt = e.contains(document.activeElement) && /TEXTAREA|INPUT/.test(document.activeElement.tagName);
        if (schreibt && e.getAttribute('data-karte-an') === n.getAttribute('data-karte-an') && !(name(n) === 'info' && !n.innerHTML)) return;
        if (e.innerHTML !== n.innerHTML) e.innerHTML = n.innerHTML;
        if (n.hasAttribute('data-karte-an')) { e.setAttribute('data-karte-an', n.getAttribute('data-karte-an')); e.parentNode.setAttribute('data-flip', n.parentNode.getAttribute('data-flip')); }
      });
    });
    wandere(box, alt, held);
  }

  /* h = {karte(key), raus(key), rein(key), merkmal(key), notizWeg(i), info(key|''), zeichne(held)} */
  WB.haus = {
    kasten: kasten, haus: haus, tausche: tausche,
    /* Beim Öffnen baut sich das Haus einmal von unten auf */
    aufbauen: function (box) { if (ruhig) return; var n = 0; ['grund', 'wand', 'heute', 'oben', 'dach'].forEach(function (r) { [].forEach.call(box.querySelectorAll('.wb-r--' + r + ' [data-flip]'), function (e) { if (e.animate) fallen(e, n * 55); n += 1; }); }); },
    fertig: function (box) { var h = box.querySelector('.wb-haus'); if (!h) return; tick(14); h.classList.add('is-fertig'); [].forEach.call(h.querySelectorAll('.wb-fenster i'), function (f, i) { setTimeout(function () { f.classList.add('is-an'); }, ruhig ? 0 : 25 * i); }); },
    bind: function (box, h) {
      var zug = null, eben = 0;
      function tu(held, was) { was(); tick(); h.zeichne(held); }
      function legen(k) { tu('k-' + k, function () { h.karte(k); }); var t = box.querySelector('[data-text]'); if (t && !(W.matchMedia && W.matchMedia('(hover:none)').matches)) t.focus({preventScroll: true}); }
      box.addEventListener('click', function (e) {
        if (Date.now() - eben < 250) { e.preventDefault(); e.stopPropagation(); return; }
        var a = function (n) { var x = e.target.closest('[' + n + ']'); return x && box.contains(x) ? x.getAttribute(n) || '1' : null; }, v;
        if ((v = a('data-karte'))) legen(v);
        else if ((v = a('data-rein'))) tu('', function () { h.rein(v); });
        else if ((v = a('data-raus'))) tu('', function () { h.info(''); h.raus(v); });
        else if ((v = a('data-notiz-weg'))) tu('', function () { h.info(''); h.notizWeg(+v); });
        else if ((v = a('data-merkmal'))) tu('', function () { h.info(''); h.merkmal(v); });
        else if (a('data-info-zu')) { if (document.activeElement) document.activeElement.blur(); tu('', function () { h.info(''); }); }
        else if ((v = a('data-stein'))) { tu('', function () { h.info(v); }); var f = box.querySelector('.wb-info textarea'); if (f) { f.focus({preventScroll: true}); f.setSelectionRange(f.value.length, f.value.length); } }
      });
      /* Ziehen: Maus frei, Finger seitlich (senkrecht bleibt Scrollen) */
      box.addEventListener('pointerdown', function (e) { var el = e.target.closest('[data-karte],.wb-haus [data-stein]'); if (!el || e.button || el.getAttribute('data-stein') === 'mehr') return; zug = {el: el, x: e.clientX, y: e.clientY, id: e.pointerId, an: false}; });
      box.addEventListener('pointermove', function (e) {
        if (!zug || e.pointerId !== zug.id) return; var dx = e.clientX - zug.x, dy = e.clientY - zug.y;
        if (!zug.an) { if (Math.abs(dx) + Math.abs(dy) < 7) return; zug.an = true; try { zug.el.setPointerCapture(zug.id); } catch (x) { /* egal */ } zug.el.classList.add('is-zug'); box.classList.add('is-zug'); }
        zug.el.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + Math.max(-7, Math.min(7, dx / 22)) + 'deg)';
        var z = box.querySelector('.wb-haus'); z.classList.toggle('is-over', imHaus(e));
      });
      function imHaus(e) { var r = box.querySelector('.wb-haus').getBoundingClientRect(); return e.clientX > r.left - 14 && e.clientX < r.right + 14 && e.clientY > r.top - 14 && e.clientY < r.bottom + 14; }
      function ende(e) {
        if (!zug) return; var z = zug, el = z.el, k = el.getAttribute('data-karte'), s = el.getAttribute('data-stein'), innen = z.an && imHaus(e); zug = null;
        box.classList.remove('is-zug'); box.querySelector('.wb-haus').classList.remove('is-over'); if (!z.an) return; eben = Date.now(); el.classList.remove('is-zug');
        if (e.type === 'pointerup' && k && innen) return legen(k);
        if (e.type === 'pointerup' && s && !innen && h.raus(s, true)) { el.style.transform = ''; return tu('', function () { h.info(''); h.raus(s); }); }
        var von = el.style.transform; el.style.transform = ''; if (el.animate && !ruhig) el.animate([{transform: von}, {transform: 'none'}], {duration: 240, easing: 'cubic-bezier(.2,.7,.2,1)'});
      }
      box.addEventListener('pointerup', ende); box.addEventListener('pointercancel', ende);
    }
  };
})(window);

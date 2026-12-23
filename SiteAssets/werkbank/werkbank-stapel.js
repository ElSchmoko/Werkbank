/*! Werkbank – Stapel 4.0
 * Der Prompt als Papierstapel: eine Karte auflegen, etwas dazuschreiben, fertig. Was beiliegt, steckt zu und lässt sich aufklappen.
 * Karte auflegen, Zettel herausziehen oder dazulegen, kopieren. Ohne einen Griff liegt schon alles richtig.
 * Tippen, Ziehen und Tastatur können dasselbe.
 */
(function (W) {
  'use strict';
  var WB = W.WB, K = W.Klar, U = WB.util, F = K.fmt, esc = K.esc;
  function I(n) { return K.icon(n); }
  var ruhig = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tick(ms) { try { if (navigator.vibrate) navigator.vibrate(ms || 8); } catch (e) { /* nicht überall */ } }

  /* r = Ergebnis von WB.prompt.build; o = {heute, offen} */
  function html(r, o) {
    var drin = r.zettel.filter(function (z) { return z.drin; }), lose = r.zettel.filter(function (z) { return !z.drin; }), k = r.karte;
    var wurf = r.karten.filter(function (x) { return x.vorschlag; }), fest = r.karten.filter(function (x) { return !x.vorschlag; });
    function platz(x, i, n) {
      return '<div class="wb-platz" style="--i:' + (i - (n - 1) / 2) + '">' + (x.key === k.key ? '' : '<button class="wb-karte' + (x.vorschlag ? ' wb-karte--vorschlag' : '') + '" type="button" data-karte="' + x.key + '" data-flip="k-' + x.key + '">' + (x.vorschlag ? '' : I(x.icon)) + '<span>' + esc(x.label) + '</span></button>') + '</div>';
    }
    return (wurf.length > 1 ? '<div class="wb-wurf" role="group" aria-label="Vorschläge vom letzten Mal">' + wurf.map(function (x, i) { return platz(x, i, wurf.length); }).join('') + '</div>' : '') +
    '<div class="wb-hand" role="group" aria-label="Worum geht es heute?">' + (wurf.length === 1 ? platz(wurf[0], 0, fest.length + 1) : '') + fest.map(function (x, i) { return platz(x, i, fest.length); }).join('') + '</div>' +
    '<div class="wb-stapel" data-zone="drin">' +
      '<div class="wb-blatt' + (k.vorschlag ? ' is-vorschlag' : '') + (k.gross ? ' is-gross' : '') + '"><div class="wb-blatt__kopf"><span class="wb-karte is-oben" data-flip="k-' + k.key + '">' + (k.vorschlag ? '' : I(k.icon)) + '<span>' + esc(k.label) + '</span></span>' +
        '<button class="wb-blatt__lesen" type="button" data-act="show" aria-label="Prompt lesen" title="Prompt lesen">' + I('eye') + '</button></div>' +
        (k.fertig ? '<p class="wb-blatt__fertig">' + I('success') + '<span><b>Fertig, wenn</b> ' + esc(k.fertig) + '</span></p>' : '') +
        '<textarea rows="' + (k.gross ? 6 : 2) + '" data-heute aria-label="' + esc(k.frage) + '" placeholder="' + esc(k.frage) + '">' + esc(o.heute || '') + '</textarea></div>' +
      '<button class="wb-beilage" type="button" data-beilage aria-expanded="' + !!o.offen + '"><b>Liegt bei</b><span class="wb-beilage__ic">' + drin.map(function (z) { return '<i title="' + esc(z.label) + '">' + I(z.icon) + '</i>'; }).join('') + '</span>' + I('chevron-down') + '</button>' +
      (o.offen ? '<div class="wb-zettel">' + drin.map(function (z) { return zettel(z, true); }).join('') + '</div>' : '') +
      '<div class="wb-dicke" data-dicke aria-hidden="true"><i style="height:' + dicke(r.chars) + 'px"></i></div>' +
      '<span class="wb-klammer" aria-hidden="true">' + I('clip') + '</span><span class="wb-stempel" aria-hidden="true">Kopiert</span>' +
    '</div>' +
    (o.offen ? '<div class="wb-lose' + (lose.length ? '' : ' is-leer') + '" data-zone="lose" aria-label="Nicht dabei">' + lose.map(function (z) { return zettel(z, false); }).join('') + '</div>' : '');
  }
  function zettel(z, drin) {
    return '<button class="wb-z' + (z.fest ? ' is-fest' : '') + '" type="button" data-zettel="' + z.key + '" data-flip="z-' + z.key + '" aria-pressed="' + drin + '" title="' + esc(z.fest ? 'Bleibt dabei' : drin ? 'Herausnehmen' : 'Dazulegen') + '">' +
      I(z.icon) + '<b>' + esc(z.label) + '</b>' + (drin ? '<span class="wb-z__kurz">' + esc(z.kurz) + '</span>' : '') + '<span class="wb-z__griff">' + I(z.fest ? 'pin' : drin ? 'minus' : 'plus') + '</span></button>';
  }
  function dicke(chars) { return Math.min(26, Math.max(4, Math.round(chars / 90))); }

  /* FLIP: Dinge wandern sichtbar von alt nach neu */
  function merke(root) { var m = {}; [].forEach.call(root.querySelectorAll('[data-flip]'), function (e) { m[e.getAttribute('data-flip')] = e.getBoundingClientRect(); }); return m; }
  function wandere(root, alt, held) {
    if (ruhig) return;
    [].forEach.call(root.querySelectorAll('[data-flip]'), function (e) {
      var id = e.getAttribute('data-flip'), a = alt[id], b = e.getBoundingClientRect(); if (!a || !e.animate) return;
      var dx = a.left - b.left, dy = a.top - b.top; if (Math.abs(dx) + Math.abs(dy) < 2) return;
      var star = id === held;
      e.style.zIndex = star ? 9 : '';
      e.animate(star ? [{transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(0)'}, {transform: 'translate(' + dx * .4 + 'px,' + (dy * .4 - 16) + 'px) rotate(' + (dx > 0 ? -4 : 4) + 'deg)', offset: .55}, {transform: 'none'}] : [{transform: 'translate(' + dx + 'px,' + dy + 'px)'}, {transform: 'none'}],
        {duration: star ? 380 : 260, easing: 'cubic-bezier(.2,.7,.2,1)'}).onfinish = function () { e.style.zIndex = ''; };
    });
  }

  /* h = {karte(key), zettel(key, drin), zeichne()} – zeichne() baut das Markup neu auf und gibt den Behälter zurück */
  WB.stapel = {
    html: html, dicke: dicke,
    bind: function (box, h) {
      var zug = null, eben = 0;
      function neu(held, tu) { var alt = merke(box); tu(); h.zeichne(); wandere(box, alt, held); tick(); var f = box.querySelector('[data-flip="' + held + '"]'); if (f && f.focus) f.focus({preventScroll: true}); }
      function legKarte(k) { neu('k-' + k, function () { h.karte(k); }); }
      function legZettel(k, drin) { neu('z-' + k, function () { h.zettel(k, drin); }); }
      function fest(el) { if (el.animate && !ruhig) el.animate([{transform: 'none'}, {transform: 'translateX(-5px)'}, {transform: 'translateX(4px)'}, {transform: 'translateX(-2px)'}, {transform: 'none'}], {duration: 240}); tick(20); K.toast('Bleibt dabei, solange die App Personendaten nutzt.'); }

      box.addEventListener('click', function (e) {
        if (Date.now() - eben < 250) { e.preventDefault(); e.stopPropagation(); return; }
        if (e.target.closest('[data-beilage]')) { h.beilage(); return; }
        var k = e.target.closest('[data-karte]'), z = e.target.closest('[data-zettel]');
        if (k) legKarte(k.getAttribute('data-karte'));
        else if (z) z.classList.contains('is-fest') ? fest(z) : legZettel(z.getAttribute('data-zettel'), z.getAttribute('aria-pressed') !== 'true');
      }, true);

      /* Ziehen: Maus frei, Finger seitlich (senkrecht bleibt Scrollen) */
      box.addEventListener('pointerdown', function (e) {
        var el = e.target.closest('[data-karte],[data-zettel]'); if (!el || e.button) return;
        zug = {el: el, x: e.clientX, y: e.clientY, id: e.pointerId, an: false, touch: e.pointerType === 'touch'};
      });
      box.addEventListener('pointermove', function (e) {
        if (!zug || e.pointerId !== zug.id) return;
        var dx = e.clientX - zug.x, dy = e.clientY - zug.y;
        if (!zug.an) { if (Math.abs(dx) + Math.abs(dy) < 7) return; zug.an = true; try { zug.el.setPointerCapture(zug.id); } catch (x) { /* egal */ } zug.el.classList.add('is-zug'); box.classList.add('is-zug'); }
        zug.dx = dx; zug.dy = dy;
        zug.el.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + Math.max(-7, Math.min(7, dx / 22)) + 'deg)';
        var ziel = zone(e); [].forEach.call(box.querySelectorAll('[data-zone]'), function (n) { n.classList.toggle('is-over', n === ziel); });
      });
      function zone(e) { return [].filter.call(box.querySelectorAll('[data-zone]'), function (n) { var r = n.getBoundingClientRect(); return e.clientX > r.left - 6 && e.clientX < r.right + 6 && e.clientY > r.top - 6 && e.clientY < r.bottom + 6; })[0]; }
      function ende(e) {
        if (!zug) return; var z = zug, ziel = z.an && e.type === 'pointerup' ? zone(e) : null; zug = null;
        [].forEach.call(box.querySelectorAll('.is-over'), function (n) { n.classList.remove('is-over'); }); box.classList.remove('is-zug'); if (!z.an) return;
        eben = Date.now(); z.el.classList.remove('is-zug');
        var kz = z.el.getAttribute('data-zettel'), kk = z.el.getAttribute('data-karte'), drin = z.el.getAttribute('aria-pressed') === 'true', weit = Math.abs(z.dx) > (z.touch ? 70 : 150);
        if (e.type === 'pointerup' && kk && ((ziel && ziel.getAttribute('data-zone') === 'drin') || z.dy > 70)) return legKarte(kk);
        if (e.type === 'pointerup' && kz) {
          var raus = drin && ((ziel && ziel.getAttribute('data-zone') === 'lose') || weit || !ziel), rein = !drin && ((ziel && ziel.getAttribute('data-zone') === 'drin') || (z.touch && weit));
          if (raus && z.el.classList.contains('is-fest')) { z.el.style.transform = ''; return fest(z.el); }
          if (raus || rein) return legZettel(kz, !!rein);
        }
        var von = z.el.style.transform; z.el.style.transform = ''; if (z.el.animate && !ruhig) z.el.animate([{transform: von}, {transform: 'none'}], {duration: 220, easing: 'cubic-bezier(.2,.7,.2,1)'});
      }
      box.addEventListener('pointerup', ende); box.addEventListener('pointercancel', ende);
    },
    /* Kopiert: Stapel rutscht zusammen, Klammer drauf, Stempel */
    klammern: function (box) { var s = box.querySelector('.wb-stapel'); if (!s) return; tick(14); s.classList.remove('is-fertig'); void s.offsetWidth; s.classList.add('is-fertig'); clearTimeout(s._t); s._t = setTimeout(function () { s.classList.remove('is-fertig'); }, 1500); },
    zaehle: function (box, chars) { var d = box.querySelector('[data-dicke] i'); if (d) d.style.height = dicke(chars) + 'px'; }
  };
})(window);

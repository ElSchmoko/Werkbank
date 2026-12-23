/* Oberfläche: Liste, Suche, Eintragen, Ändern, Löschen. Dazu Laden, leer und Fehler. */
(function (W, D) {
  'use strict';
  var C = W.APP_CONFIG, K = W.Klar, F = K.fmt, esc = K.esc, el = D.getElementById('app');
  var STATUS = [['Offen', 'warn'], ['In Arbeit', 'ok'], ['Erledigt', 'off']], SEITE = 50;
  var s = {speicher: null, rechte: {}, liste: null, suche: '', fehler: null, zeigen: SEITE, offen: null};

  function status(n) { var x = STATUS.filter(function (y) { return y[0] === n; })[0] || [n, 'off']; return '<span class="kl-status kl-status--' + x[1] + '">' + esc(x[0]) + '</span>'; }
  function treffer() {
    var q = s.suche.trim().toLowerCase(), rang = STATUS.map(function (x) { return x[0]; });
    return s.liste.filter(function (x) { return !q || (x.titel + ' ' + x.person + ' ' + x.status).toLowerCase().indexOf(q) >= 0; })
      .sort(function (a, b) { return rang.indexOf(a.status) - rang.indexOf(b.status) || (a.faellig || '9').localeCompare(b.faellig || '9'); });
  }

  function rahmen() {
    el.innerHTML = '<div class="kl-page"><div class="kl-top"><span class="kl-kicker">Caritas Berlin<span class="kl-hide-sm"> · ' + esc(C.bereich) + '</span></span><div class="kl-top__right">' + (s.speicher && s.speicher.modus === 'demo' ? '<span class="kl-demo">Demo-Daten</span>' : '') + '</div></div>' +
      '<header class="kl-mast"><h1 class="kl-title">' + esc(C.titel) + '<span class="kl-dot">.</span></h1><div class="kl-mast__tools">' +
      '<label class="kl-search">' + K.icon('search') + '<span class="kl-vh">Suchen</span><input type="search" data-suche placeholder="Titel oder Person"><button class="kl-search__clear" type="button" aria-label="Suche leeren">' + K.icon('close') + '</button></label>' +
      (s.rechte.bearbeiten ? '<button class="kl-btn kl-btn--primary" type="button" data-neu>' + K.icon('plus') + 'Eintragen</button>' : '') + '</div></header>' +
      '<main class="app-liste" data-inhalt aria-live="polite"></main><footer class="kl-foot"><span class="kl-meta">Quelle: ' + (s.speicher && s.speicher.modus === 'demo' ? 'Beispieldaten in diesem Browser' : 'Liste „' + esc(C.liste) + '“') + '</span><span class="kl-meta">Stand ' + F.date(new Date(), 'time') + '</span></footer></div><div data-dialog></div>';
    K.init(el); inhalt();
  }
  function inhalt() {
    var z = el.querySelector('[data-inhalt]'); if (!z) return;
    if (s.fehler) { z.innerHTML = '<div class="kl-notice kl-notice--crit">' + K.icon('error') + '<span class="kl-notice__title">' + esc(s.fehler.message) + '</span><button class="kl-btn kl-btn--sm kl-notice__act" type="button" data-laden>Neu laden</button></div>'; return; }
    if (!s.liste) { z.innerHTML = '<div class="kl-loading"><span class="kl-spinner"></span>Einträge werden geladen …</div>'; return; }
    var l = treffer();
    if (!l.length) { z.innerHTML = '<div class="kl-state"><h2>' + (s.suche ? 'Nichts gefunden.' : 'Noch keine Einträge.') + '</h2><p>' + (s.suche ? 'Versuchen Sie es mit einem anderen Wort.' : 'Der erste Eintrag erscheint hier.') + '</p></div>'; return; }
    z.innerHTML = '<ul class="kl-list">' + l.slice(0, s.zeigen).map(function (x) {
      return '<li><span class="kl-list__title"><button type="button" data-id="' + x.id + '">' + esc(x.titel) + '</button></span><span class="kl-list__meta">' + esc([x.person || 'Niemand zuständig', x.faellig ? 'fällig ' + F.date(x.faellig, 'short') : ''].filter(Boolean).join(' · ')) + '</span><span class="kl-list__aside">' + status(x.status) + '</span></li>';
    }).join('') + '</ul>' + (l.length > s.zeigen ? '<button class="kl-btn app-mehr" type="button" data-mehr>Weitere ' + Math.min(SEITE, l.length - s.zeigen) + ' anzeigen</button>' : '');
  }

  function dialog(x) {
    var neu = !x, ro = !s.rechte.bearbeiten, dis = ro ? ' disabled' : ''; x = x || {titel: '', status: 'Offen', person: '', faellig: '', notiz: ''}; s.offen = neu ? null : x;
    var z = el.querySelector('[data-dialog]');
    z.innerHTML = '<dialog class="kl-dialog" id="app-d" aria-labelledby="app-dt"><div class="kl-dialog__head"><h2 class="kl-dialog__title" id="app-dt">' + (neu ? 'Eintragen' : 'Eintrag') + '</h2><button class="kl-round" type="button" data-kl-close aria-label="Schließen">' + K.icon('close') + '</button></div>' +
      '<form class="kl-dialog__body kl-form kl-form--2" method="dialog" id="app-f"><label class="kl-field kl-full"><span class="kl-field__label">Titel<span class="kl-req">*</span></span><input class="kl-input" name="titel" required maxlength="250" value="' + esc(x.titel) + '"' + dis + '></label>' +
      '<label class="kl-field"><span class="kl-field__label">Status</span><span class="kl-select"><select name="status"' + dis + '>' + STATUS.map(function (y) { return '<option' + (y[0] === x.status ? ' selected' : '') + '>' + y[0] + '</option>'; }).join('') + '</select></span></label>' +
      '<label class="kl-field"><span class="kl-field__label">Fällig am</span><input class="kl-input" type="date" name="faellig" value="' + esc(x.faellig) + '"' + dis + '></label>' +
      '<label class="kl-field kl-full"><span class="kl-field__label">Zuständig</span><input class="kl-input" name="person" maxlength="250" value="' + esc(x.person) + '"' + dis + '></label>' +
      '<label class="kl-field kl-full"><span class="kl-field__label">Notiz</span><textarea class="kl-textarea" name="notiz" rows="3"' + dis + '>' + esc(x.notiz) + '</textarea></label></form>' +
      '<div class="kl-dialog__foot">' + (!neu && !ro ? '<button class="kl-btn kl-btn--danger" type="button" data-weg>Löschen</button>' : '') + '<button class="kl-btn" type="button" data-kl-close>' + (ro ? 'Schließen' : 'Abbrechen') + '</button>' + (ro ? '' : '<button class="kl-btn kl-btn--primary" type="submit" form="app-f">Speichern</button>') + '</div></dialog>';
    K.init(z); D.getElementById('app-d').showModal();
  }
  function zu() { D.getElementById('app-d').close(); }
  function meld(e) { K.toast(e.message, {type: 'crit'}); }

  async function laden() {
    s.fehler = null; s.liste = null; inhalt();
    try { if (!s.speicher) { s.speicher = await W.Daten.oeffnen(); s.rechte = await s.speicher.rechte(); rahmen(); } s.liste = await s.speicher.alle(); }
    catch (e) { s.fehler = e; }
    inhalt();
  }
  el.addEventListener('click', async function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-neu')) return dialog();
    if (t.hasAttribute('data-id')) return dialog(s.liste.filter(function (x) { return x.id === +t.getAttribute('data-id'); })[0]);
    if (t.hasAttribute('data-mehr')) { s.zeigen += SEITE; return inhalt(); }
    if (t.hasAttribute('data-laden')) return laden();
    if (t.hasAttribute('data-weg')) {
      if (!t.hasAttribute('data-sicher')) { t.setAttribute('data-sicher', ''); t.textContent = 'Wirklich löschen'; return; }
      var x = s.offen; try { await s.speicher.loeschen(x); s.liste = s.liste.filter(function (y) { return y.id !== x.id; }); zu(); inhalt(); K.toast('„' + x.titel + '“ gelöscht.', {type: 'ok'}); } catch (f) { meld(f); }
    }
  });
  el.addEventListener('input', function (e) { if (e.target.hasAttribute('data-suche')) { s.suche = e.target.value; s.zeigen = SEITE; inhalt(); } });
  el.addEventListener('submit', async function (e) {
    if (e.target.id !== 'app-f') return; e.preventDefault();
    var fd = new FormData(e.target), x = Object.assign({}, s.offen || {}), b = el.querySelector('[form="app-f"]');
    ['titel', 'status', 'person', 'faellig', 'notiz'].forEach(function (k) { x[k] = String(fd.get(k) || '').trim(); }); if (!x.titel) return;
    b.disabled = true;
    try {
      if (s.offen) { var g = await s.speicher.aendern(x); s.liste = s.liste.map(function (y) { return y.id === g.id ? g : y; }); } else s.liste.push(await s.speicher.neu(x));
      zu(); inhalt(); K.toast('Gespeichert.', {type: 'ok'});
    } catch (f) { meld(f); b.disabled = false; } /* Eingaben bleiben im Dialog stehen */
  });

  rahmen(); laden();
})(window, document);

/*! Werkbank – App 3.0
 * Board, Projektseite, Weiterarbeiten (Prompt), Ergebnis einfügen, Grundsätze, So arbeiten wir, Verwaltung.
 */
(function (W) {
  'use strict';
  var WB = W.WB, M = WB.method, U = WB.util, K = W.Klar, F = K.fmt, esc = K.esc, C = WB.config;
  function I(n) { return K.icon(n); }
  var IDEA_OPEN = ['Neu', 'Gesichtet'];
  var LS = {get: function (k, d) { try { var v = W.localStorage.getItem('wb-' + k); return v == null ? d : v; } catch (e) { return d; } }, set: function (k, v) { try { W.localStorage.setItem('wb-' + k, v); } catch (e) { /* ohne Speicher */ } }};

  WB.mountApp = function (host) { var a = new App(host); a.start(); return a; };
  function App(host) {
    this.host = host; host.classList.add('kl');
    this.s = {projekte: [], ideen: [], bausteine: [], sessions: [], q: '', person: '', archiv: false, suche: false, merk: ''};
    this.look = K.look(host, LS.get('look', '') || C.look);
    this.proj = null; this.pending = []; this.chain = Promise.resolve(); this.heute = {}; this.karte = {}; this.wahl = {}; this.wartet = {};
    this.pane = 'einrichtung';
  }

  /* ================================================================ Start */
  App.prototype.start = async function () {
    var self = this;
    this.host.innerHTML = '<div class="kl-page"><div class="kl-loading" style="padding:48px 0"><span class="kl-spinner"></span>Werkbank lädt …</div></div>';
    try {
      var r = await WB.open({need: ['projekte', 'bausteine']});
      this.store = r.store; this.info = r.info; this.demoReason = r.demoReason || ''; this.sp = r.sp || null;
      await this.load();
    } catch (e) {
      this.host.innerHTML = '<div class="kl-page"><div class="kl-state"><h2>Die Werkbank lädt nicht.</h2><p>' + esc(e.message) + ' Lad die Seite neu. Wenn es bleibt, gib die Angaben unten an die IT.</p><button class="kl-btn kl-btn--primary" type="button" onclick="location.reload()">Neu laden</button><pre class="kl-log"><span class="is-err">' + esc(e.detail || e) + '</span></pre></div></div>';
      return;
    }
    this.bind();
    W.addEventListener('hashchange', function () { self.route(); });
    W.addEventListener('beforeunload', function (e) { if (self.pending.length) { e.preventDefault(); e.returnValue = ''; } });
    this.route();
  };
  App.prototype.load = async function () {
    var st = this.store, r = await Promise.all([st.all('projekte'), st.all('bausteine'), st.all('ideen').catch(function () { return []; }),
      st.all('sessions', {select: 'Id,Title,Created,WbProjektId,WbTyp'}).catch(function () { return []; })]);
    this.s.projekte = r[0]; this.s.bausteine = r[1]; this.s.ideen = r[2]; this.s.sessions = r[3]; this.loadedAt = new Date();
  };
  App.prototype.can = function () { return !!this.info.perms.edit; };
  App.prototype.err = function (e, what) { K.toast((what ? what + ' ' : '') + (e && e.message || 'Unbekannter Fehler.'), {type: 'crit', ms: 7000}); if (W.console) console.error('[Werkbank]', e && e.message, e && e.detail || '', e); };

  /* ================================================================ Routing */
  App.prototype.route = function () {
    var h = (location.hash || '').replace(/^#/, ''), m = h.match(/^wb\/(\w+)(?:\/(\d+))?/);
    if (h && !m && this.view) return;
    if (this.proj && this.pending.length) this.flush(this.proj.p);
    var v = m ? m[1] : 'board';
    if (v === 'projekt' && m[2]) return this.openProject(+m[2]);
    this.proj = null;
    this.view = ['board', 'grundsaetze', 'ablauf', 'verwaltung'].indexOf(v) >= 0 ? v : 'board';
    if (this.view === 'verwaltung' && !this.info.perms.manage) this.view = 'board';
    this.render();
  };
  App.prototype.go = function (h) { if (location.hash === h) this.route(); else location.hash = h; };
  App.prototype.render = function () {
    var v = this.view, html = v === 'projekt' ? this.pProject() : v === 'verwaltung' ? this.pAdmin() : this.frame(v === 'grundsaetze' ? this.vRules() : v === 'ablauf' ? this.vHow() : this.vBoard());
    this.host.innerHTML = html + '<div data-dialogs></div>';
    K.init(this.host);
    if (v === 'board') this.schritteBind();
    if (v === 'ablauf') this.drawChart();
    if (v === 'projekt' && this.proj) this.stapelBind();
    if (v === 'verwaltung') this.adminLoad();
  };

  /* ================================================================ Rahmen */
  App.prototype.top = function () {
    var demo = this.store.mode === 'demo';
    return '<div class="kl-top"><span class="kl-kicker">Caritas Berlin<span class="kl-hide-sm"> · Digitalisierung</span></span><div class="kl-top__right">' +
      (demo ? '<span class="kl-demo" title="' + (this.demoReason === 'eingerichtet' ? 'Die Listen fehlen noch' : 'Außerhalb von SharePoint') + '">Demo-Daten</span>' : '') +
      this.looks() + (this.info.perms.manage ? '<a href="#wb/verwaltung">Verwaltung</a>' : '') + '</div></div>' +
      (this.demoReason === 'eingerichtet' ? '<div class="kl-notice kl-notice--warn" style="margin-top:16px">' + I('warning') + '<span class="kl-notice__title">Noch nicht eingerichtet.</span><span class="kl-notice__text">Bis dahin siehst du Demo-Daten.</span>' + (this.info.perms.manage ? '<a class="kl-btn kl-btn--sm kl-notice__act" href="#wb/verwaltung">Einrichten</a>' : '') + '</div>' : '');
  };
  App.prototype.looks = function () {
    var self = this, n = {karton: 'Karton', klar: 'Klar', papier: 'Papier'};
    return '<span class="kl-looks" role="group" aria-label="Aussehen">' + K.looks.map(function (l) { return '<button type="button" data-act="look" data-look-set="' + l + '" aria-pressed="' + (self.look === l) + '" aria-label="' + n[l] + '" title="' + n[l] + '"><i></i></button>'; }).join('') + '</span>';
  };
  App.prototype.frame = function (inner) {
    var neu = this.s.ideen.filter(function (i) { return i.status === 'Neu'; }).length, v = this.view;
    var nav = [['board', 'Board' + (neu ? ' <span class="kl-count" title="Neue Ideen">' + neu + '</span>' : '')], ['grundsaetze', 'Grundsätze'], ['ablauf', 'Ablauf']];
    return '<div class="kl-page">' + this.top() +
      '<header class="kl-mast"><h1 class="kl-title">Werkbank<span class="kl-dot">.</span></h1><div class="kl-mast__tools">' +
      (v === 'board' ? '<button class="kl-round" type="button" data-act="suche" aria-label="Suchen und filtern" aria-expanded="' + this.s.suche + '">' + I('search') + '</button>' : '') +
      (this.can() ? '<button class="kl-btn kl-btn--primary wb-lg" type="button" data-act="new">' + I('plus') + 'Idee</button>' : '') + '</div></header>' +
      '<nav class="kl-nav wb-nav" aria-label="Bereiche">' + nav.map(function (n) { return '<a href="#wb/' + n[0] + '"' + (v === n[0] ? ' aria-current="page"' : '') + '>' + n[1] + '</a>'; }).join('') + '</nav>' +
      inner + this.foot() + '</div>';
  };
  App.prototype.foot = function () {
    return '<footer class="kl-foot"><span class="kl-meta">' + (this.store.mode === 'demo' ? 'Demo-Daten in diesem Browser' : 'Listen auf ' + esc(WB.siteUrl().replace(/^https?:\/\/[^/]+/, ''))) + ' · Methode ' + M.version + '</span><span class="kl-meta">Stand ' + F.date(this.loadedAt || new Date(), 'time') + '</span></footer>';
  };

  /* ================================================================ Board */
  App.prototype.vBoard = function () {
    var s = this.s, people = []; s.projekte.forEach(function (p) { if (p.verantwortlich && people.indexOf(p.verantwortlich) < 0) people.push(p.verantwortlich); });
    return '<div class="kl-filters wb-suche" style="--tpl:minmax(0,2fr) repeat(2,minmax(0,1fr))"' + (s.suche ? '' : ' hidden') + '>' +
      '<label class="kl-search">' + I('search') + '<span class="kl-vh">Suchen</span><input type="search" data-filter="q" placeholder="Projekt oder Person" value="' + esc(s.q) + '"><button class="kl-search__clear" type="button" aria-label="Suche leeren">' + I('close') + '</button></label>' +
      '<span class="kl-filter"><select data-filter="person" aria-label="Person"><option value="">Alle Personen</option>' + people.sort().map(function (x) { return '<option' + (s.person === x ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select></span>' +
      '<span class="kl-filter"><select data-filter="archiv" aria-label="Archiv"><option value="">Ohne Archiv</option><option value="1"' + (s.archiv ? ' selected' : '') + '>Mit Archiv</option></select></span></div>' +
      '<div data-region="board">' + this.board() + '</div>';
  };
  App.prototype.board = function () {
    var s = this.s, q = s.q.trim().toLowerCase(), can = this.can(), self = this;
    var list = s.projekte.filter(function (p) { return (s.archiv || !p.archiv) && (!s.person || p.verantwortlich === s.person) && (!q || (p.titel + ' ' + p.kurz + ' ' + p.verantwortlich).toLowerCase().indexOf(q) >= 0); });
    var ideas = s.person ? [] : s.ideen.filter(function (i) { return IDEA_OPEN.indexOf(i.status) >= 0 && (!q || (i.titel + ' ' + i.beschreibung).toLowerCase().indexOf(q) >= 0); });
    if (!s.projekte.length && !ideas.length) return '<div class="kl-state"><h2>Noch nichts auf der Werkbank.</h2><p>Leg die erste Idee an. Ideen aus dem Intranet landen hier von selbst.</p>' + (can ? '<button class="kl-btn kl-btn--primary" type="button" data-act="new">Neue Idee</button>' : '') + '</div>';
    var cols = M.phases.map(function (ph) {
      var items = list.filter(function (p) { return p.phase === ph.key; }), idc = ph.key === 'idee' ? ideas : [];
      return {ph: ph, n: items.length + idc.length, html: idc.map(function (i) { return self.ideaCard(i); }).join('') + items.map(function (p) { return self.card(p, can); }).join('')};
    });
    return '<div class="wb-schritte" role="tablist" aria-label="Schritt">' + cols.map(function (c) { return '<button role="tab" type="button" data-act="schritt" data-s="' + c.ph.key + '" aria-selected="' + (c.ph.key === 'bauen') + '">' + esc(c.ph.label) + '<b>' + c.n + '</b></button>'; }).join('') + '</div>' +
      '<div class="wb-board' + (s.merk ? ' is-gefiltert' : '') + '" aria-label="Projekte nach Schritt">' + cols.map(function (c) {
        return '<section class="wb-col wb-col--' + c.ph.key + ' kl-tray" data-drop="' + c.ph.key + '" aria-labelledby="wbc-' + c.ph.key + '"><h2 class="kl-tray__head" id="wbc-' + c.ph.key + '" title="' + esc(c.ph.kurz) + '">' + esc(c.ph.label) + '<b>' + c.n + '</b></h2>' +
          (c.n ? '<ol class="wb-cards">' + c.html + '</ol>' : '<p class="wb-leer">Leer</p>') + '</section>';
      }).join('') + '</div>' + this.legende(list);
  };
  /* Legende und Filter in einem: erklärt die Icons, ein Klick hebt die passenden Karten hervor */
  App.prototype.legende = function (list) {
    var n = {}, cur = this.s.merk; list.forEach(function (p) { M.merkmaleVon(p.daten).forEach(function (m) { n[m.key] = (n[m.key] || 0) + 1; }); });
    var ms = M.merkmale.filter(function (m) { return n[m.key]; }); if (!ms.length) return '';
    return '<div class="wb-legende" role="group" aria-label="Merkmale">' + ms.map(function (m) { return '<button type="button" data-act="merk" data-m="' + m.key + '" aria-pressed="' + (cur === m.key) + '" title="' + esc(m.label) + '">' + I(m.icon) + esc(m.kurz) + '</button>'; }).join('') + '<span class="wb-legende__offen">Rot: noch zu klären</span></div>';
  };
  /* Skizze fürs Klären: was feststeht ist durchgezogen, was fehlt gestrichelt */
  App.prototype.skizze = function (p) {
    var d = p.daten, o = function (k) { return U.empty(d['klaeren.' + k]) && p.phase === 'klaeren' ? ' class="is-open"' : ''; };
    return '<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g' + o('problem') + '><path d="M24 35c28-3 62 2 97-1M23 63c70-4 150 3 274-2"/><path d="M240 24c17-2 38 0 54-1 3 6 1 14 2 21-18 1-39 0-58 1-1-7-1-15 1-22"/></g><g' + o('fuerwen') + '><path d="M25 89c44 3 96-4 150 0M24 113c36-3 80 2 117-1M214 89c12-2 24 1 37-1M213 113c18 2 34-2 51 0"/></g><g' + o('bedarfe') + '><path d="M25 136c88-3 180 2 270-2 2 15 0 30 1 46-90 2-182-1-271 1-2-15 1-31 0-46"/></g></svg>';
  };
  App.prototype.bild = function (p) {
    if (p.phase === 'idee') return '';
    var u = p.phase !== 'klaeren' && this.store.imageUrl(p.daten['projekt.bild']);
    return '<span class="kl-tile__pic">' + (u ? '<img src="' + esc(u) + '" alt="" draggable="false" loading="lazy">' : this.skizze(p)) + '</span>';
  };
  App.prototype.marks = function (p) {
    var ms = WB.merkmale(p); if (!ms.length) return '';
    return '<ul class="kl-marks">' + ms.map(function (x) { var t = x.m.label + (x.offen ? ' – noch zu klären' : ''); return '<li' + (x.offen ? ' class="is-open"' : '') + ' title="' + esc(t) + '">' + I(x.m.icon) + '<span class="kl-vh">' + esc(t) + '</span></li>'; }).join('') + '</ul>';
  };
  App.prototype.fahne = function (p) {
    if (p.archiv) return '<span class="kl-flag kl-flag--ink">Archiv</span>';
    if (p.phase === 'einsatz' && p.daten['einsatz.review'] && new Date(p.daten['einsatz.review']) <= new Date()) return '<span class="kl-flag">Review</span>';
    if (p.phase === 'bauen' && WB.gateDone(p, 'pilot')) return '<span class="kl-flag kl-flag--ink">Pilot</span>';
    return '';
  };
  App.prototype.card = function (p, can) {
    var fade = this.s.merk && M.flags(p.daten).indexOf(this.s.merk) < 0, art = {idee: ' kl-tile--note', klaeren: ' kl-tile--sketch', einsatz: ' kl-tile--live'}[p.phase] || '', next = p.phase === 'bauen' && p.daten['bauen.naechstes'];
    return '<li class="kl-tile is-link' + art + (fade ? ' is-fade' : '') + (this.gelandet === p.id ? ' is-drop' : '') + '" data-id="' + p.id + '" data-k="' + WB.farbe(p.id) + '"' + (can ? ' draggable="true"' : '') + (next ? ' title="Als Nächstes: ' + esc(next) + '"' : '') + '>' + this.bild(p) + this.fahne(p) +
      '<div class="kl-tile__body">' + (p.phase === 'idee' ? '<span class="kl-tile__glyph">' + I(WB.zeichen(p.titel)) + '</span>' : '') + '<a class="kl-tile__title" draggable="false" href="#wb/projekt/' + p.id + '">' + esc(p.titel) + '</a>' + (p.kurz ? '<p class="kl-tile__text">' + esc(p.kurz) + '</p>' : '') +
      (p.phase === 'idee' ? '' : '<div class="kl-tile__foot">' + this.marks(p) + '<span class="kl-tile__v">' + esc(p.version) + '</span>' + (p.verantwortlich ? '<span class="kl-avatar" title="' + esc(p.verantwortlich) + '">' + esc(U.initials(p.verantwortlich)) + '</span>' : '') + '</div>') + '</div></li>';
  };
  App.prototype.ideaCard = function (i) {
    return '<li class="kl-tile kl-tile--note is-link' + (this.s.merk ? ' is-fade' : '') + '" data-k="' + WB.farbe(i.id) + '">' + (i.status === 'Neu' ? '<span class="kl-flag">Neu</span>' : '') + '<div class="kl-tile__body"><span class="kl-tile__glyph">' + I(WB.zeichen(i.titel)) + '</span><button class="kl-tile__title" type="button" data-act="idea" data-id="' + i.id + '">' + esc(i.titel) + '</button>' +
      (i.beschreibung ? '<p class="kl-tile__text">' + esc(i.beschreibung) + '</p>' : '') + '</div></li>';
  };
  App.prototype.drawChart = function () {
    var el = this.host.querySelector('[data-months]'); if (!el) return;
    var now = new Date(), y = now.getFullYear(), v = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    this.s.sessions.forEach(function (s) { var d = new Date(s.erstellt); if (d.getFullYear() === y) v[d.getMonth()]++; });
    K.chart.months(el, {values: v, focus: now.getMonth(), year: y, now: now, name: 'Sessions'});
  };
  App.prototype.redrawBoard = function () { var el = this.host.querySelector('[data-region="board"]'); if (el) { el.innerHTML = this.board(); K.init(el); this.schritteBind(); } };
  /* Schmal: ein Schritt je Bild, seitlich wischen */
  App.prototype.schritteBind = function () {
    var b = this.host.querySelector('.wb-board'), host = this.host; if (!b) return;
    var c = b.querySelector('.wb-col--' + (this.schritt || 'bauen')); if (c && b.scrollWidth > b.clientWidth + 20) b.scrollLeft = c.offsetLeft - b.offsetLeft - 16;
    var self = this, sync = function () { if (b.scrollWidth <= b.clientWidth + 20) return; var x = b.scrollLeft + b.clientWidth / 2, k; [].forEach.call(b.children, function (n) { if (n.offsetLeft - b.offsetLeft <= x) k = n.getAttribute('data-drop'); }); self.schritt = k; [].forEach.call(host.querySelectorAll('.wb-schritte button'), function (n) { n.setAttribute('aria-selected', n.getAttribute('data-s') === k); }); };
    b.addEventListener('scroll', sync, {passive: true}); sync();
  };

  /* ================================================================ Projekt */
  App.prototype.openProject = function (id) {
    var p = this.s.projekte.filter(function (x) { return x.id === id; })[0];
    this.view = 'projekt';
    if (!p) { this.proj = null; return this.render(); }
    if (!this.proj || this.proj.p.id !== id) { this.proj = {p: p, tab: 'schritt', ents: null, sess: null}; this.loadExtras(p); }
    this.render();
  };
  App.prototype.loadExtras = async function (p) {
    try { var r = await Promise.all([this.store.byProject('entscheidungen', p.id), this.store.byProject('sessions', p.id)]); if (this.proj && this.proj.p === p) { this.proj.ents = r[0]; this.proj.sess = r[1]; } }
    catch (e) { if (this.proj) { this.proj.ents = []; this.proj.sess = []; } this.err(e, 'Verlauf nicht geladen.'); }
    if (this.view === 'projekt' && this.proj && this.proj.p === p) { this.region('tabs'); this.stapelNeu(); if (this.proj.tab === 'verlauf') this.region('main'); }
  };
  App.prototype.pProject = function () {
    if (!this.proj) return '<div class="kl-page">' + this.top() + '<a class="kl-back" href="#wb/board" style="margin-top:20px">' + I('arrow-left') + 'Zur Werkbank</a><div class="kl-state"><h2>Dieses Projekt gibt es nicht.</h2><p>Vielleicht wurde es gelöscht.</p></div></div>';
    var p = this.proj.p;
    return '<div class="kl-page">' + this.top() + '<div class="wb-zurueck"><a class="kl-back" href="#wb/board">' + I('arrow-left') + 'Werkbank</a><span class="wb-savestate" data-save aria-live="polite"></span></div>' +
      '<header class="kl-mast wb-kopf"><h1 class="kl-title kl-title--sm"><span data-ptitle>' + esc(p.titel) + '</span><span class="kl-dot">.</span></h1><div data-region="stepper">' + this.stepper() + '</div></header>' +
      '<div class="kl-cols wb-proj"><div class="wb-links"><div data-region="objekt">' + this.objekt() + '</div><div data-region="merkmale">' + this.merkmale() + '</div>' +
      '<div data-region="tabs">' + this.tabs() + '</div><div data-region="main">' + this.main() + '</div></div>' +
      '<aside class="wb-side" id="wb-session" data-region="side" aria-label="Nächste Session">' + this.side() + '</aside></div>' + this.foot() + '</div>';
  };
  /* Das Projekt als Ding: Bild, Teaser, Version, Links */
  App.prototype.objekt = function () {
    var p = this.proj.p, d = p.daten, can = this.can(), bau = M.phaseIndex(p.phase) >= 2;
    var lk = [['bauen.repo', 'Repo', 'code'], ['bauen.testsite', 'Testseite', 'external'], ['einsatz.liveurl', 'Live', 'external']].filter(function (x) { return d[x[0]] && d[x[0]] !== '#'; });
    return '<div class="kl-tile kl-tile--lg wb-objekt' + ({idee: ' kl-tile--note', klaeren: ' kl-tile--sketch', einsatz: ' kl-tile--live'}[p.phase] || '') + '" data-k="' + WB.farbe(p.id) + '"' + (bau && can ? ' data-bildziel' : '') + '>' + this.bild(p) + this.fahne(p) +
      (bau && can ? '<label class="kl-btn kl-btn--sm wb-bildknopf">' + I('camera') + (d['projekt.bild'] ? 'Bild ändern' : 'Bild einfügen') + '<input class="kl-vh" type="file" accept="image/*" data-bild></label>' : '') +
      '<div class="kl-tile__body">' + (p.phase === 'idee' ? '<span class="kl-tile__glyph">' + I(WB.zeichen(p.titel)) + '</span>' : '') + '<div class="wb-objekt__zeile"><p class="wb-teaser">' + esc(p.kurz || d['idee.idee'] || '') + '</p>' +
      (p.version ? '<span class="kl-tile__v">' + esc(p.version) + '</span>' : '') + (p.verantwortlich ? '<span class="kl-avatar" title="' + esc(p.verantwortlich) + '">' + esc(U.initials(p.verantwortlich)) + '</span>' : '') + '</div></div></div>' +
      (lk.length ? '<div class="wb-linkzeile">' + lk.map(function (x) { return '<a href="' + esc(d[x[0]]) + '" target="_blank" rel="noopener">' + I(x[2]) + x[1] + '</a>'; }).join('') + '</div>' : '');
  };
  App.prototype.merkmale = function () {
    var p = this.proj.p, on = M.flags(p.daten), ro = !this.can();
    return '<fieldset class="wb-merkmale"><legend class="kl-vh">Merkmale</legend>' + M.merkmale.map(function (m) { return '<label class="kl-key kl-key--tile" title="' + esc(m.label) + '"><input type="checkbox" data-f="klaeren.besonderheiten" data-opt="' + m.key + '"' + (on.indexOf(m.key) >= 0 ? ' checked' : '') + (ro ? ' disabled' : '') + ' aria-label="' + esc(m.label) + '"><span>' + I(m.icon) + esc(m.kurz) + '</span></label>'; }).join('') + '</fieldset>';
  };
  App.prototype.setBild = async function (file) {
    var p = this.proj && this.proj.p; if (!p || !file || !/^image\//.test(file.type)) return;
    var img = new Image(), url = URL.createObjectURL(file);
    try {
      await new Promise(function (ok, no) { img.onload = ok; img.onerror = function () { no(new Error('Das Bild lässt sich nicht lesen.')); }; img.src = url; });
      var c = document.createElement('canvas'), w = 960, h = 600, f = Math.max(w / img.naturalWidth, h / img.naturalHeight); c.width = w; c.height = h;
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.imageSmoothingQuality = 'high'; x.drawImage(img, (w - img.naturalWidth * f) / 2, 0, img.naturalWidth * f, img.naturalHeight * f);
      var blob = await new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', .85); });
      p.daten['projekt.bild'] = await this.store.saveImage(p.id, blob);
      this.queue(p, ['daten:projekt.bild']); this.region('objekt'); K.toast('Bild gespeichert.', {type: 'ok'});
    } catch (e) { this.err(e, 'Bild nicht gespeichert.'); }
    URL.revokeObjectURL(url);
  };
  App.prototype.stepper = function () {
    var cur = M.phaseIndex(this.proj.p.phase);
    return '<ol class="kl-stepper wb-stepper" aria-label="Schritte">' + M.phases.map(function (ph, i) { return '<li class="' + (i < cur ? 'is-done' : i === cur ? 'is-current' : '') + '">' + esc(ph.label) + '</li>'; }).join('') + '</ol>';
  };
  App.prototype.tabs = function () {
    var t = this.proj.tab, n = (this.proj.sess || []).length;
    var b = function (k, l) { return '<button role="tab" type="button" data-act="tab" data-tab="' + k + '" aria-selected="' + (t === k) + '">' + l + '</button>'; };
    return '<div class="kl-tabs" role="tablist">' + b('schritt', this.proj.p.phase === 'bauen' ? 'Prüfungen' : 'Angaben') + b('verlauf', 'Verlauf' + (n ? ' <span class="kl-count kl-count--quiet">' + n + '</span>' : '')) + b('einstellungen', 'Einstellungen') + '</div>';
  };
  App.prototype.main = function () { var t = this.proj.tab; return t === 'verlauf' ? this.verlauf() : t === 'einstellungen' ? this.settings() : this.step(); };
  App.prototype.step = function () {
    var p = this.proj.p, ph = M.phase(p.phase), ro = !this.can(), self = this, i = M.phaseIndex(p.phase), next = M.phases[i + 1], h = '';
    var felder = ph.fields.filter(function (f) { return f.type !== 'multi'; }).map(function (f) { return self.field(ph.key + '.' + f.key, f, p.daten, ro); }).join('');
    if (p.phase === 'bauen') {
      h += '<div class="wb-form">' + M.gates.map(function (g) { return self.gateHtml(g, ro); }).join('') + '</div>' +
        '<details class="wb-more"' + (this.proj.mehr ? ' open' : '') + '><summary>' + I('chevron-down') + 'Angaben</summary><div class="wb-form">' + this.versionFeld(ro) + felder + '</div></details>';
    } else h += '<div class="wb-form">' + (p.phase === 'einsatz' ? this.versionFeld(ro) : '') + felder + '</div>';
    if (p.phase === 'einsatz' && !ro) h += '<div class="wb-actions"><button class="kl-btn" type="button" data-act="back-build">Neue Ausbaustufe</button><button class="kl-btn kl-btn--ghost" type="button" data-act="archive">Einstellen</button></div>';
    else if (next && !ro) h += '<div class="wb-actions"><button class="kl-btn kl-btn--ink wb-lg" type="button" data-act="advance">' + (next.key === 'einsatz' ? 'In den Einsatz' : 'Weiter zu ' + esc(next.label)) + I('arrow-right') + '</button></div>';
    return h;
  };
  App.prototype.versionFeld = function (ro) { return '<label class="kl-field"><span class="kl-field__label">Version</span><input class="kl-input" data-p="version" value="' + esc(this.proj.p.version) + '" placeholder="0.1" style="max-width:160px"' + (ro ? ' disabled' : '') + '></label>'; };
  App.prototype.gateHtml = function (g, ro) {
    var st = WB.gateState(this.proj.p, g.key), on = this.proj.p.daten['gate.' + g.key] || {};
    return '<fieldset class="wb-gate"><legend title="' + esc(g.hint) + '">' + esc(g.kurz) + '<b data-gate="' + g.key + '">' + st.done + '/' + st.total + '</b></legend><div class="kl-keys">' +
      st.items.map(function (i) { return '<label class="kl-key" title="' + esc(i.label) + '"><input type="checkbox" data-gate-item="' + g.key + '" data-item="' + i.key + '"' + (on[i.key] ? ' checked' : '') + (ro ? ' disabled' : '') + ' aria-label="' + esc(i.label) + '"><span>' + I('check') + esc(i.kurz) + '</span></label>'; }).join('') + '</div></fieldset>';
  };
  App.prototype.field = function (path, f, d, ro) {
    var v = d[path], dis = ro ? ' disabled' : '', lab = '<span class="kl-field__label">' + esc(f.label) + (f.required ? '<span class="kl-req">*</span>' : '') + '</span>';
    var hint = f.hint ? '<span class="kl-field__hint">' + esc(f.hint) + '</span>' : '', ph = f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : '';
    if (f.type === 'textarea') return '<label class="kl-field">' + lab + '<textarea class="kl-textarea" rows="' + (f.rows || 3) + '" data-f="' + path + '"' + ph + dis + '>' + esc(v || '') + '</textarea>' + hint + '</label>';
    if (f.type === 'multi') return '<fieldset class="kl-fieldset"><legend>' + esc(f.label) + '</legend><div class="kl-stack" style="--gap:8px">' + f.options.map(function (o) { return '<label class="kl-check"><input type="checkbox" data-f="' + path + '" data-opt="' + o.key + '"' + ((v || []).indexOf(o.key) >= 0 ? ' checked' : '') + dis + '>' + esc(o.label) + '</label>'; }).join('') + '</div>' + hint + '</fieldset>';
    if (f.type === 'bool') return '<label class="kl-switch"><input type="checkbox" data-f="' + path + '"' + (v ? ' checked' : '') + dis + '><span>' + esc(f.label) + '</span></label>';
    return '<label class="kl-field">' + lab + '<input class="kl-input" type="' + (f.type === 'url' ? 'url' : f.type === 'date' ? 'date' : 'text') + '" data-f="' + path + '" value="' + esc(v || '') + '"' + ph + dis + '>' + hint + '</label>';
  };
  App.prototype.verlauf = function () {
    var pr = this.proj;
    if (!pr.sess) return '<div class="kl-loading" style="padding:24px 0"><span class="kl-spinner"></span>Verlauf lädt …</div>';
    var ses = pr.sess.slice().sort(function (a, b) { return new Date(b.erstellt) - new Date(a.erstellt); }), ents = pr.ents.slice().sort(function (a, b) { return new Date(b.erstellt) - new Date(a.erstellt); });
    var h = '<div class="kl-sh" style="padding-top:8px"><h2 class="kl-sh__title">Sessions</h2><span class="kl-meta">' + ses.length + '</span></div>';
    h += ses.length ? '<ul class="wb-log">' + ses.map(function (s) {
      return '<li><span class="kl-meta">' + (s.typ ? '<b>v' + esc(s.typ) + '</b> · ' : '') + (s.erstellt ? F.when(s.erstellt) : '') + (s.autor ? ' · ' + esc(s.autor) : '') + '</span><span>' + esc(s.zusammenfassung) + '</span>' + (s.naechstes ? '<span class="kl-small kl-muted">Danach: ' + esc(s.naechstes) + '</span>' : '') + '</li>';
    }).join('') + '</ul>' : '<p class="wb-col__empty">Noch keine Session.</p>';
    h += '<div class="kl-sh kl-sh--rule"><h2 class="kl-sh__title">Entscheidungen</h2>' + (this.can() ? '<button class="kl-link" type="button" data-act="dec-new">Festhalten</button>' : '') + '</div>';
    h += ents.length ? '<ul class="wb-log">' + ents.map(function (e) { return '<li><span class="kl-h4">' + esc(e.titel) + '</span>' + (e.begruendung ? '<span class="kl-small">' + esc(e.begruendung) + '</span>' : '') + '<span class="kl-meta">' + (e.erstellt ? F.date(e.erstellt, 'short') : '') + (e.autor ? ' · ' + esc(e.autor) : '') + '</span></li>'; }).join('') + '</ul>' : '<p class="wb-col__empty">Noch keine.</p>';
    return h;
  };
  App.prototype.settings = function () {
    var p = this.proj.p, ro = !this.can(), dis = ro ? ' disabled' : '', self = this, e = WB.portalEntry(p);
    return '<div class="kl-form kl-form--2" style="margin-top:8px">' +
      '<label class="kl-field kl-full"><span class="kl-field__label">Titel</span><input class="kl-input" data-p="titel" value="' + esc(p.titel) + '"' + dis + '></label>' +
      '<label class="kl-field kl-full"><span class="kl-field__label">Teaser</span><input class="kl-input" maxlength="90" data-p="kurz" value="' + esc(p.kurz) + '"' + dis + '></label>' +
      '<label class="kl-field"><span class="kl-field__label">Verantwortlich</span><input class="kl-input" data-p="verantwortlich" value="' + esc(p.verantwortlich) + '"' + dis + '></label>' +
      '<label class="kl-field"><span class="kl-field__label">Schritt</span><span class="kl-select"><select data-setphase' + dis + '>' + M.phases.map(function (x) { return '<option value="' + x.key + '"' + (x.key === p.phase ? ' selected' : '') + '>' + esc(x.label) + '</option>'; }).join('') + '</select></span></label></div>' +
      '<div class="kl-sh kl-sh--hair" style="margin-top:32px"><h3 class="kl-sh__title">Projekte-Portal</h3><span class="kl-meta" data-portalnow>' + (p.portalId && e.sichtbar ? 'Sichtbar als „' + e.status + '“' : 'Nicht sichtbar') + '</span></div>' +
      '<div class="kl-form">' + M.portal.map(function (f) { return self.field('portal.' + f.key, f, p.daten, ro); }).join('') + '</div>' +
      '<div class="kl-sh kl-sh--hair" style="margin-top:32px"><h3 class="kl-sh__title">Projekt</h3></div><div class="kl-actions">' +
      (ro ? '' : '<button class="kl-btn" type="button" data-act="archive">' + (p.archiv ? 'Wiederherstellen' : 'Archivieren') + '</button>') + '<button class="kl-btn kl-btn--ghost" type="button" data-act="proj-export">' + I('download') + 'Als JSON sichern</button></div>';
  };

  /* ---------------------------------------------------------------- Weiterarbeiten */
  App.prototype.withRules = function () { return LS.get('rules-in-prompt', '0') === '1'; };
  App.prototype.prompt = function () { var p = this.proj.p; return WB.prompt.build(p, {heute: this.heute[p.id] || '', karte: this.karte[p.id], wahl: this.wahl[p.id], mitGrundsaetze: this.withRules()}, {entscheidungen: this.proj.ents || [], bausteine: this.s.bausteine}); };
  App.prototype.stapelHtml = function () {
    var p = this.proj.p, r = this.prompt();
    return WB.stapel.html(r, {karten: M.phase(p.phase).karten, heute: this.heute[p.id], platzhalter: r.karte.key === 'weiter' ? p.daten['bauen.naechstes'] : ''});
  };
  App.prototype.side = function () {
    var p = this.proj.p, w = this.wartet[p.id];
    return '<div class="kl-panel wb-session"><h2 class="kl-vh">Nächste Session</h2><div data-stapelbox>' + this.stapelHtml() + '</div>' +
      '<button class="kl-btn kl-btn--primary wb-lg wb-kopieren" type="button" data-act="copy">' + I('copy') + 'Prompt kopieren</button>' +
      (this.can() ? '<button class="wb-ablage' + (w ? ' is-wartet' : '') + '" type="button" data-act="paste" data-ablage>' + I('inbox') + '<span><b>Ergebnis</b><small>' + (w ? 'Im Chat „Abschluss“ schreiben, dann hier einfügen' : 'Hier einfügen') + '</small></span></button>' : '') + '</div>';
  };
  App.prototype.stapelBind = function () {
    var self = this, box = this.host.querySelector('[data-region="side"]'), id = this.proj.p.id; if (!box || box._st) return; box._st = true;
    WB.stapel.bind(box, {
      karte: function (k) { self.karte[id] = k; },
      zettel: function (k, drin) { (self.wahl[id] = self.wahl[id] || {})[k] = drin; },
      zeichne: function () { self.stapelNeu(); }
    });
  };
  App.prototype.stapelNeu = function () { var b = this.host.querySelector('[data-stapelbox]'); if (b && this.proj) b.innerHTML = this.stapelHtml(); };

  /* ---------------------------------------------------------------- Speichern */
  App.prototype.queue = function (p, keys) {
    var self = this; keys.forEach(function (k) { if (self.pending.indexOf(k) < 0) self.pending.push(k); });
    this.setSave('dirty'); clearTimeout(this.saveT); this.saveT = setTimeout(function () { self.flush(p); }, 700);
  };
  App.prototype.flush = function (p) {
    var self = this; clearTimeout(this.saveT); if (!this.pending.length) return this.chain;
    var keys = this.pending; this.pending = [];
    return (this.chain = this.chain.then(function () { return self.persist(p, keys); }));
  };
  App.prototype.persist = async function (p, keys) {
    this.setSave('busy');
    try {
      var saved = await WB.saveProject(this.store, p, keys);
      if (saved !== p) { Object.assign(p, saved); K.toast('Mit einer anderen Änderung zusammengeführt.', {type: 'ok'}); }
      if ((p.portalId || p.daten['portal.sichtbar']) && keys.some(function (k) { return /^(phase|titel|kurz|verantwortlich|archiv|daten:(portal|projekt|einsatz|gate|klaeren\.fuerwen))/.test(k); })) {
        var before = p.portalId;
        try { await WB.syncPortal(this.store, p); if (p.portalId !== before) p.etag = await this.store.update('projekte', p, p.etag); } catch (e) { this.err(e, 'Portal nicht aktualisiert.'); }
        var pn = this.host.querySelector('[data-portalnow]'), en = WB.portalEntry(p); if (pn) pn.textContent = p.portalId && en.sichtbar ? 'Sichtbar als „' + en.status + '“' : 'Nicht sichtbar';
      }
      p.geaendert = U.iso(); this.setSave(this.pending.length ? 'dirty' : 'ok'); return true;
    } catch (e) {
      var self = this; keys.forEach(function (k) { if (self.pending.indexOf(k) < 0) self.pending.push(k); });
      this.setSave('err'); this.err(e, 'Nicht gespeichert.'); return false;
    }
  };
  App.prototype.setSave = function (s) {
    var el = this.host.querySelector('[data-save]'); if (!el) return;
    el.textContent = {dirty: 'Ungespeichert', busy: 'Speichert …', ok: 'Gespeichert', err: 'Nicht gespeichert'}[s] || '';
    el.className = 'wb-savestate' + (s === 'ok' ? ' is-ok' : s === 'err' ? ' is-err' : '');
  };
  App.prototype.region = function (name) {
    if (this.view !== 'projekt' || !this.proj) return;
    var el = this.host.querySelector('[data-region="' + name + '"]'); if (!el) return;
    el.innerHTML = {tabs: this.tabs, main: this.main, side: this.side, stepper: this.stepper, objekt: this.objekt, merkmale: this.merkmale}[name].call(this); K.init(el);
  };
  App.prototype.updateChars = function () { if (this.proj) WB.stapel.zaehle(this.host, this.prompt().chars); };

  App.prototype.onField = function (el) {
    if (!this.proj || !this.can()) return;
    var p = this.proj.p, d = p.daten;
    if (el.hasAttribute('data-gate-item')) {
      var g = el.getAttribute('data-gate-item'), o = Object.assign({}, d['gate.' + g] || {}); o[el.getAttribute('data-item')] = el.checked; d['gate.' + g] = o;
      var st = WB.gateState(p, g), m = this.host.querySelector('[data-gate="' + g + '"]'); if (m) m.textContent = st.done + '/' + st.total;
      this.queue(p, ['daten:gate.' + g]); this.region('objekt'); return this.stapelNeu();
    }
    var path = el.getAttribute('data-f'), f = M.field(path); if (!f) return;
    if (f.type === 'multi') { var a = (d[path] || []).slice(), k = el.getAttribute('data-opt'); a = el.checked ? a.concat([k]) : a.filter(function (x) { return x !== k; }); d[path] = a; }
    else if (f.type === 'bool') d[path] = el.checked;
    else d[path] = el.value;
    this.queue(p, ['daten:' + path]);
    if (f.type === 'multi') { this.region('main'); }
    if (/^(klaeren|idee|projekt)\./.test(path)) this.region('objekt');
    this.stapelNeu();
  };
  App.prototype.onProp = function (el) {
    if (!this.proj || !this.can()) return;
    var p = this.proj.p, k = el.getAttribute('data-p'); p[k] = el.value.replace(/^v/i, '');
    if (k === 'titel') { var t = this.host.querySelector('[data-ptitle]'); if (t) t.textContent = el.value; }
    this.region('objekt'); this.queue(p, [k]); this.stapelNeu();
  };

  /* ================================================================ Dialoge */
  App.prototype.dialog = function (id, html) {
    var box = this.host.querySelector('[data-dialogs]'), old = document.getElementById(id);
    if (old) { if (old.open) old.close(); old.remove(); }
    box.insertAdjacentHTML('beforeend', html);
    var d = document.getElementById(id); K.init(box);
    d.addEventListener('close', function () { setTimeout(function () { if (!d.open) d.remove(); }, 400); });
    K.dialog.open(d); return d;
  };
  function head(id, title, kick) { return '<div class="kl-dialog__head"><div>' + (kick ? '<span class="kl-kicker">' + kick + '</span>' : '') + '<h2 class="kl-dialog__title" id="' + id + '-t">' + title + '</h2></div><button class="kl-round" type="button" data-kl-close aria-label="Schließen">' + I('close') + '</button></div>'; }
  App.prototype.confirm = function (o) {
    var self = this;
    return new Promise(function (res) {
      var d = self.dialog('wb-confirm', '<dialog class="kl-dialog kl-dialog--narrow" id="wb-confirm" aria-labelledby="wb-confirm-t">' + head('wb-confirm', esc(o.title)) + '<div class="kl-dialog__body"><p>' + esc(o.text) + '</p></div><div class="kl-dialog__foot"><button class="kl-btn" type="button" data-kl-close>Abbrechen</button><button class="kl-btn ' + (o.danger ? 'kl-btn--danger' : 'kl-btn--primary') + '" type="button" data-ok>' + esc(o.ok) + '</button></div></dialog>');
      var done = false; d.querySelector('[data-ok]').addEventListener('click', function () { done = true; d.close(); res(true); });
      d.addEventListener('close', function () { if (!done) res(false); });
    });
  };
  App.prototype.dlgNew = function () {
    this.dialog('wb-new', '<dialog class="kl-dialog" id="wb-new" aria-labelledby="wb-new-t">' + head('wb-new', 'Neue Idee') +
      '<form class="kl-dialog__body kl-form" method="dialog" id="wb-new-f"><label class="kl-field"><span class="kl-field__label">Titel<span class="kl-req">*</span></span><input class="kl-input" name="titel" required maxlength="200" autocomplete="off"></label>' +
      '<label class="kl-field"><span class="kl-field__label">Worum geht’s? <span class="kl-opt">(optional)</span></span><textarea class="kl-textarea" name="kurz" rows="2"></textarea></label></form>' +
      '<div class="kl-dialog__foot"><button class="kl-btn" type="button" data-kl-close>Abbrechen</button><button class="kl-btn kl-btn--primary" type="submit" form="wb-new-f">Anlegen</button></div></dialog>');
  };
  App.prototype.create = async function (data) {
    var p = await this.store.add('projekte', Object.assign({phase: 'idee', kurz: '', verantwortlich: /Demo/.test(this.info.user.name) ? '' : this.info.user.name, daten: {}, version: '', archiv: false, sort: 0}, data));
    this.s.projekte.push(p); return p;
  };
  App.prototype.dlgIdea = function (id) {
    var i = this.s.ideen.filter(function (x) { return x.id === id; })[0]; if (!i) return;
    var can = this.can();
    this.dialog('wb-idea', '<dialog class="kl-drawer" id="wb-idea" aria-labelledby="wb-idea-t">' + head('wb-idea', esc(i.titel), 'Idee aus dem Intranet') +
      '<div class="kl-dialog__body kl-stack" style="--gap:16px">' + (i.beschreibung ? '<p class="kl-dek kl-dek--sm">' + esc(i.beschreibung) + '</p>' : '') +
      '<dl class="kl-dl"><dt>Für wen</dt><dd>' + esc(i.fuerWen || '–') + '</dd><dt>Bereich</dt><dd>' + esc(i.bereich || '–') + '</dd><dt>Von</dt><dd>' + esc(i.kontakt || i.autor || '–') + '</dd><dt>Eingereicht</dt><dd>' + (i.erstellt ? F.date(i.erstellt, 'short') : '–') + '</dd></dl></div>' +
      (can ? '<div class="kl-dialog__foot"><button class="kl-btn" type="button" data-act="idea-park" data-id="' + i.id + '">Zurückstellen</button><button class="kl-btn kl-btn--primary" type="button" data-act="idea-take" data-id="' + i.id + '">Übernehmen</button></div>' : '') + '</dialog>');
    if (can && i.status === 'Neu') { i.status = 'Gesichtet'; this.store.update('ideen', i, '*').catch(function () {}); }
  };
  App.prototype.dlgPrompt = function () {
    var r = this.prompt();
    this.dialog('wb-prompt', '<dialog class="kl-dialog kl-dialog--wide" id="wb-prompt" aria-labelledby="wb-prompt-t">' + head('wb-prompt', 'Prompt', esc(this.proj.p.titel)) +
      '<div class="kl-dialog__body"><textarea class="wb-prompt" readonly aria-label="Prompt" data-prompttext>' + esc(r.text) + '</textarea></div>' +
      '<div class="kl-dialog__foot"><span class="kl-meta">' + F.num(r.chars) + ' Zeichen</span><button class="kl-btn kl-btn--primary" type="button" data-act="copy">' + I('copy') + 'Kopieren</button></div></dialog>');
  };
  App.prototype.dlgPaste = function (text, manual) {
    var p = this.proj.p, body = manual
      ? '<form class="kl-form" id="wb-man-f" method="dialog"><label class="kl-field"><span class="kl-field__label">Stand</span><textarea class="kl-textarea" name="stand" rows="3" required>' + esc(p.daten['bauen.stand'] || '') + '</textarea></label>' +
        '<label class="kl-field"><span class="kl-field__label">Version</span><input class="kl-input" name="version" value="' + esc(p.version) + '" style="max-width:160px"></label>' +
        '<label class="kl-field"><span class="kl-field__label">Nächster Schritt</span><textarea class="kl-textarea" name="naechstes" rows="2">' + esc(p.daten['bauen.naechstes'] || '') + '</textarea></label></form>'
      : '<textarea class="kl-textarea wb-paste" data-pastetext aria-label="Antwort mit Block" placeholder="Antwort mit dem werkbank-Block einfügen. Der Rest wird ignoriert.">' + esc(text || '') + '</textarea><div data-perr></div>';
    var foot = manual ? '<button class="kl-btn" type="button" data-act="paste">Zurück</button><button class="kl-btn kl-btn--primary" type="submit" form="wb-man-f">Festhalten</button>'
      : '<button class="kl-link" type="button" data-act="manual" style="margin-right:auto">Ohne Block festhalten</button><button class="kl-btn" type="button" data-kl-close>Abbrechen</button><button class="kl-btn kl-btn--primary" type="button" data-act="paste-check">Prüfen</button>';
    this.dialog('wb-paste', '<dialog class="kl-dialog kl-dialog--wide" id="wb-paste" aria-labelledby="wb-paste-t">' + head('wb-paste', manual ? 'Session festhalten' : 'Ergebnis einfügen', esc(p.titel)) +
      '<div class="kl-dialog__body" data-pastebody>' + body + '</div><div class="kl-dialog__foot" data-pastefoot>' + foot + '</div></dialog>');
  };
  App.prototype.checkPaste = function () {
    var d = document.getElementById('wb-paste'), p = this.proj.p, r;
    try { r = WB.harvest.read(d.querySelector('[data-pastetext]').value, p); }
    catch (e) { d.querySelector('[data-perr]').innerHTML = '<div class="kl-notice kl-notice--crit" style="margin-top:16px">' + I('error') + '<span class="kl-notice__title">' + esc(e.message) + '</span><span class="kl-notice__text">Schreib im Chat noch einmal „Abschluss“.</span></div>'; return; }
    this.harvest = r;
    var rows = [];
    if (r.stand) rows.push(['stand', 'Stand', r.stand]);
    if (r.version && !r.versionSame) rows.push(['version', 'Version', (p.version ? 'v' + p.version + ' → ' : '') + 'v' + r.version]);
    if (r.naechstes) rows.push(['naechstes', 'Nächster Schritt', r.naechstes]);
    r.felder.forEach(function (f, i) { rows.push(['f' + i, f.label, f.neu]); });
    r.erledigt.forEach(function (x, i) { rows.push(['g' + i, 'Erledigt', x.label]); });
    r.decisions.forEach(function (x, i) { rows.push(['d' + i, 'Entscheidung', x.titel + (x.grund ? ' – ' + x.grund : '')]); });
    var h = r.warnings.length ? '<div class="kl-notice kl-notice--warn">' + I('warning') + '<span class="kl-notice__title">' + esc(r.warnings.join(' ')) + '</span></div>' : '';
    h += rows.length ? '<ul class="wb-changes">' + rows.map(function (x) { return '<li><label class="kl-check"><input type="checkbox" data-pick="' + x[0] + '" checked><span><b>' + esc(x[1]) + '</b><span class="wb-diff">' + esc(U.trunc(x[2], 600)) + '</span></span></label></li>'; }).join('') + '</ul>' : '<p>Der Block ist leer. Die Session wird trotzdem festgehalten.</p>';
    d.querySelector('[data-pastebody]').innerHTML = h;
    d.querySelector('[data-pastefoot]').innerHTML = '<button class="kl-btn" type="button" data-act="paste">Zurück</button><button class="kl-btn kl-btn--primary" type="button" data-act="apply">Übernehmen</button>';
  };
  App.prototype.apply = async function (r, pick, btn) {
    var p = this.proj.p, keys = this.pending.slice(), labels = []; this.pending = []; clearTimeout(this.saveT);
    if (btn) { btn.classList.add('is-busy'); btn.disabled = true; }
    if (r.stand && pick('stand')) { p.daten['bauen.stand'] = r.stand; keys.push('daten:bauen.stand'); }
    if (r.naechstes && pick('naechstes')) { p.daten['bauen.naechstes'] = r.naechstes; keys.push('daten:bauen.naechstes'); }
    if (r.version && pick('version')) { p.version = r.version; keys.push('version'); }
    (r.felder || []).forEach(function (f, i) { if (pick('f' + i)) { p.daten[f.key] = f.neu; keys.push('daten:' + f.key); labels.push(f.label); } });
    (r.erledigt || []).forEach(function (x, i) { if (pick('g' + i)) { var o = Object.assign({}, p.daten['gate.' + x.gate] || {}); o[x.key] = true; p.daten['gate.' + x.gate] = o; keys.push('daten:gate.' + x.gate); } });
    try {
      await this.chain;
      if (keys.length && !(await this.persist(p, keys))) throw new Error('Speichern fehlgeschlagen.');
      var decs = (r.decisions || []).filter(function (x, i) { return pick('d' + i); });
      for (var i = 0; i < decs.length; i++) { var e = await this.store.add('entscheidungen', {projektId: p.id, phase: p.phase, titel: decs[i].titel, begruendung: decs[i].grund, quelle: 'Session'}); e.autor = e.autor || this.info.user.name; (this.proj.ents = this.proj.ents || []).push(e); }
      var s = await this.store.add('sessions', {projektId: p.id, phase: p.phase, typ: p.version || '', zusammenfassung: r.stand || 'Session', naechstes: r.naechstes || '', aenderungen: labels.join(', '), roh: r.raw || ''});
      s.autor = s.autor || this.info.user.name; (this.proj.sess = this.proj.sess || []).push(s); this.s.sessions.push(s);
      var dl = document.getElementById('wb-paste'); if (dl) dl.close();
      delete this.heute[p.id]; delete this.karte[p.id]; delete this.wahl[p.id]; delete this.wartet[p.id]; this.render();
      K.toast('Session festgehalten' + (p.version ? ': v' + p.version : '') + '.', {type: 'ok'});
    } catch (e) { if (btn) { btn.classList.remove('is-busy'); btn.disabled = false; } this.err(e, 'Nicht übernommen.'); }
  };

  /* ================================================================ Grundsätze */
  App.prototype.vRules = function () {
    var can = this.can(), list = this.s.bausteine.slice().sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); }), miss = WB.setup.missingBausteine(this.s.bausteine), on = this.withRules();
    var h = '<div class="kl-panehead" style="margin-top:32px"><div><h2 class="kl-h2">Grundsätze</h2><p class="kl-intro">Was in jeder Session gilt. Einmal ins Claude-Projekt „Werkbank“ kopieren, dann bleibt jeder Prompt kurz.</p></div>' +
      '<button class="kl-btn kl-btn--primary" type="button" data-act="rules-copy">' + I('copy') + 'Fürs Claude-Projekt kopieren</button></div>';
    h += '<ol class="kl-steps" style="margin-bottom:32px"><li><h3>Einmal einrichten</h3><p>In Claude ein Projekt „Werkbank“ anlegen und mit dem Team teilen. Den kopierten Text in die Projektanweisungen einfügen.</p></li><li><h3>Jede Session</h3><p>Neuen Chat in diesem Projekt öffnen und den Prompt aus der Werkbank einfügen.</p></li></ol>';
    h += '<div class="kl-tasks" style="margin-bottom:32px"><div class="kl-task"><div><h3>Ohne Claude-Projekt arbeiten</h3><p>Dann kommen die Grundsätze in jeden Prompt. Gilt nur für diesen Browser.</p></div><label class="kl-switch"><input type="checkbox" data-rules-switch' + (on ? ' checked' : '') + '><span class="kl-vh">Grundsätze mitschicken</span></label></div></div>';
    if (miss.length && can) h += '<div class="kl-notice kl-notice--warn">' + I('warning') + '<span class="kl-notice__title">' + F.plural(miss.length, 'Grundsatz fehlt', 'Grundsätze fehlen') + '.</span><button class="kl-btn kl-btn--sm kl-notice__act" type="button" data-act="b-seed">Ergänzen</button></div>';
    h += '<div class="kl-sh"><h3 class="kl-sh__title">Texte</h3>' + (can ? '<button class="kl-link" type="button" data-act="b-new">Neuer Grundsatz</button>' : '') + '</div><ul class="kl-list">' + list.map(function (b) {
      return '<li><span class="kl-list__title"><a href="#wb/grundsaetze" data-act="b-edit" data-id="' + b.id + '">' + esc(b.name) + '</a></span><span class="kl-list__meta">' + esc(U.trunc(b.inhalt.replace(/\s+/g, ' ').replace(/^- /, ''), 110)) + '</span><span class="kl-list__aside"><span class="kl-status' + (b.aktiv ? ' kl-status--ok">Aktiv' : ' kl-status--off">Aus') + '</span></span></li>';
    }).join('') + '</ul>';
    return h;
  };
  App.prototype.dlgRule = function (id) {
    var b = id ? this.s.bausteine.filter(function (x) { return x.id === id; })[0] : {name: '', key: '', inhalt: '', aktiv: true, version: 0, sort: 100, phasen: []};
    if (!b) return; this.editingB = b;
    var can = this.can(), dis = can ? '' : ' disabled', def = b.key && WB.setup.defaultBaustein(b.key);
    this.dialog('wb-bst', '<dialog class="kl-dialog kl-dialog--wide" id="wb-bst" aria-labelledby="wb-bst-t">' + head('wb-bst', id ? esc(b.name) : 'Neuer Grundsatz') +
      '<form class="kl-dialog__body kl-form" method="dialog" id="wb-bst-f"><label class="kl-field"><span class="kl-field__label">Name</span><input class="kl-input" name="name" required value="' + esc(b.name) + '"' + dis + '></label>' +
      '<label class="kl-field"><span class="kl-field__label">Text</span><textarea class="kl-textarea" name="inhalt" rows="12" required' + dis + '>' + esc(b.inhalt) + '</textarea><span class="kl-field__hint">Kurz und konkret, eine Regel pro Zeile.</span></label>' +
      '<label class="kl-switch"><input type="checkbox" name="aktiv"' + (b.aktiv ? ' checked' : '') + dis + '><span>Aktiv</span></label></form>' +
      '<div class="kl-dialog__foot">' + (can && def ? '<button class="kl-link" type="button" data-act="b-default" style="margin-right:auto">Standard laden</button>' : '') + (can && id ? '<button class="kl-btn kl-btn--danger" type="button" data-act="b-del">Löschen</button>' : '') +
      '<button class="kl-btn" type="button" data-kl-close>Abbrechen</button>' + (can ? '<button class="kl-btn kl-btn--primary" type="submit" form="wb-bst-f">Speichern</button>' : '') + '</div></dialog>');
  };

  /* ================================================================ So arbeiten wir */
  App.prototype.vHow = function () {
    var h = '<div class="kl-panehead" style="margin-top:32px"><div><h2 class="kl-h2">So arbeiten wir</h2><p class="kl-intro">Vier Schritte. Gebaut wird in Sessions, jede endet mit einer neuen Version.</p></div><div class="wb-monate"><span class="kl-meta">Sessions ' + new Date().getFullYear() + '</span><div data-months></div></div></div>';
    h += '<ol class="wb-method">' + M.phases.map(function (ph) {
      var req = ph.fields.filter(function (f) { return f.required; }).map(function (f) { return f.label; });
      return '<li><div><h3 class="kl-h3">' + esc(ph.label) + '</h3><p class="kl-dek kl-dek--sm">' + esc(ph.kurz) + (req.length ? ' Pflicht: ' + esc(req.join(', ')) + '.' : '') + '</p>' +
        (ph.key === 'bauen' ? '<dl class="kl-dl" style="margin-top:12px">' + M.gates.map(function (g) { return '<dt>' + esc(g.label) + '</dt><dd>' + esc(g.hint + ' ' + g.items.map(function (i) { return i.label; }).join(' · ')) + '</dd>'; }).join('') + '</dl>' : '') + '</div></li>';
    }).join('') + '</ol>';
    h += '<div class="kl-sh kl-sh--rule"><h2 class="kl-sh__title">Eine Session</h2></div><ol class="kl-steps">' +
      '<li><h3>Stapel packen</h3><p>Karte auflegen, Zettel dazulegen oder herausziehen, „Prompt kopieren“. Im Claude-Projekt „Werkbank“ in einen neuen Chat einfügen.</p></li>' +
      '<li><h3>Bauen</h3><p>So lange, wie es läuft. Wird ein Chat zu lang: „Übergabe“ schreiben und im neuen Chat weitermachen.</p></li>' +
      '<li><h3>Prüfen und committen</h3><p>Claude testet im Demo-Modus. Dateien ins Repository, dann in die Websiteobjekte.</p></li>' +
      '<li><h3>Abschluss</h3><p>„Abschluss“ schreiben, Block unter „Ergebnis“ einfügen. Stand, Version und nächster Schritt sind aktuell.</p></li></ol>';
    h += '<div class="kl-sh kl-sh--rule"><h2 class="kl-sh__title">Rhythmus</h2></div><dl class="kl-dl"><dt>Wöchentlich</dt><dd>15 Minuten am Board: Ideen sichten, Hängendes ansprechen.</dd><dt>Vor dem Einsatz</dt><dd>Die zweite Person probiert die App aus.</dd><dt>Nach dem Start</dt><dd>Review nach vier bis sechs Wochen: weiter, so lassen oder einstellen. Was wir lernen, kommt in die Grundsätze.</dd></dl>';
    return h;
  };

  /* ================================================================ Verwaltung */
  App.prototype.pAdmin = function () {
    var self = this, panes = [['einrichtung', 'Einrichtung'], ['freigaben', 'Freigaben'], ['einbinden', 'Einbinden'], ['daten', 'Daten']];
    return '<div class="kl-page">' + this.top() + '<a class="kl-back" href="#wb/board" style="margin-top:20px">' + I('arrow-left') + 'Zur Werkbank</a>' +
      '<header class="kl-mast"><h1 class="kl-title kl-title--sm">Verwaltung<span class="kl-dot">.</span></h1></header><div class="kl-admin"><nav class="kl-sidenav" aria-label="Verwaltung">' +
      panes.map(function (x) { return '<button type="button" data-act="pane" data-pane="' + x[0] + '"' + (self.pane === x[0] ? ' aria-current="page"' : '') + '>' + x[1] + '</button>'; }).join('') +
      '</nav><div data-region="pane">' + this.paneHtml() + '</div></div>' + this.foot() + '</div>';
  };
  App.prototype.paneHtml = function () { var k = this.pane; return k === 'freigaben' ? this.pShare() : k === 'einbinden' ? this.pEmbed() : k === 'daten' ? this.pData() : this.pSetup(); };
  App.prototype.redrawPane = function () { var el = this.host.querySelector('[data-region="pane"]'); if (el) { el.innerHTML = this.paneHtml(); K.init(el); } };
  App.prototype.adminLoad = async function () {
    if (!this.sp) return;
    try {
      if (this.pane === 'einrichtung' && !this.setupRows) { this.setupRows = await WB.setup.check(this.sp); this.redrawPane(); }
      if (this.pane === 'freigaben' && !this.shareRows) {
        var t = WB.setup.targets(), rows = [];
        for (var i = 0; i < t.length; i++) { try { rows.push({t: t[i], st: await WB.setup.shareStatus(this.sp, t[i])}); } catch (e) { rows.push({t: t[i], err: e}); } }
        this.shareRows = rows; this.redrawPane();
      }
    } catch (e) { this.paneErr = e; this.redrawPane(); }
  };
  function chk(ok, what, det, btn) { return '<li><span class="kl-ok ' + (ok ? 'is-yes">' + I('check') : 'is-no">') + '</span><span class="kl-checks__what">' + what + '</span><span class="kl-checks__det">' + det + '</span>' + (btn || '<span></span>') + '</li>'; }
  App.prototype.logHtml = function () { return '<pre class="kl-log" data-setuplog' + (this.setupLog ? '' : ' hidden') + '>' + esc(this.setupLog || '') + '</pre>'; };
  App.prototype.log = function (l) { this.setupLog = (this.setupLog ? this.setupLog + '\n' : '') + l; var el = this.host.querySelector('[data-setuplog]'); if (el) { el.hidden = false; el.textContent = this.setupLog; } };
  App.prototype.pSetup = function () {
    var h = '<div class="kl-panehead"><div><h2 class="kl-h2">Einrichtung</h2><p class="kl-intro">Legt fehlende Listen, Spalten und Indizes an. Bestehende Einträge bleiben, wie sie sind.</p></div>';
    if (!this.sp) return h + '</div><div class="kl-notice">' + I('info') + '<span class="kl-notice__title">In der Vorschau gibt es keine Listen.</span><span class="kl-notice__text">Auf SharePoint prüft dieser Bereich die Website und legt Fehlendes per Klick an.</span></div>';
    if (this.paneErr) return h + '</div><div class="kl-notice kl-notice--crit">' + I('error') + '<span class="kl-notice__title">' + esc(this.paneErr.message) + '</span></div><pre class="kl-log">' + esc(this.paneErr.detail || '') + '</pre>';
    if (!this.setupRows) return h + '</div><div class="kl-loading"><span class="kl-spinner"></span>Listen werden geprüft …</div>';
    var rows = this.setupRows, todo = rows.filter(function (r) { return !r.exists || r.missing.length || r.unindexed.length; }).length;
    var bMiss = this.bMiss != null ? this.bMiss : this.store.mode === 'demo' ? M.bausteine.length : WB.setup.missingBausteine(this.s.bausteine).length;
    var n = todo + (bMiss ? 1 : 0);
    h += '<button class="kl-btn kl-btn--primary" type="button" data-act="setup"' + (n ? '' : ' disabled') + '>Alles einrichten' + (n ? ' (' + n + ')' : '') + '</button></div>';
    rows.forEach(function (r) {
      var need = !r.exists || r.missing.length || r.unindexed.length;
      h += '<div class="kl-group"><h3>„' + esc(r.title) + '“</h3><ul class="kl-checks">' + chk(!need, r.exists ? F.plural(r.count, 'Eintrag', 'Einträge') : 'Fehlt',
        need ? esc([!r.exists ? 'Liste' : '', r.missing.length ? r.missing.length + ' Spalten' : '', r.unindexed.length ? 'Indizes' : ''].filter(Boolean).join(', ')) + ' anlegen' : 'Vollständig') + '</ul></div>';
    });
    h += '<div class="kl-group"><h3>Grundsätze</h3><ul class="kl-checks">' + chk(!bMiss, bMiss ? F.plural(bMiss, 'fehlt', 'fehlen') : 'Vollständig', 'Standardtexte für das Claude-Projekt') + '</ul></div>' + this.logHtml();
    if (this.demoReason === 'eingerichtet' && !n) h += '<div class="kl-notice kl-notice--ok">' + I('success') + '<span class="kl-notice__title">Fertig eingerichtet.</span><button class="kl-btn kl-btn--primary kl-btn--sm kl-notice__act" type="button" onclick="location.reload()">Neu laden</button></div>';
    return h;
  };
  App.prototype.runSetup = async function (btn) {
    var self = this, log = function (l) { self.log(l); };
    btn.classList.add('is-busy'); btn.disabled = true;
    try {
      for (var i = 0; i < this.setupRows.length; i++) { var r = this.setupRows[i]; if (!r.exists || r.missing.length || r.unindexed.length) await WB.setup.ensure(this.sp, r, log); }
      var real = this.store.mode === 'demo' ? (await WB.open({noDemo: true})).store : this.store;
      var n = await WB.setup.seedBausteine(real, await real.all('bausteine'), log); this.bMiss = 0;
      if (this.store.mode !== 'demo') this.s.bausteine = await this.store.all('bausteine');
      log(n ? 'Fertig.' : 'Fertig. Grundsätze waren schon da.');
      this.setupRows = await WB.setup.check(this.sp);
    } catch (e) { log('Fehler: ' + e.message + (e.detail ? '\n' + e.detail : '')); this.err(e, 'Einrichtung abgebrochen.'); }
    this.redrawPane();
  };
  App.prototype.pShare = function () {
    var h = '<div class="kl-panehead"><div><h2 class="kl-h2">Freigaben</h2><p class="kl-intro">Damit alle das Projekte-Portal sehen und Ideen einreichen können. Alles andere bleibt in der Abteilung.</p></div></div>';
    var manual = '<ol class="kl-steps" style="margin-top:16px"><li><h3>' + esc(C.lists.portfolio) + '</h3><p>Vererbung beenden, „Jeder außer externen Benutzern“: Lesen.</p></li><li><h3>' + esc(C.lists.ideen) + '</h3><p>Vererbung beenden, „Jeder außer externen Benutzern“: Mitwirken. Erweiterte Einstellungen: nur eigene Elemente.</p></li><li><h3>Websiteobjekte</h3><p>Ordner „werkbank“ und „klar“ für alle lesbar.</p></li></ol>';
    if (!this.sp) return h + '<div class="kl-notice">' + I('info') + '<span class="kl-notice__title">In der Vorschau nicht verfügbar.</span><span class="kl-notice__text">Auf SharePoint per Klick, sonst so:</span></div>' + manual;
    if (!this.shareRows) return h + '<div class="kl-loading"><span class="kl-spinner"></span>Freigaben werden geprüft …</div>';
    return h + '<ul class="kl-checks">' + this.shareRows.map(function (r) {
      if (r.err) return chk(false, esc(r.t.label), esc(r.err.code === 'fehlt' ? 'Liste fehlt, erst einrichten' : r.err.message));
      var ok = r.st.everyone && (!r.t.own || r.st.own);
      return chk(ok, esc(r.t.label), ok ? 'Freigegeben' : 'Noch nicht', ok ? '' : '<button class="kl-btn kl-btn--sm" type="button" data-act="share" data-key="' + r.t.key + '">Freigeben</button>');
    }).join('') + '</ul>' + this.logHtml() + '<div class="kl-sh kl-sh--hair" style="margin-top:32px"><h3 class="kl-sh__title">Von Hand</h3></div>' + manual;
  };
  App.prototype.pEmbed = function () {
    return '<div class="kl-panehead"><div><h2 class="kl-h2">Einbinden</h2><p class="kl-intro">Zwei Seiten, ein Lader.</p></div></div><ol class="kl-steps">' +
      '<li><h3>Dateien hochladen</h3><p>Ordner <b>werkbank</b> und <b>klar</b> in die Websiteobjekte dieser Website.</p></li>' +
      '<li><h3>Werkbank-Seite</h3><p>Code-Editor-Webpart, volle Breite:</p><code class="kl-code" data-snip="a">' + esc(WB.snippet('werkbank')) + '</code><button class="kl-btn kl-btn--sm" type="button" data-act="snip" data-snip="a" style="margin-top:8px">Kopieren</button></li>' +
      '<li><h3>Projekte-Seite im Intranet</h3><p>Code-Editor-Webpart auf einer Intranet-Seite:</p><code class="kl-code" data-snip="b">' + esc(WB.snippet('projekte')) + '</code><button class="kl-btn kl-btn--sm" type="button" data-act="snip" data-snip="b" style="margin-top:8px">Kopieren</button></li>' +
      '<li><h3>Freigeben</h3><p>Unter „Freigaben“.</p></li></ol>';
  };
  App.prototype.pData = function () {
    var demo = this.store.mode === 'demo';
    return '<div class="kl-panehead"><div><h2 class="kl-h2">Daten</h2><p class="kl-intro">Alles als eine JSON-Datei, lesbar auch ohne SharePoint.</p></div></div><div class="kl-tasks">' +
      '<div class="kl-task"><div><h3>Sicherung</h3><p>Projekte, Sessions, Entscheidungen, Grundsätze, Ideen, Portal.</p></div><button class="kl-btn" type="button" data-act="export">' + I('download') + 'Herunterladen</button></div>' +
      (demo ? '<div class="kl-task"><div><h3>Demo zurücksetzen</h3><p>Nur in diesem Browser.</p></div><button class="kl-btn" type="button" data-act="demo-reset">Zurücksetzen</button></div>' : '') + '</div>';
  };

  /* ================================================================ Ereignisse */
  App.prototype.bind = function () {
    var self = this, host = this.host;
    host.addEventListener('click', function (e) {
      var a = e.target.closest('[data-act]'); if (!a || !host.contains(a)) return;
      if (a.tagName === 'A' && /^#wb(\/(grundsaetze)|-session)$/.test(a.getAttribute('href'))) e.preventDefault();
      self.act(a.getAttribute('data-act'), a, +a.getAttribute('data-id') || null).catch(function (err) { self.err(err); });
    });
    host.addEventListener('submit', function (e) {
      var f = e.target; if (!f.id) return; e.preventDefault();
      var btn = document.querySelector('[form="' + f.id + '"]'), fd = new FormData(f);
      var run = async function () {
        if (f.id === 'wb-new-f') {
          var p = await self.create({titel: String(fd.get('titel')).trim(), kurz: String(fd.get('kurz') || '').trim(), daten: fd.get('kurz') ? {'idee.idee': String(fd.get('kurz')).trim()} : {}});
          document.getElementById('wb-new').close(); self.go('#wb/projekt/' + p.id);
        } else if (f.id === 'wb-dec-f') {
          var en = await self.store.add('entscheidungen', {projektId: self.proj.p.id, phase: self.proj.p.phase, titel: String(fd.get('titel')).trim(), begruendung: String(fd.get('grund') || '').trim(), quelle: 'Manuell'});
          en.autor = en.autor || self.info.user.name; self.proj.ents.push(en); document.getElementById('wb-dec').close(); self.region('main');
        } else if (f.id === 'wb-bst-f') {
          var b = self.editingB, nb = Object.assign({}, b, {name: String(fd.get('name')).trim(), inhalt: String(fd.get('inhalt')), aktiv: !!fd.get('aktiv')});
          if (nb.inhalt !== b.inhalt || !b.id) nb.version = (b.version || 0) + 1;
          if (!nb.key) nb.key = 'eigen-' + Date.now();
          if (b.id) { nb.etag = await self.store.update('bausteine', nb, b.etag || '*'); Object.assign(b, nb); } else self.s.bausteine.push(await self.store.add('bausteine', nb));
          document.getElementById('wb-bst').close(); self.render();
        } else if (f.id === 'wb-man-f') {
          await self.apply({stand: String(fd.get('stand')).trim(), version: String(fd.get('version') || '').trim().replace(/^v/i, ''), naechstes: String(fd.get('naechstes') || '').trim()}, function () { return true; }, btn);
        }
      };
      if (btn) { btn.classList.add('is-busy'); btn.disabled = true; }
      run().catch(function (err) { self.err(err, 'Nicht gespeichert.'); }).then(function () { if (btn) { btn.classList.remove('is-busy'); btn.disabled = false; } });
    });
    host.addEventListener('input', function (e) {
      var t = e.target;
      if (t.matches('[data-filter="q"]')) { self.s.q = t.value; return self.redrawBoard(); }
      if (t.hasAttribute('data-heute') && self.proj) { self.heute[self.proj.p.id] = t.value; return self.updateChars(); }
      if (t.type === 'checkbox' || t.tagName === 'SELECT') return;
      if (t.hasAttribute('data-f')) return self.onField(t);
      if (t.hasAttribute('data-p')) return self.onProp(t);
    });
    host.addEventListener('change', function (e) {
      var t = e.target;
      if (t.matches('select[data-filter]')) { self.s[t.getAttribute('data-filter')] = t.value; return self.redrawBoard(); }
      if (t.hasAttribute('data-setphase')) return self.setPhase(t.value);
      if (t.hasAttribute('data-bild')) return self.setBild(t.files[0]);
      if (t.hasAttribute('data-rules-switch')) { LS.set('rules-in-prompt', t.checked ? '1' : '0'); return K.toast(t.checked ? 'Grundsätze kommen in jeden Prompt.' : 'Grundsätze kommen aus dem Claude-Projekt.', {type: 'ok'}); }
      if (t.type === 'checkbox' && (t.hasAttribute('data-f') || t.hasAttribute('data-gate-item'))) return self.onField(t);
      if (t.type === 'date' && t.hasAttribute('data-f')) return self.onField(t);
    });
    host.addEventListener('focusout', function (e) { if (self.proj && e.target.hasAttribute && (e.target.hasAttribute('data-f') || e.target.hasAttribute('data-p'))) self.flush(self.proj.p); });
    host.addEventListener('dragstart', function (e) { var c = e.target.closest && e.target.closest('.kl-tile[data-id]'); if (!c) return; e.dataTransfer.setData('text/plain', c.getAttribute('data-id')); c.classList.add('is-drag'); });
    host.addEventListener('dragend', function () { [].forEach.call(host.querySelectorAll('.is-drag,.is-over'), function (n) { n.classList.remove('is-drag', 'is-over'); }); });
    host.addEventListener('toggle', function (e) { if (self.proj && e.target.classList && e.target.classList.contains('wb-more')) self.proj.mehr = e.target.open; }, true);
    /* Einfügen von überall: ein Bildschirmfoto wird zum Projektbild, ein Werkbank-Block zum Ergebnis */
    document.addEventListener('paste', function (e) {
      if (self.view !== 'projekt' || !self.proj || !self.can() || !host.isConnected) return;
      var t = e.target, feld = t && t.closest && t.closest('input,textarea,[contenteditable]'), cd = e.clipboardData; if (!cd) return;
      if (t && t.hasAttribute && t.hasAttribute('data-pastetext')) return setTimeout(function () { if (/"stand"|"naechstes"/.test(t.value)) self.checkPaste(); }, 0);
      if (feld) return;
      var img = [].filter.call(cd.files || [], function (f) { return /^image\//.test(f.type); })[0], txt = cd.getData('text');
      if (img && M.phaseIndex(self.proj.p.phase) >= 2) { e.preventDefault(); return self.setBild(img); }
      if (txt && /werkbank|"stand"/.test(txt)) { e.preventDefault(); self.dlgPaste(txt); self.checkPaste(); }
    });
    host.addEventListener('dragover', function (e) { var b = e.target.closest && e.target.closest('[data-bildziel],[data-ablage]'); if (b) { e.preventDefault(); b.classList.add('is-over'); } });
    host.addEventListener('dragleave', function (e) { var b = e.target.closest && e.target.closest('[data-bildziel],[data-ablage]'); if (b) b.classList.remove('is-over'); });
    host.addEventListener('drop', function (e) {
      var b = e.target.closest && e.target.closest('[data-bildziel],[data-ablage]'); if (!b) return; e.preventDefault(); b.classList.remove('is-over');
      if (b.hasAttribute('data-bildziel')) return self.setBild(e.dataTransfer.files[0]);
      var txt = e.dataTransfer.getData('text'); if (txt) { self.dlgPaste(txt); self.checkPaste(); }
    });
    host.addEventListener('dragover', function (e) { var z = e.target.closest && e.target.closest('[data-drop]'); if (!z) return; e.preventDefault(); [].forEach.call(host.querySelectorAll('.is-over'), function (n) { if (n !== z) n.classList.remove('is-over'); }); z.classList.add('is-over'); });
    host.addEventListener('drop', function (e) { var z = e.target.closest && e.target.closest('[data-drop]'); if (!z) return; e.preventDefault(); var id = +e.dataTransfer.getData('text/plain'); if (id) self.move(id, z.getAttribute('data-drop')).catch(function (err) { self.err(err); }); });
  };

  /* Wechsel in den Einsatz nur nach Rückfrage, wenn Prüfpunkte offen sind */
  App.prototype.okToMove = async function (p, to) {
    if (to !== 'einsatz') return true;
    var open = WB.gateState(p, 'pilot').open.concat(WB.gateState(p, 'live').open);
    return !open.length || this.confirm({title: 'Noch ' + open.length + ' Prüfpunkte offen', text: open.map(function (i) { return i.label; }).join(', ') + '. Trotzdem in den Einsatz?', ok: 'In den Einsatz'});
  };
  App.prototype.move = async function (id, to) {
    var p = this.s.projekte.filter(function (x) { return x.id === id; })[0], self = this; if (!p || p.phase === to || !this.can()) return;
    if (!(await this.okToMove(p, to))) return;
    var from = p.phase; p.phase = to; this.gelandet = id; this.redrawBoard(); this.gelandet = null;
    if (!(await this.persist(p, ['phase']))) { p.phase = from; return this.redrawBoard(); }
    K.toast('„' + p.titel + '“: ' + M.phase(to).label + '.', {type: 'ok', action: {label: 'Rückgängig', fn: function () { self.move(id, from); }}});
  };
  App.prototype.setPhase = async function (to) {
    var p = this.proj.p; if (p.phase === to) return;
    if (!(await this.okToMove(p, to))) return this.render();
    p.phase = to; this.proj.tab = 'schritt';
    if (await this.persist(p, ['phase'])) K.toast(M.phase(to).label + '.', {type: 'ok'});
    this.render();
  };
  App.prototype.act = async function (act, el, id) {
    var p = this.proj ? this.proj.p : null, self = this;
    switch (act) {
      case 'new': return this.dlgNew();
      case 'look':
        this.look = K.look(this.host, el.getAttribute('data-look-set')); LS.set('look', this.look);
        [].forEach.call(this.host.querySelectorAll('[data-look-set]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-look-set') === self.look); }); return;
      case 'suche':
        this.s.suche = !this.s.suche; if (!this.s.suche) { this.s.q = ''; this.s.person = ''; this.s.archiv = false; }
        this.render(); if (this.s.suche) this.host.querySelector('[data-filter="q"]').focus(); return;
      case 'merk': var mk = el.getAttribute('data-m'); this.s.merk = this.s.merk === mk ? '' : mk; return this.redrawBoard();
      case 'schritt': var bd = this.host.querySelector('.wb-board'), sc = bd.querySelector('.wb-col--' + el.getAttribute('data-s')); return bd.scrollTo({left: sc.offsetLeft - bd.offsetLeft - 16, behavior: 'smooth'});
      case 'idea': return this.dlgIdea(id);
      case 'idea-take':
        var i = this.s.ideen.filter(function (x) { return x.id === id; })[0];
        var np = await this.create({titel: i.titel, phase: 'klaeren', kurz: U.trunc(i.beschreibung, 200), daten: {'idee.idee': i.beschreibung, 'idee.kontakt': i.kontakt || i.autor, 'idee.bereich': i.bereich, 'klaeren.fuerwen': i.fuerWen}, ideeId: i.id});
        i.status = 'Übernommen'; i.projektId = np.id; this.store.update('ideen', i, '*').catch(function (e) { self.err(e); });
        document.getElementById('wb-idea').close(); return this.go('#wb/projekt/' + np.id);
      case 'idea-park':
        var ip = this.s.ideen.filter(function (x) { return x.id === id; })[0]; ip.status = 'Zurückgestellt'; await this.store.update('ideen', ip, '*');
        document.getElementById('wb-idea').close(); return this.redrawBoard();
      case 'tab': this.proj.tab = el.getAttribute('data-tab'); this.region('tabs'); return this.region('main');
      case 'advance': return this.setPhase(M.phases[M.phaseIndex(p.phase) + 1].key);
      case 'back-build': return this.setPhase('bauen');
      case 'copy':
        this.flush(p); var txt = this.prompt().text;
        if (await U.copy(txt)) {
          this.wartet[p.id] = true; var ab = this.host.querySelector('[data-ablage]'); WB.stapel.klammern(this.host);
          if (ab) { ab.classList.add('is-wartet'); ab.querySelector('small').textContent = 'Im Chat „Abschluss“ schreiben, dann hier einfügen'; }
          return K.toast('Prompt kopiert. Im Claude-Projekt „Werkbank“ einfügen.', {type: 'ok'});
        }
        this.dlgPrompt(); var ta = document.querySelector('[data-prompttext]'); ta.focus(); ta.select(); return K.toast('Bitte mit Strg+C kopieren.');
      case 'show': return this.dlgPrompt();
      case 'paste': return this.dlgPaste('');
      case 'manual': return this.dlgPaste('', true);
      case 'paste-check': return this.checkPaste();
      case 'apply':
        var d = document.getElementById('wb-paste');
        return this.apply(this.harvest, function (k) { var c = d.querySelector('[data-pick="' + k + '"]'); return c && c.checked; }, el);
      case 'dec-new':
        this.dialog('wb-dec', '<dialog class="kl-dialog" id="wb-dec" aria-labelledby="wb-dec-t">' + head('wb-dec', 'Entscheidung festhalten') + '<form class="kl-dialog__body kl-form" method="dialog" id="wb-dec-f"><label class="kl-field"><span class="kl-field__label">Entscheidung</span><input class="kl-input" name="titel" required maxlength="250"></label><label class="kl-field"><span class="kl-field__label">Warum</span><textarea class="kl-textarea" name="grund" rows="2"></textarea></label></form><div class="kl-dialog__foot"><button class="kl-btn" type="button" data-kl-close>Abbrechen</button><button class="kl-btn kl-btn--primary" type="submit" form="wb-dec-f">Festhalten</button></div></dialog>');
        return;
      case 'archive':
        if (!p.archiv && !(await this.confirm({title: 'Archivieren?', text: '„' + p.titel + '“ verschwindet aus Board und Portal. Gelöscht wird nichts.', ok: 'Archivieren'}))) return;
        p.archiv = !p.archiv; await this.persist(p, ['archiv']); return this.render();
      case 'proj-export': return U.download('werkbank-' + p.id + '.json', JSON.stringify({projekt: p, entscheidungen: this.proj.ents, sessions: this.proj.sess}, null, 2));
      case 'rules-copy':
        var rules = '# Werkbank – Grundsätze\n\n' + WB.prompt.rules(this.s.bausteine);
        return (await U.copy(rules)) ? K.toast('Kopiert. In die Anweisungen des Claude-Projekts einfügen.', {type: 'ok'}) : K.toast('Kopieren ging nicht.', {type: 'crit'});
      case 'b-new': return this.dlgRule(null);
      case 'b-edit': return this.dlgRule(id);
      case 'b-default': var def = WB.setup.defaultBaustein(this.editingB.key), ff = document.getElementById('wb-bst-f'); if (def && ff) ff.elements.inhalt.value = def.inhalt; return;
      case 'b-del':
        var b = this.editingB; if (!(await this.confirm({title: 'Löschen?', text: '„' + b.name + '“ wird gelöscht.', ok: 'Löschen', danger: true}))) return;
        await this.store.remove('bausteine', b.id); this.s.bausteine = this.s.bausteine.filter(function (x) { return x.id !== b.id; }); return this.render();
      case 'b-seed': await WB.setup.seedBausteine(this.store, this.s.bausteine); this.s.bausteine = await this.store.all('bausteine'); return this.render();
      case 'pane': this.pane = el.getAttribute('data-pane'); this.paneErr = null; return this.render();
      case 'setup': return this.runSetup(el);
      case 'share':
        var t = WB.setup.targets().filter(function (x) { return x.key === el.getAttribute('data-key'); })[0];
        if (!(await this.confirm({title: 'Freigeben?', text: t.label + '. Bestehende Rechte bleiben, alle internen Mitarbeitenden kommen dazu.', ok: 'Freigeben'}))) return;
        try { await WB.setup.share(this.sp, t, function (l) { self.log(l); }); } catch (e) { this.log('Fehler: ' + e.message); this.err(e); }
        this.shareRows = null; this.redrawPane(); return this.adminLoad();
      case 'snip': return (await U.copy(this.host.querySelector('code[data-snip="' + el.getAttribute('data-snip') + '"]').textContent)) ? K.toast('Kopiert.', {type: 'ok'}) : null;
      case 'export': return U.download('werkbank-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify(await WB.exportAll(this.store), null, 2));
      case 'demo-reset':
        if (!(await this.confirm({title: 'Demo zurücksetzen?', text: 'Alle Änderungen in dieser Vorschau gehen verloren.', ok: 'Zurücksetzen', danger: true}))) return;
        this.store.reset(); await this.load(); return this.go('#wb/board');
    }
  };
})(window);

/*! Werkbank – App 4.4
 * Board, Projektseite: eine Frage nach der anderen, Ergebnis übernehmen, Bausteine, So geht’s, Verwaltung.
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
    this.proj = null; this.pending = []; this.chain = Promise.resolve(); 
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
    this.view = ['board', 'bausteine', 'ablauf', 'verwaltung'].indexOf(v) >= 0 ? v : 'board';
    if (this.view === 'verwaltung' && !this.info.perms.manage) this.view = 'board';
    this.render();
  };
  App.prototype.go = function (h) { if (location.hash === h) this.route(); else location.hash = h; };
  App.prototype.render = function () {
    var v = this.view, html = v === 'projekt' ? this.pProject() : v === 'verwaltung' ? this.pAdmin() : this.frame(v === 'bausteine' ? this.vBausteine() : v === 'ablauf' ? this.vHow() : this.vBoard());
    this.host.innerHTML = html + '<div data-dialogs></div>';
    K.init(this.host);
    if (v === 'board') this.schritteBind();
    if (v === 'ablauf') this.drawChart();
    if (v === 'projekt' && this.proj) this.bauBind();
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
    var nav = [['board', 'Board' + (neu ? ' <span class="kl-count" title="Neue Ideen">' + neu + '</span>' : '')], ['bausteine', 'Bausteine'], ['ablauf', 'So geht’s']];
    return '<div class="kl-page">' + this.top() +
      '<header class="kl-mast"><h1 class="kl-title">Werkbank<span class="kl-dot">.</span></h1><div class="kl-mast__tools">' +
      (v === 'board' ? '<button class="kl-round" type="button" data-act="suche" aria-label="Suchen und filtern" aria-expanded="' + this.s.suche + '">' + I('search') + '</button>' : '') +
      (this.can() ? '<button class="kl-btn kl-btn--primary wb-lg" type="button" data-act="new">' + I('plus') + 'Idee</button>' : '') + '</div></header>' +
      '<nav class="kl-nav wb-nav" aria-label="Bereiche">' + nav.map(function (n) { return '<a href="#wb/' + n[0] + '"' + (v === n[0] ? ' aria-current="page"' : '') + '>' + n[1] + '</a>'; }).join('') + '</nav>' +
      inner + this.foot() + '</div>';
  };
  App.prototype.foot = function () {
    return '<footer class="kl-foot"><span class="kl-meta">' + (this.store.mode === 'demo' ? 'Demo-Daten in diesem Browser' : 'Listen auf ' + esc(WB.siteUrl().replace(/^https?:\/\/[^/]+/, ''))) + ' · Werkbank ' + M.version + '</span><span class="kl-meta">Stand ' + F.date(this.loadedAt || new Date(), 'time') + '</span></footer>';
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
    if (!s.projekte.length && !ideas.length) return '<div class="kl-state"><h2>Noch nichts auf der Werkbank.</h2><p>Leg los mit der ersten Idee.</p>' + (can ? '<button class="kl-btn kl-btn--primary" type="button" data-act="new">Neue Idee</button>' : '') + '</div>';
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
    var d = p.daten, o = function (k) { return U.empty(d['klaeren.' + k]) && p.phase === 'klaeren' ? ' class="is-open"' : ''; }, o2 = function () { return o('bedarfe') || o('fertig'); };
    return '<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g' + o('problem') + '><path d="M24 35c28-3 62 2 97-1M23 63c70-4 150 3 274-2"/><path d="M240 24c17-2 38 0 54-1 3 6 1 14 2 21-18 1-39 0-58 1-1-7-1-15 1-22"/></g><g' + o('fuerwen') + '><path d="M25 89c44 3 96-4 150 0M24 113c36-3 80 2 117-1M214 89c12-2 24 1 37-1M213 113c18 2 34-2 51 0"/></g><g' + o2() + '><path d="M25 136c88-3 180 2 270-2 2 15 0 30 1 46-90 2-182-1-271 1-2-15 1-31 0-46"/></g></svg>';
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
    if (p.phase === 'einsatz' && p.daten['einsatz.review'] && new Date(p.daten['einsatz.review']) <= new Date()) return '<span class="kl-flag">Bilanz</span>';
    if (p.daten['projekt.session']) return '<span class="kl-flag kl-flag--ink">In Arbeit</span>';
    if (M.phase(p.phase).gate && !WB.laufzettel(p).some(function (i) { return !i.done; })) return '<span class="kl-flag kl-flag--ink">Bereit</span>';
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
    K.chart.months(el, {values: v, focus: now.getMonth(), year: y, now: now, name: 'Runden'});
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
    if (!this.proj || this.proj.p.id !== id) { this.proj = {p: p, tab: 'verlauf', ents: null, sess: null, frisch: true}; this.loadExtras(p); }
    this.render(); this.proj.frisch = false; this.suche();
  };
  App.prototype.loadExtras = async function (p) {
    try { var r = await Promise.all([this.store.byProject('entscheidungen', p.id), this.store.byProject('sessions', p.id)]); if (this.proj && this.proj.p === p) { this.proj.ents = r[0]; this.proj.sess = r[1]; } }
    catch (e) { if (this.proj) { this.proj.ents = []; this.proj.sess = []; } this.err(e, 'Verlauf nicht geladen.'); }
    if (this.view === 'projekt' && this.proj && this.proj.p === p) { this.region('tabs'); this.bauNeu(); if (this.proj.tab === 'verlauf') this.region('main'); }
  };
  App.prototype.pProject = function () {
    if (!this.proj) return '<div class="kl-page">' + this.top() + '<a class="kl-back" href="#wb/board" style="margin-top:20px">' + I('arrow-left') + 'Zur Werkbank</a><div class="kl-state"><h2>Dieses Projekt gibt es nicht.</h2><p>Vielleicht wurde es gelöscht.</p></div></div>';
    var p = this.proj.p, ab = this.ab();
    return '<div class="kl-page wb-p wb-p--' + this.sicht().phase + '">' + this.top() + '<div class="wb-zurueck"><a class="kl-back" href="#wb/board">' + I('arrow-left') + 'Werkbank</a><span class="wb-savestate" data-save aria-live="polite"></span></div>' +
      '<header class="kl-mast wb-kopf"><h1 class="kl-title kl-title--sm"><span data-ptitle>' + esc(p.titel) + '</span><span class="kl-dot">.</span></h1></header><div data-region="weg">' + this.weg() + '</div>' +
      '<div data-region="neues">' + this.neues() + '</div><div class="wb-bau" data-region="bau">' + this.bau() + '</div>' +
      '<div class="wb-unten">' + (ab ? '<div data-region="objekt">' + this.objekt() + '</div>' : '') + '<div data-region="lauf">' + this.lauf() + '</div></div>' +
      '<section class="wb-akte"><div data-region="tabs">' + this.tabs() + '</div><div data-region="main">' + this.main() + '</div></section>' + this.foot() + '</div>';
  };
  /* Der angesehene Schritt. Man kann überall nachsehen, ohne dass das Projekt umzieht. */
  App.prototype.sicht = function () { var p = this.proj.p, s = this.proj.schritt; if (!s || s === p.phase) return p; var v = Object.create(p); v.phase = s; v.daten = p.daten; return v; };
  App.prototype.zeige = function (s) { this.proj.schritt = s === this.proj.p.phase ? '' : s; this.proj.auf = ''; this.proj.war = {}; this.proj.kam = ''; this.proj.echo = ''; this.proj.weiter = false; this.proj.frisch = true; this.render(); this.proj.frisch = false; };
  /* Der Weg: fünf Schritte, alle anklickbar */
  App.prototype.weg = function () {
    var self = this, cur = M.phaseIndex(this.proj.p.phase), v = this.sicht().phase, i = M.phaseIndex(v), da = v === this.proj.p.phase, vor = M.phases[i - 1], nach = M.phases[i + 1];
    function pfeil(ph, ic, t) { return '<button class="kl-round" type="button" data-act="zeige"' + (ph ? ' data-s="' + ph.key + '" aria-label="' + t + ': ' + ph.label + '" title="' + ph.label + '"' : ' disabled aria-label="' + t + '"') + '>' + I(ic) + '</button>'; }
    return '<div class="wb-wegzeile"><ol class="wb-weg" aria-label="Schritte">' + M.phases.map(function (ph, k) { return '<li class="' + (k < cur ? 'is-done' : k === cur ? 'is-jetzt' : '') + (k === i ? ' is-sicht' : '') + '"><button type="button" data-act="zeige" data-s="' + ph.key + '"' + (k === i ? ' aria-current="step"' : '') + ' title="' + esc(ph.kurz) + '"><i>' + (k < cur ? I('check') : k + 1) + '</i><span>' + esc(ph.label) + '</span></button></li>'; }).join('') + '</ol><span class="wb-weg__pfeile">' + pfeil(vor, 'arrow-left', 'Zurück') + pfeil(nach, 'arrow-right', 'Weiter') + '</span></div>' +
      (da ? '' : '<div class="wb-woanders"><span>Das Projekt steht bei <b>' + esc(M.phase(self.proj.p.phase).label) + '</b>.</span>' + (self.can() ? '<button class="kl-link" type="button" data-act="hierher">Nach „' + esc(M.phase(v).label) + '“ verschieben</button>' : '') + '<button class="kl-link" type="button" data-act="zeige" data-s="' + self.proj.p.phase + '">Zurück zu „' + esc(M.phase(self.proj.p.phase).label) + '“</button></div>');
  };

  /* Das Projekt als Ding: Bild, Teaser, Version, Links */
  App.prototype.objekt = function () {
    var p = this.proj.p, d = p.daten, can = this.can();
    var lk = [['einsatz.liveurl', 'App öffnen', 'external'], ['bauen.testsite', 'Testseite', 'external'], ['bauen.repo', 'GitHub', 'code']].filter(function (x) { return d[x[0]] && d[x[0]] !== '#'; });
    return '<div class="kl-tile kl-tile--lg wb-objekt' + (p.phase === 'einsatz' ? ' kl-tile--live' : '') + '" data-k="' + WB.farbe(p.id) + '"' + (can ? ' data-bildziel' : '') + '>' + this.bild(p) + this.fahne(p) +
      (can ? '<label class="kl-btn kl-btn--sm wb-bildknopf">' + I('camera') + (d['projekt.bild'] ? 'Bild ändern' : 'Bild einfügen') + '<input class="kl-vh" type="file" accept="image/*" data-bild></label>' : '') +
      '<div class="kl-tile__body"><p class="wb-teaser">' + esc(p.kurz || '') + '</p><div class="wb-objekt__zeile"><span class="wb-linkzeile">' + lk.map(function (x) { return '<a href="' + esc(d[x[0]]) + '" target="_blank" rel="noopener">' + I(x[2]) + x[1] + '</a>'; }).join('') + '</span><span class="kl-tile__v">' + esc(p.version) + '</span></div></div></div>';
  };


  /* Was nur ein Mensch beantworten kann. Den Rest prüft das KI-Modell nebenbei. */
  App.prototype.lauf = function () {
    var p = this.sicht(), d = p.daten, i = M.phaseIndex(p.phase), next = M.phases[i + 1], ro = !this.can(), meint = this.proj.meint || {}, it = WB.laufzettel(p), offen = it.filter(function (x) { return !x.done; });
    if (ro && i < 2) return '';
    if (i < 2) return p !== this.proj.p ? '' : '<div class="wb-klein-links"><button class="kl-link" type="button" data-act="archive">Ins Archiv</button></div>';
    if (p.phase === 'einsatz') {
      var rv = d['einsatz.review'], reif = !rv || new Date(rv) <= new Date(), ms = WB.messung(p), q = this.proj.mess = this.proj.mess || {}, feld;
      if (ro || (!reif && !this.proj.bilanz)) return '<div class="wb-fragen">' + (ms.kurz ? '<h3>Was es bringt</h3><p class="wb-gross-datum">' + esc(ms.kurz) + '</p><p>' + esc(ms.satz.charAt(0).toUpperCase() + ms.satz.slice(1)) + '</p>' : '') + '<h3>Nächste Bilanz</h3><p class="wb-gross-datum">' + (rv ? F.date(rv, 'short') : 'Noch offen') + '</p>' + (ro ? '' : '<button class="kl-link" type="button" data-act="bilanz">Jetzt Bilanz ziehen</button>') + '</div>';
      feld = !q.leuteDa ? 'leute' : !q.stundenDa ? 'stunden' : '';
      if (feld) return '<div class="wb-fragen is-reif"><p class="wb-echo wb-echo--still">Bilanz · ' + (feld === 'leute' ? 1 : 2) + ' von 3</p><h3>' + (feld === 'leute' ? 'Wie viele Menschen nutzen die App?' : 'Wie viele Stunden pro Woche kostet es jetzt noch?') + '</h3>' + (d['klaeren.' + feld] ? '<p>' + (feld === 'leute' ? 'Geplant waren ' : 'Vorher waren es ') + esc(d['klaeren.' + feld]) + '.</p>' : '') +
        '<form class="wb-chat wb-chat--zahl" id="wb-mess-f" data-messfeld="' + feld + '"><input name="z" inputmode="decimal" autocomplete="off" required aria-label="' + (feld === 'leute' ? 'Anzahl Menschen' : 'Stunden pro Woche') + '" placeholder="Zahl"><span>' + M.luecken[feld].zahl[1] + '</span><button type="submit" aria-label="Weiter" title="Weiter">' + I('send') + '</button></form><div class="wb-frag__fuss"><span></span><button class="kl-link" type="button" data-act="mess-weiter">Weiß ich nicht</button></div></div>';
      return '<div class="wb-fragen is-reif"><p class="wb-echo wb-echo--still">Bilanz · 3 von 3</p>' + (ms.kurz ? '<p class="wb-gross-datum">' + esc(ms.kurz) + '</p>' : '') + (ms.satz ? '<p>' + esc(ms.satz.charAt(0).toUpperCase() + ms.satz.slice(1)) + '</p>' : '') + '<h3>Wie geht es weiter?</h3><div class="wb-wahlen"><button type="button" data-act="so-lassen">' + I('check') + '<b>So lassen</b><small>In 6 Monaten wieder fragen</small></button><button type="button" data-act="back-build">' + I('hammer') + '<b>Weiterbauen</b><small>Da geht noch mehr</small></button><button type="button" data-act="archive">' + I('archive') + '<b>Einstellen</b><small>Kommt ins Archiv</small></button></div></div>';
    }
    var mensch = it.filter(function (x) { return x.mensch; }), rest = it.filter(function (x) { return !x.mensch; });
    return '<div class="wb-fragen' + (offen.length ? '' : ' is-voll') + '"><h3>' + esc(M.gate(M.phase(p.phase).gate).label) + '</h3><ul>' + mensch.map(function (x) {
      return '<li><label class="wb-frage"><input type="checkbox" data-gate-item="' + x.gate + '" data-item="' + x.key + '"' + (x.done ? ' checked' : '') + (ro ? ' disabled' : '') + '><span>' + esc(x.label) + (meint[x.key] && !x.done ? '<small>Die KI sagt: ja. Stimmt das?</small>' : '') + '</span><i>' + I('check') + 'Ja</i></label></li>';
    }).join('') + '</ul><div class="wb-pruefen"><b>Das prüft die KI</b>' + rest.map(function (x) { return '<label title="' + esc(x.label) + '"><input type="checkbox" data-gate-item="' + x.gate + '" data-item="' + x.key + '"' + (x.done ? ' checked' : '') + (ro ? ' disabled' : '') + '><i>' + I('check') + '</i><span>' + esc(x.kurz) + '</span></label>'; }).join('') + '</div>' +
      (ro || p !== this.proj.p ? '' : '<button class="kl-btn ' + (offen.length ? '' : 'kl-btn--primary ') + 'wb-lg" type="button" data-act="advance">' + (next.key === 'einsatz' ? 'App starten' : 'Weiter zum Testen') + I('arrow-right') + '</button>') + '</div>';
  };
  /* Zettel nach dem Einfügen: was sich geändert hat, mit Rückgängig */
  App.prototype.neues = function () {
    var n = this.proj && this.proj.neues; if (!n) return '';
    return '<div class="wb-neues"><div>' + (n.version ? '<b class="wb-neues__v">' + esc(n.version) + '</b>' : I('success')) + '</div><div><b>' + esc(n.titel) + '</b>' + n.zeilen.map(function (z) { return '<p>' + esc(z) + '</p>'; }).join('') + '</div><div class="wb-neues__tun"><button class="kl-link" type="button" data-act="zurueck">Rückgängig</button><button class="wb-neues__zu" type="button" data-act="neues-zu" aria-label="Schließen">' + I('close') + '</button></div></div>';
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

  App.prototype.tabs = function () {
    var t = this.proj.tab, n = (this.proj.sess || []).length;
    var b = function (k, l) { return '<button role="tab" type="button" data-act="tab" data-tab="' + k + '" aria-selected="' + (t === k) + '">' + l + '</button>'; };
    return '<div class="kl-tabs" role="tablist">' + b('verlauf', 'Verlauf' + (n ? ' <span class="kl-count kl-count--quiet">' + n + '</span>' : '')) + b('beschreibung', 'Beschreibung') + b('details', 'Details') + '</div>';
  };
  App.prototype.main = function () { var t = this.proj.tab; return t === 'beschreibung' ? this.beschreibung() : t === 'details' ? this.settings() : this.verlauf(); };
  App.prototype.beschreibung = function () {
    var self = this, d = this.proj.p.daten, ro = !this.can();
    return '<div class="kl-form kl-form--2 wb-angaben">' + M.steckbrief.map(function (f) { return self.field('klaeren.' + f.key, M.field('klaeren.' + f.key), d, ro); }).join('') + this.field('klaeren.abweichungen', M.field('klaeren.abweichungen'), d, ro) + '</div>';
  };
  App.prototype.versionFeld = function (ro) { return '<label class="kl-field"><span class="kl-field__label">Version</span><input class="kl-input" data-p="version" value="' + esc(this.proj.p.version) + '" placeholder="0.1" style="max-width:160px"' + (ro ? ' disabled' : '') + '></label>'; };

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
    var h = '<div class="kl-sh" style="padding-top:8px"><h2 class="kl-sh__title">Runden mit der KI</h2><span class="kl-meta">' + ses.length + '</span></div>';
    h += ses.length ? '<ul class="wb-log">' + (pr.alle ? ses : ses.slice(0, 5)).map(function (s) {
      return '<li><span class="kl-meta">' + (s.typ ? '<b>v' + esc(s.typ) + '</b> · ' : '') + (s.erstellt ? F.when(s.erstellt) : '') + (s.autor ? ' · ' + esc(s.autor) : '') + '</span><span>' + esc(s.zusammenfassung) + '</span>' + (/^Geprüft: /.test(s.aenderungen || '') ? '<span class="kl-small kl-muted">' + esc(s.aenderungen) + '</span>' : '') + '</li>';
    }).join('') + '</ul>' + (ses.length > 5 && !pr.alle ? '<button class="kl-link wb-alle" type="button" data-act="alle">Alle ' + ses.length + '</button>' : '') : '<p class="wb-col__empty">Noch keine Runde.</p>';
    if (!ents.length && M.phaseIndex(pr.p.phase) < 2) return h;
    h += '<div class="kl-sh kl-sh--rule"><h2 class="kl-sh__title">Entscheidungen</h2>' + (this.can() ? '<button class="kl-link" type="button" data-act="dec-new">Festhalten</button>' : '') + '</div>';
    h += ents.length ? '<ul class="wb-log">' + ents.map(function (e) { return '<li><span class="kl-h4">' + esc(e.titel) + '</span>' + (e.begruendung ? '<span class="kl-small">' + esc(e.begruendung) + '</span>' : '') + '<span class="kl-meta">' + (e.erstellt ? F.date(e.erstellt, 'short') : '') + (e.autor ? ' · ' + esc(e.autor) : '') + '</span></li>'; }).join('') + '</ul>' : '<p class="wb-col__empty">Noch keine.</p>';
    return h;
  };
  App.prototype.settings = function () {
    var p = this.proj.p, ro = !this.can(), dis = ro ? ' disabled' : '', self = this, e = WB.portalEntry(p), i = M.phaseIndex(p.phase);
    function felder(l) { return l.map(function (k) { return self.field(k, M.field(k), p.daten, ro); }).join(''); }
    return '<div class="kl-form kl-form--2" style="margin-top:8px">' +
      '<label class="kl-field"><span class="kl-field__label">Name</span><input class="kl-input" data-p="titel" value="' + esc(p.titel) + '"' + dis + '></label>' +
      '<label class="kl-field"><span class="kl-field__label">Kurz beschrieben</span><input class="kl-input" maxlength="90" data-p="kurz" value="' + esc(p.kurz) + '"' + dis + '></label>' +
      '<label class="kl-field"><span class="kl-field__label">Zuständig</span><input class="kl-input" data-p="verantwortlich" value="' + esc(p.verantwortlich) + '"' + dis + '></label>' +
      '<label class="kl-field"><span class="kl-field__label">Schritt</span><span class="kl-select"><select data-setphase' + dis + '>' + M.phases.map(function (x) { return '<option value="' + x.key + '"' + (x.key === p.phase ? ' selected' : '') + '>' + esc(x.label) + '</option>'; }).join('') + '</select></span></label>' +
      (i >= 2 ? this.versionFeld(ro) + felder(['bauen.repo', 'bauen.testsite', 'bauen.stand']) : '') + (i >= 3 ? felder(['einsatz.liveurl', 'einsatz.vertretung', 'einsatz.review', 'einsatz.betrieb']) : '') + '</div>' +
      '<div class="kl-sh kl-sh--hair" style="margin-top:32px"><h3 class="kl-sh__title">Intranet</h3><span class="kl-meta" data-portalnow>' + (p.portalId && e.sichtbar ? 'Sichtbar als „' + e.status + '“' : 'Nicht sichtbar') + '</span></div>' +
      '<div class="kl-form">' + M.portal.map(function (f) { return self.field('portal.' + f.key, f, p.daten, ro); }).join('') + '</div>' +
      '<div class="kl-actions" style="margin-top:32px">' + (ro ? '' : '<button class="kl-btn" type="button" data-act="archive">' + (p.archiv ? 'Zurückholen' : 'Archivieren') + '</button>') + '<button class="kl-btn kl-btn--ghost" type="button" data-act="proj-export">' + I('download') + 'Projekt herunterladen</button></div>';
  };

  /* ---------------------------------------------------------------- Weiterarbeiten */
  App.prototype.merkzettel = function (key) { var b = this.s.bausteine.filter(function (x) { return x.key === key; })[0]; return (b && b.inhalt) || ''; };
  App.prototype.merke = async function (key, name, wert) { var b = this.s.bausteine.filter(function (x) { return x.key === key; })[0]; if (b) { b.inhalt = wert; b.etag = await this.store.update('bausteine', b, b.etag || '*'); } else if (wert) this.s.bausteine.push(await this.store.add('bausteine', {name: name, key: key, inhalt: wert, aktiv: false, version: 1, sort: 999, phasen: []})); };
  App.prototype.chatUrl = function () { var u = this.merkzettel('ki-link') || C.chatUrl || ''; return /^https:\/\//.test(u) ? u : ''; };
  App.prototype.basis = function () { return this.merkzettel('kontext-basis') || C.kontext.basis; };
  /* Kompakt: alles steckt im Prompt. Vollständig: Prompt plus Datei zum Hochladen. Gilt je Browser, denn es hängt am KI-Modell. */
  App.prototype.mitDatei = function () { return LS.get('paket', 'prompt') === 'datei'; };
  App.prototype.umfang = function () {
    var d = this.mitDatei(); function k(w, t, h) { return '<label><input type="radio" name="wb-umfang" value="' + w + '"' + ((w === 'datei') === d ? ' checked' : '') + '><span><b>' + t + '</b><small>' + h + '</small></span></label>'; }
    return '<fieldset class="wb-umfang"><legend>Was gibst du der KI?</legend>' + k('prompt', 'Nur den Prompt', 'Alles Wichtige steht drin. Klappt in jedem Chat.') + k('datei', 'Prompt und Datei', 'Ausführlicher. Die Datei lädst du im Chat hoch.') + '</fieldset>';
  };
  App.prototype.bib = function () { return WB.bibliothek(this.s.bausteine); };
  App.prototype.prompt = function (x) { return WB.prompt.build(this.sicht(), Object.assign({datei: this.mitDatei()}, x || {}), {entscheidungen: this.proj.ents || [], bib: this.bib(), basis: this.basis()}); };
  App.prototype.laeuft = function () { return !!this.proj.p.daten['projekt.session'] && !this.proj.weiter && this.sicht() === this.proj.p; };
  App.prototype.ab = function () { return M.phaseIndex(this.sicht().phase) >= 2; };
  /* Links Satz und Frage, rechts liest man den Prompt mit. Läuft eine Runde, steht links, was zu tun ist. */
  App.prototype.bau = function () {
    var r = this.prompt(); if (this.laeuft()) return this.unterwegs(r);
    return '<div class="wb-links" data-links>' + this.links(r) + '</div>' + this.blatt(r, true);
  };
  App.prototype.links = function (r) {
    var p = this.sicht(), k = this.proj.auf, can = this.can(), ab = this.ab(), d = p.daten;
    return (ab || !can ? '' : WB.satz.leiste(r.werte, k, !!d['projekt.kontext'])) + (k === 'kontext' ? '' : WB.satz.satz(p, r.werte, {auf: k, can: can, plus: ab || !k})) +
      (k === 'kontext' ? WB.satz.kontext({liste: WB.kontext(p, this.bib()), eigene: r.werte.achte, echo: this.proj.echo, text: this.proj.vor, zurueck: !ab, can: can}) : (ab || !k ? this.mit(r) : '') + (k && can ? WB.satz.frage(this.frage(k, r.werte)) : can ? this.bereit(r.werte) : ''));
  };
  /* Eine Zeile: welche Bausteine der Prompt mitbringt */
  App.prototype.mit = function (r) {
    if (!r.werte.was && !this.ab()) return '';
    var n = r.kontext.map(function (x) { return '<span' + (x.offen ? ' class="is-offen" title="' + esc(x.zeile) + '"' : '') + '>' + I(x.b.icon) + esc(x.b.name) + '</span>'; }).concat(r.werte.achte.map(function (x) { return '<span>' + I('pin') + esc(U.trunc(x.k, 40)) + '</span>'; }));
    return '<button class="wb-mit" type="button"' + (this.can() ? ' data-luecke="kontext"' : ' disabled') + '><b>Bausteine</b>' + n.join('') + (this.can() ? '<em>Ändern</em>' : '') + '</button>';
  };
  App.prototype.frage = function (k, w) {
    var p = this.sicht(), g = M.luecken[k], ab = this.ab(), i = M.fragen.indexOf(k), l = (this.proj.liste = WB.prompt.wahl(p, k, w)), voll = g.viele ? w[k].length : w[k];
    l.forEach(function (x) { x.an = !g.viele && !!voll && (x.k === w[k] || x.satz === w[k] || x.was === w[k]) && (!x.art || x.art === w.art); });
    return {key: k, liste: l, echo: this.proj.echo, text: this.proj.vor || '', hilfe: g.hilfe || '',
      frage: ab && g.frageAb ? g.frageAb : p.phase === 'erproben' && g.frageTest ? g.frageTest : g.frage, bsp: ab && g.bspAb ? g.bspAb : g.bsp || '',
zurueck: !ab && i > 0,
      weiter: ab ? (g.viele ? 'Fertig' : voll ? 'So lassen' : 'Überspringen') : k === 'was' && !voll ? '' : voll ? 'Weiter' : i >= 0 ? 'Überspringen' : 'Schließen'};
  };
  App.prototype.bereit = function (w) {
    var ab = this.ab(); if (!ab && !w.was) return '';
    return '<div class="wb-bereit">' + (this.proj.echo ? '<p class="wb-echo">' + I('check') + '<span>' + esc(this.proj.echo) + '</span></p>' : '') + '<h2>' + (ab ? 'Bereit.' : 'Fertig beschrieben.') + '</h2><p>' + (ab ? '' : 'Kopier jetzt den Prompt in deinen KI-Chat. Du bekommst einen kurzen Plan und einen ersten Prototyp. ') + 'Farbige Wörter kannst du antippen und ändern.</p></div>';
  };
  App.prototype.blatt = function (r, los) {
    return '<aside class="wb-rechts' + (this.ab() && !this.laeuft() ? ' is-tag' : '') + (this.proj.lesen ? ' is-offen' : '') + '" aria-label="Prompt"><button class="wb-rechts__kopf" type="button" data-act="lesen" aria-expanded="' + !!this.proj.lesen + '"><b>Dein Prompt</b>' + I('chevron-down') + '</button><div data-lesen aria-live="off">' + WB.satz.lesen(r, {}) + '</div><div data-los>' + (los ? this.los() : '') + '</div></aside>';
  };
  App.prototype.los = function () {
    if (!this.can()) return ''; var ab = this.ab(), w = WB.prompt.werte(this.sicht()); if (!ab && !w.was) return '';
    return this.umfang() + '<button class="kl-btn ' + (ab || !this.proj.auf ? 'kl-btn--primary ' : '') + 'wb-lg wb-kopieren" type="button" data-act="copy">' + I('copy') + (!ab && this.proj.auf ? 'Jetzt schon kopieren' : this.mitDatei() ? 'Kopieren und herunterladen' : this.chatUrl() ? 'Kopieren und Chat öffnen' : 'Prompt kopieren') + '</button>';
  };
  App.prototype.unterwegs = function (r) {
    var se = this.proj.p.daten['projekt.session'], can = this.can(), u = this.chatUrl(), plan = /Plan und Prototyp/.test(String(se.text || '').split('\n')[0]); if (se.teile) r = {teile: se.teile};
    var li = [(se.datei ? 'Füg den Prompt in deinen KI-Chat ein und lade dort die Datei <b>„' + esc(se.datei) + '“</b> hoch.' : 'Füg den Prompt in deinen KI-Chat ein.') + (u ? ' <a class="kl-link" href="' + esc(u) + '" target="_blank" rel="noopener">Chat öffnen</a>' : ''), plan ? 'Schau dir den Prototyp an und sag, was anders werden soll.' : 'Arbeite dort weiter, bis es passt.', 'Fertig für heute? Dann schreib <button class="wb-wort" type="button" data-act="abschluss-copy" title="Kopieren">Feierabend</button>', 'Kopier die Antwort und füg sie hier ein.'];
    return '<div class="wb-links"><div class="wb-leit"><h2>Weiter im KI-Chat</h2><p>' + esc(U.trunc(se.karte, 90)) + ' · seit ' + esc(F.when(se.seit).replace(/^H/, 'h').replace(/^G/, 'g')) + '</p></div>' +
      '<ol class="wb-tun">' + li.map(function (x) { return '<li><span>' + x + '</span></li>'; }).join('') + '</ol>' +
      (can ? '<button class="kl-btn kl-btn--primary wb-lg wb-holen" type="button" data-act="holen">' + I('inbox') + 'Ergebnis einfügen</button><div data-perr></div><div class="wb-slot" data-ablage' + (this.proj.vonHand ? '' : ' hidden') + '><textarea data-pastetext rows="1" aria-label="Antwort aus dem Chat einfügen" placeholder="Hier einfügen (Strg+V)"></textarea></div>' +
      '<div class="wb-klein-links"><button class="kl-link" type="button" data-act="nochmal">Prompt noch einmal kopieren</button><button class="kl-link" type="button" data-act="paket">' + (se.datei ? 'Datei noch einmal herunterladen' : 'Ausführliche Datei herunterladen') + '</button><button class="kl-link" type="button" data-act="weiterpacken">Prompt ändern</button><button class="kl-link" type="button" data-act="manual">Ergebnis selbst eintragen</button></div>' : '') + '</div>' + this.blatt(r, false);
  };
  /* Die nächste offene Frage; jede kommt nur einmal von selbst */
  App.prototype.naechste = function () {
    var p = this.sicht(), w = WB.prompt.werte(p), war = this.proj.war = this.proj.war || {};
    if (this.ab()) return p.phase === 'erproben' && !war.was && war.dazu ? 'was' : '';
    return M.fragen.filter(function (k) { return (k === 'kontext' ? !p.daten['projekt.kontext'] : !w[k]) && !war[k]; })[0] || '';
  };
  App.prototype.stelle = function (k, vor) { this.proj.auf = k; this.proj.vor = vor || ''; if (k) (this.proj.war = this.proj.war || {})[k] = true; };
  /* Eine Antwort aus dem Schreibfeld. Steht mehr darin als gefragt, füllt sie gleich mehrere Fragen. */
  App.prototype.antwort = function (k, t) {
    var p = this.sicht(), d = p.daten, g = M.luecken[k], self = this, w = WB.prompt.werte(p), extra = []; if (k === 'kontext') { this.dazu('achte', t); return true; }
    if (g.zahl) { t = M.zahl(t, g.zahl); if (!t) return false; }
    if (g.viele) { this.dazu(k, t); return true; }
    if (this.ab()) {
      if (k === 'was') { var fe = /^fehler\s*:?\s*/i, rep = WB.prompt.arten(p).filter(function (a) { return a.key === 'reparieren'; })[0]; if (rep && (fe.test(t) || /kaputt|geht nicht|klappt nicht|funktioniert nicht|falsch angezeigt|stürzt ab/i.test(t))) { t = t.replace(fe, '') || t; if (w.art !== rep.satz) this.setz('art', rep.satz); } else if (w.art !== WB.prompt.arten(p)[0].satz && p.phase !== 'erproben') this.setz('art', WB.prompt.arten(p)[0].satz); }
      this.setz(k, t); return true;
    }
    if (k === 'was') {
      t = t.replace(/^(ich|wir)\s+(möchten?|wollen|will|brauchen?|bräuchten?|hätten? gern[e]?)\s+/i, '').replace(/\s+für\s*$/i, ''); var m = t.match(/^([\s\S]{3,110}?)(?:[.!?\n]+\s*|\s+[–-]\s+)([\s\S]{3,})$/), rest = m ? m[2].trim() : ''; if (m) t = m[1].trim();
      if (t.length > 110) { rest = (t + ' ' + rest).trim(); t = t.slice(0, 80).replace(/\s+\S*$/, ''); }
      if (rest) { d['idee.idee'] = rest; this.queue(p, ['daten:idee.idee']); }
      d['klaeren.typ'] = M.typVon(t) || M.typVon(rest); this.queue(p, ['daten:klaeren.typ']);
      if (d['projekt.autotitel'] !== false && (d['projekt.autotitel'] || !p.titel)) { this.proj.p.titel = WB.titelAus(t); this.queue(p, ['titel']); var pt = this.host.querySelector('[data-ptitle]'); if (pt) pt.textContent = this.proj.p.titel; }
      t = t + '\u0001' + rest;
    }
    var ganz = t.replace('\u0001', '. '); t = t.split('\u0001')[0]; this.setz(k, t);
    [['leute', /(\d[\d.]*)\s*(leute|personen|mitarbeit|kolleg|ehrenamtliche|nutzer|teilnehm|menschen)/i], ['stunden', /(\d+(?:[.,]\d+)?)\s*(stunden?|std\.?|h)\b(?=[^.!?]{0,25}woche)/i]].forEach(function (x) { var f = ganz.match(x[1]); if (f && k !== x[0] && !w[x[0]]) { var z = M.zahl(f[1], M.luecken[x[0]].zahl); self.setz(x[0], z); extra.push(z); } });
    this.proj.extra = extra; return true;
  };
  /* Was die Werkbank aus der letzten Antwort mitgenommen hat */
  App.prototype.echoVon = function (vorher) {
    var neu = M.flags(this.proj.p.daten).filter(function (k) { return vorher.indexOf(k) < 0; }), t = []; if ((this.proj.extra || []).length) t.push('Notiert: ' + this.proj.extra.join(', ') + '.'); this.proj.extra = [];
    if (neu.length) t.push(M.merkmal(neu[0]).label + ': ' + M.merkmal(neu[0]).hilfe + (neu.length > 1 ? ' Auch dabei: ' + neu.slice(1).map(function (k) { return M.merkmal(k).kurz; }).join(', ') + '.' : '')); this.proj.echo = t.join(' ');
  };
  App.prototype.setz = function (k, t) {
    var p = this.sicht(), d = p.daten; t = String(t || '').trim().replace(/\.$/, '');
    if (!this.ab()) { d['klaeren.' + M.luecken[k].feld] = t; this.queue(p, ['daten:klaeren.' + M.luecken[k].feld]); return; }
    var w = WB.prompt.werte(p), s = Object.assign({}, d['projekt.satz'] || {}); if (s.schritt && s.schritt !== p.phase) s = {};
    if (k === 'art' && t !== w.art) { s = {art: t, was: ''}; if (this.proj.war) delete this.proj.war.was; }
    else { if (s.art == null) s.art = w.art; if (s.was == null) s.was = w.was; if (k === 'was' && t !== s.was) { var tr = WB.prompt.vorschlaege(p).filter(function (x) { return x.titel === t && x.fertig; })[0]; if (tr) s.klappt = tr.fertig; else if (WB.prompt.vorschlaege(p).some(function (x) { return x.titel === s.was; })) delete s.klappt; } s[k] = t; }
    s.schritt = p.phase; d['projekt.satz'] = s; this.queue(p, ['daten:projekt.satz']);
  };
  App.prototype.dazu = function (k, t, x) {
    var p = this.sicht(), d = p.daten; t = String(t || '').trim(); if (!t) return;
    if (k === 'achte') { d['projekt.achte'] = (d['projekt.achte'] || []).concat([t]); return this.queue(p, ['daten:projekt.achte']); }
    if (this.ab()) { d['projekt.notizen'] = (d['projekt.notizen'] || []).concat([{t: t, am: U.iso()}]); return this.queue(p, ['daten:projekt.notizen']); }
    d['idee.idee'] = ((d['idee.idee'] || '') + ' ' + t).trim(); this.queue(p, ['daten:idee.idee']);
  };
  App.prototype.bauBind = function () {
    var self = this, pr = this.proj, box = this.host.querySelector('[data-region="bau"]'), p = pr.p; if (!box || box._st) return; box._st = true;
    if (pr.frisch && !this.laeuft() && this.can()) { pr.war = {}; pr.echo = ''; if (this.erste && this.erste.id === p.id) { this.stelle('was'); this.antwort('was', this.erste.text); this.erste = null; this.mitlesen(''); this.echoVon([]); }
      this.stelle(this.ab() ? (this.sicht().phase === 'erproben' ? 'dazu' : 'was') : this.naechste()); this.region('bau'); }
    function dann(k, tu) {
      var vorher = M.flags(p.daten).slice(), kam = pr.kam; if (tu() === false) return false; self.mitlesen(''); self.echoVon(vorher);
      if (!M.luecken[k].viele) { pr.kam = ''; self.stelle(self.ab() ? '' : k === 'was' || M.fragen.indexOf(k) >= 0 && !kam ? self.naechste() : ''); } else self.stelle(k);
      /* Sobald über das „Was“ hinaus etwas feststeht, wird aus der Idee eine Beschreibung */
      if (p.phase === 'idee' && k !== 'was') { p.phase = 'klaeren'; self.queue(p, ['phase']); self.proj.schritt = ''; self.region('weg'); }
      self.flush(p); self.bauNeu(); self.region('lauf'); return true;
    }
    pr.feld = WB.satz.binden(box, {
      liste: function () { return pr.liste || []; },
      antwort: function (t) { var k = pr.auf; return dann(k, function () { return self.antwort(k, t); }); },
      nimm: function (x) { var k = pr.auf; dann(k, function () { if (M.luecken[k].viele) return self.dazu(k, x.k, x); if (x.art) { if (WB.prompt.werte(self.sicht()).art !== x.art) self.setz('art', x.art); return self.setz('was', x.was); } if (k === 'was' && self.ab() && x.von === 'KI') { var a = WB.prompt.arten(self.sicht()).filter(function (y) { return y.vorschlaege; })[0]; if (a && WB.prompt.werte(self.sicht()).art !== a.satz) self.setz('art', a.satz); } self.setz(k, x.k); }); },
      auf: function (k) { var w = WB.prompt.werte(self.sicht()), g = M.luecken[k]; pr.echo = ''; pr.kam = k; if (pr.auf === 'kontext') self.gesehen(); self.stelle(k, g.viele || g.nurWahl ? '' : g.zahl ? String(w[k] || '').split(' ')[0] : w[k]); self.bauNeu(); },
      weiter: function () { pr.echo = ''; if (pr.auf === 'kontext') self.gesehen(); var k = pr.kam && !(M.fragen.indexOf(pr.kam) >= 0 && pr.kam !== 'kontext' && !WB.prompt.werte(self.sicht())[pr.kam]) ? '' : self.naechste(); pr.kam = ''; self.stelle(k); self.bauNeu(); },
      zurueck: function () { var i = M.fragen.indexOf(pr.auf), k = M.fragen[Math.max(0, i - 1)], v = WB.prompt.werte(self.sicht())[k]; pr.echo = ''; pr.kam = ''; delete pr.war[pr.auf]; self.stelle(k, M.luecken[k].zahl ? String(v || '').split(' ')[0] : v); self.bauNeu(); },
      baustein: function (k, an) {
        var b = self.bib().filter(function (x) { return x.key === k; })[0], h = Object.assign({}, p.daten['projekt.kontext'] || {}); if (!b) return;
        if (b.merkmal) self.merkmal(b.merkmal, an); else h[k] = Object.assign({}, h[k], {an: an});
        p.daten['projekt.kontext'] = h; self.queue(p, ['daten:projekt.kontext']); self.stehen('[data-bst="' + k + '"]');
      },
      bwahl: function (k, w) {
        var x = WB.kontext(p, self.bib()).filter(function (y) { return y.b.key === k; })[0], h = Object.assign({}, p.daten['projekt.kontext'] || {}); if (!x) return;
        h[k] = Object.assign({}, h[k], {wahl: x.wahl.filter(function (y) { return y.w.key === w ? !y.an : y.an; }).map(function (y) { return y.w.key; })});
        p.daten['projekt.kontext'] = h; self.queue(p, ['daten:projekt.kontext']); self.stehen('[data-bwahl="' + k + '|' + w + '"]');
      },
      weg: function (k, i) {
        var x = WB.prompt.werte(self.sicht())[k][i], d = p.daten; if (!x) return; pr.echo = '';
        if (x.idee) { d['idee.idee'] = ''; self.queue(p, ['daten:idee.idee']); }
        else if (x.eigen) { d['projekt.achte'] = (d['projekt.achte'] || []).filter(function (t) { return t !== x.k; }); self.queue(p, ['daten:projekt.achte']); }
        else { d['projekt.notizen'] = d['projekt.notizen'].filter(function (n, j) { return j !== x.notiz; }); self.queue(p, ['daten:projekt.notizen']); }
        var f = self.host.querySelector('[data-schreib]'); pr.vor = f ? f.value : ''; self.bauNeu();
      },
      probe: function (x) { self.probe(x); }
    });
    setTimeout(function () { if (self.proj !== pr) return; if (pr.frisch0) pr.feld.cursor(); else pr.feld.hoch(); pr.frisch0 = false; }, 60); if (pr.frisch) pr.frisch0 = true;
  };
  /* Bausteine angesehen: Ab jetzt fragt die Leiste nicht mehr von selbst danach */
  App.prototype.gesehen = function () { var p = this.proj.p; if (!p.daten['projekt.kontext']) { p.daten['projekt.kontext'] = {}; this.queue(p, ['daten:projekt.kontext']); } };
  /* Neu zeichnen, ohne Schreibfeld und Fokus zu verlieren */
  App.prototype.stehen = function (sel) { var f = this.host.querySelector('[data-schreib]'); this.proj.vor = f ? f.value : ''; this.bauNeu(); var n = this.host.querySelector('[data-links] ' + sel); if (n) n.focus({preventScroll: true}); };
  App.prototype.bauNeu = function () {
    var h = this.host, box = h.querySelector('[data-links]'); if (!box || !this.proj || this.laeuft()) return; var r = this.prompt();
    box.innerHTML = this.links(r); h.querySelector('[data-lesen]').innerHTML = WB.satz.lesen(r, {});
    var lo = h.querySelector('[data-los]'), neu = this.los(), t = document.createElement('div'); t.innerHTML = neu; if (lo.innerHTML !== t.innerHTML) lo.innerHTML = neu;
    if (this.proj.feld) this.proj.feld.hoch();
  };
  /* Beim Schreiben und beim Überfahren einer Abkürzung sieht man rechts schon, was in den Prompt käme */
  App.prototype.probe = function (x) {
    var el = this.host.querySelector('[data-lesen]'), k = this.proj && this.proj.auf; if (!el || !this.proj || this.laeuft()) return;
    if (!x || !k) { el.innerHTML = WB.satz.lesen(this.prompt(), {}); return; }
    var v0 = this.sicht(), w = WB.prompt.werte(v0), g = M.luecken[k === 'kontext' ? (k = 'achte') : k], t = typeof x === 'string' ? x : x.satz || x.k; if (g.zahl) t = M.zahl(t, g.zahl);
    if (typeof x === 'object' && x.art) { w.art = x.art; w.was = x.was; w.klappt = (WB.prompt.art(v0, x.art) || {}).klappt || ''; } else if (g.viele) w[k] = w[k].concat([typeof x === 'string' ? {k: x, p: x} : x]); else w[k] = t;
    if (k === 'was' && this.ab()) { var tr = WB.prompt.vorschlaege(v0).filter(function (v) { return v.titel === t && v.fertig; })[0]; if (tr) w.klappt = tr.fertig; }
    el.innerHTML = WB.satz.lesen(this.prompt({werte: w}), {probe: k === 'achte' ? 'kontext' : k});
  };
  /* Besonderheit setzen oder als unzutreffend merken, damit sie nicht wieder von selbst kommt */
  App.prototype.merkmal = function (k, an) {
    var p = this.proj.p, d = p.daten, f = M.flags(d).filter(function (x) { return x !== k; }), nein = (d['projekt.nein'] || []).filter(function (x) { return x !== k; });
    d['klaeren.besonderheiten'] = an ? f.concat([k]) : f; d['projekt.nein'] = an ? nein : nein.concat([k]); this.queue(p, ['daten:klaeren.besonderheiten', 'daten:projekt.nein']); this.region('lauf');
  };
  /* Beim Schreiben mitlesen: „per Mail schicken“ legt den Baustein „Nachrichten“ dazu */
  App.prototype.mitlesen = function (t) {
    var p = this.sicht(), d = p.daten, w = WB.prompt.werte(p), nein = d['projekt.nein'] || [], alt = M.flags(d), von = this.proj.erkannt || [];
    var ganz = [t, this.ab() ? '' : ['was', 'wer', 'ablauf', 'womit', 'zuerst', 'klappt'].map(function (k) { return (w[k] || '') + ' ' + WB.prompt.lang(k, w[k], p, w); }).join(' ') + ' ' + (d['idee.idee'] || '')].join(' ');
    var neu = M.erkenne(ganz).filter(function (k) { return nein.indexOf(k) < 0; }), basis = alt.filter(function (k) { return von.indexOf(k) < 0 || neu.indexOf(k) >= 0; }), plus = neu.filter(function (k) { return basis.indexOf(k) < 0; });
    this.proj.erkannt = von.filter(function (k) { return neu.indexOf(k) >= 0; }).concat(plus); var jetzt = basis.concat(plus);
    if (jetzt.slice().sort().join() !== alt.slice().sort().join()) { d['klaeren.besonderheiten'] = jetzt; this.queue(p, ['daten:klaeren.besonderheiten']); }
  };

  /* ---------------------------------------------------------------- Speichern */
  App.prototype.queue = function (p, keys) {
    var self = this; if (this.proj && this.proj.p.id === p.id) p = this.proj.p; keys.forEach(function (k) { if (self.pending.indexOf(k) < 0) self.pending.push(k); });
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
      if (saved !== p) { Object.assign(p, saved); K.toast('Jemand anderes hat auch etwas geändert. Beides ist gespeichert.', {type: 'ok'}); }
      if ((p.portalId || p.daten['portal.sichtbar']) && keys.some(function (k) { return /^(phase|titel|kurz|verantwortlich|archiv|daten:(portal|projekt\.bild|einsatz|gate|klaeren\.fuerwen))/.test(k); })) {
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
    el.innerHTML = {tabs: this.tabs, main: this.main, bau: this.bau, weg: this.weg, objekt: this.objekt, neues: this.neues, lauf: this.lauf}[name].call(this); K.init(el);
  };

  App.prototype.onField = function (el) {
    if (!this.proj || !this.can()) return;
    var p = this.proj.p, d = p.daten;
    if (el.hasAttribute('data-gate-item')) {
      var g = el.getAttribute('data-gate-item'), o = Object.assign({}, d['gate.' + g] || {}); o[el.getAttribute('data-item')] = el.checked; d['gate.' + g] = o;
      this.queue(p, ['daten:gate.' + g]); this.region('lauf'); var fo = this.host.querySelector('[data-gate-item="' + g + '"][data-item="' + el.getAttribute('data-item') + '"]'); if (fo) fo.focus({preventScroll: true});
      return this.bauNeu();
    }
    var path = el.getAttribute('data-f'), f = M.field(path); if (!f) return;
    if (f.type === 'multi') { var a = (d[path] || []).slice(), k = el.getAttribute('data-opt'); a = el.checked ? a.concat([k]) : a.filter(function (x) { return x !== k; }); d[path] = a; }
    else if (f.type === 'bool') d[path] = el.checked;
    else d[path] = 'value' in el ? el.value : el.innerText.replace(/\n$/, '').trim();
    this.queue(p, ['daten:' + path]);
    if (/^klaeren\./.test(path)) this.region('lauf');
    this.bauNeu();
  };
  App.prototype.onProp = function (el) {
    if (!this.proj || !this.can()) return;
    var p = this.proj.p, k = el.getAttribute('data-p'); p[k] = el.value.replace(/^v/i, '');
    if (k === 'titel') { var t = this.host.querySelector('[data-ptitle]'); if (t) t.textContent = el.value; }
    if (k === 'titel') { p.daten['projekt.autotitel'] = false; this.queue(p, ['daten:projekt.autotitel']); }
    this.region('objekt'); this.queue(p, [k]); this.bauNeu();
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
  /* Bilanz: erst Menschen, dann Stunden, dann entscheiden */
  App.prototype.messen = function (wert) {
    var p = this.proj.p, d = p.daten, q = this.proj.mess, f = !q.leuteDa ? 'leute' : 'stunden'; q[f] = wert; q[f + 'Da'] = true;
    if (f === 'stunden' && (q.leute != null || q.stunden != null)) { d['einsatz.messung'] = (d['einsatz.messung'] || []).concat([{am: U.iso(), leute: q.leute, stunden: q.stunden}]); this.queue(p, ['daten:einsatz.messung']); this.bauNeu(); }
    this.region('lauf'); var i = this.host.querySelector('#wb-mess-f input'); if (i) i.focus({preventScroll: true});
  };
  App.prototype.dlgNew = function () {
    var g = M.luecken.was; this.dialog('wb-new', '<dialog class="kl-dialog" id="wb-new" aria-labelledby="wb-new-t">' + head('wb-new', g.frage) +
      '<div class="kl-dialog__body"><form class="wb-chat" method="dialog" id="wb-new-f"><textarea name="text" rows="2" required aria-labelledby="wb-new-t" placeholder="' + esc(g.bsp) + '"></textarea><button type="submit" aria-label="Los geht’s" title="Los geht’s">' + I('send') + '</button></form>' +
      '<div class="wb-anfaenge">' + M.typen.filter(function (t) { return t.name; }).map(function (t) { return '<button type="button" data-anfang="' + esc(t.satz) + ' für ">' + esc(t.name) + '</button>'; }).join('') + '</div></div></dialog>');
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
      (can ? '<div class="kl-dialog__foot"><button class="kl-btn" type="button" data-act="idea-park" data-id="' + i.id + '">Später</button><button class="kl-btn kl-btn--primary" type="button" data-act="idea-take" data-id="' + i.id + '">Übernehmen</button></div>' : '') + '</dialog>');
    if (can && i.status === 'Neu') { i.status = 'Gesichtet'; this.store.update('ideen', i, '*').catch(function () {}); }
  };
  App.prototype.dlgPrompt = function () {
    var r = this.prompt();
    this.dialog('wb-prompt', '<dialog class="kl-dialog kl-dialog--wide" id="wb-prompt" aria-labelledby="wb-prompt-t">' + head('wb-prompt', 'Prompt', esc(this.proj.p.titel)) +
      '<div class="kl-dialog__body"><textarea class="wb-prompt" readonly aria-label="Prompt" data-prompttext>' + esc(r.text) + '</textarea></div>' +
      '<div class="kl-dialog__foot"><span class="kl-meta">' + F.num(r.chars) + ' Zeichen</span><button class="kl-btn kl-btn--primary" type="button" data-act="copy">' + I('copy') + 'Kopieren</button></div></dialog>');
  };
  App.prototype.dlgManual = function () {
    var p = this.proj.p;
    this.dialog('wb-paste', '<dialog class="kl-dialog" id="wb-paste" aria-labelledby="wb-paste-t">' + head('wb-paste', 'Was ist passiert?', esc(p.titel)) +
      '<form class="kl-dialog__body kl-form" id="wb-man-f" method="dialog"><label class="kl-field"><span class="kl-field__label">Was ist neu?</span><textarea class="kl-textarea" name="stand" rows="3" required></textarea></label>' +
      '<label class="kl-field"><span class="kl-field__label">Was kommt als Nächstes?</span><input class="kl-input" name="naechstes"></label>' +
      '<label class="kl-field"><span class="kl-field__label">Version</span><input class="kl-input" name="version" value="' + esc(p.version) + '" style="max-width:160px"></label></form>' +
      '<div class="kl-dialog__foot"><button class="kl-btn" type="button" data-kl-close>Abbrechen</button><button class="kl-btn kl-btn--primary" type="submit" form="wb-man-f">Festhalten</button></div></dialog>');
  };
  /* Liest das Ergebnis und übernimmt es gleich. still = nichts melden, wenn nichts Passendes da ist */
  App.prototype.checkPaste = async function (text, still) {
    var el = this.host.querySelector('[data-pastetext]'), p = this.proj.p, r, n = function (x) { return String(x || '').toLowerCase().replace(/[^a-z0-9äöüß]/g, ''); };
    try { r = WB.harvest.read(text != null ? text : el.value, p); if (!r.stand && !r.felder.length && !r.weiter.length) throw new Error('Das Ergebnis ist noch leer.'); }
    catch (e) {
      if (still) return false;
      if (!this.laeuft()) return K.toast(e.message, {type: 'crit'});
      var pe = this.host.querySelector('[data-perr]'); if (pe) pe.innerHTML = '<p class="wb-perr">' + I('error') + '<span>' + esc(e.message) + ' Schreib im Chat noch einmal <button class="wb-wort" type="button" data-act="abschluss-copy">Feierabend</button> und kopier die ganze Antwort.</span></p>'; return false;
    }
    var fremd = r.projekt && n(r.projekt) !== n(p.titel);
    if (still && (fremd || !r.projekt)) return false;
    if (fremd && !(await this.confirm({title: 'Richtiges Projekt?', text: 'Das Ergebnis gehört zu „' + r.projekt + '“, offen ist „' + p.titel + '“.', ok: 'Trotzdem übernehmen'}))) return false;
    await this.apply(r); return true;
  };
  /* Ein Klick: Zwischenablage lesen. Geht das nicht, erscheint das Feld zum Einfügen */
  App.prototype.holen = async function () {
    var t = null; try { t = await navigator.clipboard.readText(); } catch (e) { /* nicht erlaubt */ }
    if (t != null) return this.checkPaste(t);
    this.proj.vonHand = true; var sl = this.host.querySelector('.wb-slot'); if (sl) { sl.hidden = false; sl.querySelector('textarea').focus(); }
  };
  /* Zurück aus dem Chat: Ist das Lesen der Zwischenablage schon erlaubt, liegt das Ergebnis gleich da. Alles andere darin wird ignoriert. */
  App.prototype.suche = async function () {
    if (this.view !== 'projekt' || !this.proj || !this.can() || !this.laeuft() || !document.hasFocus() || this.sucht) return;
    this.sucht = true;
    try { var ok = await navigator.permissions.query({name: 'clipboard-read'}); if (ok.state === 'granted') { var t = await navigator.clipboard.readText(); if (/```+\s*werkbank/i.test(t) && this.proj && this.laeuft()) await this.checkPaste(t, true); } } catch (e) { /* dann eben per Klick */ }
    this.sucht = false;
  };
  App.prototype.apply = async function (r, btn) {
    var p = this.proj.p, pr = this.proj, d = p.daten, keys = this.pending.slice(), labels = [], self = this; this.pending = []; clearTimeout(this.saveT);
    var vorher = {daten: JSON.stringify(d), version: p.version, phase: p.phase, titel: p.titel, kurz: p.kurz, neu: []}, meint = {}, zeilen = [];
    if (btn) { btn.classList.add('is-busy'); btn.disabled = true; }
    function setz(k, v) { d[k] = v; keys.push('daten:' + k); }
    if (r.stand && M.phaseIndex(p.phase) >= 2) setz('bauen.stand', r.stand);
    var wt = r.weiter || (r.naechstes ? [{titel: r.naechstes, fertig: ''}] : []);
    if (wt.length || M.phaseIndex(p.phase) >= 2) { setz('bauen.weiter', wt); setz('bauen.naechstes', wt.length ? wt[0].titel : ''); }
    if (r.projektdatei) setz('projekt.datei', true);
    if (r.repo && !d['bauen.repo']) setz('bauen.repo', r.repo);
    if ((r.notizen || []).length) { setz('projekt.notizen', (d['projekt.notizen'] || []).filter(function (n) { return r.notizen.indexOf(n.t) < 0; })); zeilen.push('Erledigt: ' + r.notizen.join(', ')); }
    pr.schritt = ''; if (d['projekt.session']) setz('projekt.session', null);
    if (d['projekt.satz']) setz('projekt.satz', null);
    if (r.version && !/^0?\.?0$/.test(r.version)) { p.version = r.version; keys.push('version'); }
    (r.felder || []).forEach(function (f) { setz(f.key, f.neu); labels.push((M.steckbrief.filter(function (x) { return 'klaeren.' + x.key === f.key; })[0] || f).label); });
    if (labels.length) { zeilen.push('Beschreibung ergänzt: ' + labels.join(', ')); }
    if (d['projekt.autotitel'] && r.titel) { p.titel = r.titel; keys.push('titel'); setz('projekt.autotitel', false); }
    if (r.kurz && (!p.kurz || vorher.daten.indexOf('"projekt.autotitel":true') >= 0)) { p.kurz = r.kurz; keys.push('kurz'); }
    var mk = (r.merkmale || []).filter(function (k) { return M.flags(d).indexOf(k) < 0 && (d['projekt.nein'] || []).indexOf(k) < 0; }); if (mk.length) { setz('klaeren.besonderheiten', M.flags(d).concat(mk)); zeilen.push('Neu dabei: ' + mk.map(function (k) { return M.merkmal(k).kurz; }).join(', ')); }
    /* Was nur Menschen wissen, setzt kein KI-Modell */
    (r.erledigt || []).forEach(function (x) { if (x.mensch) { meint[x.key] = true; return; } setz('gate.' + x.gate, Object.assign({}, d['gate.' + x.gate] || {}, (function () { var o = {}; o[x.key] = true; return o; })())); });
    var fertig = M.phaseIndex(p.phase) < 2 && labels.length && !WB.missing(p).length; if (fertig) { p.phase = 'bauen'; keys.push('phase'); }
    try {
      await this.chain;
      if (keys.length && !(await this.persist(p, keys))) throw new Error('Speichern fehlgeschlagen.');
      for (var i = 0; i < (r.decisions || []).length; i++) { var e = await this.store.add('entscheidungen', {projektId: p.id, phase: p.phase, titel: r.decisions[i].titel, begruendung: r.decisions[i].grund, quelle: 'Session'}); e.autor = e.autor || this.info.user.name; (pr.ents = pr.ents || []).push(e); vorher.neu.push(['entscheidungen', e.id]); zeilen.push('Entschieden: ' + e.titel); }
      var s = await this.store.add('sessions', {projektId: p.id, phase: vorher.phase, typ: p.version || '', zusammenfassung: r.stand || (labels.length ? 'Beschreibung ergänzt.' : 'Runde'), naechstes: wt.length ? wt[0].titel : '', aenderungen: [r.geprueft ? 'Geprüft: ' + r.geprueft : '', labels.join(', ')].filter(Boolean).join(' · '), roh: r.raw || ''});
      s.autor = s.autor || this.info.user.name; (pr.sess = pr.sess || []).push(s); this.s.sessions.push(s); vorher.neu.push(['sessions', s.id]);
      var dl = document.getElementById('wb-paste'); if (dl) dl.close();
      if (r.geprueft) zeilen.unshift('Geprüft: ' + r.geprueft); if ((r.warnings || []).length) zeilen.push(r.warnings.join(' '));
      this.proj = {p: p, tab: 'verlauf', ents: pr.ents, sess: pr.sess, frisch: true, meint: meint, vorher: vorher, neues: {version: vorher.version !== p.version ? p.version : '', titel: fertig ? 'Die Beschreibung steht. Jetzt wird gebaut.' : r.stand || 'Übernommen.', zeilen: zeilen}};
      this.render(); this.proj.frisch = false; W.scrollTo({top: 0, behavior: 'smooth'});
    } catch (e) { if (btn) { btn.classList.remove('is-busy'); btn.disabled = false; } this.err(e, 'Nicht übernommen.'); }
  };
  App.prototype.zurueck = async function () {
    var v = this.proj.vorher, p = this.proj.p, self = this; if (!v) return; this.proj.vorher = null; clearTimeout(this.saveT); this.pending = []; await this.chain;
    var alt = JSON.parse(v.daten), keys = Object.keys(Object.assign({}, p.daten, alt)).map(function (k) { return 'daten:' + k; });
    Object.keys(p.daten).forEach(function (k) { delete p.daten[k]; }); Object.assign(p.daten, alt); ['version', 'phase', 'titel', 'kurz'].forEach(function (k) { p[k] = v[k]; keys.push(k); });
    if (!(await this.persist(p, keys))) return;
    for (var i = 0; i < v.neu.length; i++) await this.store.remove(v.neu[i][0], v.neu[i][1]);
    var weg = function (l, k) { return (l || []).filter(function (x) { return !v.neu.some(function (n) { return n[0] === k && n[1] === x.id; }); }); };
    this.proj.ents = weg(this.proj.ents, 'entscheidungen'); this.proj.sess = weg(this.proj.sess, 'sessions'); this.s.sessions = weg(this.s.sessions, 'sessions');
    this.proj.neues = null; this.proj.meint = {}; this.proj.war = {}; this.proj.frisch = true; this.render(); this.proj.frisch = false; K.toast('Rückgängig gemacht.', {type: 'ok'});
  };

  /* ================================================================ Bausteine */
  App.prototype.vBausteine = function () {
    var can = this.can(), l = this.bib().map(function (b) { return {b: b, an: !!b.aktiv, wahl: (b.wahl || []).map(function (w) { return {w: w, an: !!w.an}; })}; });
    return '<div class="wb-bib"><div class="wb-leit"><h2>Darauf soll die KI achten</h2><p>Was angehakt ist, gilt für alle Projekte. Im einzelnen Projekt kannst du es ändern.</p></div>' + WB.satz.bausteine(l, {bib: true, can: can}) +
      '<div class="wb-bib__fuss">' + (can ? '<button class="kl-btn" type="button" data-act="b-new">' + I('plus') + 'Eigener Baustein</button>' : '') + '<button class="kl-btn kl-btn--ghost" type="button" data-act="paket">' + I('download') + 'Alles herunterladen</button></div>' +
      (can ? '<div class="kl-sh kl-sh--rule"><h2 class="kl-sh__title">Links</h2></div><form class="kl-form wb-bib__form" id="wb-link-f"><label class="kl-field"><span class="kl-field__label">Ordner mit den Dateien zum Nachlesen</span><input class="kl-input" type="url" name="basis" value="' + esc(this.basis()) + '"><span class="kl-field__hint">Auf diesen Ordner verweist der Prompt.</span></label>' +
        '<label class="kl-field"><span class="kl-field__label">Dein KI-Chat</span><input class="kl-input" type="url" name="url" placeholder="https://…" value="' + esc(this.chatUrl()) + '"><span class="kl-field__hint">Öffnet sich, sobald du einen Prompt kopierst.</span></label><div class="kl-actions"><button class="kl-btn" type="submit">Speichern</button></div></form>' : '') + '</div>';
  };
  /* Alle gewählten Dateien in einer, für Modelle ohne Internetzugriff */
  App.prototype.paket = async function (el, dazu) {
    var l = (this.proj ? this.prompt().kontext.map(function (x) { return x.b; }) : this.bib()).filter(function (b) { return b.datei; }), wurzel = (W.WERKBANK_BASE || '') + '../', d = l.map(function (b) { return ['kontext/' + b.datei, b.titel || b.name]; });
    if (l.some(function (b) { return b.key === 'design'; })) d.push(['klar/2.0/doku/grundlagen.md', 'Klar: Grundlagen'], ['klar/2.0/doku/muster.md', 'Klar: App-Muster'], ['klar/2.0/doku/komponenten.md', 'Klar: alle Komponenten'], ['klar/2.0/klar.css', 'Klar: vollständiges CSS'], ['klar/2.0/klar.js', 'Klar: vollständiges JavaScript']);
    if (l.some(function (b) { return b.vorlage; })) ['start.html', 'index.html', 'app.js', 'daten.js', 'app.css'].forEach(function (n) { d.push(['kontext/vorlage/' + n, 'Startvorlage: ' + n]); });
    if (el) el.classList.add('is-busy');
    try {
      var t = await Promise.all(d.map(async function (x) { var r = await fetch(wurzel + x[0]); if (!r.ok) throw new Error('Die Datei ' + x[0] + ' fehlt.'); var s = await r.text(), art = (x[0].match(/\.(html|js|css)$/) || [])[1]; return '<!-- ' + x[0] + ' -->\n' + (art ? '# ' + x[1] + '\n\n```' + art + '\n' + s.trim() + '\n```' : s.trim()); }));
      U.download(WB.prompt.dateiname(this.proj && this.proj.p.titel), '# Kontext\n\nDiese Datei gehört zum Prompt aus der Werkbank. Vor jedem Abschnitt steht sein Pfad:\n\n' + d.map(function (x) { return '- ' + x[0] + ' (' + x[1] + ')'; }).join('\n') + '\n\nFür den ersten Prototyp genügt der Klar-Kern aus kontext/vorlage/start.html. Weitere Komponenten kommen aus klar.css und komponenten.md. Die übrigen Vorlagen und klar.js sind für die spätere App auf SharePoint.\n\n---\n\n' + t.join('\n\n---\n\n') + '\n', 'text/markdown');
      K.toast(dazu ? 'Prompt kopiert und Datei heruntergeladen. Beides gehört in den Chat.' : 'Datei heruntergeladen. Du kannst sie im Chat hochladen.', {type: 'ok'});
    } catch (e) { this.err(e, 'Nicht geladen.'); }
    if (el) el.classList.remove('is-busy');
  };
  App.prototype.dlgBaustein = function (key) {
    var b = key ? this.bib().filter(function (x) { return x.key === key; })[0] : {key: '', name: '', kurz: '', inhalt: [], link: '', gruppe: 'eigen', aktiv: true}; if (!b) return; this.editingB = b;
    var eigen = b.gruppe === 'eigen', can = this.can() && !this.proj, dis = can ? '' : ' disabled', u = b.datei ? WB.basis({basis: this.basis()}) + 'kontext/' + b.datei : b.link;
    this.dialog('wb-bst', '<dialog class="kl-dialog kl-dialog--wide" id="wb-bst" aria-labelledby="wb-bst-t">' + head('wb-bst', b.name ? esc(b.titel || b.name) : 'Eigener Baustein', esc(b.kurz || '')) +
      (can ? '<form class="kl-dialog__body kl-form" method="dialog" id="wb-bst-f">' + (eigen ? '<label class="kl-field"><span class="kl-field__label">Name</span><input class="kl-input" name="name" required maxlength="60" value="' + esc(b.name) + '"></label><label class="kl-field"><span class="kl-field__label">Wann braucht man ihn?</span><input class="kl-input" name="kurz" maxlength="120" value="' + esc(b.kurz) + '"></label>' : '') +
        '<label class="kl-field"><span class="kl-field__label">Das steht im Prompt</span><textarea class="kl-textarea" name="inhalt" rows="8" required>' + esc(b.inhalt.join('\n')) + '</textarea><span class="kl-field__hint">Eine Vorgabe pro Zeile, am besten nicht mehr als fünf.</span></label>' +
        (eigen ? '<label class="kl-field"><span class="kl-field__label">Link zu einer Datei <span class="kl-opt">(optional)</span></span><input class="kl-input" type="url" name="link" value="' + esc(b.link || '') + '" placeholder="https://…"></label>' : '') + '</form>'
        : '<div class="kl-dialog__body wb-bst__lesen"><ul>' + b.inhalt.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' + (b.wahl ? '<dl>' + b.wahl.map(function (w) { return '<dt>' + esc(w.name) + '</dt><dd>' + esc(w.satz) + '</dd>'; }).join('') + '</dl>' : '') + '</div>') +
      '<div class="kl-dialog__foot">' + (u ? '<a class="kl-link" style="margin-right:auto" href="' + esc(u) + '" target="_blank" rel="noopener">Datei öffnen</a>' : '') + (can && b.eintrag ? '<button class="kl-btn' + (eigen ? ' kl-btn--danger' : '') + '" type="button" data-act="b-del">' + (eigen ? 'Löschen' : 'Zurücksetzen') + '</button>' : '') + '<button class="kl-btn" type="button" data-kl-close>' + (can ? 'Abbrechen' : 'Schließen') + '</button>' + (can ? '<button class="kl-btn kl-btn--primary" type="submit" form="wb-bst-f">Speichern</button>' : '') + '</div></dialog>');
  };
  /* Eigene Fassung eines Bausteins speichern */
  App.prototype.bstSichern = async function (b, neu) {
    var x = {name: neu.name || b.name, key: b.gruppe === 'eigen' ? b.key || 'eigen-' + Date.now() : 'kontext-' + b.key, kategorie: neu.kurz != null ? neu.kurz : b.gruppe === 'eigen' ? b.kurz : '', bedingung: neu.link != null ? neu.link : b.link || '', inhalt: neu.inhalt != null ? neu.inhalt : b.inhalt.join('\n'), aktiv: neu.aktiv != null ? neu.aktiv : !!b.aktiv, phasen: [], version: (b.eintrag ? b.eintrag.version || 1 : 0) + 1, sort: 100};
    if (b.eintrag) { x.id = b.eintrag.id; x.etag = await this.store.update('bausteine', x, b.eintrag.etag || '*'); Object.assign(b.eintrag, x); } else this.s.bausteine.push(await this.store.add('bausteine', x));
  };

  /* ================================================================ So arbeiten wir */
  App.prototype.vHow = function () {
    var demo = {id: 0, titel: 'Raumbuchung', phase: 'klaeren', daten: {'klaeren.typ': 'buchung', 'klaeren.bedarfe': 'eine Buchung für Besprechungsräume', 'klaeren.fuerwen': 'mein Team', 'klaeren.leute': '20 Menschen', 'klaeren.ablauf': 'sehen, was frei ist, und buchen', 'klaeren.womit': 'Räume und Buchungen', 'klaeren.zuerst': 'einen Wochenkalender', 'klaeren.stunden': '4 Stunden', 'klaeren.besonderheiten': ['mobil']}}, r = WB.prompt.build(demo, {}, {bib: this.bib(), basis: this.basis()});
    return '<div class="wb-ablauf"><div class="wb-leit"><h2>So entsteht eine App</h2><p>Du beantwortest ein paar Fragen. Daraus wird ein Prompt für deinen KI-Chat.</p></div><div class="wb-bau wb-bau--zeig"><div class="wb-links">' + WB.satz.satz(demo, r.werte, {can: false}) + '</div><aside class="wb-rechts is-offen"><div class="wb-rechts__kopf"><b>Der Prompt</b></div>' + WB.satz.lesen(r, {}) + '</aside></div>' +
      '<div class="wb-leit"><h2>So läuft eine Runde</h2></div><ol class="wb-drei">' + [['copy', 'Kopieren', 'Kopier den Prompt und füg ihn in deinen KI-Chat ein.'], ['hammer', 'Bauen', 'Die KI baut einen Prototyp. Du sagst, was anders werden soll.'], ['inbox', 'Eintragen', 'Zum Schluss schreibst du „Feierabend“ und fügst die Antwort hier ein.']].map(function (x) { return '<li>' + I(x[0]) + '<div><h3>' + x[1] + '</h3><p>' + x[2] + '</p></div></li>'; }).join('') + '</ol>' +
      '<div class="wb-leit"><h2>Die fünf Schritte</h2></div><ol class="wb-fuenf">' + M.phases.map(function (ph) { return '<li><h3>' + esc(ph.label) + '</h3><p>' + esc(ph.kurz) + '</p></li>'; }).join('') + '</ol>' +
      '<div class="wb-leit"><h2>Runden ' + new Date().getFullYear() + '</h2></div><div class="wb-monate"><div data-months></div></div></div>';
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
    var h = '<div class="kl-panehead"><div><h2 class="kl-h2">Einrichtung</h2><p class="kl-intro">Legt fehlende Listen, Spalten und Indizes an. Was schon da ist, bleibt unverändert.</p></div>';
    if (!this.sp) return h + '</div><div class="kl-notice">' + I('info') + '<span class="kl-notice__title">In der Vorschau gibt es keine Listen.</span><span class="kl-notice__text">Auf SharePoint siehst du hier, was noch fehlt, und kannst es mit einem Klick anlegen.</span></div>';
    if (this.paneErr) return h + '</div><div class="kl-notice kl-notice--crit">' + I('error') + '<span class="kl-notice__title">' + esc(this.paneErr.message) + '</span></div><pre class="kl-log">' + esc(this.paneErr.detail || '') + '</pre>';
    if (!this.setupRows) return h + '</div><div class="kl-loading"><span class="kl-spinner"></span>Listen werden geprüft …</div>';
    var rows = this.setupRows, todo = rows.filter(function (r) { return !r.exists || r.missing.length || r.unindexed.length; }).length;
    var n = todo;
    h += '<button class="kl-btn kl-btn--primary" type="button" data-act="setup"' + (n ? '' : ' disabled') + '>Alles einrichten' + (n ? ' (' + n + ')' : '') + '</button></div>';
    rows.forEach(function (r) {
      var need = !r.exists || r.missing.length || r.unindexed.length;
      h += '<div class="kl-group"><h3>„' + esc(r.title) + '“</h3><ul class="kl-checks">' + chk(!need, r.exists ? F.plural(r.count, 'Eintrag', 'Einträge') : 'Fehlt',
        need ? esc([!r.exists ? 'Liste' : '', r.missing.length ? r.missing.length + ' Spalten' : '', r.unindexed.length ? 'Indizes' : ''].filter(Boolean).join(', ')) + ' anlegen' : 'Vollständig') + '</ul></div>';
    });
    h += this.logHtml();
    if (this.demoReason === 'eingerichtet' && !n) h += '<div class="kl-notice kl-notice--ok">' + I('success') + '<span class="kl-notice__title">Fertig eingerichtet.</span><button class="kl-btn kl-btn--primary kl-btn--sm kl-notice__act" type="button" onclick="location.reload()">Neu laden</button></div>';
    return h;
  };
  App.prototype.runSetup = async function (btn) {
    var self = this, log = function (l) { self.log(l); };
    btn.classList.add('is-busy'); btn.disabled = true;
    try {
      for (var i = 0; i < this.setupRows.length; i++) { var r = this.setupRows[i]; if (!r.exists || r.missing.length || r.unindexed.length) await WB.setup.ensure(this.sp, r, log); }
      log('Fertig.');
      this.setupRows = await WB.setup.check(this.sp);
    } catch (e) { log('Fehler: ' + e.message + (e.detail ? '\n' + e.detail : '')); this.err(e, 'Einrichtung abgebrochen.'); }
    this.redrawPane();
  };
  App.prototype.pShare = function () {
    var h = '<div class="kl-panehead"><div><h2 class="kl-h2">Freigaben</h2><p class="kl-intro">Damit alle die Projekte-Seite sehen und Ideen einreichen können. Alles andere sieht nur die Abteilung.</p></div></div>';
    var manual = '<ol class="kl-steps" style="margin-top:16px"><li><h3>' + esc(C.lists.portfolio) + '</h3><p>Beende die Vererbung und gib „Jeder außer externen Benutzern“ das Recht „Lesen“.</p></li><li><h3>' + esc(C.lists.ideen) + '</h3><p>Beende die Vererbung und gib „Jeder außer externen Benutzern“ das Recht „Mitwirken“. Stell in den erweiterten Einstellungen ein, dass alle nur eigene Elemente sehen.</p></li><li><h3>Websiteobjekte</h3><p>Alle brauchen Leserechte für die Ordner „werkbank“, „klar“ und „kontext“.</p></li></ol>';
    if (!this.sp) return h + '<div class="kl-notice">' + I('info') + '<span class="kl-notice__title">In der Vorschau nicht verfügbar.</span><span class="kl-notice__text">Auf SharePoint geht das mit einem Klick. Von Hand geht es so:</span></div>' + manual;
    if (!this.shareRows) return h + '<div class="kl-loading"><span class="kl-spinner"></span>Freigaben werden geprüft …</div>';
    return h + '<ul class="kl-checks">' + this.shareRows.map(function (r) {
      if (r.err) return chk(false, esc(r.t.label), esc(r.err.code === 'fehlt' ? 'Liste fehlt, erst einrichten' : r.err.message));
      var ok = r.st.everyone && (!r.t.own || r.st.own);
      return chk(ok, esc(r.t.label), ok ? 'Freigegeben' : 'Noch nicht', ok ? '' : '<button class="kl-btn kl-btn--sm" type="button" data-act="share" data-key="' + r.t.key + '">Freigeben</button>');
    }).join('') + '</ul>' + this.logHtml() + '<div class="kl-sh kl-sh--hair" style="margin-top:32px"><h3 class="kl-sh__title">Von Hand</h3></div>' + manual;
  };
  App.prototype.pEmbed = function () {
    return '<div class="kl-panehead"><div><h2 class="kl-h2">Einbinden</h2><p class="kl-intro">So kommen die beiden Seiten nach SharePoint.</p></div></div><ol class="kl-steps">' +
      '<li><h3>Dateien hochladen</h3><p>Lade die Ordner <b>werkbank</b>, <b>klar</b> und <b>kontext</b> in die Websiteobjekte dieser Website hoch.</p></li>' +
      '<li><h3>Werkbank-Seite</h3><p>Füg diesen Code in ein Code-Editor-Webpart ein, am besten in voller Breite:</p><code class="kl-code" data-snip="a">' + esc(WB.snippet('werkbank')) + '</code><button class="kl-btn kl-btn--sm" type="button" data-act="snip" data-snip="a" style="margin-top:8px">Kopieren</button></li>' +
      '<li><h3>Projekte-Seite im Intranet</h3><p>Füg diesen Code auf einer Intranet-Seite in ein Code-Editor-Webpart ein:</p><code class="kl-code" data-snip="b">' + esc(WB.snippet('projekte')) + '</code><button class="kl-btn kl-btn--sm" type="button" data-act="snip" data-snip="b" style="margin-top:8px">Kopieren</button></li>' +
      '<li><h3>Freigeben</h3><p>Das machst du im Bereich „Freigaben“.</p></li></ol>';
  };
  App.prototype.pData = function () {
    var demo = this.store.mode === 'demo';
    return '<div class="kl-panehead"><div><h2 class="kl-h2">Daten</h2><p class="kl-intro">Hier kannst du alle Inhalte als Datei sichern.</p></div></div><div class="kl-tasks">' +
      '<div class="kl-task"><div><h3>Sicherung</h3><p>Enthält Projekte, Runden, Entscheidungen, Bausteine und Ideen.</p></div><button class="kl-btn" type="button" data-act="export">' + I('download') + 'Herunterladen</button></div>' +
      (demo ? '<div class="kl-task"><div><h3>Demo zurücksetzen</h3><p>Gilt nur für diesen Browser.</p></div><button class="kl-btn" type="button" data-act="demo-reset">Zurücksetzen</button></div>' : '') + '</div>';
  };

  /* ================================================================ Ereignisse */
  App.prototype.bind = function () {
    var self = this, host = this.host;
    host.addEventListener('click', function (e) {
      var a = e.target.closest('[data-act]'); if (!a || !host.contains(a)) return;
      if (a.tagName === 'A' && /^#wb-session$/.test(a.getAttribute('href'))) e.preventDefault();
      self.act(a.getAttribute('data-act'), a, +a.getAttribute('data-id') || null).catch(function (err) { self.err(err); });
    });
    host.addEventListener('submit', function (e) {
      var f = e.target; if (!f.id) return; e.preventDefault();
      var btn = document.querySelector('[form="' + f.id + '"]'), fd = new FormData(f);
      var run = async function () {
        if (f.id === 'wb-new-f') {
          var tx = String(fd.get('text')).trim(); if (!tx) return;
          var p = await self.create({titel: WB.titelAus(tx), kurz: U.trunc(tx.split(/\n/)[0], 90), daten: {'projekt.autotitel': true}}); self.erste = {id: p.id, text: tx};
          document.getElementById('wb-new').close(); self.go('#wb/projekt/' + p.id);
        } else if (f.id === 'wb-dec-f') {
          var en = await self.store.add('entscheidungen', {projektId: self.proj.p.id, phase: self.proj.p.phase, titel: String(fd.get('titel')).trim(), begruendung: String(fd.get('grund') || '').trim(), quelle: 'Manuell'});
          en.autor = en.autor || self.info.user.name; self.proj.ents.push(en); document.getElementById('wb-dec').close(); self.region('main');
        } else if (f.id === 'wb-bst-f') {
          var li = fd.get('link'); if (li && !/^https:\/\//.test(li)) throw new Error('Der Link beginnt mit https://.');
          await self.bstSichern(self.editingB, {name: fd.has('name') ? String(fd.get('name')).trim() : null, kurz: fd.has('kurz') ? String(fd.get('kurz')).trim() : null, link: li, inhalt: String(fd.get('inhalt')).trim()});
          document.getElementById('wb-bst').close(); self.render();
        } else if (f.id === 'wb-man-f') {
          await self.apply({stand: String(fd.get('stand')).trim(), version: String(fd.get('version') || '').trim().replace(/^v/i, ''), naechstes: String(fd.get('naechstes') || '').trim()}, btn);
        } else if (f.id === 'wb-mess-f') {
          var mz = M.wert(M.zahl(fd.get('z'), ['', ''])); if (mz == null) { f.classList.remove('is-nein'); void f.offsetWidth; f.classList.add('is-nein'); return; } self.messen(mz); return;
        } else if (f.id === 'wb-link-f') {
          var url = String(fd.get('url') || '').trim(), ba = String(fd.get('basis') || '').trim(); if ([url, ba].some(function (x) { return x && !/^https:\/\//.test(x); })) throw new Error('Links beginnen mit https://.');
          await self.merke('ki-link', 'Link zum KI-Chat', url); await self.merke('kontext-basis', 'Ordner mit den Kontext-Dateien', ba === C.kontext.basis ? '' : ba); K.toast('Gespeichert.', {type: 'ok'}); self.render();
        }
      };
      if (btn) { btn.classList.add('is-busy'); btn.disabled = true; }
      run().catch(function (err) { self.err(err, 'Nicht gespeichert.'); }).then(function () { if (btn) { btn.classList.remove('is-busy'); btn.disabled = false; } });
    });
    host.addEventListener('input', function (e) {
      var t = e.target;
      if (t.matches('[data-filter="q"]')) { self.s.q = t.value; return self.redrawBoard(); }
      if (t.form && t.form.classList.contains('wb-chat')) t.form.classList.toggle('is-voll', !!t.value.trim());
      if (t.hasAttribute('data-pastetext')) { if (/"(stand|weiter|naechstes|beschreibung)"/.test(t.value)) self.checkPaste(); return; }
      if (t.type === 'checkbox' || t.tagName === 'SELECT') return;
      if (t.hasAttribute('data-f')) return self.onField(t);
      if (t.hasAttribute('data-p')) return self.onProp(t);
    });
    host.addEventListener('change', function (e) {
      var t = e.target;
      if (t.matches('select[data-filter]')) { self.s[t.getAttribute('data-filter')] = t.value; return self.redrawBoard(); }
      if (t.hasAttribute('data-setphase')) return self.setPhase(t.value);
      if (t.hasAttribute('data-bild')) return self.setBild(t.files[0]);
      if (t.name === 'wb-umfang') { LS.set('paket', t.value); self.bauNeu(); var nu = host.querySelector('[name=wb-umfang]:checked'); if (nu) nu.focus({preventScroll: true}); return; }
      if (t.hasAttribute('data-bst') && self.view === 'bausteine') { var bb = self.bib().filter(function (x) { return x.key === t.getAttribute('data-bst'); })[0]; return self.bstSichern(bb, {aktiv: t.checked}).then(function () { t.closest('.wb-bst').classList.toggle('is-an', t.checked); K.toast(t.checked ? '„' + bb.name + '“ ist jetzt immer dabei.' : '„' + bb.name + '“ kommt nur noch bei Bedarf dazu.', {type: 'ok'}); }).catch(function (e2) { t.checked = !t.checked; self.err(e2, 'Nicht gespeichert.'); }); }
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
      if (t && t.hasAttribute && t.hasAttribute('data-pastetext')) return setTimeout(function () { if (t.isConnected && t.value.trim()) self.checkPaste(); }, 0);
      if (feld) return;
      var img = [].filter.call(cd.files || [], function (f) { return /^image\//.test(f.type); })[0], txt = cd.getData('text');
      if (img && M.phaseIndex(self.proj.p.phase) >= 2) { e.preventDefault(); return self.setBild(img); }
      if (txt && /werkbank|"stand"/.test(txt)) { e.preventDefault(); self.checkPaste(txt).catch(function (x) { self.err(x); }); }
    });
    W.addEventListener('focus', function () { if (host.isConnected) setTimeout(function () { self.suche(); }, 150); });
    /* Neue Idee: Enter schickt ab, eine Abkürzung legt nur den Anfang hin */
    host.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.target.matches && e.target.matches('#wb-new-f textarea')) { e.preventDefault(); e.target.form.requestSubmit(); } });
    host.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-anfang]'); if (!a) return; var f = host.querySelector('#wb-new-f textarea'); f.value = a.getAttribute('data-anfang'); f.form.classList.add('is-voll'); f.focus(); f.setSelectionRange(f.value.length, f.value.length); });
    host.addEventListener('dragover', function (e) { var b = e.target.closest && e.target.closest('[data-bildziel],[data-ablage]'); if (b) { e.preventDefault(); b.classList.add('is-over'); } });
    host.addEventListener('dragleave', function (e) { var b = e.target.closest && e.target.closest('[data-bildziel],[data-ablage]'); if (b) b.classList.remove('is-over'); });
    host.addEventListener('drop', function (e) {
      var b = e.target.closest && e.target.closest('[data-bildziel],[data-ablage]'); if (!b) return; e.preventDefault(); b.classList.remove('is-over');
      if (b.hasAttribute('data-bildziel')) return self.setBild(e.dataTransfer.files[0]);
      var txt = e.dataTransfer.getData('text'); if (txt) self.checkPaste(txt);
    });
    host.addEventListener('dragover', function (e) { var z = e.target.closest && e.target.closest('[data-drop]'); if (!z) return; e.preventDefault(); [].forEach.call(host.querySelectorAll('.is-over'), function (n) { if (n !== z) n.classList.remove('is-over'); }); z.classList.add('is-over'); });
    host.addEventListener('drop', function (e) { var z = e.target.closest && e.target.closest('[data-drop]'); if (!z) return; e.preventDefault(); var id = +e.dataTransfer.getData('text/plain'); if (id) self.move(id, z.getAttribute('data-drop')).catch(function (err) { self.err(err); }); });
  };

  /* Vorwärts nur nach Rückfrage, wenn noch etwas offen ist */
  App.prototype.okToMove = async function (p, to) {
    var a = M.phaseIndex(p.phase), b = M.phaseIndex(to), open = [];
    for (var i = Math.max(a, 1); i < b; i++) open = open.concat(WB.laufzettel(p, M.phases[i].key).filter(function (x) { return !x.done; }));
    return !open.length || this.confirm({title: open.length === 1 ? 'Eine Sache ist noch offen' : open.length + ' Sachen sind noch offen', text: open.map(function (x) { return x.label; }).join(' · '), ok: 'Trotzdem weiter'});
  };
  App.prototype.move = async function (id, to) {
    var p = this.s.projekte.filter(function (x) { return x.id === id; })[0], self = this; if (!p || p.phase === to || !this.can()) return;
    if (!(await this.okToMove(p, to))) return;
    var from = p.phase; p.phase = to; this.gelandet = id; this.redrawBoard(); this.gelandet = null;
    if (!(await this.persist(p, ['phase']))) { p.phase = from; return this.redrawBoard(); }
    K.toast('„' + p.titel + '“: ' + M.phase(to).label + '.', {type: 'ok', action: {label: 'Rückgängig', fn: function () { self.move(id, from); }}});
  };
  function in6() { var x = new Date(); x.setMonth(x.getMonth() + 6); return x.toISOString().slice(0, 10); }
  App.prototype.setPhase = async function (to) {
    var p = this.proj.p; this.proj.schritt = ''; if (p.phase === to) return true;
    if (!(await this.okToMove(p, to))) { this.render(); return false; }
    p.phase = to; if (p.daten['projekt.satz']) p.daten['projekt.satz'] = null; this.proj.auf = ''; this.proj.war = {}; this.proj.neues = null; this.proj.frisch = true; var ks = ['phase', 'daten:projekt.satz'];
    if (to === 'einsatz') { if (!p.daten['einsatz.review']) { p.daten['einsatz.review'] = in6(); ks.push('daten:einsatz.review'); } if (!p.daten['einsatz.betreut'] && p.verantwortlich) { p.daten['einsatz.betreut'] = p.verantwortlich; ks.push('daten:einsatz.betreut'); } }
    if (await this.persist(p, ks)) K.toast(M.phase(to).label + '.', {type: 'ok'});
    this.render(); this.proj.frisch = false; return true;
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
        var np = await this.create({titel: i.titel, phase: 'klaeren', kurz: U.trunc(i.beschreibung, 200), daten: {'idee.idee': i.beschreibung, 'idee.kontakt': i.kontakt || i.autor, 'idee.bereich': i.bereich, 'klaeren.fuerwen': i.fuerWen, 'klaeren.besonderheiten': M.erkenne(i.beschreibung)}, ideeId: i.id});
        i.status = 'Übernommen'; i.projektId = np.id; this.store.update('ideen', i, '*').catch(function (e) { self.err(e); });
        document.getElementById('wb-idea').close(); return this.go('#wb/projekt/' + np.id);
      case 'idea-park':
        var ip = this.s.ideen.filter(function (x) { return x.id === id; })[0]; ip.status = 'Zurückgestellt'; await this.store.update('ideen', ip, '*');
        document.getElementById('wb-idea').close(); return this.redrawBoard();
      case 'alle': this.proj.alle = true; return this.region('main');
      case 'tab': this.proj.tab = el.getAttribute('data-tab'); this.region('tabs'); return this.region('main');
      case 'advance': return this.setPhase(M.phases[M.phaseIndex(p.phase) + 1].key);
      case 'back-build': return this.setPhase('bauen');
      case 'mess-weiter': return this.messen(null);
      case 'bilanz': this.proj.bilanz = true; this.proj.mess = {}; return this.region('lauf');
      case 'so-lassen': p.daten['einsatz.review'] = in6(); this.proj.bilanz = false; this.proj.mess = {}; await this.persist(p, ['daten:einsatz.review']); this.region('objekt'); this.region('lauf'); this.bauNeu(); return K.toast('Alles klar. Nächste Bilanz: ' + F.date(p.daten['einsatz.review'], 'short'), {type: 'ok'});
      case 'holen': return this.holen();
      case 'zurueck': return this.zurueck();
      case 'neues-zu': this.proj.neues = null; return this.region('neues');
      case 'zeige': this.flush(p); return this.zeige(el.getAttribute('data-s'));
      case 'hierher': var hin = this.sicht().phase; this.proj.schritt = ''; if (!(await this.setPhase(hin))) this.zeige(hin); return;
      case 'weiterpacken':
        /* Noch kein Prototyp zurück: wieder zu den Antworten */
        if (/Plan und Prototyp/.test((p.daten['projekt.session'].text || '').split('\n')[0])) return this.zeige('klaeren');
        this.proj.weiter = true; this.stelle(''); this.region('bau'); return;
      case 'paket': return this.paket(el);
      case 'nochmal': return (await U.copy(WB.prompt.voll(p.daten['projekt.session'].text) || this.prompt().text)) ? K.toast('Prompt kopiert.', {type: 'ok'}) : this.dlgPrompt();
      case 'abschluss-copy': return (await U.copy(WB.prompt.abschluss(p.titel))) ? K.toast('Kopiert. Im Chat einfügen.', {type: 'ok'}) : K.toast('Schreib im Chat „Feierabend“.');
      case 'lesen': this.proj.lesen = !this.proj.lesen; var rl = this.host.querySelector('.wb-rechts'); rl.classList.toggle('is-offen', this.proj.lesen); el.setAttribute('aria-expanded', this.proj.lesen); return;
      case 'copy':
        /* Getipptes, das noch nicht abgeschickt ist, zählt mit */
        var of = this.host.querySelector('[data-schreib]'), ot = of && of.value.trim(), ov = this.proj.auf && WB.prompt.werte(this.sicht())[this.proj.auf], ph = this.sicht().phase;
        if (M.phaseIndex(ph) > Math.max(M.phaseIndex(p.phase), 1) && !(await this.okToMove(p, ph))) return;
        if (ot && ot !== ov && !/:$/.test(ot) && String(ov || '').split(' ')[0] !== ot) { this.antwort(this.proj.auf, ot); this.mitlesen(''); }
        this.proj.auf = ''; this.flush(p); this.gesehen(); var pm = this.prompt(), url = this.chatUrl(), pr = this.proj;
        if (await U.copy(pm.text)) {
          if (el.closest('dialog')) return K.toast('Prompt kopiert.', {type: 'ok'});
          p.daten['projekt.session'] = {seit: U.iso(), karte: pm.name.charAt(0).toUpperCase() + pm.name.slice(1), text: pm.roh, datei: pm.anhang, teile: pm.teile.map(function (x) { return {q: x.q, t: x.t, kopf: x.kopf, sek: x.sek, bst: x.bst}; })}; var sk = ['daten:projekt.session'];
          var zu = M.phaseIndex(ph) < 2 ? (M.phaseIndex(p.phase) < 2 ? 'bauen' : p.phase) : ph; if (p.phase !== zu) { p.phase = zu; sk.push('phase'); } pr.schritt = '';
          this.queue(p, sk); pr.weiter = false; pr.neues = null; var kn = this.host.querySelector('.wb-kopieren'); if (kn) { kn.innerHTML = I('check') + 'Kopiert'; kn.classList.add('is-kopiert'); }
          if (pm.anhang) await this.paket(null, true);
          if (url) W.open(url, '_blank', 'noopener');
          setTimeout(function () { if (self.proj === pr && self.view === 'projekt') { self.render(); W.scrollTo({top: 0}); } }, 700);
          return;
        }
        this.dlgPrompt(); var ta = document.querySelector('[data-prompttext]'); ta.focus(); ta.select(); return K.toast('Bitte mit Strg+C kopieren.');
      case 'manual': return this.dlgManual();
      case 'dec-new':
        this.dialog('wb-dec', '<dialog class="kl-dialog" id="wb-dec" aria-labelledby="wb-dec-t">' + head('wb-dec', 'Entscheidung festhalten') + '<form class="kl-dialog__body kl-form" method="dialog" id="wb-dec-f"><label class="kl-field"><span class="kl-field__label">Entscheidung</span><input class="kl-input" name="titel" required maxlength="250"></label><label class="kl-field"><span class="kl-field__label">Warum</span><textarea class="kl-textarea" name="grund" rows="2"></textarea></label></form><div class="kl-dialog__foot"><button class="kl-btn" type="button" data-kl-close>Abbrechen</button><button class="kl-btn kl-btn--primary" type="submit" form="wb-dec-f">Festhalten</button></div></dialog>');
        return;
      case 'archive':
        if (!p.archiv && !(await this.confirm({title: 'Ins Archiv?', text: '„' + p.titel + '“ kommt ins Archiv. Du kannst es jederzeit zurückholen.', ok: 'Ins Archiv'}))) return;
        p.archiv = !p.archiv; await this.persist(p, ['archiv']); return this.render();
      case 'proj-export': return U.download('werkbank-' + p.id + '.json', JSON.stringify({projekt: p, entscheidungen: this.proj.ents, sessions: this.proj.sess}, null, 2));
      case 'bst': return this.dlgBaustein(el.getAttribute('data-key'));
      case 'b-new': return this.dlgBaustein(null);
      case 'b-del':
        var b = this.editingB, eg = b.gruppe === 'eigen'; if (!(await this.confirm({title: eg ? 'Löschen?' : 'Zurücksetzen?', text: eg ? '„' + b.name + '“ wird gelöscht.' : '„' + b.name + '“ bekommt wieder den Standardtext.', ok: eg ? 'Löschen' : 'Zurücksetzen', danger: eg}))) return;
        await this.store.remove('bausteine', b.eintrag.id); this.s.bausteine = this.s.bausteine.filter(function (x) { return x.id !== b.eintrag.id; }); return this.render();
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

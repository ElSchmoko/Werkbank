/*! Werkbank – Projekte-Portal 3.0
 * Seite für alle Mitarbeitenden im Intranet: was die Abteilung Digitalisierung baut, und eine Idee einreichen.
 * Liest „WB_Portfolio“ (nur sichtbare Einträge) und schreibt in „WB_Ideen“ auf der Werkbank-Website.
 */
(function (W) {
  'use strict';
  var WB = W.WB, K = W.Klar, F = K.fmt, esc = K.esc, U = WB.util, C = WB.config;
  function I(n) { return K.icon(n); }
  var ORDER = {'Live': 0, 'Pilot': 1, 'In Entwicklung': 2, 'In Planung': 3};
  var IDEA_STATUS = {'Neu': ['Eingegangen', 'new'], 'Gesichtet': ['Gesichtet', ''], 'Übernommen': ['In Planung', 'ok'], 'Zurückgestellt': ['Zurückgestellt', 'off']};

  WB.mountPortal = function (host) { var p = new Portal(host); p.start(); return p; };

  function Portal(host) { this.host = host; host.classList.add('kl'); var l = ''; try { l = C.mode === 'demo' ? W.localStorage.getItem('wb-look') : ''; } catch (e) { l = ''; } K.look(host, l || C.look); this.items = []; this.mine = []; this.q = ''; }

  Portal.prototype.start = async function () {
    var self = this;
    this.host.innerHTML = '<div class="kl-page"><div class="kl-loading" style="padding:48px 0"><span class="kl-spinner"></span>Projekte werden geladen …</div></div>';
    this.demo = C.mode === 'demo' || (C.mode === 'auto' && !WB.onSharePoint);
    this.store = this.demo ? new WB.DemoStore() : new WB.SpStore(WB.siteUrl());
    try {
      if (this.demo) this.user = {id: 1, name: 'Demo-Nutzer*in', email: 'demo@caritas-berlin.de'};
      else {
        var ctx = W._spPageContextInfo || {};
        this.user = {id: null, name: ctx.userDisplayName || '', email: ctx.userEmail || ''};
        try { var me = await this.store.sp.req('GET', 'web/currentuser?$select=Id,Title,Email'); this.user = {id: me.Id, name: me.Title, email: me.Email}; } catch (e) { /* Name aus der Seite reicht */ }
      }
      var all = await this.store.all('portfolio', {filter: 'WbSichtbar eq 1'});
      this.items = all.filter(function (x) { return x.sichtbar; });
      await this.loadMine();
      this.loadedAt = new Date();
    } catch (e) { this.error = e; }
    this.render();
    this.bind();
  };
  Portal.prototype.loadMine = async function () {
    var uid = this.user.id;
    if (!uid) { this.mine = []; return; }
    try {
      var rows = await this.store.all('ideen', {filter: 'AuthorId eq ' + uid, where: function (r) { return r.AuthorId === uid; }});
      this.mine = rows.filter(function (r) { return r.autorId === uid || r.autorId == null; }).sort(function (a, b) { return new Date(b.erstellt) - new Date(a.erstellt); });
    } catch (e) { this.mine = []; }
  };

  Portal.prototype.top = function () {
    return '<div class="kl-top"><span class="kl-kicker">Caritas Berlin<span class="kl-hide-sm"> · Digitalisierung</span></span><div class="kl-top__right">' +
      (this.demo ? '<span class="kl-demo" title="Außerhalb von SharePoint werden Beispieldaten gezeigt">Demo-Daten</span>' : '') +
      '</div></div>';
  };

  Portal.prototype.render = function () {
    var h = '<div class="kl-page wb-portal">' + this.top() +
      '<header class="kl-mast"><h1 class="kl-title">Projekte<span class="kl-dot">.</span></h1><div class="kl-mast__tools">' +
      '<a class="kl-btn kl-btn--primary wb-lg" href="#wb-idee" data-act="to-form">' + I('plus') + 'Idee</a></div></header>';
    if (this.error) {
      var e = this.error, missing = e.code === 'fehlt', denied = e.code === 'rechte';
      h += '<div class="kl-state"><h2>' + (missing ? 'Das Projekte-Portal ist noch nicht eingerichtet.' : denied ? 'Das Projekte-Portal ist noch nicht für dich freigegeben.' : 'Die Projekte konnten nicht geladen werden.') + '</h2><p>' + (missing || denied ? 'Wir richten es gerade ein.' : 'Lad die Seite neu.') + '</p></div><pre class="kl-log"><span class="is-err">' + esc(e.detail || e.message) + '</span></pre></div>';
      this.host.innerHTML = h; K.init(this.host); return;
    }
    h += '<div data-region="list">' + this.list() + '</div>';
    h += '<section class="wb-idee kl-tray" id="wb-idee"><form data-form novalidate><div class="wb-idee__zeile"><label class="wb-idee__frage" for="wb-idee-t">Was kostet dich unnötig Zeit?</label>' +
      '<div class="kl-field"><textarea class="kl-textarea" id="wb-idee-t" name="beschreibung" rows="1" required placeholder="Dienstwagen buchen, zum Beispiel"></textarea><span class="kl-field__error" hidden>' + I('error') + 'Ein Satz genügt.</span></div>' +
      '<button class="kl-btn kl-btn--primary wb-lg" type="submit">Einreichen</button></div>' +
      '<div class="wb-idee__mehr"><label class="kl-field"><span class="kl-field__label">Dein Bereich <span class="kl-opt">(optional)</span></span><input class="kl-input" name="bereich" maxlength="200"></label>' +
      '<p class="kl-small">' + (this.user.name ? 'Wir melden uns bei dir: ' + esc([this.user.name, this.user.email].filter(Boolean).join(' · ')) : 'Wir melden uns bei dir.') + '</p></div></form></section>';
    h += '<div data-region="mine">' + this.mineHtml() + '</div>';
    h += '<footer class="kl-foot"><span class="kl-meta">Quelle: ' + (this.demo ? 'Demo-Daten in diesem Browser' : 'Werkbank der Abteilung Digitalisierung') + '</span><span class="kl-meta">Stand ' + F.date(this.loadedAt || new Date(), 'time') + '</span></footer></div>';
    this.host.innerHTML = h;
    K.init(this.host);
  };

  Portal.prototype.list = function () {
    var q = this.q.trim().toLowerCase();
    var items = this.items.filter(function (x) { return !q || (x.titel + ' ' + x.kurz + ' ' + x.bereich + ' ' + x.zielgruppe).toLowerCase().indexOf(q) >= 0; })
      .sort(function (a, b) { return (ORDER[a.status] == null ? 9 : ORDER[a.status]) - (ORDER[b.status] == null ? 9 : ORDER[b.status]) || a.titel.localeCompare(b.titel, 'de'); });
    var live = items.filter(function (x) { return x.status === 'Live'; }), dev = items.filter(function (x) { return x.status === 'In Entwicklung' || x.status === 'Pilot'; }), plan = items.filter(function (x) { return x.status === 'In Planung'; });
    var all = this.items, st = this.store, h = '';
    if (!all.length) return h + '<div class="kl-state"><h2>Noch keine Projekte veröffentlicht.</h2><p>Hier erscheinen unsere Werkzeuge, sobald sie in Planung sind. Deine Idee kannst du schon jetzt einreichen.</p></div>';
    if (!items.length) return h + '<div class="kl-state kl-state--sm"><h2>Nichts gefunden.</h2></div>';
    function card(x, gross) {
      var u = st.imageUrl(x.bild), auf = x.link && x.link !== '#';
      return '<article class="kl-tile' + (gross ? ' kl-tile--lg kl-tile--live' : '') + (auf ? ' is-link' : '') + '" data-k="' + WB.farbe(x.projektId || x.id) + '">' +
        '<span class="kl-tile__pic">' + (u ? '<img src="' + esc(u) + '" alt="" loading="lazy">' : '<span class="wb-ohnebild">' + esc(x.titel) + '</span>') + '</span>' + (x.status === 'Pilot' ? '<span class="kl-flag kl-flag--ink">Pilot</span>' : '') +
        '<div class="kl-tile__body"><h3>' + (auf ? '<a class="kl-tile__title" href="' + esc(x.link) + '" target="_blank" rel="noopener">' + esc(x.titel) + '<span class="kl-vh"> (neuer Tab)</span></a>' : '<span class="kl-tile__title">' + esc(x.titel) + '</span>') + '</h3>' + (x.kurz ? '<p class="kl-tile__text">' + esc(x.kurz) + '</p>' : '') + '</div></article>';
    }
    function sec(t, html, cls) { return '<section class="wb-reihe"><h2 class="kl-h3">' + t + '</h2><div class="' + cls + '">' + html + '</div></section>'; }
    if (live.length) h += sec('Im Einsatz', live.map(function (x) { return card(x, true); }).join(''), 'wb-gross');
    if (dev.length) h += sec('Im Bau', dev.map(function (x) { return card(x); }).join(''), 'wb-klein');
    if (plan.length) h += sec('Geplant', plan.map(function (x) { return '<article class="kl-tile kl-tile--note" data-k="' + WB.farbe(x.projektId || x.id) + '"><div class="kl-tile__body"><span class="kl-tile__glyph">' + I(WB.zeichen(x.titel)) + '</span><h3 class="kl-tile__title">' + esc(x.titel) + '</h3>' + (x.kurz ? '<p class="kl-tile__text">' + esc(x.kurz) + '</p>' : '') + '</div></article>'; }).join(''), 'wb-klein');
    return h;
  };

  Portal.prototype.mineHtml = function () {
    if (!this.mine.length) return '';
    return '<div class="kl-sh kl-sh--rule"><h2 class="kl-sh__title">Deine Ideen</h2><span class="kl-meta">' + this.mine.length + '</span></div><ul class="kl-list">' + this.mine.map(function (i) {
      var st = IDEA_STATUS[i.status] || [i.status, ''];
      return '<li><span class="kl-list__title">' + esc(i.titel) + '</span><span class="kl-list__meta">Eingereicht ' + (i.erstellt ? F.date(i.erstellt, 'short') : '') + (i.bereich ? ' · ' + esc(i.bereich) : '') + '</span><span class="kl-list__aside"><span class="kl-status' + (st[1] ? ' kl-status--' + st[1] : '') + '">' + esc(st[0]) + '</span></span></li>';
    }).join('') + '</ul>';
  };

  Portal.prototype.bind = function () {
    var self = this, host = this.host;
    host.addEventListener('input', function (e) {
      if (e.target.hasAttribute('data-q')) { self.q = e.target.value; var el = host.querySelector('[data-region="list"]'); if (el) { el.innerHTML = self.list(); K.init(el); } }
      var f = e.target.closest('.kl-field.is-invalid'); if (f && e.target.value.trim()) { f.classList.remove('is-invalid'); f.querySelector('.kl-field__error').hidden = true; }
    });
    host.addEventListener('click', function (e) {
      var a = e.target.closest('[data-act="to-form"]'); if (!a) return;
      e.preventDefault(); var f = host.querySelector('#wb-idee'); if (f) { f.scrollIntoView({behavior: 'smooth', block: 'start'}); var t = f.querySelector('[name="beschreibung"]'); if (t) setTimeout(function () { t.focus({preventScroll: true}); }, 350); }
    });
    host.addEventListener('submit', function (e) {
      var form = e.target.closest('[data-form]'); if (!form) return;
      e.preventDefault(); self.submit(form);
    });
  };

  Portal.prototype.submit = async function (form) {
    var fd = new FormData(form), bad = false;
    ['beschreibung'].forEach(function (n) {
      var inp = form.elements[n], field = inp.closest('.kl-field'), empty = !String(inp.value || '').trim();
      field.classList.toggle('is-invalid', empty); field.querySelector('.kl-field__error').hidden = !empty;
      if (empty && !bad) { bad = true; inp.focus(); }
    });
    if (bad) return;
    var btn = form.querySelector('[type="submit"]');
    btn.classList.add('is-busy'); btn.disabled = true;
    try {
      var text = String(fd.get('beschreibung')).trim(), satz = text.split(/[\n.!?]/)[0].trim() || text;
      var idea = await this.store.add('ideen', {titel: U.trunc(satz, 70), beschreibung: text, fuerWen: '', bereich: String(fd.get('bereich') || '').trim(), kontakt: [this.user.name, this.user.email].filter(Boolean).join(' · '), status: 'Neu'});
      idea.autorId = this.user.id; this.mine.unshift(idea);
      form.reset();
      var el = this.host.querySelector('[data-region="mine"]'); if (el) el.innerHTML = this.mineHtml();
      K.toast('Danke. Deine Idee „' + U.trunc(idea.titel, 60) + '“ ist eingegangen.', {type: 'ok'});
    } catch (e) {
      K.toast(e.code === 'rechte' ? 'Ideen lassen sich hier noch nicht einreichen. Schreib uns gern direkt.' : 'Die Idee wurde nicht gespeichert. Versuch es noch einmal.', {type: 'crit', ms: 7000});
      if (W.console) console.error('[Werkbank]', e.message, e.detail);
    }
    btn.classList.remove('is-busy'); btn.disabled = false;
  };
})(window);

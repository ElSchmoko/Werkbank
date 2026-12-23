/* Speicher. Demo und SharePoint haben dieselbe Schnittstelle:
   alle(), neu(x), aendern(x), loeschen(x), rechte()
   Die Oberfläche weiß nicht, woher die Daten kommen. */
(function (W) {
  'use strict';
  var C = W.APP_CONFIG;
  /* Felder: in der App → interner Spaltenname. Ohne Umlaute, mit Kürzel der App. */
  var FELDER = {titel: 'Title', status: 'VoStatus', person: 'VoPerson', faellig: 'VoFaellig', notiz: 'VoNotiz'};

  function Fehler(code, text) { var e = new Error(text); e.code = code; return e; }

  /* ---------- Demo: erfundene Daten im Browser. Langer Titel, leeres Feld und Sonderfall sind Absicht. */
  function Demo() {
    this.modus = 'demo'; this.key = 'app-demo-1';
    var tag = function (n) { var d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
    this.start = [
      {id: 1, titel: 'Erste-Hilfe-Kasten im Seminarraum prüfen', status: 'Offen', person: 'Mara Beispiel', faellig: tag(-2), notiz: ''},
      {id: 2, titel: 'Schlüsselübergabe', status: 'In Arbeit', person: 'Jonas Muster', faellig: tag(1), notiz: 'Zwei Schlüssel, einer fehlt.'},
      {id: 3, titel: 'Aushang für das Sommerfest entwerfen und mit allen beteiligten Dienststellen abstimmen, bevor er in den Druck geht', status: 'Offen', person: '', faellig: tag(12), notiz: ''},
      {id: 4, titel: 'Stühle zurückbringen', status: 'Erledigt', person: 'Aylin Probe', faellig: '', notiz: ''}
    ];
  }
  Demo.prototype.lies = function () { try { return JSON.parse(localStorage.getItem(this.key)) || this.start; } catch (e) { return this.start; } };
  Demo.prototype.schreib = function (l) { this.start = l; try { localStorage.setItem(this.key, JSON.stringify(l)); } catch (e) { /* ohne Speicher gilt es bis zum Neuladen */ } };
  Demo.prototype.alle = async function () { return this.lies().map(function (x) { return Object.assign({}, x); }); };
  Demo.prototype.neu = async function (x) { var l = this.lies(); x = Object.assign({}, x, {id: 1 + Math.max.apply(null, [0].concat(l.map(function (y) { return y.id; })))}); this.schreib(l.concat([x])); return x; };
  Demo.prototype.aendern = async function (x) { this.schreib(this.lies().map(function (y) { return y.id === x.id ? Object.assign({}, x) : y; })); return x; };
  Demo.prototype.loeschen = async function (x) { this.schreib(this.lies().filter(function (y) { return y.id !== x.id; })); };
  Demo.prototype.rechte = async function () { return {bearbeiten: true, verwalten: true}; };

  /* ---------- SharePoint-Liste */
  function Liste(site) { this.modus = 'sharepoint'; this.site = site.replace(/\/$/, ''); this.pfad = "web/lists/getbytitle('" + encodeURIComponent(C.liste.replace(/'/g, "''")) + "')"; }
  Liste.prototype.ruf = async function (method, pfad, o) {
    o = o || {};
    var h = {Accept: 'application/json;odata=verbose'}, url = /^https?:/.test(pfad) ? pfad : this.site + '/_api/' + pfad;
    if (method !== 'GET') { h['X-RequestDigest'] = await this.digest(); h['Content-Type'] = 'application/json;odata=verbose'; }
    if (method === 'MERGE' || method === 'DELETE') { h['X-HTTP-Method'] = method; h['If-Match'] = o.etag || '*'; }
    for (var n = 0; ; n++) {
      var r = await fetch(url, {method: method === 'GET' ? 'GET' : 'POST', headers: h, credentials: 'same-origin', body: o.daten ? JSON.stringify(o.daten) : undefined});
      if ((r.status === 429 || r.status === 503) && n < 4) { var warte = +(r.headers.get('Retry-After') || 2 * (n + 1)); await new Promise(function (ok) { setTimeout(ok, warte * 1000); }); continue; }
      if (r.ok) return r.status === 204 ? {} : ((await r.json().catch(function () { return {}; })).d || {});
      if (r.status === 412) throw Fehler('konflikt', 'Jemand hat den Eintrag inzwischen geändert. Bitte neu laden.');
      if (r.status === 403) throw Fehler('rechte', 'Dafür fehlen Ihnen die Rechte.');
      if (r.status === 404) throw Fehler('fehlt', 'Die Liste „' + C.liste + '“ fehlt.');
      throw Fehler('http', 'SharePoint antwortet nicht wie erwartet (' + r.status + ').');
    }
  };
  Liste.prototype.digest = async function () {
    if (this._d && this._bis > Date.now()) return this._d;
    var r = await fetch(this.site + '/_api/contextinfo', {method: 'POST', headers: {Accept: 'application/json;odata=verbose'}, credentials: 'same-origin'});
    if (!r.ok) throw Fehler('rechte', 'Bitte neu anmelden und die Seite neu laden.');
    var i = (await r.json()).d.GetContextWebInformation; this._bis = Date.now() + (i.FormDigestTimeoutSeconds - 60) * 1000; return (this._d = i.FormDigestValue);
  };
  function her(i) { var x = {id: i.Id, etag: i.__metadata && i.__metadata.etag}; Object.keys(FELDER).forEach(function (k) { x[k] = i[FELDER[k]] || ''; }); x.faellig = String(x.faellig).slice(0, 10); return x; }
  function hin(x, typ) { var i = {__metadata: {type: typ}}; Object.keys(FELDER).forEach(function (k) { i[FELDER[k]] = k === 'faellig' && !x[k] ? null : x[k]; }); return i; }
  Liste.prototype.typ = async function () { return this._typ || (this._typ = (await this.ruf('GET', this.pfad + '?$select=ListItemEntityTypeFullName')).ListItemEntityTypeFullName); };
  Liste.prototype.alle = async function () {
    var url = this.pfad + '/items?$top=5000&$select=Id,' + Object.keys(FELDER).map(function (k) { return FELDER[k]; }).join(','), l = [];
    while (url) { var d = await this.ruf('GET', url); l = l.concat(d.results || []); url = d.__next; }
    return l.map(her);
  };
  Liste.prototype.neu = async function (x) { return her(await this.ruf('POST', this.pfad + '/items', {daten: hin(x, await this.typ())})); };
  Liste.prototype.aendern = async function (x) { await this.ruf('MERGE', this.pfad + '/items(' + x.id + ')', {daten: hin(x, await this.typ()), etag: x.etag}); return her(await this.ruf('GET', this.pfad + '/items(' + x.id + ')')); };
  Liste.prototype.loeschen = function (x) { return this.ruf('DELETE', this.pfad + '/items(' + x.id + ')', {etag: x.etag}); };
  /* Bit 3 = Einträge ändern, Bit 26 = Rechte verwalten. Anzeigen ist Komfort, geschützt wird über Listenrechte. */
  Liste.prototype.rechte = async function () { var p = (await this.ruf('GET', 'web/effectiveBasePermissions')).EffectiveBasePermissions || {}, low = Number(p.Low) >>> 0; return {bearbeiten: !!(low & 4), verwalten: !!(low & 0x2000000)}; };

  /* auto: SharePoint, wenn die Liste da ist, sonst Demo */
  W.Daten = {
    oeffnen: async function () {
      var site = C.siteUrl || (W._spPageContextInfo && W._spPageContextInfo.webAbsoluteUrl) || '';
      if (C.modus === 'demo' || !site) return new Demo();
      var s = new Liste(site);
      try { await s.typ(); return s; } catch (e) { if (C.modus === 'auto' && e.code === 'fehlt') return new Demo(); throw e; }
    }
  };
})(window);

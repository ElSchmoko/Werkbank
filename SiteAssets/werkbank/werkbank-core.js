/*! Werkbank – Kern 1.0
 * Konfiguration, SharePoint-Anbindung, Demo-Speicher, Prompt-Generator, Abschluss-Leser, Einrichtung.
 * Keine Abhängigkeiten außer werkbank-methode.js (vorher laden). Klar wird nur in der Oberfläche gebraucht.
 */
(function (W) {
  'use strict';
  var WB = W.WB = W.WB || {};
  var M = WB.method;
  WB.version = '4.1.0-entwurf';

  /* ------------------------------------------------------------------ Konfiguration */
  var C = WB.config = Object.assign({
    mode: 'auto',            /* auto | sharepoint | demo */
    siteUrl: null,           /* Website der Werkbank, z. B. '/sites/Werkbank'. Leer = aktuelle Website */
    lists: {
      projekte: 'WB_Projekte', entscheidungen: 'WB_Entscheidungen', sessions: 'WB_Sessions',
      bausteine: 'WB_Bausteine', ideen: 'WB_Ideen', portfolio: 'WB_Portfolio'
    },
    demoKey: 'werkbank-demo-v5',
    look: 'karton',           /* karton | klar | papier */
    bilder: 'SiteAssets/werkbank/bilder',  /* Ordner für Bildschirmfotos, auf der Website der Werkbank */
    portalUrl: null           /* Adresse der Projekte-Seite im Intranet, für Links */
  }, W.WERKBANK_CONFIG || {});
  if (W.WERKBANK_CONFIG && W.WERKBANK_CONFIG.lists) C.lists = Object.assign({}, C.lists, W.WERKBANK_CONFIG.lists);

  var onSharePoint = /\.sharepoint\.(com|de)$/i.test(location.hostname);
  function siteUrl() {
    var u = C.siteUrl;
    if (!u) {
      var ctx = W._spPageContextInfo;
      if (ctx && ctx.webAbsoluteUrl) return ctx.webAbsoluteUrl.replace(/\/$/, '');
      var m = location.pathname.match(/^\/(sites|teams)\/[^/]+/i);
      return location.origin + (m ? m[0] : '');
    }
    if (/^\//.test(u)) u = location.origin + u;
    return u.replace(/\/$/, '');
  }
  WB.siteUrl = siteUrl;

  /* ------------------------------------------------------------------ Hilfen */
  var U = WB.util = {
    wait: function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); },
    clone: function (o) { return JSON.parse(JSON.stringify(o == null ? null : o)); },
    debounce: function (fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; },
    empty: function (v) {
      if (v == null) return true;
      if (Array.isArray(v)) return v.length === 0 || v.every(function (r) { return r && typeof r === 'object' && Object.keys(r).every(function (k) { return !String(r[k] || '').trim(); }); });
      if (typeof v === 'object') return Object.keys(v).length === 0;
      if (typeof v === 'boolean') return false;
      return !String(v).trim();
    },
    initials: function (name) { var p = String(name || '').replace(/\(.*?\)/g, '').trim().split(/\s+/).filter(Boolean); return ((p[0] || '?')[0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase(); },
    iso: function (d) { d = d || new Date(); return new Date(d).toISOString(); },
    trunc: function (s, n) { s = String(s == null ? '' : s); return s.length > n ? s.slice(0, n - 1) + '…' : s; },
    download: function (name, text, type) {
      var b = new Blob([text], {type: type || 'application/json'}), a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    },
    copy: function (text) {
      if (navigator.clipboard && W.isSecureContext) return navigator.clipboard.writeText(text).then(function () { return true; }, fallback);
      return Promise.resolve(fallback());
      function fallback() {
        var t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0';
        document.body.appendChild(t); t.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } t.remove(); return ok;
      }
    }
  };

  function WbError(code, message, detail, extra) { var e = new Error(message); e.code = code; e.detail = detail || ''; if (extra) Object.assign(e, extra); return e; }
  WB.Error = WbError;

  /* ------------------------------------------------------------------ SharePoint-REST */
  function Sp(url) { this.url = url.replace(/\/$/, ''); this._digest = null; this._digestUntil = 0; this._types = {}; }
  Sp.prototype.api = function (p) { return /^https?:/i.test(p) ? p : this.url + '/_api/' + p; };
  Sp.prototype.list = function (title) { return "web/lists/getbytitle('" + encodeURIComponent(String(title).replace(/'/g, "''")) + "')"; };

  Sp.prototype.digest = async function (force) {
    if (!force && this._digest && Date.now() < this._digestUntil) return this._digest;
    var res = await fetch(this.api('contextinfo'), {method: 'POST', credentials: 'same-origin', headers: {Accept: 'application/json;odata=verbose'}});
    if (!res.ok) throw WbError('rechte', 'Die Sitzung bei SharePoint konnte nicht bestätigt werden.', 'POST contextinfo ' + res.status);
    var j = await res.json(), info = j.d.GetContextWebInformation;
    this._digest = info.FormDigestValue;
    this._digestUntil = Date.now() + (Math.max(60, (info.FormDigestTimeoutSeconds || 1800) - 120)) * 1000;
    return this._digest;
  };

  Sp.prototype.req = async function (method, path, opts) {
    opts = opts || {};
    var url = this.api(path), write = method !== 'GET';
    var headers = {Accept: 'application/json;odata=verbose'};
    if (write) { headers['Content-Type'] = opts.raw ? 'application/octet-stream' : 'application/json;odata=verbose'; headers['X-RequestDigest'] = await this.digest(); }
    if (method === 'MERGE' || method === 'DELETE') { headers['X-HTTP-Method'] = method; headers['IF-MATCH'] = opts.etag || '*'; }
    var body = opts.raw || (opts.body != null ? JSON.stringify(opts.body) : undefined), refreshed = false;
    for (var attempt = 0; attempt < 6; attempt++) {
      var res;
      try { res = await fetch(url, {method: write ? 'POST' : 'GET', credentials: 'same-origin', headers: headers, body: body}); }
      catch (e) { if (attempt < 2) { await U.wait(700 * (attempt + 1)); continue; } throw WbError('netz', 'Keine Verbindung zu SharePoint.', method + ' ' + url + '\n' + e.message); }
      if (res.status === 429 || res.status === 503) { var ra = parseInt(res.headers.get('Retry-After'), 10); await U.wait(Math.min(isNaN(ra) ? Math.pow(2, attempt) : ra, 30) * 1000); continue; }
      if (res.ok) {
        if (res.status === 204 || method === 'MERGE' || method === 'DELETE') return {etag: res.headers.get('ETag')};
        var txt = await res.text(); if (!txt) return null;
        var j = JSON.parse(txt); return j && j.d !== undefined ? j.d : j;
      }
      var t = await res.text();
      if (write && res.status === 403 && !refreshed && /2130575251|digest|security validation|Sicherheitsüberprüfung/i.test(t)) { refreshed = true; headers['X-RequestDigest'] = await this.digest(true); continue; }
      throw spError(res.status, t, method + ' ' + url);
    }
    throw WbError('drossel', 'SharePoint ist gerade ausgelastet. Versuch es gleich noch einmal.', method + ' ' + url);
  };

  function spError(status, text, where) {
    var msg = ''; try { var j = JSON.parse(text); msg = (j.error && (j.error.message.value || j.error.message)) || (j['odata.error'] && j['odata.error'].message.value) || ''; } catch (e) { msg = String(text || '').slice(0, 300); }
    var code = status === 404 ? 'fehlt' : status === 403 || status === 401 ? 'rechte' : status === 412 ? 'konflikt' : 'fehler';
    var human = {fehlt: 'Ein Eintrag oder eine Liste wurde nicht gefunden.', rechte: 'Dafür fehlen dir die Rechte.', konflikt: 'Der Eintrag wurde inzwischen von jemand anderem geändert.', fehler: 'SharePoint hat die Anfrage abgelehnt.'}[code];
    return WbError(code, human, where + '\n' + status + ' ' + msg, {status: status});
  }

  Sp.prototype.items = async function (title, q) {
    q = q || {};
    var qs = ['$top=' + (q.top || 5000)];
    if (q.select) qs.push('$select=' + q.select);
    if (q.expand) qs.push('$expand=' + q.expand);
    if (q.filter) qs.push('$filter=' + encodeURIComponent(q.filter));
    if (q.orderby) qs.push('$orderby=' + q.orderby);
    var url = this.list(title) + '/items?' + qs.join('&'), all = [];
    while (url) { var d = await this.req('GET', url); all = all.concat(d.results || []); url = d.__next || null; if (q.limit && all.length >= q.limit) break; }
    return all;
  };
  Sp.prototype.entityType = async function (title) {
    if (this._types[title]) return this._types[title];
    var d = await this.req('GET', this.list(title) + '?$select=ListItemEntityTypeFullName');
    return (this._types[title] = d.ListItemEntityTypeFullName);
  };
  Sp.prototype.add = async function (title, data) {
    var type = await this.entityType(title);
    return this.req('POST', this.list(title) + '/items', {body: Object.assign({__metadata: {type: type}}, data)});
  };
  Sp.prototype.update = async function (title, id, data, etag) {
    var type = await this.entityType(title);
    var r = await this.req('MERGE', this.list(title) + '/items(' + id + ')', {body: Object.assign({__metadata: {type: type}}, data), etag: etag || '*'});
    if (!r.etag) { var d = await this.req('GET', this.list(title) + '/items(' + id + ')?$select=Id'); r.etag = d.__metadata.etag; }
    return r.etag;
  };
  Sp.prototype.get = function (title, id, select, expand) {
    return this.req('GET', this.list(title) + '/items(' + id + ')?$select=' + (select || '*') + (expand ? '&$expand=' + expand : ''));
  };
  Sp.prototype.remove = function (title, id) { return this.req('DELETE', this.list(title) + '/items(' + id + ')', {etag: '*'}); };
  /* Bild in den Ordner legen, Ordner bei Bedarf anlegen. Antwort: Adresse der Datei */
  Sp.prototype.upload = async function (folder, name, blob) {
    var root = this.url.replace(/^https?:\/\/[^/]+/, ''), parts = folder.split('/'), at = root + '/' + parts[0];
    for (var i = 1; i < parts.length; i++) {
      at += '/' + parts[i];
      var f = await this.req('GET', "web/getfolderbyserverrelativeurl('" + encodeURI(at).replace(/'/g, "''") + "')?$select=Exists").catch(function (e) { if (e.code === 'fehlt') return {Exists: false}; throw e; });
      if (!f.Exists) await this.req('POST', 'web/folders', {body: {__metadata: {type: 'SP.Folder'}, ServerRelativeUrl: at}});
    }
    var d = await this.req('POST', "web/getfolderbyserverrelativeurl('" + encodeURI(at).replace(/'/g, "''") + "')/files/add(url='" + encodeURIComponent(name) + "',overwrite=true)", {raw: blob});
    return d.ServerRelativeUrl;
  };
  WB.Sp = Sp;

  /* ------------------------------------------------------------------ Listen-Schema */
  WB.schema = [
    {key: 'projekte', desc: 'Werkbank: Projekte und ihr Stand je Phase', fields: [
      {name: 'WbPhase', label: 'Phase', type: 'Text', view: true, indexed: true},
      {name: 'WbKurz', label: 'Kurzbeschreibung', type: 'Note'},
      {name: 'WbVerantwortlich', label: 'Verantwortlich', type: 'Text', view: true},
      {name: 'WbDaten', label: 'Daten (JSON)', type: 'Note'},
      {name: 'WbVersion', label: 'Version', type: 'Text', view: true},
      {name: 'WbArchiv', label: 'Archiviert', type: 'Boolean'},
      {name: 'WbSort', label: 'Sortierung', type: 'Number'},
      {name: 'WbIdeeId', label: 'Idee-ID', type: 'Number'},
      {name: 'WbPortalId', label: 'Portal-ID', type: 'Number'}]},
    {key: 'entscheidungen', desc: 'Werkbank: Entscheidungen je Projekt', fields: [
      {name: 'WbProjektId', label: 'Projekt-ID', type: 'Number', view: true, indexed: true},
      {name: 'WbPhase', label: 'Phase', type: 'Text', view: true},
      {name: 'WbBegruendung', label: 'Begründung', type: 'Note'},
      {name: 'WbAlternativen', label: 'Alternativen', type: 'Note'},
      {name: 'WbQuelle', label: 'Quelle', type: 'Text'}]},
    {key: 'sessions', desc: 'Werkbank: Protokoll der KI-Sessions', fields: [
      {name: 'WbProjektId', label: 'Projekt-ID', type: 'Number', view: true, indexed: true},
      {name: 'WbPhase', label: 'Phase', type: 'Text', view: true},
      {name: 'WbTyp', label: 'Session-Typ', type: 'Text', view: true},
      {name: 'WbAenderungen', label: 'Änderungen', type: 'Note'},
      {name: 'WbNaechstes', label: 'Nächster Schritt', type: 'Note'},
      {name: 'WbRoh', label: 'Abschluss-Block', type: 'Note'}]},
    {key: 'bausteine', desc: 'Werkbank: Bausteine für den Prompt-Generator', fields: [
      {name: 'WbSchluessel', label: 'Schlüssel', type: 'Text', view: true},
      {name: 'WbKategorie', label: 'Kategorie', type: 'Text', view: true},
      {name: 'WbInhalt', label: 'Inhalt', type: 'Note'},
      {name: 'WbPhasen', label: 'Phasen', type: 'Text'},
      {name: 'WbBedingung', label: 'Bedingung', type: 'Text'},
      {name: 'WbAktiv', label: 'Aktiv', type: 'Boolean', view: true, def: 1},
      {name: 'WbVersion', label: 'Version', type: 'Number'},
      {name: 'WbSort', label: 'Sortierung', type: 'Number'}]},
    {key: 'ideen', desc: 'Werkbank: Ideen aus dem Intranet', share: 'ideen', fields: [
      {name: 'WbBeschreibung', label: 'Beschreibung', type: 'Note'},
      {name: 'WbFuerWen', label: 'Für wen', type: 'Note'},
      {name: 'WbBereich', label: 'Bereich', type: 'Text', view: true},
      {name: 'WbKontakt', label: 'Kontakt', type: 'Text', view: true},
      {name: 'WbStatus', label: 'Status', type: 'Text', view: true, indexed: true},
      {name: 'WbProjektId', label: 'Projekt-ID', type: 'Number'}]},
    {key: 'portfolio', desc: 'Werkbank: öffentliche Einträge für das Projekte-Portal', share: 'portfolio', fields: [
      {name: 'WbKurz', label: 'Beschreibung', type: 'Note'},
      {name: 'WbStatus', label: 'Status', type: 'Text', view: true},
      {name: 'WbZielgruppe', label: 'Zielgruppe', type: 'Text'},
      {name: 'WbKontakt', label: 'Kontakt', type: 'Text', view: true},
      {name: 'WbLink', label: 'Link', type: 'Text'},
      {name: 'WbBild', label: 'Bild', type: 'Text'},
      {name: 'WbBereich', label: 'Bereich', type: 'Text'},
      {name: 'WbProjektId', label: 'Projekt-ID', type: 'Number', indexed: true},
      {name: 'WbSichtbar', label: 'Sichtbar', type: 'Boolean', view: true, indexed: true, def: 1}]}
  ];
  WB.schemaFor = function (key) { return WB.schema.filter(function (s) { return s.key === key; })[0]; };

  function fieldXml(f) {
    var a = 'Name="' + f.name + '" StaticName="' + f.name + '" DisplayName="' + f.label + '"' + (f.indexed ? ' Indexed="TRUE"' : '');
    if (f.type === 'Note') return '<Field Type="Note" ' + a + ' NumLines="6" RichText="FALSE" RichTextMode="Compatible" AppendOnly="FALSE" UnlimitedLengthInDocumentLibrary="TRUE" />';
    if (f.type === 'Boolean') return '<Field Type="Boolean" ' + a + '><Default>' + (f.def ? 1 : 0) + '</Default></Field>';
    if (f.type === 'Number') return '<Field Type="Number" ' + a + ' Decimals="0" />';
    if (f.type === 'DateTime') return '<Field Type="DateTime" ' + a + ' Format="DateOnly" />';
    return '<Field Type="Text" ' + a + ' MaxLength="255" />';
  }

  /* ------------------------------------------------------------------ Datenmodelle */
  function parseJson(s, fb) { if (!s) return fb; try { return JSON.parse(s); } catch (e) { return fb; } }
  function author(i) { return (i.Author && i.Author.Title) || i.AuthorName || ''; }
  var MAP = {
    projekte: {
      from: function (i) { return {id: i.Id, etag: i.__metadata ? i.__metadata.etag : i.etag, titel: i.Title || '', phase: i.WbPhase || 'ideen', kurz: i.WbKurz || '', verantwortlich: i.WbVerantwortlich || '', daten: parseJson(i.WbDaten, {}), version: i.WbVersion || '', archiv: !!i.WbArchiv, sort: i.WbSort || 0, ideeId: i.WbIdeeId || null, portalId: i.WbPortalId || null, erstellt: i.Created, geaendert: i.Modified, autor: author(i)}; },
      to: function (p) {
        var json = JSON.stringify(p.daten || {});
        if (json.length > 60000) throw WbError('gross', 'Die Projektdaten sind zu lang. Kürz lange Texte.', json.length + ' Zeichen');
        return {Title: U.trunc(p.titel, 255), WbPhase: p.phase, WbKurz: p.kurz || '', WbVerantwortlich: U.trunc(p.verantwortlich || '', 255), WbDaten: json, WbVersion: U.trunc(p.version || '', 255), WbArchiv: !!p.archiv, WbSort: p.sort || 0, WbIdeeId: p.ideeId || null, WbPortalId: p.portalId || null};
      }},
    entscheidungen: {
      from: function (i) { return {id: i.Id, projektId: i.WbProjektId, titel: i.Title || '', phase: i.WbPhase || '', begruendung: i.WbBegruendung || '', alternativen: i.WbAlternativen || '', quelle: i.WbQuelle || '', erstellt: i.Created, autor: author(i)}; },
      to: function (e) { return {Title: U.trunc(e.titel, 255), WbProjektId: e.projektId, WbPhase: e.phase || '', WbBegruendung: e.begruendung || '', WbAlternativen: e.alternativen || '', WbQuelle: e.quelle || 'Manuell'}; }},
    sessions: {
      from: function (i) { return {id: i.Id, projektId: i.WbProjektId, zusammenfassung: i.Title || '', phase: i.WbPhase || '', typ: i.WbTyp || '', aenderungen: i.WbAenderungen || '', naechstes: i.WbNaechstes || '', roh: i.WbRoh || '', erstellt: i.Created, autor: author(i)}; },
      to: function (s) { return {Title: U.trunc(s.zusammenfassung || 'Session', 255), WbProjektId: s.projektId, WbPhase: s.phase || '', WbTyp: s.typ || '', WbAenderungen: s.aenderungen || '', WbNaechstes: s.naechstes || '', WbRoh: U.trunc(s.roh || '', 50000)}; }},
    bausteine: {
      from: function (i) { return {id: i.Id, etag: i.__metadata ? i.__metadata.etag : i.etag, name: i.Title || '', key: i.WbSchluessel || '', kategorie: i.WbKategorie || '', inhalt: i.WbInhalt || '', phasen: String(i.WbPhasen || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean), bedingung: i.WbBedingung || '', aktiv: i.WbAktiv !== false && i.WbAktiv !== 0, version: i.WbVersion || 1, sort: i.WbSort || 0, geaendert: i.Modified}; },
      to: function (b) { return {Title: U.trunc(b.name, 255), WbSchluessel: b.key || '', WbKategorie: b.kategorie || '', WbInhalt: b.inhalt || '', WbPhasen: (b.phasen || []).join(','), WbBedingung: b.bedingung || '', WbAktiv: !!b.aktiv, WbVersion: b.version || 1, WbSort: b.sort || 0}; }},
    ideen: {
      from: function (i) { return {id: i.Id, titel: i.Title || '', beschreibung: i.WbBeschreibung || '', fuerWen: i.WbFuerWen || '', bereich: i.WbBereich || '', kontakt: i.WbKontakt || '', status: i.WbStatus || 'Neu', projektId: i.WbProjektId || null, erstellt: i.Created, autor: author(i), autorId: i.AuthorId}; },
      to: function (x) { return {Title: U.trunc(x.titel, 255), WbBeschreibung: x.beschreibung || '', WbFuerWen: x.fuerWen || '', WbBereich: U.trunc(x.bereich || '', 255), WbKontakt: U.trunc(x.kontakt || '', 255), WbStatus: x.status || 'Neu', WbProjektId: x.projektId || null}; }},
    portfolio: {
      from: function (i) { return {id: i.Id, titel: i.Title || '', kurz: i.WbKurz || '', status: i.WbStatus || '', zielgruppe: i.WbZielgruppe || '', kontakt: i.WbKontakt || '', link: i.WbLink || '', bild: i.WbBild || '', bereich: i.WbBereich || '', projektId: i.WbProjektId || null, sichtbar: i.WbSichtbar !== false && i.WbSichtbar !== 0, geaendert: i.Modified}; },
      to: function (x) { return Object.assign(x.bild ? {WbBild: U.trunc(x.bild, 255)} : {}, {Title: U.trunc(x.titel, 255), WbKurz: x.kurz || '', WbStatus: x.status || '', WbZielgruppe: U.trunc(x.zielgruppe || '', 255), WbKontakt: U.trunc(x.kontakt || '', 255), WbLink: U.trunc(x.link || '', 255), WbBereich: U.trunc(x.bereich || '', 255), WbProjektId: x.projektId || null, WbSichtbar: !!x.sichtbar}); }}
  };
  WB.map = MAP;

  /* ------------------------------------------------------------------ Speicher: SharePoint */
  function SpStore(url) { this.sp = new Sp(url); this.mode = 'sharepoint'; this.url = url; }
  SpStore.prototype.title = function (key) { return C.lists[key]; };
  SpStore.prototype.init = async function () {
    var sp = this.sp, me = await sp.req('GET', 'web/currentuser?$select=Id,Title,Email');
    var perms = {edit: false, manage: false};
    try { var p = await sp.req('GET', 'web/effectiveBasePermissions'); var low = Number(p.EffectiveBasePermissions ? p.EffectiveBasePermissions.Low : p.Low); perms.edit = !!(low & 0x4) && !!(low & 0x2); perms.manage = !!(low & 0x800); } catch (e) { /* Leserechte reichen für die Anzeige */ }
    var lists = await sp.req('GET', 'web/lists?$select=Title,ItemCount&$top=500');
    var have = {}; (lists.results || []).forEach(function (l) { have[l.Title] = l.ItemCount; });
    var missing = Object.keys(C.lists).filter(function (k) { return !(C.lists[k] in have); });
    return {user: {id: me.Id, name: me.Title, email: me.Email}, perms: perms, missing: missing, counts: have};
  };
  SpStore.prototype.all = async function (key, q) { var self = this; return (await this.sp.items(this.title(key), q)).map(MAP[key].from); };
  SpStore.prototype.add = async function (key, obj) { var d = await this.sp.add(this.title(key), MAP[key].to(obj)); return MAP[key].from(d); };
  SpStore.prototype.update = async function (key, obj, etag) { return this.sp.update(this.title(key), obj.id, MAP[key].to(obj), etag); };
  SpStore.prototype.remove = function (key, id) { return this.sp.remove(this.title(key), id); };
  SpStore.prototype.saveImage = function (id, blob) { return this.sp.upload(C.bilder, 'projekt-' + id + '-' + Date.now() + '.jpg', blob); };
  SpStore.prototype.imageUrl = function (ref) { return ref; };
  SpStore.prototype.getOne = async function (key, id) { return MAP[key].from(await this.sp.get(this.title(key), id)); };

  /* ------------------------------------------------------------------ Speicher: Demo */
  function DemoStore() { this.mode = 'demo'; this.db = load(); }
  function load() {
    var raw = null; try { raw = W.localStorage.getItem(C.demoKey); } catch (e) { raw = null; }
    var db = parseJson(raw, null);
    if (!db || !db.v) db = WB.demoSeed();
    return db;
  }
  DemoStore.prototype.persist = function () { try { W.localStorage.setItem(C.demoKey, JSON.stringify(this.db)); } catch (e) { /* Vorschau ohne Speicher */ } };
  DemoStore.prototype.reset = function () { this.db = WB.demoSeed(); this.persist(); };
  DemoStore.prototype.init = async function () { return {user: {id: 1, name: 'Demo-Nutzer*in', email: 'demo@caritas-berlin.de'}, perms: {edit: true, manage: true}, missing: [], counts: {}}; };
  DemoStore.prototype.all = async function (key, q) {
    var rows = (this.db[key] || []).slice();
    if (q && q.where) rows = rows.filter(q.where);
    return rows.map(function (r) { return MAP[key].from(r); });
  };
  DemoStore.prototype.add = async function (key, obj) {
    var row = Object.assign({}, MAP[key].to(obj)), now = U.iso();
    row.Id = ++this.db.seq; row.Created = now; row.Modified = now; row.AuthorName = 'Demo-Nutzer*in'; row.AuthorId = 1; row.etag = '"1"';
    this.db[key].push(row); this.persist(); return MAP[key].from(row);
  };
  DemoStore.prototype.update = async function (key, obj, etag) {
    var row = this.db[key].filter(function (r) { return r.Id === obj.id; })[0];
    if (!row) throw WbError('fehlt', 'Ein Eintrag wurde nicht gefunden.', key + ' ' + obj.id);
    if (etag && etag !== '*' && row.etag && etag !== row.etag) throw WbError('konflikt', 'Der Eintrag wurde inzwischen von jemand anderem geändert.', '', {status: 412});
    Object.assign(row, MAP[key].to(obj)); row.Modified = U.iso();
    row.etag = '"' + (parseInt(String(row.etag || '"1"').replace(/\D/g, ''), 10) + 1) + '"';
    this.persist(); return row.etag;
  };
  DemoStore.prototype.saveImage = function (id, blob) {
    var self = this;
    return new Promise(function (ok, no) { var r = new FileReader(); r.onerror = no; r.onload = function () { (self.db.bilder = self.db.bilder || {})[id] = r.result; self.persist(); ok('demo-bild:' + id + '#' + Date.now()); }; r.readAsDataURL(blob); });
  };
  DemoStore.prototype.imageUrl = function (ref) { var m = String(ref || '').match(/^demo-bild:(\d+)/); return m ? (this.db.bilder || {})[m[1]] || '' : /^demo\//.test(ref || '') ? (W.WERKBANK_BASE || '') + ref : ref; };
  DemoStore.prototype.remove = async function (key, id) { this.db[key] = this.db[key].filter(function (r) { return r.Id !== id; }); this.persist(); };
  DemoStore.prototype.getOne = async function (key, id) { var r = this.db[key].filter(function (x) { return x.Id === id; })[0]; if (!r) throw WbError('fehlt', 'Ein Eintrag wurde nicht gefunden.'); return MAP[key].from(r); };
  DemoStore.prototype.byProject = function (key, id) { return this.all(key, {where: function (r) { return r.WbProjektId === id; }}); };
  SpStore.prototype.byProject = function (key, id, q) { return this.all(key, Object.assign({filter: 'WbProjektId eq ' + Number(id), expand: 'Author', select: '*,Author/Title'}, q || {})); };

  WB.SpStore = SpStore; WB.DemoStore = DemoStore; WB.onSharePoint = onSharePoint;

  /* ------------------------------------------------------------------ Gemeinsame Schicht */
  /* Öffnet den passenden Speicher. Rückgabe: {store, info, demoReason} */
  WB.open = async function (opts) {
    opts = opts || {};
    var mode = C.mode;
    if (mode === 'demo' || (mode === 'auto' && !onSharePoint)) { var d = new DemoStore(); return {store: d, info: await d.init(), demoReason: mode === 'demo' ? 'config' : 'lokal'}; }
    var s = new SpStore(siteUrl()), info = await s.init();
    var need = opts.need || ['projekte', 'bausteine'];
    var lacking = need.filter(function (k) { return info.missing.indexOf(k) >= 0; });
    if (lacking.length && mode === 'auto' && !opts.noDemo) {
      var dm = new DemoStore(), di = await dm.init();
      di.user = info.user; di.perms = info.perms; di.missing = info.missing;
      return {store: dm, info: di, demoReason: 'eingerichtet', sp: s};
    }
    return {store: s, info: info, sp: s};
  };

  /* Projekt speichern mit Konfliktbehandlung: geänderte Schlüssel werden auf den frischen Stand gelegt */
  WB.saveProject = async function (store, p, dirty) {
    try { p.etag = await store.update('projekte', p, p.etag); return p; }
    catch (e) {
      if (e.code !== 'konflikt') throw e;
      var fresh = await store.getOne('projekte', p.id);
      (dirty || []).forEach(function (k) {
        if (k.indexOf('daten:') === 0) { var dk = k.slice(6); if (p.daten[dk] === undefined) delete fresh.daten[dk]; else fresh.daten[dk] = p.daten[dk]; }
        else fresh[k] = p[k];
      });
      fresh.etag = await store.update('projekte', fresh, fresh.etag);
      fresh._merged = true;
      return fresh;
    }
  };

  /* Portal-Eintrag aus dem Projekt ableiten und anlegen oder aktualisieren */
  WB.portalStatus = function (p) {
    if (p.phase === 'einsatz') return 'Live';
    if (p.phase === 'erproben') return 'Pilot';
    if (p.phase === 'bauen') return 'In Entwicklung';
    return 'In Planung';
  };
  WB.portalEntry = function (p) {
    var d = p.daten || {};
    return {
      titel: p.titel, kurz: d['portal.text'] || p.kurz || '', status: WB.portalStatus(p),
      zielgruppe: d['klaeren.fuerwen'] || '', kontakt: d['einsatz.betreut'] || p.verantwortlich || '',
      link: d['einsatz.liveurl'] || '', bild: d['projekt.bild'] || '', bereich: d['idee.bereich'] || '',
      projektId: p.id, sichtbar: !!d['portal.sichtbar'] && !p.archiv
    };
  };
  WB.syncPortal = async function (store, p) {
    var want = WB.portalEntry(p);
    if (!p.portalId && !want.sichtbar) return p;
    if (p.portalId) {
      want.id = p.portalId;
      try { await store.update('portfolio', want, '*'); return p; }
      catch (e) { if (e.code !== 'fehlt') throw e; }
    }
    if (!want.sichtbar) { p.portalId = null; return p; }
    var made = await store.add('portfolio', want);
    p.portalId = made.id;
    return p;
  };

  /* ------------------------------------------------------------------ Fortschritt */
  WB.gateState = function (p, key) {
    var items = M.gateItems(key, p.daten), on = (p.daten || {})['gate.' + key] || {};
    var open = items.filter(function (i) { return !on[i.key]; });
    return {items: items, open: open, done: items.length - open.length, total: items.length};
  };
  WB.gateDone = function (p, key) { return WB.gateState(p, key).open.length === 0; };
  WB.missing = function (p) {
    return M.steckbrief.filter(function (f) { return f.required && U.empty((p.daten || {})['klaeren.' + f.key]); });
  };
  /* Laufzettel eines Schritts: was noch gelocht werden muss. auto = ergibt sich aus dem Steckbrief */
  WB.laufzettel = function (p, phase) {
    var ph = M.phase(phase || p.phase), d = p.daten || {};
    if (ph.key === 'klaeren') return M.steckbrief.filter(function (f) { return f.required; }).map(function (f) { return {key: f.key, label: f.frage, done: !U.empty(d['klaeren.' + f.key]), auto: true}; });
    if (!ph.gate) return [];
    var on = d['gate.' + ph.gate] || {};
    return M.gateItems(ph.gate, d).map(function (i) { return {key: i.key, label: i.label, kurz: i.kurz, mensch: !!i.mensch, done: !!on[i.key], gate: ph.gate}; });
  };

  /* Merkmale mit Zustand: offen = der zugehörige Punkt auf dem Laufzettel ist noch nicht gelocht (rot erst ab Bauen) */
  WB.merkmale = function (p) {
    var d = p.daten || {}, ab = M.phaseIndex(p.phase) >= 2;
    return M.merkmaleVon(d).map(function (m) {
      var g = m.check && ['pilot', 'live'].filter(function (k) { return M.gate(k).items.some(function (i) { return i.key === m.check && i.when === m.key; }); })[0];
      var offen = !!(g && !(d['gate.' + g] || {})[m.check]);
      return {m: m, offen: ab && offen, zeile: offen ? m.offen : m.klar};
    });
  };
  WB.farbe = function (id) { return (Number(id) || 0) % 7 + 1; };
  /* Zeichen für Ideen: gewählt oder aus dem Titel geraten */
  var ZEICHEN = [[/fahrzeug|auto|wagen|fuhrpark/i, 'car'], [/raum|zimmer|büro/i, 'door'], [/urlaub|übergabe|vertretung|reise/i, 'briefcase'], [/karte|standort|adress/i, 'map-pin'], [/termin|kalender|schicht|dienstplan|training/i, 'calendar'], [/checkliste|liste|formular/i, 'list'], [/mail|postfach|newsletter/i, 'mail'], [/foto|bild|video|medien/i, 'image'], [/geld|kosten|spende|steuer|rechnung/i, 'euro'], [/kolleg|personal|team|ehrenamt/i, 'users'], [/telefon|anruf/i, 'phone']];
  WB.zeichen = function (titel) { var h = ZEICHEN.filter(function (z) { return z[0].test(titel || ''); })[0]; return h ? h[1] : 'edit'; };

  /* ------------------------------------------------------------------ Prompt */
  var P = WB.prompt = {};
  function val(d, k) { var v = d[k]; return v == null ? '' : String(v).trim(); }
  P.rules = function (bausteine) {
    return (bausteine || []).filter(function (b) { return b.aktiv; }).sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); })
      .map(function (b) { return '## ' + b.name + '\n' + b.inhalt.trim(); }).join('\n\n');
  };
  /* Bausteine zur Auswahl: zuerst Claudes Vorschläge vom letzten Mal, dann die festen des Schritts */
  P.karten = function (p) {
    var ph = M.phase(p.phase) || M.phases[0], d = p.daten || {}, w = [];
    if (M.phaseIndex(p.phase) >= 2) {
      w = (Array.isArray(d['bauen.weiter']) ? d['bauen.weiter'] : []).slice(0, 3);
      if (!w.length && val(d, 'bauen.naechstes')) w = [{titel: val(d, 'bauen.naechstes')}];
    }
    w = w.map(function (x, i) { return {key: 'w' + i, label: String(x.titel).replace(/\.$/, ''), fertig: x.fertig || '', vorschlag: true, auftrag: ''}; });
    var fest = ph.karten.filter(function (k) { return !k.nurAnfang || (!w.length && !val(d, 'bauen.stand')); }), vor = '';
    if (p.phase === 'einsatz' && d['einsatz.review'] && new Date(d['einsatz.review']) <= new Date()) vor = 'review';
    if (p.phase === 'erproben' && (d['projekt.notizen'] || []).length) vor = 'feedback';
    return vor ? fest.filter(function (k) { return k.key === vor; }).concat(w, fest.filter(function (k) { return k.key !== vor; })) : w.concat(fest);
  };
  P.karte = function (p, key) { var ks = P.karten(p); return ks.filter(function (k) { return k.key === key; })[0] || ks[0]; };
  P.steckbrief = function (d) { return M.steckbrief.map(function (f) { var v = val(d, 'klaeren.' + f.key); return v ? f.label + ': ' + v.replace(/\s*\n+\s*/g, ' / ') : ''; }).filter(Boolean).concat(val(d, 'klaeren.abweichungen') ? ['Technik: ' + val(d, 'klaeren.abweichungen')] : []).join('\n'); };
  /* Steine, aus denen das Haus besteht. reihe: grund (was Claude weiß) | wand (Besonderheiten) | oben (Notizen).
     text = Zeile im Prompt, hilfe = was man beim Antippen liest, weg = lässt sich für heute weglassen, aus = liegt gar nicht erst dabei */
  P.steine = function (p, ctx, mitRegeln) {
    ctx = ctx || {}; var d = p.daten || {}, out = [], ab = M.phaseIndex(p.phase) >= 2, repo = val(d, 'bauen.repo'), datei = ab && repo && d['projekt.datei'];
    function add(key, reihe, label, icon, text, hilfe, x) { if (text || (x && x.leer)) out.push(Object.assign({key: key, reihe: reihe, label: label, icon: icon, text: text, hilfe: hilfe || text}, x || {})); }
    if (!ab) M.steckbrief.slice(0, 3).forEach(function (f) { var v = val(d, 'klaeren.' + f.key); add('s.' + f.key, 'grund', f.label, '', v, v, {feld: f, leer: !v}); });
    else {
      var sb = P.steckbrief(d);
      if (datei) add('datei', 'grund', 'Projektwissen', 'bookmark', 'Zuerst lesen: PROJEKT.md in ' + repo, 'Claude liest zuerst die Datei PROJEKT.md auf GitHub. Dort steht alles, was bisher vereinbart ist.', {weg: true});
      else add('steckbrief', 'grund', 'Beschreibung', 'bookmark', sb && '## Beschreibung\n' + sb + (repo ? '\nLeg daraus PROJEKT.md in ' + repo + ' an.' : ''), sb, {weg: true});
      add('stand', 'grund', 'Stand' + (p.version ? ' ' + p.version : ''), 'layers', val(d, 'bauen.stand') && 'Stand: ' + val(d, 'bauen.stand'), val(d, 'bauen.stand'), {weg: true});
      var ents = (ctx.entscheidungen || []).slice().sort(function (a, b) { return new Date(b.erstellt) - new Date(a.erstellt); }).slice(0, 5).map(function (e) { return e.titel; }).join(' · ');
      if (!datei) add('entscheidungen', 'grund', 'Entschieden', 'check', ents && 'Entschieden: ' + ents, ents, {weg: true});
    }
    WB.merkmale(p).forEach(function (x) { add('m.' + x.m.key, 'wand', x.m.kurz, x.m.icon, x.zeile, x.m.hilfe, {merkmal: x.m.key, offen: x.offen}); });
    var pr = ab ? WB.laufzettel(p).filter(function (i) { return !i.done && !i.mensch; }) : [];
    if (pr.length) add('pruefen', 'wand', 'Mitprüfen', 'list', 'Bitte mitprüfen: ' + pr.map(function (i) { return i.kurz; }).join(', ') + '.', 'Claude prüft nebenbei: ' + pr.map(function (i) { return i.label; }).join(', ') + '.', {weg: true});
    (Array.isArray(d['projekt.notizen']) && ab ? d['projekt.notizen'] : []).forEach(function (n, i) { add('n.' + i, 'oben', n.t, '', n.t, n.t, {notiz: i, weg: true, nkey: n.am || n.t}); });
    if (mitRegeln && (ctx.bausteine || []).length) add('grundsaetze', 'grund', 'Regeln', 'file', P.rules(ctx.bausteine).replace(/^## /gm, '## Regel: '), 'Eure Regeln stehen ganz im Prompt, weil du ohne Claude-Projekt arbeitest.');
    return out;
  };
  /* opts: {text, ziel, karte, mitRegeln, wahl: {stein: false}}; ctx: {entscheidungen, bausteine}
     Oben steht, was heute dran ist. Darunter nur, was Claude dafür wissen muss. */
  P.build = function (p, opts, ctx) {
    opts = opts || {}; ctx = ctx || {};
    var ph = M.phase(p.phase) || M.phases[0], ab = M.phaseIndex(p.phase) >= 2, w = opts.wahl || {}, k = P.karte(p, opts.karte), st = P.steine(p, ctx, opts.mitRegeln), text = k.gross ? String(opts.text || '').trim() : '', L = [];
    var ziel = ab ? String(opts.ziel != null ? opts.ziel : k.fertig || '').trim() : val(p.daten || {}, 'klaeren.fertig');
    st.forEach(function (x) { x.drin = !!x.text && (w[x.nkey || x.key] == null ? !x.aus : !!w[x.nkey || x.key]); });
    function drin(f) { return st.filter(function (x) { return x.drin && f(x); }); }
    function eins(key) { return drin(function (x) { return x.key === key; }).map(function (x) { return x.text; })[0] || ''; }
    L.push('# ' + p.titel + ' · ' + ph.label + (p.version ? ' · v' + p.version : ''));
    var heute = k.vorschlag ? k.label + '.' : k.auftrag;
    if (heute || !text) L.push('Heute: ' + (heute + (k.gross && !text && k.leer ? (heute ? ' ' : '') + k.leer : '')));
    if (text) L.push(heute ? (ab ? text : 'Mein Text:\n' + text) : 'Heute: ' + text);
    if (ab && ziel) L.push('Klappt, wenn: ' + ziel.replace(/^(klappt|fertig),? wenn:?\s*/i, ''));
    var rest = [eins('datei'), ab ? eins('steckbrief') : (function () { var sb = P.steckbrief(p.daten || {}); return sb ? '## Bisherige Beschreibung\n' + sb : ''; })(), eins('stand'), eins('entscheidungen')];
    var no = drin(function (x) { return x.reihe === 'oben'; }); if (no.length) rest.push((k.key === 'feedback' ? 'Rückmeldungen' : 'Außerdem, wenn es zu heute passt') + ':\n' + no.map(function (x) { return '- ' + x.text; }).join('\n'));
    var me = drin(function (x) { return x.merkmal; }); if (me.length) rest.push('Wichtig: ' + me.map(function (x) { return x.text; }).join('. ') + '.');
    rest.push(eins('pruefen')); rest = rest.filter(Boolean); if (rest.length) L.push('', rest.join('\n'));
    if (!ab) { var fehlt = WB.missing(p); if (fehlt.length && fehlt.length < 4) L.push('Das fehlt noch: ' + fehlt.map(function (f) { return f.frage; }).join(' ')); }
    L.push('', eins('grundsaetze') || 'Es gelten die Regeln aus dem Claude-Projekt „Werkbank“.');
    var out = L.join('\n') + '\n';
    return {text: out, chars: out.length, steine: st, karte: k, karten: P.karten(p), ziel: ziel, ab: ab, worte: (heute + ' ' + text).trim().split(/\s+/).filter(Boolean).length, eigen: text.split(/\s+/).filter(Boolean).length};
  };
  P.abschluss = function () { return 'Feierabend. Antworte nur mit diesem Block:\n' + M.abschluss; };
  /* Titel aus dem ersten Satz, bis Claude einen besseren vorschlägt */
  WB.titelAus = function (t) {
    var x = String(t || '').trim().split(/[.!?\n:–]/)[0].replace(/^(ich|wir)\s+(möchte[n]?|hätte[n]?|brauche[n]?|will|wollen|bräuchte[n]?)\s+(gern[e]?\s+)?((eine?[nrms]?|die|der|das|den)\s+)?/i, '').trim(), w = x.split(/\s+/).slice(0, 5).join(' ').replace(/[,;]$/, '');
    w = w || 'Neue Idee'; return U.trunc(w.charAt(0).toUpperCase() + w.slice(1), 60);
  };

  /* ------------------------------------------------------------------ Abschluss lesen */
  var H = WB.harvest = {};
  H.extract = function (raw) {
    raw = String(raw || '');
    var m = raw.match(/```+\s*werkbank\s*\n([\s\S]*?)```/i);
    if (m) return m[1];
    var blocks = raw.match(/```+[a-z]*\s*\n[\s\S]*?```/gi) || [];
    for (var i = blocks.length - 1; i >= 0; i--) if (/"(stand|naechstes|weiter|steckbrief|beschreibung|werkbank)"/.test(blocks[i])) return blocks[i].replace(/^```+[a-z]*\s*\n/i, '').replace(/```$/, '');
    var a = raw.indexOf('{'), b = raw.lastIndexOf('}');
    return a >= 0 && b > a ? raw.slice(a, b + 1) : '';
  };
  H.parseJson = function (s) {
    try { return JSON.parse(s); } catch (e1) {
      try { return JSON.parse(s.replace(/,\s*([}\]])/g, '$1')); } catch (e2) { throw WbError('json', 'Der Block ist beim Kopieren kaputtgegangen.', e2.message); }
    }
  };
  /* Ergebnis: {stand, version, naechstes, decisions, erledigt:[{gate,key,label}], felder:[{key,label,neu}], warnings, raw} */
  H.read = function (raw, p) {
    var src = H.extract(raw);
    if (!src.trim()) throw WbError('leer', 'Darin ist kein Ergebnis für die Werkbank.', 'Erwartet: ```werkbank … ```');
    var j = H.parseJson(src), d = p.daten || {}, out = {decisions: [], erledigt: [], felder: [], warnings: [], raw: src.trim()};
    out.stand = String(j.stand || j.zusammenfassung || '').trim();
    out.version = String(j.version || '').trim().replace(/^v/i, '');
    out.geprueft = String(j.geprueft || j['geprüft'] || '').trim();
    if (/^…?$/.test(out.stand)) out.stand = ''; if (/^…?$/.test(out.geprueft)) out.geprueft = '';
    var wt = j.weiter || j.naechstes || j['nächstes'] || [];
    out.weiter = (Array.isArray(wt) ? wt : [wt]).map(function (x) { return typeof x === 'string' ? {titel: x.trim(), fertig: ''} : {titel: String((x && x.titel) || '').trim(), fertig: String((x && x.fertig) || '').trim()}; }).filter(function (x) { return x.titel && x.titel !== '…'; }).slice(0, 3);
    out.naechstes = out.weiter.length ? out.weiter[0].titel : '';
    out.projektdatei = j.projektdatei === true;
    var leer = function (x) { return !x || /^…?$/.test(String(x).trim()); }, b = j.beschreibung || {};
    out.projekt = leer(j.projekt) || /Name aus dem Prompt/.test(j.projekt) ? '' : String(j.projekt).trim();
    out.repo = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/.test(j.repo || '') ? j.repo : '';
    out.titel = leer(b.titel) ? '' : U.trunc(String(b.titel).trim(), 60); out.kurz = leer(b.kurz) ? '' : U.trunc(String(b.kurz).trim(), 90);
    out.merkmale = (Array.isArray(b.merkmale) ? b.merkmale : []).filter(function (k) { return M.merkmal(k); });
    (Array.isArray(j.entscheidungen) ? j.entscheidungen : []).forEach(function (e) {
      if (typeof e === 'string') e = {titel: e};
      var t = String((e && (e.titel || e.title)) || '').trim();
      if (t) out.decisions.push({titel: t, grund: String(e.grund || e.begruendung || '').trim()});
    });
    out.notizen = [];
    (Array.isArray(j.erledigt) ? j.erledigt : []).forEach(function (k) {
      var nn = function (x) { return String(x).toLowerCase().replace(/[^a-z0-9äöüß]+/g, ' ').trim(); }, kn = nn(k), treffer = kn.length > 5 && (d['projekt.notizen'] || []).filter(function (n) { var t = nn(n.t); return t === kn || (kn.length > 11 && t.indexOf(kn) === 0) || (t.length > 11 && kn.indexOf(t) === 0); })[0];
      if (treffer) { if (out.notizen.indexOf(treffer.t) < 0) out.notizen.push(treffer.t); return; }
      k = String(k).trim().toLowerCase(); var hit = null;
      ['pilot', 'live'].forEach(function (g) { M.gateItems(g, d).forEach(function (i) { if (!hit && (i.key === k || i.label.toLowerCase() === k || i.kurz.toLowerCase() === k)) hit = {gate: g, key: i.key, label: i.label, mensch: !!i.mensch}; }); });
      if (hit && !((d['gate.' + hit.gate] || {})[hit.key])) out.erledigt.push(hit); else if (!hit) out.warnings.push('Nicht zugeordnet: „' + U.trunc(String(k), 80) + '“.');
    });
    var f = Object.assign({}, j.felder || {}), sb = Object.assign({}, j.steckbrief || {}, b);
    M.steckbrief.forEach(function (x) { var v = sb[x.kurz] || sb[x.key]; if (!leer(v)) f[x.key] = v; });
    Object.keys(f).forEach(function (k) {
      var key = k.indexOf('.') < 0 ? 'klaeren.' + k : k, fd = M.field(key);
      if (!fd || fd.type === 'multi' || fd.type === 'gate') { out.warnings.push('Feld „' + k + '“ übersprungen.'); return; }
      var v = String(f[k] == null ? '' : f[k]).trim(); if (v && v !== String(d[key] || '')) out.felder.push({key: key, label: fd.label, neu: U.trunc(v, 20000)});
    });
    if (out.version && p.version && out.version === p.version) out.versionSame = true;
    return out;
  };

  /* ------------------------------------------------------------------ Einrichtung (Verwaltung) */
  var S = WB.setup = {};
  S.check = async function (sp) {
    var lists = await sp.req('GET', 'web/lists?$select=Title,ItemCount,Id&$top=500'), have = {};
    (lists.results || []).forEach(function (l) { have[l.Title] = l; });
    var out = [];
    for (var i = 0; i < WB.schema.length; i++) {
      var def = WB.schema[i], title = C.lists[def.key], l = have[title], row = {def: def, title: title, exists: !!l, count: l ? l.ItemCount : 0, missing: [], unindexed: []};
      if (l) {
        var fs = await sp.req('GET', sp.list(title) + '/fields?$select=InternalName,Indexed&$top=500'), got = {};
        (fs.results || []).forEach(function (f) { got[f.InternalName] = f; });
        def.fields.forEach(function (f) { if (!got[f.name]) row.missing.push(f); else if (f.indexed && !got[f.name].Indexed) row.unindexed.push(f); });
      } else { row.missing = def.fields.slice(); row.unindexed = def.fields.filter(function (f) { return f.indexed; }); }
      out.push(row);
    }
    return out;
  };
  S.ensure = async function (sp, row, log) {
    log = log || function () {};
    var title = row.title, path = sp.list(title);
    if (!row.exists) {
      await sp.req('POST', 'web/lists', {body: {__metadata: {type: 'SP.List'}, AllowContentTypes: true, BaseTemplate: 100, ContentTypesEnabled: false, Description: row.def.desc, Title: title}});
      log('Liste „' + title + '“ angelegt.'); row.exists = true;
    }
    for (var i = 0; i < row.missing.length; i++) {
      var f = row.missing[i];
      await sp.req('POST', path + '/fields/createfieldasxml', {body: {parameters: {__metadata: {type: 'SP.XmlSchemaFieldCreationInformation'}, SchemaXml: fieldXml(f), Options: 8 + (f.view ? 16 : 0)}}});
      log('Spalte „' + f.label + '“ angelegt.');
    }
    for (var k = 0; k < row.unindexed.length; k++) {
      var u = row.unindexed[k];
      if (row.missing.indexOf(u) >= 0) continue;
      await sp.req('MERGE', path + "/fields/getbyinternalnameortitle('" + u.name + "')", {body: {__metadata: {type: 'SP.Field'}, Indexed: true}});
      log('Index für „' + u.label + '“ angelegt.');
    }
    row.missing = []; row.unindexed = [];
    sp._types = {};
  };

  /* Standard-Bausteine, die in der Liste noch fehlen */
  S.missingBausteine = function (have) {
    var keys = {}; (have || []).forEach(function (b) { keys[b.key] = 1; });
    return M.bausteine.filter(function (b) { return !keys[b.key]; });
  };
  S.defaultBaustein = function (key) {
    var b = M.bausteine.filter(function (x) { return x.key === key; })[0];
    return b ? {name: b.name, key: b.key, kategorie: 'Grundsätze', inhalt: b.inhalt, phasen: [], bedingung: '', aktiv: true, version: 1, sort: b.sort} : null;
  };
  S.seedBausteine = async function (store, have, log) {
    var miss = S.missingBausteine(have);
    for (var i = 0; i < miss.length; i++) { await store.add('bausteine', S.defaultBaustein(miss[i].key)); if (log) log('Baustein „' + miss[i].name + '“ angelegt.'); }
    return miss.length;
  };

  /* Freigaben: WB_Portfolio für alle lesbar, WB_Ideen für alle beschreibbar (nur eigene Einträge), Websiteobjekte lesbar */
  S.targets = function () {
    return [
      {key: 'portfolio', label: '„' + C.lists.portfolio + '“ für alle lesen', role: 2, path: function (sp) { return Promise.resolve(sp.list(C.lists.portfolio)); }},
      {key: 'ideen', label: '„' + C.lists.ideen + '“ für alle beitragen (nur eigene Einträge)', role: 3, own: true, path: function (sp) { return Promise.resolve(sp.list(C.lists.ideen)); }},
      {key: 'assets', label: 'Websiteobjekte (Skripte) für alle lesen', role: 2, path: async function (sp) { var r = await sp.req('GET', "web/lists?$select=Id,EntityTypeName&$filter=EntityTypeName eq 'SiteAssets'"); var l = (r.results || [])[0]; if (!l) throw WbError('fehlt', 'Die Bibliothek Websiteobjekte fehlt.'); return "web/lists(guid'" + l.Id + "')"; }}
    ];
  };
  function everyoneLogin() { var t = (W._spPageContextInfo || {}).aadTenantId; return t ? 'c:0-.f|rolemanager|spo-grid-all-users/' + t : null; }
  S.shareStatus = async function (sp, target) {
    var path = await target.path(sp);
    var l = await sp.req('GET', path + '?$select=HasUniqueRoleAssignments,ReadSecurity,WriteSecurity');
    var ra = await sp.req('GET', path + '/roleassignments?$expand=Member,RoleDefinitionBindings&$top=200');
    var everyone = (ra.results || []).filter(function (a) { return /spo-grid-all-users|^c:0\(\.s\|true$/i.test(a.Member.LoginName || ''); })[0];
    return {unique: l.HasUniqueRoleAssignments, everyone: !!everyone, role: everyone ? everyone.RoleDefinitionBindings.results.map(function (r) { return r.Name; }).join(', ') : '', own: l.ReadSecurity === 2 && l.WriteSecurity === 2};
  };
  S.share = async function (sp, target, log) {
    log = log || function () {};
    var login = everyoneLogin();
    if (!login) throw WbError('fehlt', 'Die Kennung des Mandanten wurde nicht gefunden. Bitte die Freigabe von Hand setzen.', '_spPageContextInfo.aadTenantId fehlt');
    var path = await target.path(sp);
    var u = await sp.req('POST', 'web/ensureuser', {body: {logonName: login}});
    var role = await sp.req('GET', 'web/roledefinitions/getbytype(' + target.role + ')?$select=Id,Name');
    var l = await sp.req('GET', path + '?$select=HasUniqueRoleAssignments');
    if (!l.HasUniqueRoleAssignments) { await sp.req('POST', path + '/breakroleinheritance(copyRoleAssignments=true,clearSubscopes=true)'); log('Berechtigungsvererbung beendet, bestehende Rechte übernommen.'); }
    await sp.req('POST', path + '/roleassignments/addroleassignment(principalid=' + u.Id + ',roledefid=' + role.Id + ')');
    log('„Jeder außer externen Benutzern“ erhält „' + role.Name + '“.');
    if (target.own) {
      try { await sp.req('MERGE', path, {body: {__metadata: {type: 'SP.List'}, ReadSecurity: 2, WriteSecurity: 2}}); log('Nur eigene Einträge lesen und bearbeiten.'); }
      catch (e) { log('Elementrechte bitte von Hand setzen: Listeneinstellungen → Erweiterte Einstellungen → nur eigene Elemente.'); }
    }
  };

  /* Sicherung aller Listen als JSON */
  WB.exportAll = async function (store) {
    var out = {werkbank: WB.version, methode: M.version, exportiert: U.iso(), quelle: store.mode === 'demo' ? 'Demo' : siteUrl()};
    var keys = Object.keys(C.lists);
    for (var i = 0; i < keys.length; i++) { try { out[keys[i]] = await store.all(keys[i]); } catch (e) { out[keys[i]] = {fehler: e.message}; } }
    return out;
  };

  /* Einbettungs-Snippets für die Verwaltung */
  WB.snippet = function (view, base) {
    var site = siteUrl().replace(location.origin, '') || '/sites/Werkbank';
    base = base || (site + '/SiteAssets/werkbank/');
    var cfg = view === 'projekte' ? "{siteUrl:'" + site + "'}" : "{siteUrl:'" + site + "'}";
    return '<div id="werkbank-' + view + '" data-werkbank="' + view + '"></div>\n<script>window.WERKBANK_CONFIG=' + cfg + ';</script>\n<script src="' + base + 'werkbank-loader.js"></script>';
  };
})(window);

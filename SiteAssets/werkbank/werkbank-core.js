/*! Werkbank – Kern 1.0
 * Konfiguration, SharePoint-Anbindung, Demo-Speicher, Prompt-Generator, Abschluss-Leser, Einrichtung.
 * Keine Abhängigkeiten außer werkbank-methode.js (vorher laden). Klar wird nur in der Oberfläche gebraucht.
 */
(function (W) {
  'use strict';
  var WB = W.WB = W.WB || {};
  var M = WB.method;
  WB.version = '4.5.0';

  /* ------------------------------------------------------------------ Konfiguration */
  var C = WB.config = Object.assign({
    mode: 'auto',            /* auto | sharepoint | demo */
    siteUrl: null,           /* Website der Werkbank, z. B. '/sites/Werkbank'. Leer = aktuelle Website */
    lists: {
      projekte: 'WB_Projekte', entscheidungen: 'WB_Entscheidungen', sessions: 'WB_Sessions',
      bausteine: 'WB_Bausteine', ideen: 'WB_Ideen', portfolio: 'WB_Portfolio'
    },
    demoKey: 'werkbank-demo-v8',
    look: 'karton',           /* karton | klar | papier */
    bilder: 'SiteAssets/werkbank/bilder',  /* Ordner für Bildschirmfotos, auf der Website der Werkbank */
    /* Ordner mit kontext/ und klar/, auf den die Prompts zum Nachlesen verweisen */
    kontext: {basis: 'https://raw.githubusercontent.com/ElSchmoko/Werkbank/main/SiteAssets/'},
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
  /* Bausteine der Abteilung: Standard aus der Methode, darüber eigene Fassungen und eigene Bausteine aus der Liste */
  WB.bibliothek = function (liste) {
    liste = liste || [];
    var l = M.kontext.map(function (b) { var e = liste.filter(function (x) { return x.key === 'kontext-' + b.key; })[0]; return Object.assign({}, b, e ? {eintrag: e, aktiv: e.aktiv, inhalt: e.inhalt.split('\n').map(function (z) { return z.replace(/^\s*-\s*/, '').trim(); }).filter(Boolean)} : {}); });
    return l.concat(liste.filter(function (x) { return /^eigen-/.test(x.key); }).map(function (e) { return {key: e.key, gruppe: 'eigen', name: e.name, icon: 'pin', kurz: e.kategorie || '', aktiv: e.aktiv, link: e.bedingung || '', eintrag: e, inhalt: e.inhalt.split('\n').map(function (z) { return z.replace(/^\s*-\s*/, '').trim(); }).filter(Boolean)}; }));
  };
  /* Welche Bausteine für ein Projekt gelten. projekt.kontext merkt sich nur, was von Hand gewählt wurde. */
  WB.kontext = function (p, bib) {
    var d = p.daten || {}, hand = d['projekt.kontext'] || {}, f = M.flags(d), ms = WB.merkmale(p);
    return (bib || WB.bibliothek()).map(function (b) {
      var h = hand[b.key] || {}, m = b.merkmal && ms.filter(function (x) { return x.m.key === b.merkmal; })[0], vonSelbst = b.merkmal ? !!m || !!b.aktiv && (d['projekt.nein'] || []).indexOf(b.merkmal) < 0 : !!b.aktiv || (b.mit || []).some(function (k) { return f.indexOf(k) >= 0; });
      return {b: b, an: b.merkmal ? vonSelbst : h.an != null ? h.an : vonSelbst, offen: !!(m && m.offen), zeile: m ? m.zeile : '', wahl: (b.wahl || []).map(function (w) { return {w: w, an: h.wahl ? h.wahl.indexOf(w.key) >= 0 : !!w.an}; })};
    });
  };
  WB.basis = function (ctx) { var b = (ctx && ctx.basis) || C.kontext.basis; return b.replace(/\/?$/, '/'); };
  P.satz = function (p) { return M.saetze[(M.phase(p.phase) || M.phases[0]).satz]; };
  P.vorschlaege = function (p) {
    var d = p.daten || {}, w = (Array.isArray(d['bauen.weiter']) ? d['bauen.weiter'] : []).slice(0, 3);
    if (!w.length && val(d, 'bauen.naechstes')) w = [{titel: val(d, 'bauen.naechstes')}];
    return w.map(function (x) { return {titel: String(x.titel).replace(/\.$/, ''), fertig: String(x.fertig || '').replace(/\.$/, '')}; });
  };
  P.arten = function (p) { return (M.phase(p.phase) || {}).arten || []; };
  P.art = function (p, satz) { return P.arten(p).filter(function (a) { return a.satz === satz; })[0] || null; };
  /* Was gerade in den Lücken steht. Ab „Bauen“ ist der Satz vorausgefüllt: kopieren reicht. */
  P.werte = function (p) {
    var d = p.daten || {}, w = {}, no = Array.isArray(d['projekt.notizen']) ? d['projekt.notizen'] : [];
    w.achte = (d['projekt.achte'] || []).map(function (t) { return {k: t, p: t, eigen: true}; }); w.kontext = [];
    if (M.phaseIndex(p.phase) < 2) {
      ['was', 'wer', 'ablauf', 'womit', 'zuerst', 'leute', 'stunden', 'klappt', 'ohne'].forEach(function (k) { w[k] = val(d, 'klaeren.' + M.luecken[k].feld).replace(/\.$/, ''); });
      w.dazu = val(d, 'idee.idee') ? [{k: val(d, 'idee.idee'), p: val(d, 'idee.idee'), idee: true}] : []; return w;
    }
    var s = d['projekt.satz'] || {}; if (s.schritt && s.schritt !== p.phase) s = {};
    var arten = P.arten(p), v = P.vorschlaege(p), erste = !v.length && !val(d, 'bauen.stand'), a = arten[0];
    if (p.phase === 'einsatz' && d['einsatz.review'] && new Date(d['einsatz.review']) <= new Date()) a = arten[2];
    if (p.phase === 'erproben' && !no.length && v.length) a = arten[2];
    w.art = s.art != null ? s.art : a.satz; a = P.art(p, w.art);
    var vor = a && s.art == null ? (a.vorschlaege ? (v.length ? v[0].titel : erste ? M.ersteVersion[0] : '') : a.wahl[0][0]) : '';
    w.was = s.was != null ? s.was : vor;
    var tr = v.filter(function (x) { return x.titel === w.was; })[0];
    w.klappt = s.klappt != null ? s.klappt : tr ? tr.fertig : w.was === M.ersteVersion[0] ? M.ziele[3][0] : (a && a.klappt) || '';
    w.dazu = no.map(function (n, i) { return {k: n.t, p: M.lang(n.t, [(M.phase(p.phase) || {}).dazu]), notiz: i}; });
    return w;
  };
  /* Auswahl zu einer Lücke: {k: kurz im Satz, p: was in den Prompt kommt, von: 'KI' | 'Notiz', …} */
  P.wahl = function (p, key, w) {
    w = w || P.werte(p); var g = M.luecken[key], ab = M.phaseIndex(p.phase) >= 2, ph = M.phase(p.phase), d = p.daten || {}, a = ab && P.art(p, w.art), out = [];
    function auf(l) { (l || []).forEach(function (x) { if (!out.some(function (o) { return o.k === x[0]; })) out.push({k: x[0], p: x[1]}); }); }
    if (key === 'art') return P.arten(p).map(function (x) { return {k: x.satz, p: x.regel}; });
    if (key === 'kontext') return [];
    if (key === 'dazu') { auf(ph.dazu); return out.filter(function (o) { return !w.dazu.some(function (x) { return x.k === o.k; }); }); }
    if (key === 'was' && !ab) return M.typen.filter(function (t) { return t.name; }).map(function (t) { return {k: t.name, p: t.lang.split('. ')[0], start: t.satz + ' für ', satz: t.satz}; });
    if (g.typ) { auf(M.typ(val(d, 'klaeren.typ') || M.typVon(w.was))[key]); return out; }
    if (key === 'was' && ab) {
      if (a && a.vorschlaege) P.vorschlaege(p).forEach(function (x) { out.push({k: x.titel, p: x.fertig ? 'Fertig, wenn ' + x.fertig : x.titel, von: 'KI'}); });
      if (a && a.vorschlaege && !val(d, 'bauen.stand')) auf([M.ersteVersion]);
      if (a && a.notizen) (d['projekt.notizen'] || []).slice(0, 3).forEach(function (n) { out.push({k: n.t, p: M.lang(n.t, [ph.dazu]), von: 'Notiz'}); });
      P.arten(p).forEach(function (x) { if (x.kurz) out.push(x.start ? {k: x.kurz, p: x.regel, start: x.start} : {k: x.kurz, p: x.wahl[0][1], art: x.satz, was: x.wahl[0][0]}); });
      /* Eigene Vorschläge reichen; die allgemeinen kommen nur, wenn es sonst nichts gibt */
      if (a && !a.kurz && !out.some(function (o) { return o.von; })) auf(a.wahl); return out.slice(0, 6);
    }
    if (key === 'klappt' && ab) {
      var tr = P.vorschlaege(p).filter(function (x) { return x.titel === w.was && x.fertig; })[0]; if (tr) out.push({k: tr.fertig, p: tr.fertig, von: 'KI'});
      if (a && a.klappt) auf([[a.klappt, M.lang(a.klappt, [M.ziele, g.wahl])]]);
      if (val(d, 'klaeren.fertig') && !out.some(function (o) { return o.k === val(d, 'klaeren.fertig'); })) out.push({k: val(d, 'klaeren.fertig'), p: P.lang('klappt', val(d, 'klaeren.fertig')), von: 'Beschreibung'});
    }
    auf(g.wahl); return out;
  };
  P.lang = function (key, t, p, w) {
    var a = p && w && P.art(p, w.art);
    return M.lang(t, key === 'klappt' ? [M.luecken.klappt.wahl, M.ziele] : key === 'was' ? [p && M.phaseIndex(p.phase) >= 2 ? [M.ersteVersion].concat((a && a.wahl) || [], (a && a.notizen && (M.phase(p.phase) || {}).dazu) || []) : M.typen.map(function (x) { return [x.satz, x.lang]; })] : M.luecken[key].typ ? M.typen.map(function (x) { return x[key]; }) : M.luecken[key].zahl ? [] : [M.luecken[key].wahl]);
  };
  P.steckbrief = function (d) {
    return M.steckbrief.map(function (f) { var v = val(d, 'klaeren.' + f.key); return v ? f.label + ': ' + punkt(P.lang(f.luecke, v).replace(/\s*\n+\s*/g, ' / ')) : ''; }).filter(Boolean).concat(val(d, 'klaeren.abweichungen') ? ['Technik: ' + punkt(val(d, 'klaeren.abweichungen'))] : []).join('\n');
  };
  function punkt(t) { t = String(t || '').trim(); return /[.!?…“]$/.test(t) ? t : t + '.'; }
  /* Name der Datei zum Hochladen */
  P.dateiname = function (titel) { return 'Kontext ' + String(titel || 'Werkbank').replace(/[^\wäöüÄÖÜß -]/g, '').trim() + '.md'; };
  /* opts: {werte, datei: true = Kontext kommt als hochgeladene Datei statt im Prompt}; ctx: {entscheidungen, bib, basis}
     Gibt den Prompt in Teilen zurück: q = aus welcher Antwort, sek = Abschnitt. Der Prompt trägt allein: Wer ihn liest, braucht kein Vorwissen. */
  /* Die Startdatei steht nur als Marke im gespeicherten Prompt und wird erst beim Kopieren eingesetzt */
  P.MARKE = '{{STARTDATEI}}';
  P.voll = function (t) { return String(t || '').split(P.MARKE).join(WB.startdatei || ''); };
  P.build = function (p, opts, ctx) {
    opts = opts || {}; ctx = ctx || {};
    var ph = M.phase(p.phase) || M.phases[0], ab = M.phaseIndex(p.phase) >= 2, d = p.daten || {}, w = opts.werte || P.werte(p), T = [], repo = val(d, 'bauen.repo'), sek = '', url = WB.basis(ctx);
    var ko = WB.kontext(p, ctx.bib).filter(function (x) { return x.an; }), hat = function (k) { return ko.some(function (x) { return x.b.key === k; }); }, dateien = ko.filter(function (x) { return x.b.datei; }), anhang = opts.datei && dateien.length ? P.dateiname(p.titel) : '', start = !ab && !anhang && hat('architektur') && WB.startdatei;
    function neu(q, t, x) { if (t) T.push(Object.assign({q: q, t: t, sek: sek}, x || {})); }
    function teil(k, titel) { sek = k; neu('auto', '\n## ' + titel, {kopf: true}); }
    function lang(k) { return P.lang(k, w[k], p, w); }
    function schritte(l) { l.filter(Boolean).forEach(function (t, i) { neu('auto', (i + 1) + '. ' + t); }); }
    var pruef = 'Prüf das Ergebnis gegen „Fertig ist es, wenn“ und berichte in wenigen Zeilen: geprüft, behoben, offen.';

    sek = 'kopf'; neu('auto', '# ' + p.titel + ' · ' + (ab ? ph.label : 'Plan und Prototyp') + (p.version ? ' · v' + p.version : ''), {kopf: true});
    neu('auto', ab ? 'Wir entwickeln ein Werkzeug der Caritas Berlin weiter.' + (anhang ? '' : ' Alles Nötige steht hier.') : 'Entwickle mit mir ein Werkzeug für die Caritas Berlin: Deine Antwort auf diese Nachricht enthält beides, einen kurzen Plan und einen lauffähigen Prototyp. ' + (anhang ? '' : 'Alles Nötige steht hier.'));
    if (anhang) neu('auto', 'Angehängt ist die Datei „' + anhang + '“. Sie enthält unser Designsystem, die Architektur, alle Vorgaben und lauffähige Vorlagen. Lies sie ganz, bevor du beginnst. Siehst du keinen Anhang, sag nur das und warte.');

    if (!ab) {
      teil('aufgabe', 'Aufgabe');
      neu('was', w.was && 'Was: ' + punkt(lang('was'))); neu('wer', w.wer && 'Für wen: ' + punkt(lang('wer'))); neu('leute', w.leute && 'Nutzung: rund ' + w.leute + '.');
      neu('ablauf', w.ablauf && 'Ablauf: ' + punkt(lang('ablauf'))); neu('womit', w.womit && 'Daten: ' + punkt(lang('womit'))); neu('zuerst', w.zuerst && 'Startseite: ' + punkt(lang('zuerst')));
      neu('stunden', w.stunden && 'Aufwand heute: ' + w.stunden + ' pro Woche. Das soll deutlich weniger werden.');
      neu('klappt', w.klappt && 'Ziel: ' + punkt(lang('klappt'))); neu('ohne', w.ohne && 'Vorerst ohne: ' + punkt(lang('ohne'))); if (w.dazu.length) neu('dazu', 'Außerdem: ' + w.dazu.map(function (x) { return punkt(x.p); }).join(' '));
      var f = ['wer', 'ablauf', 'womit', 'zuerst'].filter(function (k) { return !w[k]; }); if (f.length && w.was) neu('auto', 'Noch offen, entscheide selbst und nenn es im Plan: ' + f.map(function (k) { return {wer: 'für wen', ablauf: 'Ablauf', womit: 'Daten', zuerst: 'Startseite'}[k]; }).join(', ') + '.');
      teil('vorgehen', 'Vorgehen');
      neu('auto', 'Mach alle Schritte in einer Antwort. Warte nicht auf eine Freigabe und stell keine Rückfragen: Was offen ist, entscheidest du und nennst es als Annahme.');
      schritte(['Plan, höchstens 15 Zeilen: Ablauf mit den Ansichten dazu; Datenfelder mit Typ; Umsetzung der Vorgaben unter „Kontext“; Annahmen; was vorerst wegbleibt.',
        'Prototyp, direkt danach: eine einzige vollständige HTML-Datei mit CSS und JavaScript darin, ohne Bibliotheken und ohne etwas aus dem Netz zu laden. Ein Ablauf von Anfang bis Ende funktioniert wirklich, mit rund 15 realistischen Beispieleinträgen. Zeig sie in der Vorschau (Canvas, Artefakt), wenn du eine hast. Keine Auslassungen wie „Rest wie oben“.',
        anhang && hat('architektur') && 'Geh dabei vom Abschnitt „kontext/vorlage/start.html“ im Anhang aus. Übernimm seinen Klar-Kern (CSS) Zeile für Zeile. Brauchst du weitere Komponenten, nimm Markup und Regeln aus „komponenten.md“ und „klar.css“ im Anhang, statt eigene zu erfinden. Pass Konfiguration, Felder, Beispiele und Oberfläche an die Aufgabe an.',
        start && 'Geh dabei von der Startdatei am Ende aus. Übernimm den Klar-Kern (CSS) Zeile für Zeile, pass Konfiguration, Felder, Beispiele und Oberfläche an die Aufgabe an. Die Startdatei ist ein Anfang, keine Grenze: Gestalte die Ansichten so, wie es der Ablauf braucht.', pruef]);
    } else {
      var a = P.art(p, w.art), no = w.dazu.filter(function (x) { return x.k !== w.was; }), dazu = function () { if (no.length) neu('dazu', (ph.key === 'erproben' ? 'Beim Testen fiel auf:' : 'Nicht vergessen, wenn es heute passt:') + '\n' + no.map(function (x) { return '- ' + x.p; }).join('\n')); };
      teil('aufgabe', 'Heute');
      if (ph.key === 'erproben') dazu();
      neu('was', 'Heute ' + (w.art || 'machen wir') + ': ' + (w.was ? punkt(lang('was')) : 'Frag mich, was genau.')); if (a) neu('art', a.regel);
      neu('klappt', w.klappt && 'Fertig ist es, wenn ' + punkt(lang('klappt'))); if (ph.key !== 'erproben') dazu();
      teil('stand', 'Stand');
      if (repo && d['projekt.datei']) neu('auto', 'Beschreibung, Aufbau und Entscheidungen: PROJEKT.md in ' + repo);
      else { var sb = P.steckbrief(d); neu('auto', sb && sb + (repo ? '\nLeg daraus PROJEKT.md in ' + repo + ' an.' : '')); var en = (ctx.entscheidungen || []).slice().sort(function (x, y) { return new Date(y.erstellt) - new Date(x.erstellt); }).slice(0, 5).map(function (e) { return e.titel; }).join(' · '); neu('auto', en && 'Entschieden: ' + en); }
      neu('auto', val(d, 'bauen.stand') && 'Zuletzt: ' + val(d, 'bauen.stand')); neu('auto', WB.messung(p).satz && 'Gemessen: ' + WB.messung(p).satz);
      if (!val(d, 'bauen.stand') && !repo && !P.steckbrief(d)) T.pop();
      var pr = WB.laufzettel(p, ph.key).filter(function (i) { return !i.done && !i.mensch; });
      teil('vorgehen', 'Vorgehen');
      schritte([(repo && d['projekt.datei'] ? 'Lies zuerst PROJEKT.md und den vorhandenen Code' : 'Sieh dir zuerst den vorhandenen Code an') + '.',
        'Plan in höchstens fünf Zeilen, dann gleich umsetzen. Ändert sich etwas an Daten oder Rechten, halt nach dem Plan an und warte auf „Los“.',
        'Ändere nur, was dafür nötig ist. Liefere vollständige Dateien.', pruef + (pr.length ? ' Bitte mitprüfen: ' + pr.map(function (i) { return i.kurz; }).join(', ') + '.' : '')]);
    }

    if (ko.length || w.achte.length) {
      teil('kontext', 'Kontext'); neu('auto', 'Diese Vorgaben sind verbindlich.' + (anhang ? ' Die Einzelheiten stehen im Anhang.' : ''));
      ko.forEach(function (x) {
        var b = x.b, z = ['### ' + (b.titel || b.name)];
        if (b.link) z.push('Datei: ' + b.link);
        if (x.zeile) z.push('- **' + x.zeile + '.**');
        b.inhalt.forEach(function (t) { z.push('- ' + t); }); x.wahl.forEach(function (o) { if (o.an) z.push('- **' + o.w.name + ':** ' + o.w.satz); });
        neu('auto', z.join('\n'), {bst: b.key, name: b.name});
      });
      if (w.achte.length) neu('kontext', '### Eigene Vorgaben\n' + w.achte.map(function (x) { return '- ' + punkt(x.p); }).join('\n'), {bst: 'achte', name: 'Eigene Vorgaben'});
    }
    if (dateien.length && !anhang) neu('auto', '### Zum Nachlesen\nNur falls du Links öffnen kannst, nötig ist es nicht:\n' + dateien.map(function (x) { return '- ' + url + 'kontext/' + x.b.datei; }).join('\n') + (hat('design') ? '\n- ' + url + 'klar/2.0/doku/komponenten.md' : ''), {bst: 'links', name: 'Zum Nachlesen'});
    var fe = ko.filter(function (x) { return x.b.fertig; });
    if (fe.length) { teil('fertig', 'Fertig ist es, wenn'); neu('auto', fe.map(function (x) { return '- ' + x.b.name + ': ' + x.b.fertig; }).join('\n')); }
    teil('schluss', 'Zum Schluss'); neu('auto', 'Nicht jetzt, erst wenn ich „Feierabend“ schreibe: Dann antworte nur mit diesem Block.\n' + M.abschluss.replace('PROJEKT', p.titel.replace(/["\\]/g, '')));
    if (start) { teil('start', 'Startdatei'); neu('auto', '```html\n' + P.MARKE + '\n```'); }
    if (!ab) { teil('jetzt', 'Jetzt'); neu('auto', 'Schreib den Plan und gleich danach den vollständigen Prototyp. Beides in dieser Antwort.'); }
    var roh = T.map(function (x) { return (/^(###|\n##)/.test(x.t) && x.bst ? '\n' : '') + x.t; }).join('\n') + '\n', out = P.voll(roh);
    return {text: out, roh: roh, chars: out.length, teile: T, werte: w, ab: ab, kontext: ko, anhang: anhang, name: ab ? ('Heute ' + w.art + ' ' + w.was).trim() : 'Plan und Prototyp'};
  };
  P.abschluss = function (titel) { return 'Feierabend. Antworte nur mit diesem Block:\n' + M.abschluss.replace('PROJEKT', titel || 'Name aus dem Prompt'); };
  /* Vorher und jetzt: Menschen und Stunden pro Woche */
  WB.messung = function (p) {
    var d = p.daten || {}, l = d['einsatz.messung'], j = Array.isArray(l) && l.length ? l[l.length - 1] : null, v = {leute: M.wert(d['klaeren.leute']), stunden: M.wert(d['klaeren.stunden'])}, z = function (n) { return String(Math.round(n * 10) / 10).replace('.', ','); }, out = {vorher: v, jetzt: j, satz: '', kurz: ''};
    if (!j) return out; var t = [];
    if (j.stunden != null) { var diff = v.stunden != null ? v.stunden - j.stunden : null; t.push(v.stunden != null ? 'vorher ' + z(v.stunden) + ', jetzt ' + z(j.stunden) + ' Stunden pro Woche' : 'jetzt ' + z(j.stunden) + ' Stunden pro Woche'); if (diff != null) out.kurz = diff > 0 ? z(diff) + (diff === 1 ? ' Stunde' : ' Stunden') + ' pro Woche gespart' : diff < 0 ? z(-diff) + (diff === -1 ? ' Stunde' : ' Stunden') + ' pro Woche mehr als vorher' : 'Gleich viel Aufwand wie vorher'; }
    if (j.leute != null) t.push(z(j.leute) + (v.leute != null ? ' von geplant ' + z(v.leute) : '') + ' Menschen nutzen es'); out.satz = t.join('; ') + '.'; return out;
  };
  /* Titel aus dem ersten Satz, bis ein besserer vorgeschlagen wird */
  WB.titelAus = function (t) {
    var x = String(t || '').trim().split(/[.!?\n:–]/)[0].replace(/^(ich|wir)\s+(möchte[n]?|hätte[n]?|brauche[n]?|will|wollen|bräuchte[n]?)\s+(gern[e]?\s+)?/i, '').replace(/^(eine?[nrms]?|die|der|das|den)\s+/i, '').trim(), w = x.split(/\s+/).slice(0, 5).join(' ').replace(/[,;]$/, '');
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
    out.projekt = leer(j.projekt) || /Name aus dem Prompt|^PROJEKT$/.test(j.projekt) ? '' : String(j.projekt).trim();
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
      var nn = function (x) { return String(x).toLowerCase().replace(/[^a-z0-9äöüß]+/g, ' ').trim(); }, kn = nn(k), treffer = kn.length > 5 && (d['projekt.notizen'] || []).filter(function (n) { var t = nn(n.t), l = nn(M.lang(n.t, [(M.phase(p.phase) || {}).dazu])); return l === kn || t === kn || (kn.length > 11 && t.indexOf(kn) === 0) || (t.length > 11 && kn.indexOf(t) === 0); })[0];
      if (treffer) { if (out.notizen.indexOf(treffer.t) < 0) out.notizen.push(treffer.t); return; }
      k = String(k).trim().toLowerCase(); var hit = null;
      ['pilot', 'live'].forEach(function (g) { M.gateItems(g, d).forEach(function (i) { if (!hit && (i.key === k || i.label.toLowerCase() === k || i.kurz.toLowerCase() === k)) hit = {gate: g, key: i.key, label: i.label, mensch: !!i.mensch}; }); });
      if (hit && !((d['gate.' + hit.gate] || {})[hit.key])) out.erledigt.push(hit); else if (!hit) out.warnings.push('Nicht zugeordnet: „' + U.trunc(String(k), 80) + '“.');
    });
    var f = Object.assign({}, j.felder || {}), sb = Object.assign({}, j.steckbrief || {}, b);
    M.steckbrief.forEach(function (x) { var v = sb[x.kurz] || sb[x.key] || sb[x.alt]; if (!leer(v)) f[x.key] = v; });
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

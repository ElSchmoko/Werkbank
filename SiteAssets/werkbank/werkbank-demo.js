/*! Werkbank – Demo-Daten 4.0. Nur für Vorschau und Demo-Modus. Personen und Inhalte sind ausgedacht. */
(function (W) {
  'use strict';
  var WB = W.WB = W.WB || {};

  WB.demoSeed = function () {
    var M = WB.method, MAP = WB.map, now = new Date(), seq = 0;
    function ago(days, h) { var d = new Date(now); d.setDate(d.getDate() - days); d.setHours(h == null ? 10 : h, (days * 17) % 60, 0, 0); return d.toISOString(); }
    function row(key, model, created, modified, authorId) {
      var r = MAP[key].to(model); r.Id = ++seq; r.Created = created || ago(30); r.Modified = modified || r.Created;
      r.AuthorName = authorId === 1 ? 'Demo-Nutzer*in' : 'Jana Becker'; r.AuthorId = authorId || 2; r.etag = '"1"'; return r;
    }
    var db = {v: 7, seq: 0, projekte: [], entscheidungen: [], sessions: [], bausteine: [], ideen: [], portfolio: []};
    M.bausteine.forEach(function (b) { db.bausteine.push(row('bausteine', WB.setup.defaultBaustein(b.key), ago(60))); });

    /* Bilder: Karte, Mediathek, Postfach und Trainings zeigen die echten Apps, Presseschau und Medienresonanz die Klar-Vorlagen, der Dienstplan ist gezeichnet. */
    var ALLE = {webpart: true, mobil: true, zustaende: true, git: true, vieraugen: true, betrieb: true, oeffentlich: true};
    var P = [
      {titel: 'Presseschau', phase: 'einsatz', version: '1.2', kurz: 'Presse über uns, jeden Monat als Magazin.', verantwortlich: 'Jana Becker', age: 120, mod: 3, daten: {
        'klaeren.fertig': 'die Leitungsrunde ohne Mail-Sammlung auskommt', 'projekt.datei': true,
        'klaeren.problem': 'Presseberichte landen verstreut in Mails; niemand sieht, was im Monat über uns berichtet wurde.', 'klaeren.fuerwen': 'Kommunikation, Vorstand, Leitungen', 'klaeren.bedarfe': 'Monatlicher Überblick für Leitungsrunden, automatisch gesammelt, ohne KI-Kosten.', 'klaeren.besonderheiten': ['bestand'], 'projekt.bild': 'demo/t-presse.jpg',
        'bauen.repo': 'https://github.com/ElSchmoko/presseschau', 'bauen.stand': 'Archiv der manuellen Liste eingebunden.',
        'gate.pilot': {demo: true, rechte: true, bestand: true}, 'gate.live': ALLE,
        'einsatz.betreut': 'Jana Becker', 'einsatz.aenderungen': '1.2 – Archiv eingebunden\n1.1 – Caritas-Netzwerk als eigener Bereich\n1.0 – Start', 'einsatz.review': ago(-20).slice(0, 10),
        'portal.sichtbar': true, 'portal.text': 'Presse über uns, jeden Monat als Magazin.'}},
      {titel: 'Medienresonanz', phase: 'einsatz', version: '2.0', kurz: 'Zahlen dazu, wer wie oft über uns berichtet.', verantwortlich: 'Jana Becker', age: 80, mod: 5, daten: {
        'klaeren.fertig': 'der Jahresbericht direkt daraus entsteht',
        'klaeren.problem': 'Reichweite wurde von Hand gezählt.', 'klaeren.fuerwen': 'Kommunikation, Vorstand', 'klaeren.bedarfe': 'Zahlen pro Monat, nach Gattung und Thema.', 'klaeren.besonderheiten': ['kosten', 'ki', 'bestand'], 'projekt.bild': 'demo/t-reso.jpg',
        'gate.pilot': {demo: true, rechte: true, bestand: true, kosten: true, ki: true}, 'gate.live': ALLE, 'einsatz.betreut': 'Jana Becker', 'einsatz.review': ago(-34).slice(0, 10),
        'portal.sichtbar': true, 'portal.text': 'Wer wie oft über uns berichtet.'}},
      {titel: 'Diversity-Trainings', phase: 'einsatz', version: '1.0', kurz: 'Termine finden und sich anmelden.', verantwortlich: 'Mo Okafor', age: 90, mod: 9, daten: {
        'klaeren.typ': 'anmeldung', 'klaeren.leute': '120 Leute', 'klaeren.stunden': '8 Stunden',
        'klaeren.fertig': 'niemand mehr per Mail nach freien Plätzen fragt', 'bauen.stand': 'Anmeldung, Warteliste und Teilnehmerliste laufen.', 'projekt.notizen': [{t: 'Warteliste rückt nicht automatisch nach'}],
        'klaeren.problem': 'läuft alles per Mail', 'klaeren.fuerwen': 'Mitarbeitende und Führungskräfte', 'klaeren.bedarfe': 'eine Anmeldung', 'klaeren.besonderheiten': ['personendaten', 'aussen'], 'projekt.bild': 'demo/t-div.jpg',
        'gate.pilot': {demo: true, rechte: true, kdg: true, aussen: true}, 'gate.live': ALLE,
        'einsatz.betreut': 'Mo Okafor', 'einsatz.review': ago(2).slice(0, 10),
        'portal.sichtbar': true, 'portal.text': 'Termine finden und sich anmelden.'}},
      {titel: 'Info-Postfach', phase: 'bauen', version: '0.4', kurz: 'Anfragen an info@ sortieren und schneller beantworten.', verantwortlich: 'Mo Okafor', age: 40, mod: 0, daten: {
        'klaeren.typ': 'automatisierung', 'klaeren.leute': '4 Leute', 'klaeren.stunden': '10 Stunden',
        'klaeren.fertig': '50 Mails in zehn Minuten sortiert sind', 'klaeren.nicht': 'Antworten, die KI selbst schreibt', 'projekt.datei': true,
        'bauen.weiter': [{titel: 'die Weiterleitung an Dienststellen', fertig: 'eine Mail in zwei Klicks bei der richtigen Stelle liegt'}, {titel: 'Standardantworten zum Bearbeiten', fertig: 'das Team Texte in der Verwaltung selbst ändert'}, {titel: 'die Ansicht „Meine Tickets“', fertig: 'jede Person nur ihre offenen Tickets sieht'}],
        'projekt.notizen': [{t: 'Rechnungen rutschen manchmal in „Akut“'}],
        'klaeren.problem': 'gehen dringende Anfragen zwischen Rechnungen und Werbung unter', 'klaeren.fuerwen': 'das Team Kommunikation',
        'klaeren.bedarfe': 'ein Postfach mit Fächern statt einer langen Liste',
        'klaeren.besonderheiten': ['personendaten', 'aussen', 'kosten', 'ki'], 'projekt.bild': 'demo/t-info.jpg', 'klaeren.abweichungen': 'Power Automate mit AI Builder sortiert die Eingänge.',
        'bauen.stand': 'Kanban mit Bereichen und „Heute erledigt“, Ticket-Ansicht mit Standardantworten, KI-Schalter in der Verwaltung. Flow liest das Postfach.',
        'bauen.naechstes': 'Weiterleitung an Dienststellen mit Adressen aus dem Bistumsexplorer.', 'bauen.repo': 'https://github.com/ElSchmoko/info-postfach', 'bauen.testsite': 'https://beispiel.sharepoint.com/sites/test',
        'gate.pilot': {demo: true, rechte: true, ki: true, kosten: true},
        'portal.sichtbar': true, 'portal.text': 'Anfragen an info@ schneller beantworten.'}},
      {titel: 'Bistumsexplorer', phase: 'erproben', version: '0.9', kurz: 'Alle Dienststellen auf einer Karte.', verantwortlich: 'Jana Becker', age: 70, mod: 2, daten: {
        'klaeren.typ': 'karte', 'klaeren.leute': '300 Leute',
        'klaeren.fertig': 'jede Dienststelle in drei Klicks gefunden ist', 'projekt.datei': true,
        'bauen.weiter': [{titel: 'den Import für Brandenburg und Vorpommern', fertig: 'alle Dienststellen auf der Karte sind'}, {titel: 'die Suche nach Angeboten', fertig: '„Schuldnerberatung“ die richtigen Orte zeigt'}],
        'projekt.notizen': [{t: '„Wo finde ich meine Dienststelle?“ – Suche übersehen'}, {t: 'Karte lädt am Handy langsam'}, {t: 'Kolleg*innen wollen Öffnungszeiten'}],
        'klaeren.problem': 'findet man Dienststellen nur über lange Listen', 'klaeren.fuerwen': 'alle Mitarbeitenden', 'klaeren.bedarfe': 'eine Karte mit allen Dienststellen', 'klaeren.besonderheiten': ['oeffentlich', 'mobil'], 'projekt.bild': 'demo/t-map.jpg',
        'bauen.stand': 'Berliner Standorte live, Verwaltung nur für Berechtigte.', 'bauen.naechstes': 'Brandenburg und Vorpommern importieren.', 'bauen.repo': 'https://github.com/ElSchmoko/Map',
        'gate.pilot': {demo: true, rechte: true}, 'gate.live': {webpart: true, mobil: true, zustaende: true, git: true},
        'portal.sichtbar': true, 'portal.text': 'Alle Dienststellen auf einer Karte.'}},
      {titel: 'Mediathek', phase: 'erproben', version: '0.7', kurz: 'Fotos und Videos an einem Ort finden.', verantwortlich: 'Jana Becker', age: 50, mod: 4, daten: {
        'klaeren.fertig': 'niemand mehr nach Fotos fragt',
        'klaeren.problem': 'liegen Fotos in Ordnern, Mails und auf Handys', 'klaeren.fuerwen': 'Kommunikation und Dienste', 'klaeren.bedarfe': 'Alben für Fotos und Videos', 'klaeren.besonderheiten': ['personendaten', 'bestand', 'mobil'], 'projekt.bild': 'demo/t-med.jpg',
        'bauen.stand': 'Alben und Hochladen vom Handy laufen.', 'bauen.naechstes': 'das Teilen von Alben', 'gate.pilot': {demo: true, rechte: true, kdg: true, bestand: true}, 'gate.live': {git: true, mobil: true},
        'portal.sichtbar': true, 'portal.text': 'Fotos und Videos an einem Ort.'}},
      {titel: 'Dienstplan Kältebus', phase: 'bauen', version: '0.2', kurz: 'Schichten planen und tauschen.', verantwortlich: 'Mo Okafor', age: 18, mod: 1, daten: {
        'klaeren.fertig': 'ein Tausch ohne Anruf klappt', 'bauen.weiter': [{titel: '„Meine Schichten“ fürs Handy', fertig: 'die nächste Schicht ohne Scrollen sichtbar ist'}],
        'klaeren.problem': 'fallen Lücken zu spät auf', 'klaeren.fuerwen': 'Haupt- und Ehrenamtliche im Kältebus', 'klaeren.bedarfe': 'einen Plan mit Schichttausch', 'klaeren.besonderheiten': ['personendaten', 'mobil'], 'projekt.bild': 'demo/t-dienst.jpg',
        'bauen.stand': 'Wochenraster mit Demo-Daten, Tausch per Klick.', 'bauen.naechstes': 'Ansicht „Meine Schichten“ fürs Handy.',
        'portal.sichtbar': true, 'portal.text': 'Schichten planen und tauschen.'}},
      {titel: 'Regelwerk Steuern', phase: 'klaeren', kurz: 'Regeln finden statt Dokumente suchen.', verantwortlich: 'Jana Becker', age: 25, mod: 6, daten: {
        'klaeren.typ': 'wissen', 'klaeren.bedarfe': 'ein Nachschlagewerk für Steuerregeln',
        'klaeren.problem': 'findet man nichts', 'klaeren.fuerwen': 'die Stabsstelle Steuern und unsere Gesellschaften', 'klaeren.besonderheiten': ['extern', 'bestand']}},
      {titel: 'Raumbuchung', phase: 'idee', kurz: 'Räume buchen ohne Mail-Pingpong.', verantwortlich: '', age: 3, mod: 3, daten: {
        'idee.idee': 'Räume in der Residenzstraße sind über Outlook nur teilweise buchbar.'}}
    ];
    P.forEach(function (p) { p._row = row('projekte', p, ago(p.age), ago(p.mod, 15)); db.projekte.push(p._row); });
    function pid(t) { return P.filter(function (p) { return p.titel === t; })[0]._row.Id; }

    [['Info-Postfach', 'klaeren', 'KI sortiert nur, Antworten kommen aus Standardtexten', 'Günstig, kontrollierbar, läuft auch ohne KI.', 20],
     ['Info-Postfach', 'bauen', 'Hilfesuchende bekommen automatisch Beratungsstellen', 'Sofortige Orientierung, Ticket bleibt sichtbar.', 9],
     ['Dienstplan Kältebus', 'klaeren', 'Eigene App statt Teams-Schichten', 'Ehrenamtliche haben keine Teams-Lizenz.', 8]
    ].forEach(function (e) { db.entscheidungen.push(row('entscheidungen', {projektId: pid(e[0]), phase: e[1], titel: e[2], begruendung: e[3], quelle: 'Session'}, ago(e[4]))); });

    [['Info-Postfach', '0.3', 'Kanban und Ticket-Ansicht gebaut.', 'Listen anbinden.', 11],
     ['Info-Postfach', '0.4', 'Listen eingerichtet, Flow liest das Postfach, KI-Schalter steht.', 'Weiterleitung an Dienststellen.', 2],
     ['Dienstplan Kältebus', '0.2', 'Wochenraster mit Tausch per Klick.', '„Meine Schichten“ fürs Handy.', 1],
     ['Bistumsexplorer', '0.9', 'Berlin live, Verwaltung abgesichert.', 'Brandenburg und Vorpommern importieren.', 3]
    ].forEach(function (s) { db.sessions.push(row('sessions', {projektId: pid(s[0]), phase: 'bauen', typ: s[1], zusammenfassung: s[2], naechstes: s[3]}, ago(s[4], 14))); });
    var counts = [3, 5, 4, 6, 2, 5, 7, 4, 8, 9, 11, 6], t = ['Presseschau', 'Bistumsexplorer', 'Diversity-Trainings'];
    for (var m = 0; m < now.getMonth(); m++) for (var k = 0; k < counts[m]; k++) db.sessions.push(row('sessions', {projektId: pid(t[k % 3]), phase: 'bauen', typ: '', zusammenfassung: ['Rückmeldungen eingearbeitet.', 'Liste schneller geladen.', 'Ansicht fürs Handy überarbeitet.', 'Texte gekürzt, leere Ansicht gestaltet.', 'Rechte in der Verwaltung geprüft.'][(m * 2 + k) % 5], naechstes: ''}, new Date(now.getFullYear(), m, 2 + (k * 3) % 26, 10).toISOString()));

    db.ideen.push(row('ideen', {titel: 'Fahrzeugbuchung', beschreibung: 'Unterwegs sehen, ob ein Auto frei ist. Heute hängt dafür ein Papierkalender im Flur.', fuerWen: 'Pflegekräfte', bereich: 'Ambulante Pflege', kontakt: 'S. Krüger', status: 'Neu'}, ago(1, 9), ago(1, 9), 3));
    db.ideen.push(row('ideen', {titel: 'Urlaubsübergabe', beschreibung: 'Offene Fälle weitergeben ohne lange Mails.', fuerWen: 'Beratungsdienste', bereich: 'Migrationsdienst', kontakt: 'T. Yilmaz', status: 'Gesichtet'}, ago(8), ago(4), 4));
    db.ideen.push(row('ideen', {titel: 'Checkliste für neue Kolleg*innen', beschreibung: 'Neue fragen immer wieder dasselbe: Zugänge, Ansprechpersonen, erste Termine.', fuerWen: 'Neue Mitarbeitende', bereich: 'Personal', kontakt: 'Demo-Nutzer*in', status: 'Zurückgestellt'}, ago(12), ago(5), 1));

    P.forEach(function (p) {
      var model = MAP.projekte.from(p._row); if (!model.daten['portal.sichtbar']) return;
      var r = row('portfolio', WB.portalEntry(model), p._row.Created, p._row.Modified); db.portfolio.push(r); p._row.WbPortalId = r.Id;
    });
    db.seq = seq;
    return db;
  };
})(window);

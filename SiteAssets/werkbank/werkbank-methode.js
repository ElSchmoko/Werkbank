/*! Werkbank – Methode 3.0
 * Die Methode als Daten. Vier Schritte, zwei Prüfungen, Grundsätze fürs Claude-Projekt.
 * Wer die Methode ändert, ändert diese Datei.
 */
(function (W) {
  'use strict';
  var WB = W.WB = W.WB || {};

  WB.method = {
    version: '3.0',

    /* Merkmale: was an einem Projekt wichtig ist. Reihenfolge = Reihenfolge der Icons auf der Karte.
       hinweis kommt in den Prompt; fest = Zettel bleibt immer dabei; check = Prüfpunkt, bis zu dem das Icon rot ist. */
    merkmale: [
      {key: 'personendaten', label: 'Personenbezogene Daten', kurz: 'Personen­daten', icon: 'data-shield', fest: true, check: 'kdg',
        hinweis: 'Personenbezogene Daten: bis zum Pilot nur Demo-Daten. Vor echten Daten KDG klären (Zweck, Zugriff, Löschfrist).'},
      {key: 'aussen', label: 'Schreibt nach außen', kurz: 'Nach außen', icon: 'send', check: 'aussen',
        hinweis: 'Schreibt nach außen: nichts automatisch versenden, was nicht in der Verwaltung freigegeben ist. Absender und Texte sind dort änderbar.'},
      {key: 'kosten', label: 'Verursacht Kosten', kurz: 'Kosten', icon: 'euro', check: 'kosten',
        hinweis: 'Kosten: günstigsten Weg zuerst, laufende Kosten nennen, nichts Kostenpflichtiges ohne Freigabe.'},
      {key: 'ki', label: 'Nutzt KI in der App', kurz: 'KI', icon: 'chip', check: 'ki',
        hinweis: 'KI nur mit Schalter. Die App muss ohne KI voll funktionieren.'},
      {key: 'extern', label: 'Zugriff von außerhalb', kurz: 'Externe', icon: 'login', check: 'extern',
        hinweis: 'Zugriff von außerhalb: keine Gastfreigaben, Weg mit der IT abstimmen.'},
      {key: 'oeffentlich', label: 'Öffentlich sichtbar', kurz: 'Öffentlich', icon: 'globe', check: 'oeffentlich',
        hinweis: 'Öffentlich: Freigabe durch die Kommunikation, Barrierefreiheit nach WCAG 2.1 AA.'},
      {key: 'bestand', label: 'Bestehende Daten oder Listen', kurz: 'Bestand', icon: 'database', check: 'bestand',
        hinweis: 'Bestehende Daten nur lesen, nie umbauen oder löschen.'},
      {key: 'mobil', label: 'Vor allem am Handy', kurz: 'Handy', icon: 'smartphone',
        hinweis: 'Wird vor allem am Handy genutzt: zuerst für 360 px bauen.'}
    ],

    phases: [
      {key: 'idee', label: 'Idee', kurz: 'Gesammelt, noch nicht entschieden.',
        karten: [
          {key: 'entscheiden', label: 'Entscheiden', icon: 'scale', frage: 'Was macht dich unsicher?', auftrag: 'Hilf mir zu entscheiden, ob daraus ein Projekt wird: Welches Problem steckt dahinter, für wen, und gibt es im Haus schon eine Lösung? Schließ mit einer klaren Empfehlung.'},
          {key: 'spinnen', label: 'Weiterspinnen', icon: 'sketch', frage: 'In welche Richtung?', auftrag: 'Denk die Idee mit mir weiter: drei deutlich verschiedene Richtungen, je zwei Sätze, und was sie im Alltag ändern würden.'}],
        fields: [
          {key: 'idee', label: 'Worum geht’s?', type: 'textarea'},
          {key: 'kontakt', label: 'Angestoßen von', type: 'text'}
        ]},
      {key: 'klaeren', label: 'Klären', kurz: 'Problem, Menschen, Bedarfe.',
        karten: [
          {key: 'schaerfen', label: 'Schärfen', icon: 'edit', frage: 'Was ist noch unklar?', auftrag: 'Schärf mit mir Problem, Nutzende und Bedarfe. Wenn ein Weg vom Standard abweichen sollte, sag es und begründe es. Noch kein Code.'},
          {key: 'pruefen', label: 'Widersprechen', icon: 'warning', frage: 'Welche Annahme soll wackeln?', auftrag: 'Stell das Vorhaben auf die Probe: Welche Annahme ist am wackligsten, was spricht dagegen, wie testen wir das schnell?'},
          {key: 'skizze', label: 'Skizzieren', icon: 'sketch', frage: 'Was willst du sehen?', auftrag: 'Zeig zwei bis drei sehr unterschiedliche Entwürfe als klickbare HTML-Skizze mit Demo-Daten. Noch keine fertige App.'}],
        fields: [
          {key: 'problem', label: 'Problem', type: 'textarea', required: true, hint: 'Was läuft heute schlecht? In den Worten der Betroffenen.'},
          {key: 'fuerwen', label: 'Für wen', type: 'text', required: true},
          {key: 'bedarfe', label: 'Bedarfe', type: 'textarea', required: true, rows: 4, hint: 'Was wird gebraucht, von wem, bis wann – und wie viel Zeit ist es uns wert?'},
          {key: 'besonderheiten', label: 'Merkmale', type: 'multi', options: []},
          {key: 'abweichungen', label: 'Abweichungen vom Standard', type: 'textarea', rows: 2, hint: 'Nur ausfüllen, wenn etwas anders läuft als sonst.'}
        ]},
      {key: 'bauen', label: 'Bauen', kurz: 'In Sessions zur nächsten Version.',
        karten: [
          {key: 'weiter', label: 'Weiterbauen', icon: 'hammer', frage: 'Woran heute?', auftrag: 'Bring die App zur nächsten Version. Fang beim nächsten Schritt an.'},
          {key: 'fehler', label: 'Reparieren', icon: 'wrench', frage: 'Was ist kaputt?', auftrag: 'Behebe den Fehler: erst die Ursache nennen, dann die kleinste Änderung, die sie beseitigt. Sonst nichts anfassen.'},
          {key: 'schliff', label: 'Feinschliff', icon: 'brush', frage: 'Was stört noch?', auftrag: 'Verbessere Bedienung und Gestaltung. Keine neuen Funktionen.'},
          {key: 'testen', label: 'Prüfen', icon: 'eye', frage: 'Worauf achten?', auftrag: 'Geh die offenen Prüfpunkte durch, teste im Demo-Modus und behebe, was fehlt. Nenn, was ich selbst prüfen muss.'}],
        fields: [
          {key: 'stand', label: 'Stand', type: 'textarea', rows: 3},
          {key: 'naechstes', label: 'Nächster Schritt', type: 'textarea', rows: 2},
          {key: 'repo', label: 'Repository', type: 'url', placeholder: 'https://github.com/…'},
          {key: 'testsite', label: 'Test-Website', type: 'url'}
        ]},
      {key: 'einsatz', label: 'Im Einsatz', kurz: 'Läuft. Kleine Änderungen, Review.',
        karten: [
          {key: 'aendern', label: 'Ändern', icon: 'edit', frage: 'Was soll anders sein?', auftrag: 'Die App läuft. Setz die kleine Änderung um. Größeres gehört zurück nach Bauen.'},
          {key: 'fehler', label: 'Reparieren', icon: 'wrench', frage: 'Was ist kaputt?', auftrag: 'Die App läuft und hat einen Fehler: erst die Ursache nennen, dann die kleinste Änderung, die sie beseitigt. Sonst nichts anfassen.'},
          {key: 'review', label: 'Review', icon: 'eye', frage: 'Was hast du beobachtet?', auftrag: 'Bereite mit mir das Review vor: Wird die App genutzt, hilft sie, was fehlt? Schließ mit einer Empfehlung: weiterbauen, so lassen oder einstellen.'}],
        fields: [
          {key: 'liveurl', label: 'Live-Adresse', type: 'url'},
          {key: 'betreut', label: 'Betreut von', type: 'text'},
          {key: 'vertretung', label: 'Vertretung', type: 'text'},
          {key: 'betrieb', label: 'Einrichten und Störungen', type: 'textarea', rows: 4, hint: 'Wie setzt man die App neu auf, was kann kaputtgehen, was ist dann zu tun?'},
          {key: 'aenderungen', label: 'Änderungen', type: 'textarea', rows: 3, hint: 'Neueste zuerst: Version – was sich geändert hat.'},
          {key: 'review', label: 'Review am', type: 'date', hint: 'Vier bis sechs Wochen nach dem Start: Wird es genutzt? Weiter, so lassen oder einstellen?'}
        ]}
    ],

    /* Zwei Prüfungen statt einer langen Liste */
    gates: [
      {key: 'pilot', label: 'Bereit für den Pilot', kurz: 'Pilot', hint: 'Bevor echte Daten reinkommen.', items: [
        {key: 'demo', label: 'Demo-Modus geprüft', kurz: 'Demo'},
        {key: 'rechte', label: 'Listenrechte gesetzt, Verwaltung nur für Berechtigte', kurz: 'Rechte'},
        {key: 'kdg', label: 'Datenschutz (KDG) geklärt', kurz: 'KDG', when: 'personendaten'},
        {key: 'aussen', label: 'Absender und Texte nach außen freigegeben', kurz: 'Nach außen', when: 'aussen'},
        {key: 'kosten', label: 'Kosten freigegeben', kurz: 'Kosten', when: 'kosten'},
        {key: 'extern', label: 'Zugriffsweg mit der IT geklärt', kurz: 'Externe', when: 'extern'},
        {key: 'bestand', label: 'Bestehende Daten bleiben unberührt', kurz: 'Bestand', when: 'bestand'},
        {key: 'ki', label: 'Läuft auch mit KI aus', kurz: 'KI aus', when: 'ki'}]},
      {key: 'live', label: 'Bereit für den Einsatz', kurz: 'Einsatz', hint: 'Bevor alle es nutzen.', items: [
        {key: 'webpart', label: 'Im Webpart auf einer echten Seite getestet', kurz: 'Webpart'},
        {key: 'mobil', label: 'Läuft am Handy und in einer schmalen Spalte', kurz: 'Handy'},
        {key: 'zustaende', label: 'Laden, leer und Fehler sind gestaltet', kurz: 'Fehlerfälle'},
        {key: 'git', label: 'Stand liegt im Repository', kurz: 'Git'},
        {key: 'vieraugen', label: 'Eine zweite Person hat es ausprobiert', kurz: 'Zweite Person'},
        {key: 'oeffentlich', label: 'Von der Kommunikation freigegeben', kurz: 'Freigabe', when: 'oeffentlich'},
        {key: 'betrieb', label: 'Einrichten und Störungen beschrieben', kurz: 'Übergabe'}]}
    ],

    portal: [
      {key: 'sichtbar', label: 'Im Projekte-Portal zeigen', type: 'bool'},
      {key: 'text', label: 'Text fürs Intranet', type: 'textarea', rows: 2, hint: 'Ein, zwei Sätze ohne Fachbegriffe.'}
    ],

    /* Grundsätze: einmal in die Anweisungen des Claude-Projekts „Werkbank“ */
    bausteine: [
      {key: 'grundsaetze', name: 'Grundsätze', sort: 10, inhalt: [
        'Wir bauen Werkzeuge für Mitarbeitende der Caritas im Erzbistum Berlin.',
        '- Standard: HTML, CSS und JavaScript ohne Build, Daten in SharePoint-Listen, eingebunden per Code-Editor-Webpart. Kein SPFx, kein Dataverse, keine Premium-Connectoren ohne Absprache.',
        '- Kommandozeile und PowerShell sind gesperrt: Alles muss im Browser gehen.',
        '- Jede App hat ein GitHub-Repository. SharePoint ist nur der Ort, an dem sie läuft. Eine Version ist ein Commit mit Tag.',
        '- Die App rechnet selbst. Power Automate nur für Eingänge und Auslöser, als importierbares Paket.',
        '- Drei Modi: demo, sharepoint, auto. Listen legt die App selbst an (Verwaltung → Einrichtung).',
        '- Bestehende Daten nie verändern. Verwaltung nur für Berechtigte; geschützt wird über Listenrechte.',
        '- Keine Funktion hängt an KI. Externe Freigaben sind gesperrt.'
      ].join('\n')},
      {key: 'arbeitsweise', name: 'Arbeitsweise', sort: 20, inhalt: [
        '- Leg direkt los. Frag nur, wenn etwas wirklich fehlt.',
        '- Antworte knapp: erst das Ergebnis, Code als vollständige Dateien, keine Zusammenfassung dessen, was du getan hast.',
        '- Teste die App im Demo-Modus, bevor du Dateien übergibst, und nenn eine Commit-Nachricht.',
        '- Nutze vorhandene Bausteine (Klar, gemeinsames Datenmodul), statt Gleiches neu zu schreiben.',
        '- Keine echten Personendaten im Chat.',
        '- Widersprich, wenn etwas gegen Grundsätze, Bedarfe oder Datenschutz geht.'
      ].join('\n')},
      {key: 'klar', name: 'Design: Klar', sort: 30, inhalt: [
        '- Alle Oberflächen in Klar. Referenz ist die Presseschau. Gibt es den Skill „klar-design-system“, lade ihn.',
        '- Look „Karton“: Karten und Kacheln haben Kante und Schatten, alles andere bleibt flach und weiß. „Klar“ und „Papier“ sind Optionen (Klar.look).',
        '- Eine Schrift (Inter), App-Name groß mit rotem Punkt, Rot nur als Signal. Bild vor Text, wenig Worte.',
        '- Keine Pills, Verläufe oder Emoji. Jede Liste hat Lade-, Leer- und Fehlerzustand.',
        '- Läuft bei 360 px und in einer 1/3-Spalte.'
      ].join('\n')},
      {key: 'sharepoint', name: 'Technik: SharePoint', sort: 40, inhalt: [
        "- Lesen über /_api/web/lists/getbytitle('…')/items mit $select und $top=5000, weitere Seiten über __next.",
        '- Schreiben mit Form Digest (/_api/contextinfo), Ändern mit MERGE und ETag; bei 412 neu laden, nicht überschreiben; bei 429/503 warten.',
        '- Ab 5.000 Einträgen: Filterspalten indizieren, seitenweise lesen.',
        '- Rechte über /_api/web/effectiveBasePermissions prüfen.',
        '- Spaltennamen ohne Umlaute, mit App-Präfix. Konfiguration in einem Objekt am Skriptanfang.'
      ].join('\n')},
      {key: 'kdg', name: 'Datenschutz (KDG)', sort: 50, inhalt: [
        'Bei personenbezogenen Daten gilt das KDG. Vor echten Daten klären: Zweck, wer sieht was, Löschfrist, gehen Daten an KI oder Dritte. Ergebnis als Entscheidung festhalten. Ersetzt nicht die Datenschutzbeauftragte Person.'
      ].join('\n')}
    ]
  };

  var M = WB.method;
  M.phases[1].fields.filter(function (f) { return f.key === 'besonderheiten'; })[0].options = M.merkmale;
  M.merkmal = function (key) { return M.merkmale.filter(function (m) { return m.key === key; })[0] || null; };
  /* gesetzte Merkmale in fester Reihenfolge */
  M.merkmaleVon = function (d) { var f = M.flags(d); return M.merkmale.filter(function (m) { return f.indexOf(m.key) >= 0; }); };
  function has(v, k) { return Array.isArray(v) && v.indexOf(k) >= 0; }
  M.flags = function (d) { return (d && d['klaeren.besonderheiten']) || []; };
  M.phase = function (key) { return M.phases.filter(function (p) { return p.key === key; })[0] || null; };
  M.phaseIndex = function (key) { for (var i = 0; i < M.phases.length; i++) if (M.phases[i].key === key) return i; return -1; };
  M.gate = function (key) { return M.gates.filter(function (g) { return g.key === key; })[0] || null; };
  M.gateItems = function (key, d) { var g = M.gate(key); return g ? g.items.filter(function (i) { return !i.when || has(M.flags(d), i.when); }) : []; };
  M.field = function (path) {
    var p = String(path).split('.');
    if (p[0] === 'portal') return M.portal.filter(function (f) { return f.key === p[1]; })[0] || null;
    if (p[0] === 'gate') { var g = M.gate(p[1]); return g ? {key: g.key, label: g.label, type: 'gate'} : null; }
    var ph = M.phase(p[0]); return ph ? ph.fields.filter(function (f) { return f.key === p[1]; })[0] || null : null;
  };
})(window);

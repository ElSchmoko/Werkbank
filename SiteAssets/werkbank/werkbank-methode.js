/*! Werkbank – Methode 4.0
 * Die Methode als Daten. Fünf Schritte. Jeder hat eine Frage, ein Ergebnis und einen Laufzettel. Dazu die Grundsätze fürs Claude-Projekt.
 * Wer die Methode ändert, ändert diese Datei.
 */
(function (W) {
  'use strict';
  var WB = W.WB = W.WB || {};

  WB.method = {
    version: '4.0',

    /* Merkmale: was an einem Projekt wichtig ist. Reihenfolge = Reihenfolge der Icons auf der Karte.
       offen/klar: die Zeile im Prompt, je nachdem ob der Punkt auf dem Laufzettel gelocht ist. fest = Zettel bleibt immer dabei. */
    merkmale: [
      {key: 'personendaten', label: 'Personenbezogene Daten', kurz: 'Personen­daten', icon: 'data-shield', fest: true, check: 'kdg',
        offen: 'Personendaten: KDG offen, nur Demo-Daten', klar: 'Personendaten: KDG geklärt, Rahmen einhalten'},
      {key: 'aussen', label: 'Schreibt nach außen', kurz: 'Nach außen', icon: 'send', check: 'aussen',
        offen: 'Schreibt nach außen: noch nichts echt versenden', klar: 'Schreibt nach außen: nur Freigegebenes versenden'},
      {key: 'kosten', label: 'Verursacht Kosten', kurz: 'Kosten', icon: 'euro', check: 'kosten',
        offen: 'Kosten: noch nicht freigegeben', klar: 'Kosten: im freigegebenen Rahmen bleiben'},
      {key: 'ki', label: 'Nutzt KI in der App', kurz: 'KI', icon: 'chip', check: 'ki', offen: 'KI: abschaltbar, App läuft auch ohne', klar: 'KI: abschaltbar, App läuft auch ohne'},
      {key: 'extern', label: 'Zugriff von außerhalb', kurz: 'Externe', icon: 'login', check: 'extern', offen: 'Zugriff von außen: Weg noch nicht geklärt', klar: 'Zugriff von außen: nur auf dem geklärten Weg'},
      {key: 'oeffentlich', label: 'Öffentlich sichtbar', kurz: 'Öffentlich', icon: 'globe', check: 'oeffentlich', offen: 'Öffentlich: barrierefrei nach WCAG 2.1 AA', klar: 'Öffentlich: barrierefrei nach WCAG 2.1 AA'},
      {key: 'bestand', label: 'Bestehende Daten oder Listen', kurz: 'Bestand', icon: 'database', check: 'bestand', offen: 'Bestandsdaten: nur lesen', klar: 'Bestandsdaten: nur lesen'},
      {key: 'mobil', label: 'Vor allem am Handy', kurz: 'Handy', icon: 'smartphone', offen: 'Zuerst fürs Handy (360 px)', klar: 'Zuerst fürs Handy (360 px)'}
    ],

    /* Steckbrief: fünf Zeilen statt eines Formulars. Er liest sich als Text und geht so in den Prompt. */
    steckbrief: [
      {key: 'fuerwen', kurz: 'fuer', anfang: 'Für', frage: 'wen?', label: 'Für', required: true},
      {key: 'problem', kurz: 'heute', anfang: 'Heute', frage: 'was läuft schlecht?', label: 'Heute', required: true},
      {key: 'bedarfe', kurz: 'kuenftig', anfang: 'Künftig', frage: 'was soll gehen?', label: 'Künftig', required: true},
      {key: 'fertig', kurz: 'fertig', anfang: 'Fertig, wenn', frage: 'woran merken wir’s?', label: 'Fertig, wenn', required: true},
      {key: 'nicht', kurz: 'nicht', anfang: 'Nicht dabei', frage: 'was lassen wir weg?', label: 'Nicht dabei'}
    ],

    /* Jeder Schritt: eine Frage, ein Ergebnis. karten = womit eine Session beginnen kann (bis drei), die erste liegt oben.
       In Bauen, Erproben und Im Einsatz kommen davor die Karten, die Claude beim letzten Abschluss vorgeschlagen hat. */
    phases: [
      {key: 'idee', label: 'Idee', frage: 'Lohnt sich das?', ergebnis: 'ein Ja oder ein Nein', icon: 'scale',
        karten: [
          {key: 'entscheiden', label: 'Abwägen', icon: 'scale', frage: 'Was macht dich unsicher?', auftrag: 'Hilf mir zu entscheiden, ob sich das lohnt: Wie groß ist das Problem, wen trifft es, gibt es im Haus schon etwas? Schließ mit Ja oder Nein und einem Satz Begründung.'},
          {key: 'spinnen', label: 'Weiterspinnen', icon: 'sketch', frage: 'In welche Richtung?', auftrag: 'Zeig drei deutlich verschiedene Richtungen, je zwei Sätze, und was sie im Alltag ändern.'}],
        fields: [{key: 'idee', label: 'Idee', type: 'textarea'}, {key: 'kontakt', label: 'Angestoßen von', type: 'text'}]},
      {key: 'klaeren', label: 'Klären', frage: 'Worum geht es genau?', ergebnis: 'ein Steckbrief in fünf Zeilen', icon: 'edit',
        karten: [
          {key: 'erzaehlen', label: 'Erzählen', icon: 'quote', gross: true, frage: 'Erzähl drauflos. Claude macht daraus den Steckbrief.', auftrag: 'Mach aus meinem Text den Steckbrief. Frag höchstens drei Dinge nach, die wirklich fehlen. Noch kein Code.'},
          {key: 'skizze', label: 'Skizzieren', icon: 'sketch', frage: 'Was willst du sehen?', auftrag: 'Zeig zwei bis drei sehr verschiedene Entwürfe als klickbare Skizze mit Demo-Daten. Noch keine fertige App.'},
          {key: 'pruefen', label: 'Widersprechen', icon: 'warning', frage: 'Welche Annahme soll wackeln?', auftrag: 'Greif den Steckbrief an: Welche Annahme ist am wackligsten, und wie testen wir sie schnell?'}],
        fields: [
          {key: 'fuerwen', label: 'Für', type: 'textarea', required: true}, {key: 'problem', label: 'Heute', type: 'textarea', required: true},
          {key: 'bedarfe', label: 'Künftig', type: 'textarea', required: true}, {key: 'fertig', label: 'Fertig, wenn', type: 'textarea', required: true},
          {key: 'nicht', label: 'Nicht dabei', type: 'textarea'},
          {key: 'besonderheiten', label: 'Merkmale', type: 'multi', options: []},
          {key: 'abweichungen', label: 'Anders als sonst', type: 'textarea', rows: 2}]},
      {key: 'bauen', label: 'Bauen', frage: 'Funktioniert es?', ergebnis: 'eine Version, die mit Demo-Daten läuft', icon: 'hammer', gate: 'pilot',
        karten: [
          {key: 'erste', label: 'Erste Version', icon: 'hammer', nurAnfang: true, frage: 'Was ist dir am wichtigsten?', auftrag: 'Bau die erste klickbare Version mit Demo-Daten: der wichtigste Ablauf von Anfang bis Ende.'},
          {key: 'fehler', label: 'Reparieren', icon: 'wrench', frage: 'Was ist kaputt?', auftrag: 'Behebe den Fehler: erst die Ursache nennen, dann die kleinste Änderung. Sonst nichts anfassen.'},
          {key: 'schliff', label: 'Feinschliff', icon: 'brush', frage: 'Was stört noch?', auftrag: 'Verbessere Bedienung und Gestaltung. Keine neuen Funktionen.'},
          {key: 'testen', label: 'Prüfen', icon: 'eye', frage: 'Worauf achten?', auftrag: 'Geh die offenen Punkte vom Laufzettel durch, teste sie und behebe, was fehlt. Nenn, was nur ich prüfen kann.'}],
        fields: [
          {key: 'stand', label: 'Stand', type: 'textarea', rows: 3}, {key: 'naechstes', label: 'Nächster Schritt', type: 'textarea', rows: 2},
          {key: 'repo', label: 'Repository', type: 'url', placeholder: 'https://github.com/…'}, {key: 'testsite', label: 'Test-Website', type: 'url'}]},
      {key: 'erproben', label: 'Erproben', frage: 'Hilft es wirklich?', ergebnis: 'Rückmeldungen von echten Leuten', icon: 'users', gate: 'live',
        karten: [
          {key: 'feedback', label: 'Auswerten', icon: 'users', frage: 'Was hast du beobachtet?', auftrag: 'Sortier die Rückmeldungen: Was blockiert, was stört, was ist Wunsch? Behebe jetzt, was blockiert, dann, was stört. Wünsche nur auflisten.'},
          {key: 'fehler', label: 'Reparieren', icon: 'wrench', frage: 'Was ist kaputt?', auftrag: 'Behebe den Fehler: erst die Ursache nennen, dann die kleinste Änderung. Echte Daten nicht anfassen.'},
          {key: 'uebergabe', label: 'Beschreiben', icon: 'file', frage: 'Für wen?', auftrag: 'Schreib eine halbe Seite für die Vertretung: neu aufsetzen, was kaputtgehen kann, was dann zu tun ist.'}],
        fields: []},
      {key: 'einsatz', label: 'Im Einsatz', frage: 'Hilft es noch?', ergebnis: 'ein Review: weiter, so lassen oder einstellen', icon: 'check',
        karten: [
          {key: 'aendern', label: 'Ändern', icon: 'edit', frage: 'Was soll anders sein?', auftrag: 'Die App läuft mit echten Daten. Setz die kleine Änderung um. Größeres gehört zurück nach Bauen.'},
          {key: 'fehler', label: 'Reparieren', icon: 'wrench', frage: 'Was ist kaputt?', auftrag: 'Die App läuft mit echten Daten. Erst die Ursache nennen, dann die kleinste Änderung. Sonst nichts anfassen.'},
          {key: 'review', label: 'Review', icon: 'eye', frage: 'Was hast du beobachtet?', auftrag: 'Bereite das Review vor: Wird die App genutzt, hilft sie, was fehlt? Schließ mit einer Empfehlung: weiterbauen, so lassen oder einstellen.'}],
        fields: [
          {key: 'liveurl', label: 'Live-Adresse', type: 'url'}, {key: 'betreut', label: 'Betreut von', type: 'text'}, {key: 'vertretung', label: 'Vertretung', type: 'text'},
          {key: 'betrieb', label: 'Einrichten und Störungen', type: 'textarea', rows: 4}, {key: 'aenderungen', label: 'Änderungen', type: 'textarea', rows: 3},
          {key: 'review', label: 'Review am', type: 'date'}]}
    ],

    /* mensch: true = das kann nur ein Mensch bestätigen. Meldet Claude den Punkt als erledigt, ist er beim Ablegen nicht vorausgewählt. */
    /* Laufzettel: was gelocht sein muss, bevor es weitergeht */
    gates: [
      {key: 'pilot', label: 'Bereit zum Erproben', kurz: 'Erproben', items: [
        {key: 'demo', label: 'Läuft mit Demo-Daten durch', kurz: 'Demo'},
        {mensch: true, key: 'rechte', label: 'Listenrechte sitzen', kurz: 'Rechte'},
        {mensch: true, key: 'kdg', label: 'Datenschutz (KDG) geklärt', kurz: 'KDG', when: 'personendaten'},
        {mensch: true, key: 'aussen', label: 'Absender und Texte freigegeben', kurz: 'Nach außen', when: 'aussen'},
        {mensch: true, key: 'kosten', label: 'Kosten freigegeben', kurz: 'Kosten', when: 'kosten'},
        {mensch: true, key: 'extern', label: 'Zugriff mit der IT geklärt', kurz: 'Externe', when: 'extern'},
        {key: 'bestand', label: 'Bestandsdaten bleiben unberührt', kurz: 'Bestand', when: 'bestand'},
        {key: 'ki', label: 'Läuft auch mit KI aus', kurz: 'KI aus', when: 'ki'}]},
      {key: 'live', label: 'Bereit für den Einsatz', kurz: 'Einsatz', items: [
        {mensch: true, key: 'vieraugen', label: 'Echte Leute kommen allein zurecht', kurz: 'Echte Leute'},
        {key: 'webpart', label: 'Läuft im Webpart auf der echten Seite', kurz: 'Webpart'},
        {key: 'mobil', label: 'Läuft am Handy', kurz: 'Handy'},
        {key: 'zustaende', label: 'Leer, Laden und Fehler sind gestaltet', kurz: 'Fehlerfälle'},
        {key: 'git', label: 'Stand liegt im Repository', kurz: 'Git'},
        {mensch: true, key: 'oeffentlich', label: 'Von der Kommunikation freigegeben', kurz: 'Freigabe', when: 'oeffentlich'},
        {mensch: true, key: 'betrieb', label: 'Vertretung weiß Bescheid', kurz: 'Vertretung'}]}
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
        '- Leg direkt los. Frag nur, wenn etwas wirklich fehlt. Größere Umbauten: erst drei Zeilen Plan, dann bauen.',
        '- Antworte knapp: erst das Ergebnis, Code als vollständige Dateien, keine Nacherzählung.',
        '- Teste, bevor du übergibst, und zeig den Beleg (Bildschirmfoto oder Testergebnis). Nenn eine Commit-Nachricht.',
        '- Nutze vorhandene Bausteine (Klar, gemeinsames Datenmodul), statt Gleiches neu zu schreiben.',
        '- Keine echten Personendaten im Chat.',
        '- Widersprich, wenn etwas gegen Grundsätze, Steckbrief oder Datenschutz geht.'
      ].join('\n')},
      {key: 'sessions', name: 'Sessions', sort: 25, inhalt: [
        '- Prompts aus der Werkbank nennen Schritt und Auftrag, oft auch „Fertig, wenn“. Daran misst du das Ergebnis.',
        '- Idee und Klären: kein fertiger Code. Bauen: nur Demo-Daten. Erproben und Im Einsatz: echte Leute, echte Daten, kleine Änderungen.',
        '- PROJEKT.md im Repository ist das Gedächtnis: Steckbrief, Aufbau, Entscheidungen, Stand. Zuerst lesen, zum Schluss aktualisieren, höchstens eine Seite.',
        '- Schreibe ich „Übergabe“: kurze Übergabe für einen neuen Chat (Stand, Offenes, nächste Schritte).',
        '- Schreibe ich „Abschluss“: nur dieser Block, sonst nichts:',
        'ABSCHLUSS',
        '- weiter: ein bis drei nächste Schritte, jeder in einer Session machbar, jeder mit prüfbarem „fertig“. erledigt: nur Punkte vom Laufzettel und Notizen (wörtlich), die jetzt wirklich geschafft sind.'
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
  /* Der Block, mit dem jede Session endet. Einmal in den Grundsätzen, zur Not auch einzeln kopierbar. */
  M.abschluss = '```werkbank\n{"stand": "…", "version": "0.0", "geprueft": "…",\n "weiter": [{"titel": "…", "fertig": "…"}],\n "entscheidungen": [{"titel": "…", "grund": "…"}],\n "erledigt": [], "projektdatei": true,\n "steckbrief": {"fuer": "…", "heute": "…", "kuenftig": "…", "fertig": "…", "nicht": "…"}}\n```\nsteckbrief nur, wenn er sich geändert hat. projektdatei: true, wenn PROJEKT.md aktuell im Repository liegt.';
  M.bausteine.forEach(function (b) { b.inhalt = b.inhalt.replace('ABSCHLUSS', M.abschluss); });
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

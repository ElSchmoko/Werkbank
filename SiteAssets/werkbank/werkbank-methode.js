/*! Werkbank – Methode 4.0
 * Die Methode als Daten. Fünf Schritte und die Bausteine, aus denen ein Prompt zusammengesetzt wird. Dazu die Regeln fürs Claude-Projekt.
 * Wer die Methode ändert, ändert diese Datei.
 */
(function (W) {
  'use strict';
  var WB = W.WB = W.WB || {};

  WB.method = {
    version: '4.0',

    /* Besonderheiten: kleine Bausteine, die die Werkbank meist selbst erkennt (muster).
       hilfe = Erklärung für Menschen, offen/klar = Satz im Prompt, je nachdem ob die Frage dazu (check) schon mit Ja beantwortet ist. */
    merkmale: [
      {key: 'personendaten', label: 'Personenbezogene Daten', kurz: 'Personendaten', icon: 'data-shield', check: 'kdg',
        muster: /klient|patient|bewohner|bewerb|anmeld|teilnehm|geburtsdat|kontaktdaten|telefonnummer|gesundheit|personalakte|personendaten|personenbezogen|ehrenamtliche|namen? (und|von|der)/i,
        hilfe: 'Claude arbeitet mit erfundenen Daten, bis der Datenschutz geklärt ist.', offen: 'Personendaten, Datenschutz (KDG) noch offen: nur erfundene Daten', klar: 'Personendaten, Datenschutz (KDG) geklärt: im vereinbarten Rahmen bleiben'},
      {key: 'aussen', label: 'Schickt Nachrichten raus', kurz: 'Nachrichten', icon: 'send', check: 'aussen',
        muster: /(mail|sms|newsletter|brief|nachricht)[^.!?\n]{0,40}(schick|send|versend|antwort|bestätig|bekomm|erhalt)|(schick|send|versend|verschick|antwort|benachrichtig|bestätig)[^.!?\n]{0,40}(mail|sms|newsletter|brief|nachricht)|erinner(n|ung)[^.!?\n]{0,30}(mail|sms)/i,
        hilfe: 'Es geht nichts wirklich raus, bis Texte und Absender freigegeben sind.', offen: 'Verschickt Nachrichten: noch nichts wirklich senden', klar: 'Verschickt Nachrichten: nur freigegebene Texte senden'},
      {key: 'kosten', label: 'Kostet Geld', kurz: 'Kosten', icon: 'euro', check: 'kosten', muster: /lizenz|kostenpflichtig|\babo\b|gebühr|premium/i,
        hilfe: 'Claude plant nichts Kostenpflichtiges ein, bis die Kosten genehmigt sind.', offen: 'Kosten noch nicht genehmigt: nichts Kostenpflichtiges einplanen', klar: 'Kosten: im genehmigten Rahmen bleiben'},
      {key: 'ki', label: 'Nutzt KI', kurz: 'KI', icon: 'chip', check: 'ki', muster: /\bKI\b|\bAI\b|künstliche[rn]? intelligenz|chatgpt|copilot|ai builder/,
        hilfe: 'Die App muss auch mit ausgeschalteter KI laufen.', offen: 'KI muss abschaltbar sein, die App läuft auch ohne', klar: 'KI muss abschaltbar sein, die App läuft auch ohne'},
      {key: 'extern', label: 'Zugang für Leute außerhalb', kurz: 'Externe', icon: 'login', check: 'extern', muster: /extern|partner|angehörige|von (außen|zuhause|zu hause)|gesellschaften|tochter/i,
        hilfe: 'Wie Leute von außen hineinkommen, klärt ihr mit der IT.', offen: 'Zugang von außen noch nicht geklärt', klar: 'Zugang von außen: nur auf dem geklärten Weg'},
      {key: 'oeffentlich', label: 'Für alle im Netz sichtbar', kurz: 'Öffentlich', icon: 'globe', check: 'oeffentlich', muster: /öffentlich(?!keitsarbeit)|internetseite|website|im netz/i,
        hilfe: 'Muss für alle bedienbar sein, auch mit Vorleseprogramm.', offen: 'Öffentlich: barrierefrei nach WCAG 2.1 AA', klar: 'Öffentlich: barrierefrei nach WCAG 2.1 AA'},
      {key: 'bestand', label: 'Nutzt vorhandene Daten', kurz: 'Vorhandene Daten', icon: 'database', check: 'bestand', muster: /excel|bestehende|vorhandene|bisherige liste|sharepoint-liste|datenbank|word-dok/i,
        hilfe: 'Claude liest eure Daten nur und verändert sie nie.', offen: 'Vorhandene Daten: nur lesen', klar: 'Vorhandene Daten: nur lesen'},
      {key: 'mobil', label: 'Vor allem am Handy', kurz: 'Handy', icon: 'smartphone', muster: /handy|smartphone|unterwegs|mobil|tablet/i,
        hilfe: 'Claude gestaltet zuerst für den kleinen Bildschirm.', offen: 'Zuerst fürs Handy (360 px)', klar: 'Zuerst fürs Handy (360 px)'}
    ],

    /* Beschreibung: vier Antworten, die Claude aus dem Erzählten zieht. Die ersten drei sind das Fundament, „Klappt, wenn“ ist das Dach. */
    steckbrief: [
      {key: 'fuerwen', kurz: 'fuer', label: 'Für wen', frage: 'Für wen ist das?', required: true},
      {key: 'problem', kurz: 'heute', label: 'Heute', frage: 'Was läuft heute schlecht?', required: true},
      {key: 'bedarfe', kurz: 'kuenftig', label: 'Künftig', frage: 'Was soll besser werden?', required: true},
      {key: 'fertig', kurz: 'fertig', label: 'Klappt, wenn', frage: 'Woran merkst du, dass es klappt?', required: true},
      {key: 'nicht', kurz: 'nicht', label: 'Ohne', frage: 'Was lassen wir weg?'}
    ],

    /* Jeder Schritt: Überschrift, ein Satz dazu und die Bausteine zur Auswahl. Der erste liegt schon bereit.
       gross = man schreibt selbst hinein. Ab „Bauen“ kommen davor die Vorschläge, die Claude beim letzten Mal gemacht hat. */
    phases: [
      {key: 'idee', label: 'Idee', titel: 'Was hast du vor?', text: 'Erzähl einfach drauflos. Claude sortiert.', kurz: 'Du erzählst, was du brauchst.', icon: 'quote',
        karten: 'klaeren',
        fields: [{key: 'idee', label: 'Idee', type: 'textarea'}, {key: 'kontakt', label: 'Idee von', type: 'text'}]},
      {key: 'klaeren', label: 'Beschreiben', titel: 'Was soll entstehen?', text: 'Erzähl einfach drauflos. Claude sortiert.', kurz: 'Claude macht daraus eine klare Beschreibung.', icon: 'edit',
        karten: [
          {key: 'erzaehlen', label: 'Beschreiben', icon: 'quote', gross: true, frage: 'Was nervt? Wer braucht es? Was wäre besser?', auftrag: 'Mach aus meinem Text eine kurze Beschreibung. Frag höchstens drei Dinge nach. Sag ehrlich, wenn es sich nicht lohnt oder es das schon gibt. Noch kein Code.', leer: 'Frag mich, was ich vorhabe.'},
          {key: 'skizze', label: 'Entwürfe zeigen', icon: 'sketch', gross: true, frage: 'Was möchtest du sehen?', auftrag: 'Zeig mir zwei bis drei sehr verschiedene Entwürfe zum Anklicken, mit erfundenen Daten. Noch keine fertige App.'},
          {key: 'pruefen', label: 'Schwachstellen finden', icon: 'search', gross: true, frage: 'Wo bist du unsicher?', auftrag: 'Such die wackligste Annahme in der Beschreibung und sag, wie wir sie schnell prüfen.'}],
        fields: [
          {key: 'fuerwen', label: 'Für wen ist das?', type: 'textarea', rows: 2}, {key: 'problem', label: 'Was läuft heute schlecht?', type: 'textarea', rows: 2},
          {key: 'bedarfe', label: 'Was soll besser werden?', type: 'textarea', rows: 2}, {key: 'fertig', label: 'Woran merkst du, dass es klappt?', type: 'textarea', rows: 2},
          {key: 'nicht', label: 'Was lassen wir weg?', type: 'textarea', rows: 2},
          {key: 'besonderheiten', label: 'Besonderheiten', type: 'multi', options: []},
          {key: 'abweichungen', label: 'Technik, die von den Regeln abweicht', type: 'textarea', rows: 2}]},
      {key: 'bauen', label: 'Bauen', titel: 'Was bauen wir heute?', text: 'Nimm einen Vorschlag oder sag, was du willst.', kurz: 'Runde für Runde wächst die App, mit erfundenen Daten.', icon: 'hammer', gate: 'pilot',
        karten: [
          {key: 'erste', label: 'Erste Version bauen', icon: 'hammer', nurAnfang: true, auftrag: 'Bau die erste Version zum Anklicken, mit erfundenen Daten: der wichtigste Ablauf von Anfang bis Ende.', fertig: 'der wichtigste Ablauf einmal durchläuft'},
          {key: 'eigen', label: 'Eigener Wunsch', icon: 'edit', gross: true, frage: 'Was soll heute passieren?', auftrag: '', leer: 'Frag mich, was heute dran ist.'},
          {key: 'fehler', label: 'Fehler beheben', icon: 'wrench', gross: true, frage: 'Was ist kaputt?', auftrag: 'Behebe den Fehler. Nenn erst die Ursache, dann mach die kleinste Änderung. Sonst nichts anfassen.', fertig: 'der Fehler nicht mehr auftritt', leer: 'Frag mich, was kaputt ist.'},
          {key: 'schliff', label: 'Schöner machen', icon: 'brush', auftrag: 'Mach Bedienung und Aussehen besser. Keine neuen Funktionen.', fertig: 'jemand Neues sich sofort zurechtfindet'},
          {key: 'testen', label: 'Gründlich testen', icon: 'eye', auftrag: 'Teste alles einmal durch und behebe, was nicht geht. Sag mir, was nur ich prüfen kann.', fertig: 'alles einmal ohne Fehler durchläuft'}],
        fields: [
          {key: 'stand', label: 'Stand', type: 'textarea', rows: 3}, {key: 'naechstes', label: 'Nächster Schritt', type: 'textarea', rows: 2},
          {key: 'repo', label: 'GitHub', type: 'url', placeholder: 'https://github.com/…'}, {key: 'testsite', label: 'Testseite', type: 'url'}]},
      {key: 'erproben', label: 'Testen', titel: 'Was sagen die Leute?', text: 'Schreib auf, was beim Ausprobieren auffällt. Daraus wird der nächste Auftrag.', kurz: 'Echte Leute probieren aus, du sammelst, was auffällt.', icon: 'users', gate: 'live',
        karten: [
          {key: 'feedback', label: 'Rückmeldungen umsetzen', icon: 'users', auftrag: 'Geh die Rückmeldungen durch. Behebe erst, was Leute aufhält, dann, was stört. Neue Wünsche nur auflisten.', fertig: 'niemand mehr hängen bleibt'},
          {key: 'eigen', label: 'Eigener Wunsch', icon: 'edit', gross: true, frage: 'Was soll heute passieren?', auftrag: '', leer: 'Frag mich, was heute dran ist.'},
          {key: 'fehler', label: 'Fehler beheben', icon: 'wrench', gross: true, frage: 'Was ist kaputt?', auftrag: 'Behebe den Fehler. Nenn erst die Ursache, dann mach die kleinste Änderung. Echte Daten nicht anfassen.', fertig: 'der Fehler nicht mehr auftritt', leer: 'Frag mich, was kaputt ist.'},
          {key: 'uebergabe', label: 'Anleitung schreiben', icon: 'file', auftrag: 'Schreib eine halbe Seite für die Vertretung: neu aufsetzen, was kaputtgehen kann, was dann zu tun ist.', fertig: 'die Vertretung ohne Rückfrage klarkommt'}],
        fields: []},
      {key: 'einsatz', label: 'Im Einsatz', titel: 'Läuft alles?', text: 'Fehler und kleine Wünsche erledigst du hier.', kurz: 'Die App läuft. Du behebst Kleinigkeiten und ziehst ab und zu Bilanz.', icon: 'check',
        karten: [
          {key: 'aendern', label: 'Etwas ändern', icon: 'edit', gross: true, frage: 'Was soll anders sein?', auftrag: 'Die App läuft mit echten Daten. Mach nur diese kleine Änderung.', leer: 'Frag mich, was anders sein soll.'},
          {key: 'fehler', label: 'Fehler beheben', icon: 'wrench', gross: true, frage: 'Was ist kaputt?', auftrag: 'Die App läuft mit echten Daten. Nenn erst die Ursache, dann mach die kleinste Änderung. Sonst nichts anfassen.', fertig: 'der Fehler nicht mehr auftritt', leer: 'Frag mich, was kaputt ist.'},
          {key: 'review', label: 'Bilanz ziehen', icon: 'eye', auftrag: 'Hilf mir bei der Bilanz: Wird die App genutzt, hilft sie, was fehlt? Schließ mit einer Empfehlung: weiterbauen, so lassen oder einstellen.', fertig: 'die Empfehlung in einem Satz dasteht'}],
        fields: [
          {key: 'liveurl', label: 'Adresse der App', type: 'url'}, {key: 'betreut', label: 'Betreut von', type: 'text'}, {key: 'vertretung', label: 'Vertretung', type: 'text'},
          {key: 'betrieb', label: 'Anleitung für die Vertretung', type: 'textarea', rows: 4}, {key: 'aenderungen', label: 'Änderungen', type: 'textarea', rows: 3},
          {key: 'review', label: 'Nächste Bilanz', type: 'date'}]}
    ],

    /* Bevor es weitergeht. mensch: true = Frage, die nur ein Mensch beantworten kann. Den Rest prüft Claude und meldet es zurück. */
    gates: [
      {key: 'pilot', label: 'Bevor echte Leute testen', items: [
        {mensch: true, key: 'rechte', label: 'Sehen alle nur, was sie sehen dürfen?', kurz: 'Rechte'},
        {mensch: true, key: 'kdg', label: 'Ist der Datenschutz geklärt?', kurz: 'KDG', when: 'personendaten'},
        {mensch: true, key: 'aussen', label: 'Sind Texte und Absender freigegeben?', kurz: 'Nachrichten', when: 'aussen'},
        {mensch: true, key: 'kosten', label: 'Sind die Kosten genehmigt?', kurz: 'Kosten', when: 'kosten'},
        {mensch: true, key: 'extern', label: 'Ist der Zugang mit der IT geklärt?', kurz: 'Externe', when: 'extern'},
        {key: 'demo', label: 'Einmal komplett durchgespielt', kurz: 'Durchlauf'},
        {key: 'bestand', label: 'Vorhandene Daten bleiben unberührt', kurz: 'Vorhandene Daten', when: 'bestand'},
        {key: 'ki', label: 'Läuft auch ohne KI', kurz: 'Ohne KI', when: 'ki'}]},
      {key: 'live', label: 'Bevor es richtig losgeht', items: [
        {mensch: true, key: 'vieraugen', label: 'Kommen die Leute allein zurecht?', kurz: 'Echte Leute'},
        {mensch: true, key: 'webpart', label: 'Läuft es auf der echten Seite?', kurz: 'Echte Seite'},
        {mensch: true, key: 'oeffentlich', label: 'Hat die Kommunikation zugestimmt?', kurz: 'Freigabe', when: 'oeffentlich'},
        {mensch: true, key: 'betrieb', label: 'Weiß die Vertretung Bescheid?', kurz: 'Vertretung'},
        {key: 'mobil', label: 'Läuft am Handy', kurz: 'Handy'},
        {key: 'zustaende', label: 'Verständlich, auch wenn etwas leer ist oder fehlschlägt', kurz: 'Fehlerfälle'},
        {key: 'git', label: 'Stand liegt auf GitHub', kurz: 'GitHub'}]}
    ],

    portal: [
      {key: 'sichtbar', label: 'Im Intranet zeigen', type: 'bool'},
      {key: 'text', label: 'Text fürs Intranet', type: 'textarea', rows: 2, hint: 'Leer heißt: der kurze Satz von oben.'}
    ],

    /* Regeln: einmal in die Anweisungen des Claude-Projekts „Werkbank“ */
    bausteine: [
      {key: 'grundsaetze', name: 'Rahmen', sort: 10, inhalt: [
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
        '- Sprich einfach und direkt, ohne Fachbegriffe. Keine echten Personendaten im Chat.',
        '- Widersprich, wenn etwas gegen Regeln, Beschreibung oder Datenschutz geht.'
      ].join('\n')},
      {key: 'sessions', name: 'Zusammenspiel mit der Werkbank', sort: 25, inhalt: [
        '- Der Prompt nennt den Schritt, was heute dran ist und meist „Klappt, wenn“. Daran misst du das Ergebnis.',
        '- Idee und Beschreiben: kein fertiger Code. Bauen: nur erfundene Daten. Testen und Im Einsatz: echte Leute, echte Daten, kleine Änderungen.',
        '- PROJEKT.md im GitHub-Repository ist das Gedächtnis: Beschreibung, Aufbau, Entscheidungen, Stand. Zuerst lesen, zum Schluss aktualisieren, höchstens eine Seite.',
        '- Schreibe ich „Übergabe“: kurze Übergabe für einen neuen Chat (Stand, Offenes, nächste Schritte).',
        '- Schreibe ich „Feierabend“: antworte nur mit diesem Block:',
        'ABSCHLUSS'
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
  M.abschluss = '```werkbank\n{"projekt": "Name aus dem Prompt", "stand": "…", "version": "0.0", "geprueft": "…",\n "weiter": [{"titel": "…", "fertig": "…"}],\n "entscheidungen": [{"titel": "…", "grund": "…"}],\n "erledigt": [], "repo": "https://github.com/…", "projektdatei": true,\n "beschreibung": {"titel": "…", "kurz": "…", "fuer": "…", "heute": "…", "kuenftig": "…", "fertig": "…", "nicht": "…", "merkmale": []}}\n```\nweiter: ein bis drei nächste Schritte, jeder in einer Runde machbar, „fertig“ ergänzt „Klappt, wenn …“. erledigt: nur mitgeprüfte Punkte und Notizen (wörtlich), die wirklich geschafft sind. beschreibung nur, wenn neu oder geändert: titel höchstens drei Wörter, kurz ein Satz, merkmale aus personendaten, aussen, kosten, ki, extern, oeffentlich, bestand, mobil. projektdatei: true, wenn PROJEKT.md aktuell auf GitHub liegt. Was fehlt, weglassen.';
  M.bausteine.forEach(function (b) { b.inhalt = b.inhalt.replace('ABSCHLUSS', M.abschluss); });
  M.phases.forEach(function (ph) { if (typeof ph.karten === 'string') { var von = ph.karten; ph.karten = M.phases.filter(function (x) { return x.key === von; })[0].karten; } });
  M.phases[1].fields.filter(function (f) { return f.key === 'besonderheiten'; })[0].options = M.merkmale;
  M.merkmal = function (key) { return M.merkmale.filter(function (m) { return m.key === key; })[0] || null; };
  /* gesetzte Merkmale in fester Reihenfolge */
  M.merkmaleVon = function (d) { var f = M.flags(d); return M.merkmale.filter(function (m) { return f.indexOf(m.key) >= 0; }); };
  function has(v, k) { return Array.isArray(v) && v.indexOf(k) >= 0; }
  /* Erkennt Besonderheiten im geschriebenen Text */
  M.erkenne = function (t) { t = String(t || ''); return M.merkmale.filter(function (m) { return m.muster && m.muster.test(t); }).map(function (m) { return m.key; }); };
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

/*! Werkbank – Methode 4.0
 * Die Methode als Daten. Fünf Schritte und der Satz mit Lücken, aus dem ein Prompt entsteht. Dazu die Regeln fürs Claude-Projekt.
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
      {key: 'personendaten', label: 'Personenbezogene Daten', kurz: 'Personendaten', satz: 'Datenschutz', icon: 'data-shield', check: 'kdg',
        muster: /klient|patient|bewohner|bewerb|anmeld|teilnehm|geburtsdat|kontaktdaten|telefonnummer|gesundheit|personalakte|personendaten|personenbezogen|ehrenamtliche|namen? (und|von|der)/i,
        hilfe: 'Claude arbeitet mit erfundenen Daten, bis der Datenschutz geklärt ist.', offen: 'Personendaten, Datenschutz (KDG) noch offen: nur erfundene Daten', klar: 'Personendaten, Datenschutz (KDG) geklärt: im vereinbarten Rahmen bleiben'},
      {key: 'aussen', label: 'Schickt Nachrichten raus', kurz: 'Nachrichten', satz: 'Nachrichten nach draußen', icon: 'send', check: 'aussen',
        muster: /(mail|sms|newsletter|brief|nachricht)[^.!?\n]{0,40}(schick|send|versend|antwort|bestätig|bekomm|erhalt)|(schick|send|versend|verschick|antwort|benachrichtig|bestätig)[^.!?\n]{0,40}(mail|sms|newsletter|brief|nachricht)|erinner(n|ung)[^.!?\n]{0,30}(mail|sms)/i,
        hilfe: 'Es geht nichts wirklich raus, bis Texte und Absender freigegeben sind.', offen: 'Verschickt Nachrichten: noch nichts wirklich senden', klar: 'Verschickt Nachrichten: nur freigegebene Texte senden'},
      {key: 'kosten', label: 'Kostet Geld', kurz: 'Kosten', satz: 'die Kosten', icon: 'euro', check: 'kosten', muster: /lizenz|kostenpflichtig|\babo\b|gebühr|premium/i,
        hilfe: 'Claude plant nichts Kostenpflichtiges ein, bis die Kosten genehmigt sind.', offen: 'Kosten noch nicht genehmigt: nichts Kostenpflichtiges einplanen', klar: 'Kosten: im genehmigten Rahmen bleiben'},
      {key: 'ki', label: 'Nutzt KI', kurz: 'KI', satz: 'KI nur als Extra', icon: 'chip', check: 'ki', muster: /\bKI\b|\bAI\b|künstliche[rn]? intelligenz|chatgpt|copilot|ai builder/,
        hilfe: 'Die App muss auch mit ausgeschalteter KI laufen.', offen: 'KI muss abschaltbar sein, die App läuft auch ohne', klar: 'KI muss abschaltbar sein, die App läuft auch ohne'},
      {key: 'extern', label: 'Zugang für Leute außerhalb', kurz: 'Externe', satz: 'Zugang für Externe', icon: 'login', check: 'extern', muster: /extern|partner|angehörige|von (außen|zuhause|zu hause)|gesellschaften|tochter/i,
        hilfe: 'Wie Leute von außen hineinkommen, klärt ihr mit der IT.', offen: 'Zugang von außen noch nicht geklärt', klar: 'Zugang von außen: nur auf dem geklärten Weg'},
      {key: 'oeffentlich', label: 'Für alle im Netz sichtbar', kurz: 'Öffentlich', satz: 'Barrierefreiheit', icon: 'globe', check: 'oeffentlich', muster: /öffentlich(?!keitsarbeit)|internetseite|website|im netz/i,
        hilfe: 'Muss für alle bedienbar sein, auch mit Vorleseprogramm.', offen: 'Öffentlich: barrierefrei nach WCAG 2.1 AA', klar: 'Öffentlich: barrierefrei nach WCAG 2.1 AA'},
      {key: 'bestand', label: 'Nutzt vorhandene Daten', kurz: 'Vorhandene Daten', satz: 'vorhandene Daten', icon: 'database', check: 'bestand', muster: /excel|bestehende|vorhandene|bisherige liste|sharepoint-liste|datenbank|word-dok/i,
        hilfe: 'Claude liest eure Daten nur und verändert sie nie.', offen: 'Vorhandene Daten: nur lesen', klar: 'Vorhandene Daten: nur lesen'},
      {key: 'mobil', label: 'Vor allem am Handy', kurz: 'Handy', satz: 'das Handy', icon: 'smartphone', muster: /handy|smartphone|unterwegs|mobil|tablet/i,
        hilfe: 'Claude gestaltet zuerst für den kleinen Bildschirm.', offen: 'Zuerst fürs Handy (360 px)', klar: 'Zuerst fürs Handy (360 px)'}
    ],

    /* Beschreibung: so heißen die Antworten im Prompt */
    steckbrief: [
      {key: 'fuerwen', kurz: 'fuer', label: 'Für wen', frage: 'Für wen ist das?', required: true},
      {key: 'bedarfe', kurz: 'was', alt: 'kuenftig', label: 'Was', frage: 'Was bauen wir?', required: true},
      {key: 'problem', kurz: 'heute', label: 'Bisher', frage: 'Was stört bisher?', required: true},
      {key: 'fertig', kurz: 'fertig', label: 'Es klappt, wenn', frage: 'Woran merkst du, dass es klappt?', required: true},
      {key: 'nicht', kurz: 'nicht', label: 'Erst mal ohne', frage: 'Was lassen wir erst mal weg?'}
    ],

    /* Der Satz: folgt dem Aufbau einer guten Anforderung. @name ist eine Lücke. */
    saetze: {
      beschreiben: 'Für @wer bauen wir @was. Bisher @heute. Es klappt, wenn @klappt. Achte auf @achte. Erst mal ohne @ohne. Außerdem: @dazu.',
      bauen: 'Heute @art @was. Es klappt, wenn @klappt. Achte auf @achte. Denk auch an @dazu.',
      erproben: 'Den Leuten fiel auf: @dazu. Heute @art @was. Es klappt, wenn @klappt. Achte auf @achte.',
      einsatz: 'Heute @art @was. Es klappt, wenn @klappt. Achte auf @achte. Denk auch an @dazu.'
    },
    /* Lücken. leer = steht in der leeren Lücke. wahl: [kurz im Satz, was Claude dazu liest]. Wer selbst schreibt, dessen Text geht wörtlich in den Prompt. */
    luecken: {
      wer: {feld: 'fuerwen', frage: 'Für wen ist das?', leer: 'wen?', farbe: 'blau', wahl: [
        ['alle Mitarbeitenden', 'Alle Mitarbeitenden, auch ohne Technik-Erfahrung. Es muss sich von selbst erklären.'],
        ['mein Team', 'Ein kleines Team, das täglich damit arbeitet: kurze Wege, wenig Klicks.'],
        ['Führungskräfte', 'Führungskräfte mit wenig Zeit: das Wichtigste auf einen Blick.'],
        ['Ehrenamtliche', 'Ehrenamtliche, oft unterwegs, am eigenen Handy und ohne Caritas-Konto (extern).'],
        ['Klient*innen', 'Klient*innen: einfache Sprache, große Schrift, ohne Anmeldung nutzbar.'],
        ['eine Dienststelle', 'Eine einzelne Dienststelle. Später sollen andere sie übernehmen können.']]},
      was: {feld: 'bedarfe', frage: 'Was bauen wir?', leer: 'was?', farbe: 'rot', wahl: [
        ['eine Anmeldung', 'Eine Anmeldung: Termine sehen, sich eintragen, Warteliste, Bestätigung.'],
        ['eine Buchung', 'Eine Buchung: sehen, was frei ist, reservieren, wieder absagen.'],
        ['eine Übersicht', 'Eine Übersicht: alles an einem Ort, zum Suchen und Filtern.'],
        ['ein Formular', 'Ein Formular statt E-Mails: ausfüllen, abschicken, den Stand verfolgen.'],
        ['einen Plan', 'Einen Plan: wer macht wann was, Lücken sehen, tauschen.'],
        ['eine Auswertung', 'Eine Auswertung: Zahlen pro Monat, vergleichen, als Tabelle mitnehmen.']]},
      heute: {feld: 'problem', frage: 'Was stört bisher?', leer: 'was stört?', farbe: 'grau', wahl: [
        ['läuft alles per Mail', 'Alles läuft per E-Mail. Anfragen gehen unter, niemand sieht den Stand.'],
        ['pflegen wir Listen von Hand', 'Excel-Listen werden von Hand gepflegt: doppelte Arbeit, verschiedene Fassungen.'],
        ['findet man nichts', 'Informationen liegen verstreut, und niemand weiß, was gilt.'],
        ['geht es nur per Telefon', 'Es geht nur per Telefon und nur, wenn jemand erreichbar ist.'],
        ['hängt alles an einer Person', 'Alles hängt an einer Person. Fällt sie aus, steht es still.'],
        ['gibt es das noch gar nicht', 'Dafür gibt es bisher keine Lösung.']]},
      klappt: {feld: 'fertig', frage: 'Woran merkst du, dass es klappt?', leer: 'woran merkst du es?', farbe: 'gruen', wahl: [
        ['es schnell geht', 'das Wichtigste in unter einer Minute erledigt ist'],
        ['alle allein klarkommen', 'eine neue Person ohne Anleitung ans Ziel kommt'],
        ['niemand mehr nachfragt', 'eine Woche lang keine Rückfrage dazu kommt'],
        ['nichts doppelt gepflegt wird', 'jede Angabe nur an einer Stelle eingetragen wird'],
        ['es am Handy läuft', 'sich alles mit dem Daumen bei 360 px Breite bedienen lässt'],
        ['nichts verloren geht', 'jeder Eintrag auch nach Neuladen und bei Verbindungsabbruch noch da ist']]},
      achte: {frage: 'Ist etwas besonders?', leer: 'was ist besonders?', mehr: 'noch etwas?', farbe: 'gelb', viele: true, frei: true},
      ohne: {feld: 'nicht', frage: 'Was lassen wir erst mal weg?', leer: 'was?', farbe: 'grau', frei: true, wahl: [
        ['Statistik', 'Auswertungen und Statistik'], ['automatische Mails', 'automatische E-Mails und Erinnerungen'],
        ['Sonderfälle', 'seltene Sonderfälle; nur der übliche Ablauf zählt'], ['KI', 'Funktionen mit KI']]},
      dazu: {frage: 'Was soll Claude noch wissen?', leer: 'was noch?', mehr: 'noch etwas?', farbe: 'grau', frei: true, viele: true},
      art: {frage: 'Was machen wir heute?', leer: 'machen wir was?', farbe: 'rot'}
    },

    /* Jeder Schritt. arten = was man heute tun kann: [im Satz], regel = was Claude dazu liest, klappt = Vorschlag fürs Ziel, wahl = Vorschläge für die Lücke „was“.
       bitten = kleine Extra-Aufträge neben dem Hauptknopf. */
    phases: [
      {key: 'idee', label: 'Idee', kurz: 'Du sagst, was du brauchst.', satz: 'beschreiben',
        fields: [{key: 'idee', label: 'Idee', type: 'textarea'}, {key: 'kontakt', label: 'Idee von', type: 'text'}]},
      {key: 'klaeren', label: 'Beschreiben', kurz: 'Du füllst die Lücken, allein oder mit Claude.', satz: 'beschreiben',
        auftrag: 'Füll mit mir die Lücken. Frag höchstens drei Dinge nach. Sag ehrlich, wenn es sich nicht lohnt oder es das schon gibt. Noch kein Code.',
        bitten: [
          {key: 'skizze', label: 'Entwürfe zeigen lassen', auftrag: 'Zeig mir zwei bis drei sehr verschiedene Entwürfe zum Anklicken, mit erfundenen Daten. Noch keine fertige App.'},
          {key: 'pruefen', label: 'Schwachstellen suchen lassen', auftrag: 'Such die wackligste Annahme und sag, wie wir sie schnell prüfen. Noch kein Code.'}],
        dazu: [],
        fields: [
          {key: 'fuerwen', label: 'Für …', type: 'textarea', rows: 2}, {key: 'bedarfe', label: '… bauen wir …', type: 'textarea', rows: 2},
          {key: 'problem', label: 'Bisher …', type: 'textarea', rows: 2}, {key: 'fertig', label: 'Es klappt, wenn …', type: 'textarea', rows: 2},
          {key: 'nicht', label: 'Erst mal ohne …', type: 'textarea', rows: 2},
          {key: 'besonderheiten', label: 'Besonderheiten', type: 'multi', options: []},
          {key: 'abweichungen', label: 'Technik, die von den Regeln abweicht', type: 'textarea', rows: 2}]},
      {key: 'bauen', label: 'Bauen', kurz: 'Runde für Runde wächst die App, mit erfundenen Daten.', satz: 'bauen', gate: 'pilot',
        arten: [
          {key: 'bauen', satz: 'bauen wir', regel: 'Mit erfundenen Daten und zum Anklicken. Nur das, nichts nebenbei.', vorschlaege: true, wahl: [
            ['eine Suche', 'Suche und Filter über alle Einträge, Treffer schon beim Tippen'], ['eine Verwaltung', 'Verwaltung: Einträge anlegen, ändern, archivieren, nur für Berechtigte'],
            ['eine Handy-Ansicht', 'Eine eigene Ansicht fürs Handy, das Wichtigste zuerst'], ['einen Export', 'Export als Excel-Datei mit den gerade gesetzten Filtern']]},
          {key: 'reparieren', satz: 'reparieren wir', regel: 'Nenn erst die Ursache, dann mach die kleinste Änderung. Sonst nichts anfassen.', klappt: 'der Fehler weg ist', notizen: true, wahl: [
            ['das Speichern', 'Speichern klappt nicht zuverlässig: Einträge fehlen oder kommen doppelt'], ['das Laden', 'Die Seite lädt zu langsam oder bleibt hängen'],
            ['die Anzeige', 'Etwas wird falsch, abgeschnitten oder gar nicht angezeigt'], ['die Rechte', 'Jemand sieht zu viel oder zu wenig']]},
          {key: 'verschoenern', satz: 'verschönern wir', regel: 'Bedienung und Aussehen verbessern. Keine neuen Funktionen.', klappt: 'alle allein klarkommen', wahl: [
            ['die Startseite', 'Die Startseite: eine Sache steht klar im Vordergrund'], ['die Handy-Ansicht', 'Die Ansicht am Handy: große Flächen, kein seitliches Scrollen'],
            ['leere und Fehlerseiten', 'Leere Listen, Laden und Fehler: sagen, was los ist und was man tun kann'], ['die Texte', 'Alle Texte: kürzer, freundlicher, ohne Fachbegriffe']]},
          {key: 'testen', satz: 'testen wir', regel: 'Durchspielen, Fehler gleich beheben, Ergebnis zeigen. Sag mir, was nur ich prüfen kann.', klappt: 'alles fehlerfrei durchläuft', wahl: [
            ['alles einmal', 'Jeden Ablauf einmal von Anfang bis Ende'], ['das Handy', 'Alle Abläufe bei 360 px Breite'],
            ['die Sonderfälle', 'Leere Listen, lange Texte, doppelte Einträge, 5.000 Zeilen, keine Verbindung'], ['die Rechte', 'Was sehen Lesende, Bearbeitende und Fremde?']]}],
        dazu: [['ein Bildschirmfoto', 'Zeig mir am Ende ein Bildschirmfoto'], ['gute Beispieldaten', 'Leg zehn realistische, erfundene Beispieleinträge an'], ['kurze Hinweise', 'Erklär neue Funktionen in der App mit einem kurzen Satz']],
        fields: [
          {key: 'stand', label: 'Stand', type: 'textarea', rows: 3}, {key: 'naechstes', label: 'Nächster Schritt', type: 'textarea', rows: 2},
          {key: 'repo', label: 'GitHub', type: 'url', placeholder: 'https://github.com/…'}, {key: 'testsite', label: 'Testseite', type: 'url'}]},
      {key: 'erproben', label: 'Testen', kurz: 'Echte Leute probieren aus, du sammelst, was auffällt.', satz: 'erproben', gate: 'live',
        arten: [
          {key: 'verbessern', satz: 'verbessern wir', regel: 'Neue Wünsche nur auflisten, nicht bauen. Echte Daten nicht anfassen.', klappt: 'niemand mehr hängen bleibt', notizen: true, wahl: [
            ['was Leute aufhält', 'Geh alles durch, was aufgefallen ist. Behebe erst, was Leute aufhält, dann, was stört'], ['was am schnellsten geht', 'Alles, was aufgefallen ist und sich mit kleinen Änderungen lösen lässt']]},
          {key: 'reparieren', satz: 'reparieren wir', regel: 'Nenn erst die Ursache, dann mach die kleinste Änderung. Echte Daten nicht anfassen.', klappt: 'der Fehler weg ist', notizen: true, wahlVon: 'reparieren'},
          {key: 'bauen', satz: 'bauen wir', regel: 'Klein halten. Echte Daten nicht anfassen.', vorschlaege: true, wahlVon: 'bauen'},
          {key: 'schreiben', satz: 'schreiben wir', regel: 'Höchstens eine halbe Seite, ohne Fachbegriffe.', klappt: 'die Vertretung ohne Rückfrage klarkommt', wahl: [
            ['eine Anleitung', 'Anleitung für die Vertretung: neu aufsetzen, was kaputtgehen kann, was dann zu tun ist'], ['eine Ankündigung', 'Ankündigung fürs Intranet: was die App kann, für wen, wo man sie findet']]}],
        dazu: [['etwas wird nicht gefunden', 'Leute finden eine wichtige Funktion nicht'], ['etwas ist zu langsam', 'Es dauert zu lange, bis etwas passiert'], ['ein Text ist unklar', 'Ein Text wird falsch verstanden'], ['am Handy hakt es', 'Am Handy ist etwas schwer zu bedienen']],
        fields: []},
      {key: 'einsatz', label: 'Im Einsatz', kurz: 'Die App läuft. Du behebst Kleinigkeiten und ziehst ab und zu Bilanz.', satz: 'einsatz',
        arten: [
          {key: 'aendern', satz: 'ändern wir', regel: 'Die App läuft mit echten Daten. Nur diese kleine Änderung.', vorschlaege: true, notizen: true, wahl: [
            ['einen Text', 'Einen Text oder eine Beschriftung'], ['eine Auswahl', 'Die Möglichkeiten in einer Auswahlliste'], ['die Reihenfolge', 'Die Reihenfolge oder Sortierung']]},
          {key: 'reparieren', satz: 'reparieren wir', regel: 'Die App läuft mit echten Daten. Nenn erst die Ursache, dann mach die kleinste Änderung.', klappt: 'der Fehler weg ist', notizen: true, wahlVon: 'reparieren'},
          {key: 'review', satz: 'prüfen wir', regel: 'Schließ mit einer Empfehlung: weiterbauen, so lassen oder einstellen.', klappt: 'die Empfehlung in einem Satz dasteht', wahl: [
            ['ob die App noch hilft', 'Wird die App genutzt, hilft sie, was fehlt?'], ['ob sie noch sicher ist', 'Rechte, Datenschutz und veraltete Technik']]}],
        dazuVon: 'bauen',
        fields: [
          {key: 'liveurl', label: 'Adresse der App', type: 'url'}, {key: 'betreut', label: 'Betreut von', type: 'text'}, {key: 'vertretung', label: 'Vertretung', type: 'text'},
          {key: 'betrieb', label: 'Anleitung für die Vertretung', type: 'textarea', rows: 4}, {key: 'aenderungen', label: 'Änderungen', type: 'textarea', rows: 3},
          {key: 'review', label: 'Nächste Bilanz', type: 'date'}]}
    ],
    /* Vorschläge fürs Ziel, die zu einer Art gehören */
    ziele: [['der Fehler weg ist', 'der Fehler auch nach Neuladen und mit anderen Daten nicht mehr auftritt'], ['alles fehlerfrei durchläuft', 'jeder Ablauf einmal ohne Fehler von Anfang bis Ende durchläuft'], ['niemand mehr hängen bleibt', 'drei Leute nacheinander ohne Hilfe ans Ziel kommen'], ['der wichtigste Ablauf einmal läuft', 'der wichtigste Ablauf von Anfang bis Ende einmal durchläuft']],
    ersteVersion: ['die erste Version', 'Die erste Version: nur der wichtigste Ablauf, von Anfang bis Ende'],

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
        '- Der Prompt nennt den Schritt, was heute dran ist und meist „Es klappt, wenn“. Daran misst du das Ergebnis.',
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
  M.abschluss = '```werkbank\n{"projekt": "Name aus dem Prompt", "stand": "…", "version": "0.0", "geprueft": "…",\n "weiter": [{"titel": "…", "fertig": "…"}],\n "entscheidungen": [{"titel": "…", "grund": "…"}],\n "erledigt": [], "repo": "https://github.com/…", "projektdatei": true,\n "beschreibung": {"titel": "…", "kurz": "…", "fuer": "…", "was": "…", "heute": "…", "fertig": "…", "nicht": "…", "merkmale": []}}\n```\nweiter: ein bis drei nächste Schritte, jeder in einer Runde machbar; titel passt in „Heute bauen wir …“, fertig in „Es klappt, wenn …“. erledigt: nur mitgeprüfte Punkte und Notizen (wörtlich), die wirklich geschafft sind. beschreibung nur, wenn neu oder geändert: titel höchstens drei Wörter, kurz ein Satz, der Rest knapp und passend in „Für [fuer] bauen wir [was]. Bisher [heute]. Es klappt, wenn [fertig]. Erst mal ohne [nicht].“; merkmale aus personendaten, aussen, kosten, ki, extern, oeffentlich, bestand, mobil. projektdatei: true, wenn PROJEKT.md aktuell auf GitHub liegt. Was fehlt, weglassen.';
  M.bausteine.forEach(function (b) { b.inhalt = b.inhalt.replace('ABSCHLUSS', M.abschluss); });
  /* Verweise auflösen und alle Kurzformen nachschlagbar machen */
  M.phase = function (key) { return M.phases.filter(function (p) { return p.key === key; })[0] || null; };
  M.phases[0].auftrag = M.phases[1].auftrag; M.phases[0].bitten = M.phases[1].bitten; M.phases[0].dazu = [];
  M.phases.forEach(function (ph) { if (ph.dazuVon) ph.dazu = M.phase(ph.dazuVon).dazu; (ph.arten || []).forEach(function (a) { if (a.wahlVon) a.wahl = M.phase('bauen').arten.filter(function (x) { return x.key === a.wahlVon; })[0].wahl; }); });
  /* kurz → was Claude liest. liste: wo gesucht wird. Eigener Text bleibt, wie er ist. */
  M.lang = function (kurz, listen) { var t = String(kurz || '').trim(); for (var i = 0; i < listen.length; i++) for (var k = 0; k < (listen[i] || []).length; k++) if (listen[i][k][0] === t) return listen[i][k][1]; return t; };
  M.phases[1].fields.filter(function (f) { return f.key === 'besonderheiten'; })[0].options = M.merkmale;
  M.merkmal = function (key) { return M.merkmale.filter(function (m) { return m.key === key; })[0] || null; };
  /* gesetzte Merkmale in fester Reihenfolge */
  M.merkmaleVon = function (d) { var f = M.flags(d); return M.merkmale.filter(function (m) { return f.indexOf(m.key) >= 0; }); };
  function has(v, k) { return Array.isArray(v) && v.indexOf(k) >= 0; }
  /* Erkennt Besonderheiten im geschriebenen Text */
  M.erkenne = function (t) { t = String(t || ''); return M.merkmale.filter(function (m) { return m.muster && m.muster.test(t); }).map(function (m) { return m.key; }); };
  M.flags = function (d) { return (d && d['klaeren.besonderheiten']) || []; };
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

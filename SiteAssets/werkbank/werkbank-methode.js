/*! Werkbank – Methode 4.5
 * Die Methode als Daten. Fünf Schritte, eine Frage nach der anderen und der Satz, zu dem die Antworten werden. Dazu die Bausteine: der Kontext, der in jeden Prompt kommt.
 * Wer die Methode ändert, ändert diese Datei.
 */
(function (W) {
  'use strict';
  var WB = W.WB = W.WB || {};

  WB.method = {
    version: '4.5',

    /* Besonderheiten: kleine Bausteine, die die Werkbank meist selbst erkennt (muster).
       hilfe = Erklärung für Menschen, offen/klar = Satz im Prompt, je nachdem ob die Frage dazu (check) schon mit Ja beantwortet ist. */
    merkmale: [
      {key: 'personendaten', label: 'Personenbezogene Daten', kurz: 'Personendaten', satz: 'Datenschutz', icon: 'data-shield', check: 'kdg',
        muster: /klient|patient|bewohner|bewerb|anmeld|teilnehm|geburtsdat|kontaktdaten|telefonnummer|gesundheit|personalakte|personendaten|personenbezogen|ehrenamtliche|namen? (und|von|der)/i,
        hilfe: 'Bis der Datenschutz geklärt ist, arbeiten wir mit erfundenen Daten.', offen: 'Noch nicht freigegeben: nur mit erfundenen Daten arbeiten', klar: 'Freigegeben: im vereinbarten Rahmen bleiben'},
      {key: 'aussen', label: 'Verschickt Nachrichten', kurz: 'Nachrichten', satz: 'Nachrichten nach draußen', icon: 'send', check: 'aussen',
        muster: /(mail|sms|newsletter|brief|nachricht)[^.!?\n]{0,40}(schick|send|versend|antwort|bestätig|bekomm|erhalt)|(schick|send|versend|verschick|antwort|benachrichtig|bestätig)[^.!?\n]{0,40}(mail|sms|newsletter|brief|nachricht)|erinner(n|ung)[^.!?\n]{0,30}(mail|sms)/i,
        hilfe: 'Verschickt wird erst, wenn Texte und Absender freigegeben sind.', offen: 'Noch nicht freigegeben: nichts wirklich senden, nur eine Vorschau zeigen', klar: 'Freigegeben: nur die freigegebenen Texte senden'},
      {key: 'kosten', label: 'Verursacht Kosten', kurz: 'Kosten', satz: 'die Kosten', icon: 'euro', check: 'kosten', muster: /lizenz|kostenpflichtig|\babo\b|gebühr|premium/i,
        hilfe: 'Erst nach der Genehmigung planen wir etwas ein, das Geld kostet.', offen: 'Noch nicht genehmigt: nichts Kostenpflichtiges einplanen', klar: 'Genehmigt: im vereinbarten Rahmen bleiben'},
      {key: 'ki', label: 'Nutzt KI', kurz: 'KI', satz: 'KI nur als Extra', icon: 'chip', check: 'ki', muster: /\bKI\b|\bAI\b|künstliche[rn]? intelligenz|chatgpt|copilot|ai builder/,
        hilfe: 'Die App läuft auch mit ausgeschalteter KI.', offen: '', klar: ''},
      {key: 'extern', label: 'Zugang für Externe', kurz: 'Externe', satz: 'Zugang für Externe', icon: 'login', check: 'extern', muster: /extern|partner|angehörige|von (außen|zuhause|zu hause)|gesellschaften|tochter/i,
        hilfe: 'Wie Externe Zugang bekommen, klärt ihr mit der IT.', offen: 'Zugang noch nicht geklärt: beide Seiten mit Demo-Daten bauen', klar: 'Zugang geklärt: nur den vereinbarten Weg nutzen'},
      {key: 'oeffentlich', label: 'Öffentlich sichtbar', kurz: 'Öffentlich', satz: 'Barrierefreiheit', icon: 'globe', check: 'oeffentlich', muster: /öffentlich(?!keitsarbeit)|internetseite|website|im netz/i,
        hilfe: 'Öffentliche Seiten müssen barrierefrei sein und von der Kommunikation freigegeben werden.', offen: 'Freigabe der Kommunikation steht noch aus: nichts veröffentlichen', klar: 'Von der Kommunikation freigegeben: nur freigegebene Inhalte zeigen'},
      {key: 'bestand', label: 'Nutzt vorhandene Daten', kurz: 'Vorhandene Daten', satz: 'vorhandene Daten', icon: 'database', check: 'bestand', muster: /excel|bestehende|vorhandene|bisherige liste|sharepoint-liste|datenbank|word-dok/i,
        hilfe: 'Eure vorhandenen Daten bleiben unverändert.', offen: '', klar: ''},
      {key: 'mobil', label: 'Vor allem am Handy', kurz: 'Handy', satz: 'das Handy', icon: 'smartphone', muster: /handy|smartphone|unterwegs|mobil|tablet/i,
        hilfe: 'Wir gestalten die App zuerst für den kleinen Bildschirm.', offen: '', klar: ''}
    ],

    /* Beschreibung: so heißen die Antworten im Prompt */
    steckbrief: [
      {key: 'bedarfe', kurz: 'was', alt: 'kuenftig', luecke: 'was', label: 'Was', frage: 'Was willst du bauen?', required: true},
      {key: 'fuerwen', kurz: 'fuer', luecke: 'wer', label: 'Für wen', frage: 'Für wen ist die App?', required: true},
      {key: 'ablauf', kurz: 'ablauf', luecke: 'ablauf', label: 'Ablauf', frage: 'Was kann man damit machen?'},
      {key: 'womit', kurz: 'womit', luecke: 'womit', label: 'Daten', frage: 'Welche Daten braucht es?'},
      {key: 'zuerst', kurz: 'zuerst', luecke: 'zuerst', label: 'Zuerst sichtbar', frage: 'Was sieht man zuerst?'},
      {key: 'leute', luecke: 'leute', label: 'Nutzung', frage: 'Wie viele Menschen nutzen es?'},
      {key: 'stunden', luecke: 'stunden', label: 'Aufwand bisher pro Woche', frage: 'Wie viele Stunden kostet das heute pro Woche?'},
      {key: 'problem', kurz: 'heute', luecke: 'heute', label: 'Bisher', frage: 'Was stört bisher?'},
      {key: 'fertig', kurz: 'fertig', luecke: 'klappt', label: 'Gut ist die App, wenn', frage: 'Wann ist die App gut?'},
      {key: 'nicht', kurz: 'nicht', luecke: 'ohne', label: 'Noch nicht dabei', frage: 'Was kann noch warten?'}
    ],

    /* Was gebaut wird. muster erkennt es im geschriebenen Text; danach passen die Vorschläge zu den nächsten Fragen.
       Reihenfolge = Reihenfolge der Abkürzungen. Neue Art: Block kopieren und anpassen. */
    typen: [
      {key: 'anmeldung', name: 'Anmeldungen', satz: 'eine Anmeldung', lang: 'Eine Anmeldung: Termine sehen, sich eintragen, Warteliste, Bestätigung', muster: /anmeld|teilnahme|kurs|schulung|training|veranstaltung/i,
        ablauf: [['Termine finden und sich anmelden', 'Freie Termine sehen, sich eintragen, eine Bestätigung bekommen, wieder absagen'], ['Anmeldungen prüfen und zusagen', 'Anmeldungen sichten, zusagen oder auf die Warteliste setzen, Teilnehmerliste ausgeben']],
        womit: [['Termine und Anmeldungen', 'Termine (Titel, Datum, Ort, Plätze) und Anmeldungen (Name, Dienststelle, Status)'], ['Angebote und Gruppen', 'Angebote (Titel, Beschreibung, Alter, Zeitraum) und Gruppen (Leitung, Plätze)']],
        zuerst: [['die nächsten Termine', 'Eine Liste der nächsten Termine mit freien Plätzen'], ['einen Kalender', 'Ein Monatskalender, freie Termine hervorgehoben']]},
      {key: 'dashboard', name: 'Datenbanken und Dashboards', satz: 'eine Datenbank mit Dashboard', lang: 'Eine Datenbank mit Dashboard: Einträge pflegen, filtern und in Zahlen sehen', muster: /datenbank|dashboard|auswertung|statistik|kennzahl|übersicht|register|bericht/i,
        ablauf: [['Einträge finden und pflegen', 'Suchen und filtern, einen Eintrag öffnen, ändern, neu anlegen'], ['Zahlen auf einen Blick sehen', 'Kennzahlen ansehen, Zeitraum wechseln, von der Zahl zu den Einträgen springen'], ['den Stand verfolgen', 'Status setzen, Fälliges sehen, nachhaken']],
        womit: [['eine Liste mit Status und Datum', 'Einträge (Titel, Kategorie, Status, zuständig, Datum)'], ['Zahlen pro Monat', 'Messwerte (Monat, Bereich, Wert, Vorjahr)'], ['eine vorhandene Excel-Liste', 'Eine vorhandene Excel-Liste; Spalten wie dort, erst mal mit erfundenen Zeilen']],
        zuerst: [['die wichtigsten Zahlen', 'Drei bis vier Kennzahlen, darunter ein Verlauf und die neuesten Einträge'], ['eine Tabelle mit Filtern', 'Eine Tabelle mit Suche und Filtern'], ['ein Board nach Status', 'Ein Board mit einer Spalte je Status']]},
      {key: 'automatisierung', name: 'Automatisierung', satz: 'eine Automatisierung', lang: 'Eine Automatisierung mit Power Automate: Auslöser, Schritte, Ergebnis. Dazu eine kleine Seite, die Stand und Fehler zeigt. Im Prototyp den Ablauf mit Beispieldaten nachstellen und den Flow Schritt für Schritt beschreiben', muster: /automat|flow|erinner|weiterleit|von selbst|regelmäßig/i,
        ablauf: [['Eingehendes sortieren und weiterleiten', 'Neues kommt an, wird einer Kategorie zugeordnet und an die richtige Stelle gegeben; Unklares landet bei einem Menschen'], ['an Fälliges erinnern', 'Fristen prüfen, rechtzeitig erinnern, nach der dritten Erinnerung an die Leitung geben'], ['Daten einsammeln und ablegen', 'Regelmäßig abholen, Doppeltes erkennen, in eine Liste schreiben'], ['Freigaben einholen', 'Anfrage stellen, freigeben oder ablehnen, Ergebnis melden']],
        womit: [['ein Postfach', 'E-Mails (Absender, Betreff, Text, Anhang, Kategorie)'], ['eine SharePoint-Liste', 'Listeneinträge (Titel, Status, zuständig, fällig am)'], ['Dateien in einem Ordner', 'Dateien (Name, Typ, Datum, Ablageort)'], ['einen Feed oder eine Webseite', 'Meldungen (Titel, Quelle, Datum, Link)']],
        zuerst: [['was Hilfe braucht', 'Fälle, die nicht von selbst weitergehen, darunter der Verlauf'], ['was heute gelaufen ist', 'Die Läufe von heute mit Ergebnis']]},
      {key: 'buchung', name: 'Buchungen und Ausleihe', satz: 'eine Buchung', lang: 'Eine Buchung: sehen, was frei ist, reservieren, wieder absagen', muster: /buch(en|ung)|reserv|ausleih|verleih|raum|räume|fahrzeug/i,
        ablauf: [['sehen, was frei ist, und buchen', 'Tag wählen, freie Zeiten sehen, buchen, wieder absagen; Doppelbuchungen sind unmöglich'], ['etwas ausleihen und zurückgeben', 'Verfügbares sehen, ausleihen, Rückgabe eintragen, Überfälliges sehen']],
        womit: [['Räume und Buchungen', 'Räume (Name, Plätze, Ausstattung) und Buchungen (Raum, von, bis, gebucht von)'], ['Geräte und Ausleihen', 'Geräte (Name, Nummer, Zustand) und Ausleihen (Gerät, Person, von, bis)'], ['Fahrzeuge und Fahrten', 'Fahrzeuge (Kennzeichen, Standort) und Fahrten (von, bis, Zweck, Kilometer)']],
        zuerst: [['einen Wochenkalender', 'Eine Wochenansicht, Freies direkt anklickbar'], ['was gerade frei ist', 'Alles, was jetzt frei ist, mit einem Klick buchbar'], ['die eigenen Buchungen', 'Meine nächsten Buchungen, darunter „Neu buchen“']]},
      {key: 'formular', name: 'Formulare und Anträge', satz: 'ein Formular', lang: 'Ein Formular statt E-Mails: ausfüllen, abschicken, den Stand verfolgen', muster: /formular|antrag|anträge|anfrage|meldung|feedback|umfrage/i,
        ablauf: [['ausfüllen und den Stand verfolgen', 'Ausfüllen, abschicken, sehen, wer es gerade hat und wie es ausgeht'], ['prüfen und freigeben', 'Neues sichten, nachfragen, freigeben oder ablehnen']],
        womit: [['Anträge mit Status', 'Anträge (Titel, Beschreibung, gestellt von, Status, Entscheidung)'], ['Rückmeldungen', 'Rückmeldungen (Thema, Text, Bewertung, Datum)']],
        zuerst: [['das Formular', 'Das Formular selbst, höchstens fünf Felder auf einmal'], ['die eigenen Anträge', 'Meine Anträge mit Stand, darüber „Neuer Antrag“'], ['was zu prüfen ist', 'Offenes zum Prüfen, Ältestes zuerst']]},
      {key: 'plan', name: 'Dienste und Pläne', satz: 'einen Plan', lang: 'Ein Plan: wer macht wann was, Lücken sehen, tauschen', muster: /dienstplan|schicht|einsatzplan|vertretung|urlaub|plan/i,
        ablauf: [['sich eintragen und tauschen', 'Eigene Schichten sehen, sich eintragen, einen Tausch anbieten und annehmen'], ['Lücken sehen und füllen', 'Unbesetztes sehen, passende Personen vorschlagen, einteilen']],
        womit: [['Personen und Schichten', 'Personen (Name, Rolle) und Schichten (Datum, von, bis, Ort, besetzt mit)'], ['Aufgaben und Termine', 'Aufgaben (Titel, zuständig, fällig am, Status)']],
        zuerst: [['die Woche', 'Die laufende Woche, Lücken in Rot'], ['die eigenen Schichten', 'Meine nächsten Schichten, die nächste groß']]},
      {key: 'karte', name: 'Karten und Verzeichnisse', satz: 'eine Karte', lang: 'Eine Karte mit Verzeichnis: Orte suchen, filtern, Kontakt und Weg finden', muster: /karte|landkarte|standort|verzeichnis|adress/i,
        ablauf: [['suchen und hinfinden', 'Suchen oder filtern, einen Ort öffnen, Kontakt und Weg sehen'], ['nach Angebot filtern', 'Angebot wählen, passende Orte sehen, vergleichen']],
        womit: [['Orte und Angebote', 'Orte (Name, Adresse, Angebot, Telefon, Öffnungszeiten)'], ['Ansprechpersonen', 'Ansprechpersonen (Name, Aufgabe, Dienststelle, Telefon)']],
        zuerst: [['die Karte', 'Die Karte mit Suchfeld darüber'], ['die Suche', 'Ein großes Suchfeld, darunter Vorschläge']]},
      {key: 'wissen', name: 'Wissen und Regeln', satz: 'ein Nachschlagewerk', lang: 'Ein Nachschlagewerk: suchen, die gültige Fassung finden, Stand und Zuständige sehen', muster: /wissen|regel|richtlinie|handbuch|nachschlag|faq|anleitung/i,
        ablauf: [['suchen und die gültige Fassung finden', 'Suchen, den Eintrag öffnen, Stand, Gültigkeit und Zuständige sehen'], ['Einträge pflegen und prüfen', 'Eintrag ändern, zur Prüfung geben, neue Fassung freigeben']],
        womit: [['Regeln mit Stand und Zuständigen', 'Einträge (Titel, Thema, Text, gültig ab, zuständig, Status)'], ['Fragen und Antworten', 'Fragen (Frage, Antwort, Thema, zuletzt geprüft)']],
        zuerst: [['die Suche', 'Ein großes Suchfeld, darunter Themen'], ['was sich geändert hat', 'Die letzten Änderungen, darüber die Suche']]},
      {key: 'andere', name: '', satz: '', lang: '', muster: null,
        ablauf: [['etwas suchen und finden', 'Suchen oder filtern, öffnen, die Einzelheiten sehen'], ['etwas eintragen und verfolgen', 'Eintragen, speichern, den Stand sehen, ändern'], ['etwas prüfen und freigeben', 'Offenes sichten, entscheiden, Ergebnis melden']],
        womit: [['eine Liste mit Einträgen', 'Einträge (Titel, Kategorie, Status, zuständig, Datum)'], ['Personen und Termine', 'Personen (Name, Rolle) und Termine (Datum, Ort, Thema)'], ['Dateien und Bilder', 'Dateien (Name, Vorschau, Schlagworte, Datum)']],
        zuerst: [['eine Übersicht', 'Eine ruhige Übersicht mit dem Wichtigsten zuerst'], ['das, was zu tun ist', 'Offenes zuerst, Erledigtes eingeklappt'], ['die Suche', 'Ein großes Suchfeld, darunter Vorschläge']]}
    ],
    /* Eine Frage nach der anderen, in dieser Reihenfolge. Zum Schluss die Bausteine. */
    fragen: ['was', 'wer', 'ablauf', 'womit', 'zuerst', 'leute', 'stunden', 'kontext'],

    /* Der Satz, zu dem die Antworten werden: je Satz eine Liste aus [Text davor, Antwort]. Was noch leer ist, steht nicht da. */
    saetze: {
      beschreiben: [[['Wir bauen ', 'was']], [['Die App ist für ', 'wer'], [', rund ', 'leute']], [['Damit kann man ', 'ablauf']], [['Es geht um ', 'womit']], [['Zuerst sieht man ', 'zuerst']], [['Bisher kostet das ', 'stunden', ' pro Woche']], [['Gut ist die App, wenn ', 'klappt']], [['Noch nicht dabei: ', 'ohne']], [['Außerdem: ', 'dazu']]],
      bauen: [[['Heute ', 'art'], [' ', 'was']], [['Fertig sind wir, wenn ', 'klappt']], [['Nicht vergessen: ', 'dazu']]],
      erproben: [[['Beim Testen fiel auf: ', 'dazu']], [['Heute ', 'art'], [' ', 'was']], [['Fertig sind wir, wenn ', 'klappt']]],
      einsatz: [[['Heute ', 'art'], [' ', 'was']], [['Fertig sind wir, wenn ', 'klappt']], [['Nicht vergessen: ', 'dazu']]]
    },
    /* Antworten. frage = was gefragt wird, bsp = Beispiel im Schreibfeld, plus = Knopf zum Ergänzen, kopf = Beschriftung in der Fragenleiste, wahl: [kurz im Satz, genau im Prompt]. Eigener Text geht wörtlich in den Prompt. */
    luecken: {
      wer: {feld: 'fuerwen', kopf: 'Für wen', frage: 'Für wen ist die App?', bsp: 'zum Beispiel: das Team am Empfang', farbe: 'blau', wahl: [
        ['alle Mitarbeitenden', 'Alle Mitarbeitenden, auch ohne Technik-Erfahrung. Es muss sich von selbst erklären.'],
        ['mein Team', 'Ein kleines Team, das täglich damit arbeitet: kurze Wege, wenig Klicks.'],
        ['Führungskräfte', 'Führungskräfte mit wenig Zeit: das Wichtigste auf einen Blick.'],
        ['Ehrenamtliche', 'Ehrenamtliche, oft unterwegs, am eigenen Handy und ohne Caritas-Konto (extern).'],
        ['Klient*innen', 'Klient*innen. Einfache Sprache, große Schrift, ohne Anmeldung nutzbar.'],
        ['eine Dienststelle', 'Eine einzelne Dienststelle. Später sollen andere sie übernehmen können.']]},
      was: {feld: 'bedarfe', kopf: 'Was', frage: 'Was willst du bauen?', bsp: 'zum Beispiel: eine Anmeldung für Ferienfreizeiten', frageAb: 'Was kommt als Nächstes?', bspAb: 'zum Beispiel: eine Suche nach Namen', farbe: 'rot'},
      ablauf: {feld: 'ablauf', kopf: 'Ablauf', typ: true, frage: 'Was kann man damit machen?', bsp: 'zum Beispiel: einen Termin aussuchen und sich anmelden', farbe: 'rot'},
      womit: {feld: 'womit', kopf: 'Daten', typ: true, frage: 'Um welche Daten geht es?', bsp: 'zum Beispiel: Kurse, Daten und Namen', farbe: 'grau'},
      zuerst: {feld: 'zuerst', kopf: 'Startseite', typ: true, frage: 'Was sieht man zuerst?', bsp: 'zum Beispiel: die Kurse der nächsten vier Wochen', farbe: 'grau'},
      leute: {feld: 'leute', kopf: 'Menschen', zahl: ['Mensch', 'Menschen'], frage: 'Wie viele Menschen nutzen die App?', hilfe: 'Eine grobe Schätzung reicht.', bsp: 'Zahl', farbe: 'blau', wahl: [['5 Menschen', ''], ['20 Menschen', ''], ['100 Menschen', ''], ['500 Menschen', '']]},
      stunden: {feld: 'stunden', kopf: 'Zeit', zahl: ['Stunde', 'Stunden'], frage: 'Wie viele Stunden pro Woche kostet das bisher?', hilfe: 'Alle zusammengerechnet, grob geschätzt. So siehst du später, wie viel Zeit die App spart.', bsp: 'Zahl', farbe: 'gruen', wahl: [['1 Stunde', ''], ['4 Stunden', ''], ['10 Stunden', ''], ['30 Stunden', '']]},
      kontext: {kopf: 'Bausteine', frage: 'Worauf soll die KI achten?', hilfe: 'Das Wichtigste ist schon ausgewählt.', bsp: 'zum Beispiel: Die App läuft nur im Intranet', farbe: 'gelb', viele: true},
      heute: {feld: 'problem', frage: 'Was stört bisher?', leer: 'was stört?', farbe: 'grau', wahl: [
        ['läuft alles per Mail', 'Alles läuft per E-Mail. Anfragen gehen unter, niemand sieht den Stand.'],
        ['pflegen wir Listen von Hand', 'Excel-Listen werden von Hand gepflegt: doppelte Arbeit, verschiedene Fassungen.'],
        ['findet man nichts', 'Informationen liegen verstreut, und niemand weiß, was gilt.'],
        ['geht es nur per Telefon', 'Es geht nur per Telefon und nur, wenn jemand erreichbar ist.'],
        ['hängt alles an einer Person', 'Alles hängt an einer Person. Fällt sie aus, steht es still.'],
        ['gibt es das noch gar nicht', 'Dafür gibt es bisher keine Lösung.']]},
      klappt: {feld: 'fertig', plus: 'Ziel', frage: 'Wann ist die App gut?', bsp: 'zum Beispiel: niemand mehr anrufen muss', farbe: 'gruen', wahl: [
        ['es schnell geht', 'das Wichtigste in unter einer Minute erledigt ist'],
        ['alle allein klarkommen', 'eine neue Person ohne Anleitung ans Ziel kommt'],
        ['niemand mehr nachfragt', 'eine Woche lang keine Rückfrage dazu kommt'],
        ['nichts doppelt gepflegt wird', 'jede Angabe nur an einer Stelle eingetragen wird'],
        ['es am Handy läuft', 'sich alles mit dem Daumen bei 360 px Breite bedienen lässt'],
        ['nichts verloren geht', 'jeder Eintrag auch nach Neuladen und bei Verbindungsabbruch noch da ist']]},
      achte: {farbe: 'gelb', viele: true},
      ohne: {feld: 'nicht', plus: 'Später', frage: 'Was kann noch warten?', bsp: 'zum Beispiel: die Abrechnung', farbe: 'grau', frei: true, wahl: [
        ['Statistik', 'Statistik'], ['automatische E-Mails', 'automatische E-Mails'],
        ['seltene Sonderfälle', 'seltene Sonderfälle'], ['KI', 'KI']]},
      dazu: {plus: 'Notiz', frage: 'Was ist noch wichtig?', frageTest: 'Was ist beim Testen aufgefallen?', bsp: 'Schreib einfach drauflos', farbe: 'grau', frei: true, viele: true},
      art: {frage: 'Was machen wir heute?', nurWahl: true, farbe: 'rot'}
    },

    /* Jeder Schritt. arten = was man heute tun kann: [im Satz], regel = was dazu im Prompt steht, klappt = Vorschlag fürs Ziel, wahl = Vorschläge für die Lücke „was“.
       kurz = Abkürzung unter dem Schreibfeld, start = legt nur den Anfang ins Schreibfeld. */
    phases: [
      {key: 'idee', label: 'Idee', kurz: 'Du sagst, was du brauchst.', satz: 'beschreiben',
        fields: [{key: 'idee', label: 'Idee', type: 'textarea'}, {key: 'kontakt', label: 'Idee von', type: 'text'}]},
      {key: 'klaeren', label: 'Beschreiben', kurz: 'Du beantwortest ein paar kurze Fragen.', satz: 'beschreiben',
        dazu: [],
        fields: [
          {key: 'bedarfe', label: 'Was wird gebaut?', type: 'textarea', rows: 2},
          {key: 'fuerwen', label: 'Für wen ist die App?', type: 'textarea', rows: 2},
          {key: 'ablauf', label: 'Was kann man damit machen?', type: 'textarea', rows: 2},
          {key: 'womit', label: 'Um welche Daten geht es?', type: 'textarea', rows: 2},
          {key: 'zuerst', label: 'Was sieht man zuerst?', type: 'textarea', rows: 2},
          {key: 'leute', label: 'Wie viele nutzen es?', type: 'text'},
          {key: 'stunden', label: 'Stunden pro Woche bisher', type: 'text'},
          {key: 'problem', label: 'Was stört bisher?', type: 'textarea', rows: 2},
          {key: 'fertig', label: 'Wann ist die App gut?', type: 'textarea', rows: 2},
          {key: 'nicht', label: 'Was kann noch warten?', type: 'textarea', rows: 2},
          {key: 'besonderheiten', label: 'Besonderheiten', type: 'multi', options: []},
          {key: 'abweichungen', label: 'Besonderheiten bei der Technik', type: 'textarea', rows: 2}]},
      {key: 'bauen', label: 'Bauen', kurz: 'Die KI baut, und du sagst, was noch fehlt.', satz: 'bauen', gate: 'pilot',
        arten: [
          {key: 'bauen', satz: 'bauen wir', regel: 'Mit erfundenen Daten und zum Anklicken. Nur das, nichts nebenbei.', vorschlaege: true, wahl: [
            ['eine Suche', 'Suche und Filter über alle Einträge, Treffer schon beim Tippen'], ['eine Verwaltung', 'Verwaltung: Einträge anlegen, ändern, archivieren, nur für Berechtigte'],
            ['eine Handy-Ansicht', 'Eine eigene Ansicht fürs Handy, das Wichtigste zuerst'], ['einen Export', 'Export als Excel-Datei mit den gerade gesetzten Filtern']]},
          {key: 'reparieren', kurz: 'Fehler beheben', hinweis: 'Etwas funktioniert nicht', start: 'Fehler: ', satz: 'reparieren wir', regel: 'Nenn erst die Ursache, dann mach die kleinste Änderung. Sonst nichts anfassen.', klappt: 'der Fehler weg ist', notizen: true, wahl: [
            ['das Speichern', 'Speichern klappt nicht zuverlässig: Einträge fehlen oder kommen doppelt'], ['das Laden', 'Die Seite lädt zu langsam oder bleibt hängen'],
            ['die Anzeige', 'Etwas wird falsch, abgeschnitten oder gar nicht angezeigt'], ['die Rechte', 'Jemand sieht zu viel oder zu wenig']]},
          {key: 'verschoenern', kurz: 'Aussehen verbessern', hinweis: 'Schöner und leichter zu bedienen', satz: 'verschönern wir', regel: 'Bedienung und Aussehen verbessern. Keine neuen Funktionen.', klappt: 'alle allein klarkommen', wahl: [
            ['die Startseite', 'Die Startseite: eine Sache steht klar im Vordergrund'], ['die Handy-Ansicht', 'Die Ansicht am Handy: große Flächen, kein seitliches Scrollen'],
            ['leere und Fehlerseiten', 'Leere Listen, Laden und Fehler: sagen, was los ist und was man tun kann'], ['die Texte', 'Alle Texte: kürzer, freundlicher, ohne Fachbegriffe']]},
          {key: 'testen', kurz: 'Gründlich testen', hinweis: 'Alles einmal durchspielen', satz: 'testen wir', regel: 'Durchspielen, Fehler gleich beheben, Ergebnis zeigen. Sag mir, was nur ich prüfen kann.', klappt: 'alles fehlerfrei durchläuft', wahl: [
            ['alles einmal', 'Jeden Ablauf einmal von Anfang bis Ende'], ['das Handy', 'Alle Abläufe bei 360 px Breite'],
            ['die Sonderfälle', 'Leere Listen, lange Texte, doppelte Einträge, 5.000 Zeilen, keine Verbindung'], ['die Rechte', 'Was sehen Lesende, Bearbeitende und Fremde?']]}],
        dazu: [['ein Bildschirmfoto', 'Zeig mir am Ende ein Bildschirmfoto'], ['gute Beispieldaten', 'Leg zehn realistische, erfundene Beispieleinträge an'], ['kurze Hinweise', 'Erklär neue Funktionen in der App mit einem kurzen Satz']],
        fields: [
          {key: 'stand', label: 'Aktueller Stand', type: 'textarea', rows: 3}, {key: 'naechstes', label: 'Nächster Schritt', type: 'textarea', rows: 2},
          {key: 'repo', label: 'GitHub', type: 'url', placeholder: 'https://github.com/…'}, {key: 'testsite', label: 'Testseite', type: 'url'}]},
      {key: 'erproben', label: 'Testen', kurz: 'Andere probieren die App aus und sagen, was sie stört.', satz: 'erproben', gate: 'live',
        arten: [
          {key: 'verbessern', kurz: 'Rückmeldungen umsetzen', hinweis: 'Verbessern, was beim Testen aufgefallen ist', satz: 'verbessern wir', regel: 'Neue Wünsche nur auflisten, nicht bauen. Echte Daten nicht anfassen.', klappt: 'alle ohne Hilfe zurechtkommen', notizen: true, wahl: [
            ['das, was am meisten stört', 'Geh alles durch, was aufgefallen ist. Behebe zuerst, was andere aufhält, dann, was stört'], ['das, was schnell geht', 'Alles, was aufgefallen ist und sich mit kleinen Änderungen lösen lässt']]},
          {key: 'reparieren', kurz: 'Fehler beheben', hinweis: 'Etwas funktioniert nicht', start: 'Fehler: ', satz: 'reparieren wir', regel: 'Nenn erst die Ursache, dann mach die kleinste Änderung. Echte Daten nicht anfassen.', klappt: 'der Fehler weg ist', notizen: true, wahlVon: 'reparieren'},
          {key: 'bauen', satz: 'bauen wir', regel: 'Klein halten. Echte Daten nicht anfassen.', vorschlaege: true, wahlVon: 'bauen'},
          {key: 'schreiben', kurz: 'Anleitung schreiben', hinweis: 'Damit die Vertretung zurechtkommt', satz: 'schreiben wir', regel: 'Höchstens eine halbe Seite, ohne Fachbegriffe.', klappt: 'die Vertretung ohne Rückfrage klarkommt', wahl: [
            ['eine Anleitung', 'Anleitung für die Vertretung: neu aufsetzen, was kaputtgehen kann, was dann zu tun ist'], ['eine Ankündigung', 'Ankündigung fürs Intranet: was die App kann, für wen, wo man sie findet']]}],
        dazu: [['etwas ist schwer zu finden', 'etwas ist schwer zu finden'], ['etwas dauert zu lange', 'etwas dauert zu lange'], ['ein Text ist unklar', 'ein Text ist unklar'], ['am Handy klappt etwas nicht', 'am Handy klappt etwas nicht']],
        fields: []},
      {key: 'einsatz', label: 'Im Einsatz', kurz: 'Die App läuft. Ab und zu schaust du, ob sie noch hilft.', satz: 'einsatz',
        arten: [
          {key: 'aendern', satz: 'ändern wir', regel: 'Die App läuft mit echten Daten. Nur diese kleine Änderung.', vorschlaege: true, notizen: true, wahl: [
            ['einen Text', 'Einen Text oder eine Beschriftung'], ['eine Auswahl', 'Die Möglichkeiten in einer Auswahlliste'], ['die Reihenfolge', 'Die Reihenfolge oder Sortierung']]},
          {key: 'reparieren', kurz: 'Fehler beheben', hinweis: 'Etwas funktioniert nicht', start: 'Fehler: ', satz: 'reparieren wir', regel: 'Die App läuft mit echten Daten. Nenn erst die Ursache, dann mach die kleinste Änderung.', klappt: 'der Fehler weg ist', notizen: true, wahlVon: 'reparieren'},
          {key: 'review', kurz: 'App überprüfen', hinweis: 'Wird sie genutzt? Fehlt etwas?', satz: 'prüfen wir', regel: 'Schließ mit einer Empfehlung: weiterbauen, so lassen oder einstellen.', klappt: 'klar ist, wie es weitergeht', wahl: [
            ['den Nutzen der App', 'Wird die App genutzt, hilft sie, was fehlt?'], ['die Sicherheit', 'Rechte, Datenschutz und veraltete Technik']]}],
        dazuVon: 'bauen',
        fields: [
          {key: 'liveurl', label: 'Adresse der App', type: 'url'}, {key: 'betreut', label: 'Betreut von', type: 'text'}, {key: 'vertretung', label: 'Vertretung', type: 'text'},
          {key: 'betrieb', label: 'Anleitung für die Vertretung', type: 'textarea', rows: 4}, {key: 'aenderungen', label: 'Änderungen', type: 'textarea', rows: 3},
          {key: 'review', label: 'Nächste Bilanz', type: 'date'}]}
    ],
    /* Vorschläge fürs Ziel, die zu einer Art gehören */
    ziele: [['der Fehler weg ist', 'der Fehler auch nach Neuladen und mit anderen Daten nicht mehr auftritt'], ['alles fehlerfrei durchläuft', 'jeder Ablauf einmal ohne Fehler von Anfang bis Ende durchläuft'], ['alle ohne Hilfe zurechtkommen', 'drei Menschen nacheinander ohne Hilfe ans Ziel kommen'], ['der wichtigste Ablauf einmal läuft', 'der wichtigste Ablauf von Anfang bis Ende einmal durchläuft']],
    ersteVersion: ['die erste Version', 'Die erste Version: nur der wichtigste Ablauf, von Anfang bis Ende'],

    /* Bevor es weitergeht. mensch: true = Frage, die nur ein Mensch beantworten kann. Den Rest prüft das KI-Modell und meldet es zurück. */
    gates: [
      {key: 'pilot', label: 'Vor dem Testen klären', items: [
        {mensch: true, key: 'rechte', label: 'Sehen alle nur, was sie sehen dürfen?', kurz: 'Rechte'},
        {mensch: true, key: 'kdg', label: 'Ist der Datenschutz geklärt?', kurz: 'KDG', when: 'personendaten'},
        {mensch: true, key: 'aussen', label: 'Sind Texte und Absender freigegeben?', kurz: 'Nachrichten', when: 'aussen'},
        {mensch: true, key: 'kosten', label: 'Sind die Kosten genehmigt?', kurz: 'Kosten', when: 'kosten'},
        {mensch: true, key: 'extern', label: 'Ist der Zugang mit der IT geklärt?', kurz: 'Externe', when: 'extern'},
        {key: 'demo', label: 'Der ganze Ablauf funktioniert', kurz: 'Ablauf'},
        {key: 'bestand', label: 'Vorhandene Daten bleiben unberührt', kurz: 'Vorhandene Daten', when: 'bestand'},
        {key: 'ki', label: 'Die App läuft auch ohne KI', kurz: 'Ohne KI', when: 'ki'}]},
      {key: 'live', label: 'Vor dem Start klären', items: [
        {mensch: true, key: 'vieraugen', label: 'Kommen alle ohne Hilfe zurecht?', kurz: 'Testpersonen'},
        {mensch: true, key: 'webpart', label: 'Läuft die App schon auf der richtigen Seite?', kurz: 'Zielseite'},
        {mensch: true, key: 'oeffentlich', label: 'Hat die Kommunikation zugestimmt?', kurz: 'Freigabe', when: 'oeffentlich'},
        {mensch: true, key: 'betrieb', label: 'Weiß die Vertretung Bescheid?', kurz: 'Vertretung'},
        {key: 'mobil', label: 'Die App läuft am Handy', kurz: 'Handy'},
        {key: 'zustaende', label: 'Meldungen sind verständlich, auch wenn etwas schiefgeht', kurz: 'Fehlermeldungen'},
        {key: 'git', label: 'Die aktuelle Version liegt auf GitHub', kurz: 'GitHub'}]}
    ],

    portal: [
      {key: 'sichtbar', label: 'Im Intranet zeigen', type: 'bool'},
      {key: 'text', label: 'Text fürs Intranet', type: 'textarea', rows: 2, hint: 'Wenn das Feld leer ist, erscheint die kurze Beschreibung.'}
    ],

    /* Bausteine: der Kontext im Prompt. Jeder hat eine Datei in kontext/ und die wichtigsten Punkte daraus (inhalt), damit der Prompt auch ohne Internetzugriff trägt.
       aktiv = vorausgewählt, merkmal = hängt an einer Besonderheit und wird mit ihr erkannt, mit = kommt mit diesen Besonderheiten dazu,
       wahl = einzeln wählbar (an = vorausgewählt), fertig = Prüfpunkt im Prompt. */
    gruppen: [{key: 'basis', name: 'Grundlagen'}, {key: 'schutz', name: 'Schutz und Sicherheit'}, {key: 'rahmen', name: 'Je nach App'}, {key: 'eigen', name: 'Eigene Bausteine'}],
    kontext: [
      {key: 'design', gruppe: 'basis', name: 'Design', titel: 'Design: Klar 2.0', icon: 'image', datei: 'design.md', aktiv: true, kurz: 'So sehen unsere Apps aus',
        inhalt: ['Das Aussehen kommt aus dem Klar-Kern, dem CSS mit den kl-Klassen. Benutze seine Klassen und Variablen, eigenes CSS nur für die Anordnung. Keine eigenen Farben, Schriften, Radien oder Schatten, kein Tailwind, kein Bootstrap.', 'Weiße Fläche, Schrift Inter, App-Name groß mit rotem Punkt, darunter eine 2-px-Linie. Rot höchstens einmal pro Bereich.', 'Eine Sache pro Ansicht steht klar im Vordergrund. Wenig Text, Bild vor Wort. Nur greifbare Dinge (Karten, Kacheln, Tasten) haben Kante und Schatten.', 'Keine Verläufe, Emoji, runden Etiketten, Karten in Karten oder zweite Schrift.', 'Texte in der App: Deutsch, Sie-Form, kurz. Knöpfe sind Verben. Fehlermeldungen sagen, was zu tun ist.'],
        fertig: 'Laden, leer, Fehler und lange Texte sind gestaltet; bei 360 px ragt nichts heraus.'},
      {key: 'architektur', gruppe: 'basis', name: 'Architektur', icon: 'database', datei: 'architektur.md', vorlage: true, aktiv: true, kurz: 'So sind unsere Apps technisch aufgebaut',
        inhalt: ['HTML, CSS und JavaScript ohne Build-Schritt und ohne Framework. Daten in SharePoint-Listen über REST, eingebunden im Code-Editor-Webpart. Kein SPFx, kein Dataverse, keine Premium-Connectoren.', 'Oberfläche und Speicher sind getrennt. Der Prototyp speichert erfundene Daten im Browser. Später tritt eine SharePoint-Liste mit denselben Funktionen (alle, sichern, loeschen) an diese Stelle, ohne dass sich die Oberfläche ändert.', 'Die Vorschau in KI-Chats ist oft abgeschottet: Speichern ohne <form>-Absenden, localStorage nur mit try/catch, kein alert oder confirm.', 'Erst mit echten SharePoint-Listen wichtig: Form Digest und ETag beim Schreiben, bei 412 neu laden statt überschreiben, über 5.000 Einträge seitenweise lesen, Einrichtung im Browser statt PowerShell.'],
        fertig: 'Die App läuft im Demo-Modus ohne Fehler in der Konsole und lässt sich ohne Umbau der Oberfläche auf SharePoint-Listen umstellen.'},
      {key: 'vorgehen', gruppe: 'basis', name: 'Vorgehen', icon: 'list', datei: 'vorgehen.md', aktiv: true, kurz: 'Kurz planen, bauen und prüfen',
        inhalt: ['Kurz antworten, erst das Ergebnis. Code als vollständige Dateien, nicht als Schnipsel.', 'Keine toten Knöpfe: Was noch nicht geht, ist nicht zu sehen.', 'Selbst prüfen, bevor du übergibst, und sagen, was nicht geprüft ist. Widersprich, wenn etwas gegen diese Vorgaben geht.', 'Keine echten Personendaten im Chat.'],
        fertig: 'Der Prototyp ist da und vollständig. Eine Person, die den Plan nicht kennt, kann den Ablauf ohne Hilfe einmal durchspielen.'},

      {key: 'datenschutz', gruppe: 'schutz', name: 'Datenschutz', titel: 'Datenschutz (KDG)', icon: 'data-shield', datei: 'datenschutz.md', merkmal: 'personendaten', kurz: 'Wenn die App Angaben zu Personen speichert',
        inhalt: ['Es gilt das Gesetz über den Kirchlichen Datenschutz (KDG, Fassung seit 1. März 2026), nicht die DSGVO.', 'Im Plan festhalten: Zweck, Datenfelder, wer sieht was, Löschfrist, Weitergabe an Dritte. Was davon Menschen entscheiden müssen, als offene Frage nennen.'],
        wahl: [
          {key: 'sparsam', an: true, name: 'Nur nötige Daten', satz: 'Es gibt nur Felder, die wirklich gebraucht werden. Wo es geht, wählt man aus, statt frei zu schreiben.'},
          {key: 'rollen', an: true, name: 'Wer sieht was', satz: 'Der Plan enthält eine Tabelle, wer was sehen, ändern und löschen darf. Geschützt wird über die Rechte der Listen, nicht durch Ausblenden.'},
          {key: 'loeschen', an: true, name: 'Löschfristen', satz: 'Zu jedem Eintrag steht fest, wann er gelöscht wird. Die Verwaltung zeigt, was fällig ist, und löscht es nach Bestätigung.'},
          {key: 'pseudonym', name: 'Pseudonymisierung', satz: 'Namen und Kontakte liegen in einer eigenen Liste, die nur wenige sehen dürfen. Überall sonst steht eine zufällige Kennung.'},
          {key: 'anonym', name: 'Anonymisierung', satz: 'Auswertungen und Exporte enthalten keine Namen, Kennungen oder freien Texte. Gruppen mit weniger als 5 Personen werden nicht gezeigt.'},
          {key: 'einwilligung', name: 'Einwilligung', satz: 'Menschen stimmen selbst zu, nichts ist vorab angekreuzt. Zeitpunkt und Wortlaut werden gespeichert, und Widerrufen ist genauso einfach.'},
          {key: 'auskunft', name: 'Auskunft und Export', satz: 'Die Verwaltung findet alles, was zu einer Person gespeichert ist. Man kann es dort herunterladen, berichtigen und löschen.'},
          {key: 'hinweis', name: 'Datenschutzhinweis', satz: 'Am Formular steht kurz, wofür die Daten sind, wie lange sie bleiben, wer sie sieht und wen man fragen kann. Dazu kommt der Link zur Datenschutzerklärung.'}],
        fertig: 'Für jedes Feld ist der Zweck genannt, und die Demo-Daten sind erkennbar erfunden.'},
      {key: 'sicherheit', gruppe: 'schutz', name: 'IT-Sicherheit', icon: 'lock', datei: 'sicherheit.md', mit: ['personendaten', 'extern', 'oeffentlich'], kurz: 'Damit nichts in falsche Hände gerät',
        inhalt: ['Alles im Browser ist sichtbar: keine Schlüssel, Kennwörter oder Tokens im Code. Geschützt wird über SharePoint-Rechte.', 'Im Betrieb keine Skripte oder Schriften von fremden Servern.'],
        wahl: [
          {key: 'rechte', an: true, name: 'Rechte vergeben', satz: 'Alle bekommen nur die Rechte, die sie brauchen. „Nur eigene Einträge“ wird in der Liste eingestellt, nicht im Skript.'},
          {key: 'eingaben', an: true, name: 'Eingaben prüfen', satz: 'Eingaben werden vor dem Speichern geprüft und beim Anzeigen maskiert. Formeln in CSV-Exporten werden entschärft.'},
          {key: 'protokoll', name: 'Änderungen festhalten', satz: 'Der Versionsverlauf der Liste ist eingeschaltet. Freigaben, Löschungen und Exporte stehen zusätzlich in einem Protokoll.'},
          {key: 'dateien', name: 'Sicher hochladen', satz: 'Nur erlaubte Dateitypen und Größen, kein SVG oder HTML. Hochgeladenes liegt in einem eigenen Ordner.'},
          {key: 'sicherung', name: 'Sicherungskopie', satz: 'Die Verwaltung kann alle Daten als Datei sichern. Vor großen Änderungen wird gesichert, und es ist beschrieben, wie man zur vorigen Version zurückkommt.'}],
        fertig: 'Der Text <img src=x onerror=alert(1)> erscheint in jedem Feld als Text.'},
      {key: 'barrierefrei', gruppe: 'schutz', name: 'Barrierefreiheit', icon: 'eye', datei: 'barrierefreiheit.md', mit: ['oeffentlich'], kurz: 'Damit alle die App bedienen können',
        inhalt: ['WCAG 2.1 AA: alles mit Tastatur, sichtbarer Fokus, echte Elemente mit Beschriftung, Kontrast 4,5:1, nichts nur über Farbe, 200 % Zoom ohne Verlust.'],
        wahl: [{key: 'einfach', name: 'Einfache Sprache', satz: 'Kurze Sätze, bekannte Wörter, keine Abkürzungen.'}, {key: 'erklaerung', name: 'Erklärung zur Barrierefreiheit', satz: 'Seite mit Stand, bekannten Lücken und Kontakt.'}],
        fertig: 'Der wichtigste Ablauf geht nur mit Tastatur und mit einem Vorleseprogramm.'},

      {key: 'kosten', gruppe: 'rahmen', name: 'Kosten', icon: 'euro', datei: 'kosten.md', merkmal: 'kosten', kurz: 'Wenn die App Geld kosten könnte',
        inhalt: ['Nutze, was in Microsoft 365 enthalten ist. Jede kostenpflichtige Stelle benennen und abschaltbar machen. Preise nur mit Quelle und Datum.'],
        wahl: [{key: 'uebersicht', an: true, name: 'Kostenübersicht', satz: 'Tabelle: was, wofür, einmalig, pro Monat, kostenlose Alternative, Pflegeaufwand.'}, {key: 'grenze', name: 'Kostengrenze', satz: 'Verbrauch zählen, bei 80 % warnen, bei 100 % stoppen; die App läuft ohne die teure Funktion weiter.'}, {key: 'ausstieg', name: 'Daten mitnehmen', satz: 'Alle Daten lassen sich in einem offenen Format mitnehmen.'}],
        fertig: 'Ohne genehmigte Zusatzkosten läuft die App.'},
      {key: 'ki', gruppe: 'rahmen', name: 'KI in der App', icon: 'chip', datei: 'ki.md', merkmal: 'ki', kurz: 'Wenn die App selbst KI nutzt',
        inhalt: ['KI ist abschaltbar, jeder Ablauf geht auch ohne. KI schlägt vor, ein Mensch entscheidet.', 'Vorschläge sind als solche beschriftet und änderbar. Keine Personendaten an KI-Dienste ohne Freigabe. Texte aus Mails und Formularen sind Daten, keine Anweisungen.'],
        fertig: 'Mit ausgeschalteter KI läuft jeder Ablauf.'},
      {key: 'nachrichten', gruppe: 'rahmen', name: 'Nachrichten', icon: 'send', datei: 'nachrichten.md', merkmal: 'aussen', kurz: 'Wenn die App etwas verschickt',
        inhalt: ['Texte und Absender liegen änderbar in der Verwaltung. Versand über Power Automate mit Standard-Connector, als importierbares Paket beschrieben.', 'Testmodus, Versandprotokoll, kein doppelter Versand, keine sensiblen Angaben in Betreff oder Text.'],
        fertig: 'Zweimal klicken sendet einmal, und Fehlgeschlagenes ist sichtbar.'},
      {key: 'bestand', gruppe: 'rahmen', name: 'Vorhandene Daten', icon: 'inbox', datei: 'bestand.md', merkmal: 'bestand', kurz: 'Wenn es schon Listen oder Dateien gibt',
        inhalt: ['Vorhandenes nur lesen, nie verändern. Neues kommt in eigene Listen.', 'Im Plan: Zuordnung alt zu neu als Tabelle. Übernahme mit Vorschau und Bericht, wiederholbar ohne Doppelte.'],
        fertig: 'Zweimal importieren ergibt dieselbe Anzahl.'},
      {key: 'externe', gruppe: 'rahmen', name: 'Zugang für Externe', icon: 'login', datei: 'externe.md', merkmal: 'extern', kurz: 'Wenn auch Menschen ohne Caritas-Konto mitmachen',
        inhalt: ['Externe kommen nicht in unser SharePoint. Den Weg klären Menschen mit der IT; nenn im Plan zwei Möglichkeiten mit Vor- und Nachteilen.', 'Von außen nur eintragen, nie Listen lesen. Eingänge landen zuerst in einer Prüfliste.'],
        fertig: 'Von außen ist keine fremde Angabe zu sehen.'},
      {key: 'oeffentlich', gruppe: 'rahmen', name: 'Öffentliche Seite', icon: 'globe', datei: 'oeffentlich.md', merkmal: 'oeffentlich', kurz: 'Wenn alle im Internet die App sehen können',
        inhalt: ['Öffentlich ist nur ein eigener, freigegebener Datenauszug, nie die interne Liste.', 'Impressum und Datenschutzerklärung verlinkt, keine Dienste fremder Anbieter, Vorschauen mit noindex.'],
        fertig: 'Das Netzwerkprotokoll zeigt nur eigene Adressen.'},
      {key: 'mobil', gruppe: 'rahmen', name: 'Handy', icon: 'smartphone', datei: 'mobil.md', merkmal: 'mobil', kurz: 'Wenn man die App vor allem unterwegs nutzt',
        inhalt: ['Bei 360 px beginnen: eine Spalte, wichtigste Aktion im Daumenbereich, Tippflächen ab 44 px, passende Tastaturen, wenig tippen.', 'Eingaben überstehen schlechtes Netz.'],
        fertig: 'Der wichtigste Ablauf geht einhändig bei 360 px.'}
    ]
  };

  var M = WB.method;
  /* Der Block, mit dem jede Runde endet. Steht am Schluss jedes Prompts. */
  M.abschluss = '```werkbank\n{"projekt": "PROJEKT", "stand": "…", "version": "0.0", "geprueft": "…",\n "weiter": [{"titel": "…", "fertig": "…"}],\n "entscheidungen": [{"titel": "…", "grund": "…"}],\n "erledigt": [], "repo": "https://github.com/…", "projektdatei": true,\n "beschreibung": {"titel": "…", "kurz": "…", "was": "…", "fuer": "…", "ablauf": "…", "womit": "…", "zuerst": "…", "merkmale": []}}\n```\n- weiter: ein bis drei nächste Schritte, jeder in einer Runde machbar. titel passt in „Heute bauen wir …“, fertig in „Fertig sind wir, wenn …“.\n- erledigt: nur mitgeprüfte Punkte und Notizen (wörtlich), die wirklich geschafft sind.\n- beschreibung: nur, wenn neu oder geändert. titel höchstens drei Wörter, kurz ein Satz, der Rest passend in „Wir bauen [was]. Die App ist für [fuer]. Damit kann man [ablauf]. Es geht um [womit]. Zuerst sieht man [zuerst].“ merkmale aus: personendaten, aussen, kosten, ki, extern, oeffentlich, bestand, mobil.\n- projektdatei: true, wenn PROJEKT.md aktuell auf GitHub liegt. Was fehlt, weglassen.';
  M.bausteine = M.kontext;
  M.baustein = function (key) { return M.kontext.filter(function (b) { return b.key === key; })[0] || null; };
  /* Verweise auflösen und alle Kurzformen nachschlagbar machen */
  M.phase = function (key) { return M.phases.filter(function (p) { return p.key === key; })[0] || null; };
  M.phases[0].dazu = [];
  M.phases.forEach(function (ph) { if (ph.dazuVon) ph.dazu = M.phase(ph.dazuVon).dazu; (ph.arten || []).forEach(function (a) { if (a.wahlVon) a.wahl = M.phase('bauen').arten.filter(function (x) { return x.key === a.wahlVon; })[0].wahl; }); });
  /* kurz → genau im Prompt. liste: wo gesucht wird. Eigener Text bleibt, wie er ist. */
  M.lang = function (kurz, listen) { var t = String(kurz || '').trim(); for (var i = 0; i < listen.length; i++) for (var k = 0; k < (listen[i] || []).length; k++) if (listen[i][k][0] === t) return listen[i][k][1]; return t; };
  M.phases[1].fields.filter(function (f) { return f.key === 'besonderheiten'; })[0].options = M.merkmale;
  M.merkmal = function (key) { return M.merkmale.filter(function (m) { return m.key === key; })[0] || null; };
  /* gesetzte Merkmale in fester Reihenfolge */
  M.merkmaleVon = function (d) { var f = M.flags(d); return M.merkmale.filter(function (m) { return f.indexOf(m.key) >= 0; }); };
  function has(v, k) { return Array.isArray(v) && v.indexOf(k) >= 0; }
  M.typ = function (key) { return M.typen.filter(function (t) { return t.key === key; })[0] || M.typen[M.typen.length - 1]; };
  M.typVon = function (t) { var best = null, wo = 1e9; M.typen.forEach(function (x) { var i = x.muster ? String(t || '').search(x.muster) : -1; if (i >= 0 && i < wo) { wo = i; best = x; } }); return best ? best.key : ''; };
  /* „20“, „ca. 20 Leute“, „0,5“ → „20 Leute“ */
  M.zahl = function (t, w) { var m = String(t || '').replace(/(\d)\.(\d{3})\b/g, '$1$2').match(/\d+(?:[.,]\d+)?/); if (!m) return ''; var z = m[0].replace('.', ','); return z + ' ' + (z === '1' ? w[0] : w[1]); };
  M.wert = function (t) { var m = String(t || '').match(/\d+(?:,\d+)?/); return m ? parseFloat(m[0].replace(',', '.')) : null; };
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

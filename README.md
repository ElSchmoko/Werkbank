# Werkbank

Board und Methode, um interne Apps in Sessions mit Claude zu bauen. Dazu eine Projekte-Seite fürs Intranet.
HTML, CSS und JavaScript ohne Build, Daten in SharePoint-Listen, Gestaltung in Klar 2.0.

## So funktioniert es

Die Werkbank stellt eine Frage nach der anderen, beantwortet wird wie im Chat. Aus den Antworten wächst ein Satz und daraus ein Prompt, der sofort einen Prototyp zum Anklicken baut:

1. Was willst du bauen?
2. Wer arbeitet damit?
3. Was macht man damit, von Anfang bis Ende?
4. Welche Daten braucht es?
5. Was sieht man zuerst?
6. Wie viele Leute nutzen es?
7. Wie viele Stunden pro Woche kostet es heute?

Unter dem Schreibfeld stehen Abkürzungen, passend zur Art der App (Anmeldungen, Datenbanken und Dashboards, Automatisierung …). Alles außer der ersten Frage lässt sich überspringen, dann entscheidet Claude. Rechts liest man mit, was Claude bekommt.
Leute und Stunden sind der Vergleichswert: Im Einsatz fragt die Bilanz danach noch einmal und zeigt, wie viele Stunden gespart sind.
Ab „Bauen“ ist der Satz vorausgefüllt: kopieren, in Claude bauen, am Ende „Feierabend“ schreiben, Antwort einfügen.

| Schritt | Was passiert |
|---|---|
| Idee | Du erzählst, was du brauchst. |
| Beschreiben | Du beantwortest ein paar Fragen und kopierst den Prompt. |
| Bauen | Runde für Runde wächst die App, mit erfundenen Daten. |
| Testen | Echte Leute probieren aus, du sammelst, was auffällt. |
| Im Einsatz | Kleinigkeiten beheben, ab und zu Bilanz ziehen. |

Von selbst: Besonderheiten erkennen (Personendaten, Nachrichten, Handy …), mehrere Antworten aus einem Text lesen, Schritte weiterschalten, Ergebnis übernehmen (mit Rückgängig).
Nicht von selbst: Datenschutz, Freigaben und Kosten. Das bestätigt immer ein Mensch.

Zwischenablage: Die Werkbank liest sie beim Klick auf „Ergebnis einfügen“. Ist das im Browser dauerhaft erlaubt, sieht sie auch beim Zurückkommen aus Claude nach, solange eine Runde läuft, und übernimmt nur ein Ergebnis, das zum offenen Projekt gehört.

**Umstieg von 3.0:** Regeln neu ins Claude-Projekt kopieren (*Regeln → Regeln kopieren*); wer sie schon in SharePoint hat, lädt dort je Regel den Standard. Projekte, die schon getestet werden, nach *Testen* ziehen. Listen und Spalten bleiben gleich.

## Ausprobieren

`SiteAssets/` über einen kleinen Webserver öffnen, zum Beispiel `python3 -m http.server -d SiteAssets`.
`index.html` ist die Werkbank, `projekte.html` die Intranet-Seite. Beides läuft mit Demo-Daten im Browser.

## In SharePoint

1. `sh paket.sh` baut `Werkbank-SharePoint.zip`. Die Ordner `werkbank` und `klar` nach *SiteAssets* hochladen.
2. Im Code-Editor-Webpart einbinden: siehe *Verwaltung → Einbinden* in der App.
3. *Verwaltung → Einrichtung → Alles einrichten*: legt Listen und Spalten an.

## Was wo liegt

| Datei | Inhalt |
|---|---|
| `werkbank-methode.js` | Die Methode als Daten: Schritte, Arten von Apps, Fragen mit Vorschlägen, Besonderheiten, Prüffragen, Regeln. Neue Vorschläge kommen hier dazu. Wer die Methode ändert, ändert nur diese Datei. |
| `werkbank-core.js` | Speicher (SharePoint und Demo), Prompt bauen, Abschluss lesen, Einrichtung |
| `werkbank-app.js`, `werkbank-satz.js` | Oberfläche der Werkbank, Fragen und Satz |
| `werkbank-projekte.js` | Intranet-Seite |
| `werkbank-demo.js`, `demo/` | Beispieldaten und Beispielbilder, alles erfunden oder aus Prototypen |
| `klar/2.0/` | Design-Kit Klar mit den Looks Karton, Klar und Papier |

## Prüfen

`python3 test/funktion.py` spielt die wichtigsten Abläufe durch, `python3 test/ansichten.py` macht Bilder aller Ansichten nach `test/bilder/`.

Dieses Repository ist öffentlich: keine echten Daten, Adressen oder Zugangsdaten ablegen.

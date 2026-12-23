# Werkbank

Board und Methode, um interne Apps in Sessions mit Claude zu bauen. Dazu eine Projekte-Seite fürs Intranet.
HTML, CSS und JavaScript ohne Build, Daten in SharePoint-Listen, Gestaltung in Klar 2.0.

## So funktioniert es

Der Prompt ist ein Satz mit Lücken, aufgebaut wie eine gute Anforderung:

> Für *wen* bauen wir *was*. Bisher *stört was*. Es klappt, wenn *woran merkt man es*. Achte auf *Besonderheiten*. Erst mal ohne *was*.

Jede Lücke hat fertige Vorschläge: im Satz steht die Kurzform, im Prompt die genaue Anforderung. Man kann auch einfach hineinschreiben. Rechts liest man mit, was Claude bekommt.
Ab „Bauen“ ist der Satz vorausgefüllt: kopieren, in Claude bauen, am Ende „Feierabend“ schreiben, Antwort einfügen.

| Schritt | Was passiert |
|---|---|
| Idee | Du erzählst, was du brauchst. |
| Beschreiben | Du füllst die Lücken, allein oder mit Claude. |
| Bauen | Runde für Runde wächst die App, mit erfundenen Daten. |
| Testen | Echte Leute probieren aus, du sammelst, was auffällt. |
| Im Einsatz | Kleinigkeiten beheben, ab und zu Bilanz ziehen. |

Von selbst: Besonderheiten erkennen (Personendaten, Nachrichten, Handy …), Lücken füllen, Schritte weiterschalten, Ergebnis übernehmen (mit Rückgängig).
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
| `werkbank-methode.js` | Die Methode als Daten: Schritte, Sätze, Lücken mit Vorschlägen, Besonderheiten, Fragen, Regeln. Neue Vorschläge kommen hier dazu. Wer die Methode ändert, ändert nur diese Datei. |
| `werkbank-core.js` | Speicher (SharePoint und Demo), Prompt bauen, Abschluss lesen, Einrichtung |
| `werkbank-app.js`, `werkbank-satz.js` | Oberfläche der Werkbank, der Prompt als Satz |
| `werkbank-projekte.js` | Intranet-Seite |
| `werkbank-demo.js`, `demo/` | Beispieldaten und Beispielbilder, alles erfunden oder aus Prototypen |
| `klar/2.0/` | Design-Kit Klar mit den Looks Karton, Klar und Papier |

## Prüfen

`python3 test/funktion.py` spielt die wichtigsten Abläufe durch, `python3 test/ansichten.py` macht Bilder aller Ansichten nach `test/bilder/`.

Dieses Repository ist öffentlich: keine echten Daten, Adressen oder Zugangsdaten ablegen.

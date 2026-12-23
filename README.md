# Werkbank

Board und Methode, um interne Apps in Sessions mit Claude zu bauen. Dazu eine Projekte-Seite fürs Intranet.
HTML, CSS und JavaScript ohne Build, Daten in SharePoint-Listen, Gestaltung in Klar 2.0.

## Methode 4.0

| Schritt | Frage | Am Ende |
|---|---|---|
| Idee | Lohnt sich das? | ein Ja oder ein Nein |
| Klären | Worum geht es genau? | ein Steckbrief in fünf Zeilen |
| Bauen | Funktioniert es? | eine Version, die mit Demo-Daten läuft |
| Erproben | Hilft es wirklich? | Rückmeldungen von echten Leuten |
| Im Einsatz | Hilft es noch? | ein Review |

Eine Session hat drei Stationen: Packen, In Claude, Ablegen. Was immer gilt, steht in den Grundsätzen und damit einmal im Claude-Projekt „Werkbank“.
Projektwissen steht in `PROJEKT.md` im Repository der jeweiligen App. Der Prompt trägt nur, was diese Session braucht.

**Umstieg von 3.0:** Grundsätze neu ins Claude-Projekt kopieren. Projekte, die schon erprobt werden, von *Bauen* nach *Erproben* ziehen. Listen und Spalten bleiben gleich.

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
| `werkbank-methode.js` | Die Methode als Daten: Schritte, Karten, Steckbrief, Merkmale, Laufzettel, Grundsätze. Wer die Methode ändert, ändert nur diese Datei. |
| `werkbank-core.js` | Speicher (SharePoint und Demo), Prompt bauen, Abschluss lesen, Einrichtung |
| `werkbank-app.js`, `werkbank-stapel.js` | Oberfläche der Werkbank, Prompt-Stapel |
| `werkbank-projekte.js` | Intranet-Seite |
| `werkbank-demo.js`, `demo/` | Beispieldaten und Beispielbilder, alles erfunden oder aus Prototypen |
| `klar/2.0/` | Design-Kit Klar mit den Looks Karton, Klar und Papier |

## Prüfen

`python3 test/funktion.py` spielt die wichtigsten Abläufe durch, `python3 test/ansichten.py` macht Bilder aller Ansichten nach `test/bilder/`.

Dieses Repository ist öffentlich: keine echten Daten, Adressen oder Zugangsdaten ablegen.

# Werkbank

Board und Methode, um interne Apps in Runden mit einem KI-Modell zu bauen. Dazu eine Projekte-Seite fürs Intranet.
HTML, CSS und JavaScript ohne Build, Daten in SharePoint-Listen, Gestaltung in Klar 2.0.

## So funktioniert es

Die Werkbank stellt eine Frage nach der anderen, beantwortet wird wie im Chat: was, für wen, Ablauf, Daten, Startseite, wie viele Menschen, wie viele Stunden pro Woche. Nur die erste Antwort ist nötig.
Danach kommen die **Bausteine**: der Kontext, den ein KI-Modell braucht, um in unserer Qualität zu bauen. Design, Architektur und Vorgehen sind vorausgewählt. Datenschutz, IT-Sicherheit, Barrierefreiheit, Kosten und weitere kommen von selbst dazu, wenn die Antworten danach klingen, oder per Klick.

Heraus kommt ein Prompt, der allein trägt und mit jedem Modell funktioniert:

1. Aufgabe
2. Vorgehen: kurzer Plan und Prototyp in einer Antwort, dann prüfen
3. Kontext: das Wichtigste je Baustein, dazu Links zum Nachlesen in [`SiteAssets/kontext`](SiteAssets/kontext)
4. Prüfpunkte
5. Der Block, mit dem das Ergebnis zurück in die Werkbank kommt
6. Die Startdatei als Code: Klar-Kern (CSS) und lauffähiges Grundgerüst

Das Modell braucht keinen Internetzugriff. Über dem Kopieren-Knopf wählt man den Umfang:

- **Kompakt:** Alles steckt im Prompt, auch die Startdatei als Code. Geht in jedem Chat.
- **Vollständig:** Der Prompt ist kürzer, dazu kommt eine Datei zum Hochladen mit allen gewählten Kontext-Dateien, dem ganzen Klar-Kit, seiner Beschreibung und den Vorlagen.

Nach Änderungen an `kontext/vorlage/start.html` einmal `sh startdatei.sh` ausführen, sonst bleibt der alte Code im Prompt.
Menschen und Stunden sind der Vergleichswert: Im Einsatz fragt die Bilanz noch einmal danach und zeigt, wie viele Stunden gespart sind.

| Schritt | Was passiert |
|---|---|
| Idee | Du erzählst, was du brauchst. |
| Beschreiben | Du beantwortest ein paar kurze Fragen und kopierst den Prompt. |
| Bauen | Die App wächst Runde für Runde, noch mit erfundenen Daten. |
| Testen | Andere probieren die App aus, du sammelst, was auffällt. |
| Im Einsatz | Kleinigkeiten beheben, ab und zu Bilanz ziehen. |

Von selbst: Besonderheiten erkennen und die passenden Bausteine dazulegen, mehrere Antworten aus einem Text lesen, Schritte weiterschalten, Ergebnis übernehmen (mit Rückgängig).
Nicht von selbst: Datenschutz, Freigaben und Kosten. Das bestätigt immer ein Mensch.

Zwischenablage: Die Werkbank liest sie beim Klick auf „Ergebnis einfügen“. Ist das im Browser dauerhaft erlaubt, sieht sie auch beim Zurückkommen aus dem Chat nach, solange eine Runde läuft, und übernimmt nur ein Ergebnis, das zum offenen Projekt gehört.

**Umstieg von 3.0:** Es braucht kein eigenes KI-Projekt mit Regeln mehr, der Prompt bringt alles mit. Den Ordner `kontext` mit hochladen. Projekte, die schon getestet werden, nach *Testen* ziehen. Listen und Spalten bleiben gleich.

**Adresse der Kontext-Dateien:** *Bausteine → Verbindungen*. Voreingestellt ist dieser Ordner auf GitHub, Zweig `main`. Der Standard steht in `werkbank-core.js` (`kontext.basis`).

## Ausprobieren

`SiteAssets/` über einen kleinen Webserver öffnen, zum Beispiel `python3 -m http.server -d SiteAssets`.
`index.html` ist die Werkbank, `projekte.html` die Intranet-Seite. Beides läuft mit Demo-Daten im Browser.

## Als GitHub-Seite

`index.html` im Hauptordner ist die Startseite. Einschalten unter *Settings → Pages → Deploy from a branch → main, /(root)*. Danach läuft die Werkbank unter `https://elschmoko.github.io/Werkbank/`, mit Demo-Daten: Was dort eingetragen wird, bleibt im eigenen Browser.
`.nojekyll` gehört dazu, sonst liefert GitHub die Kontext-Dateien nicht als Markdown aus.

## In SharePoint

1. `sh paket.sh` baut `Werkbank-SharePoint.zip`. Die Ordner `werkbank`, `klar` und `kontext` nach *SiteAssets* hochladen.
2. Im Code-Editor-Webpart einbinden: siehe *Verwaltung → Einbinden* in der App.
3. *Verwaltung → Einrichtung → Alles einrichten*: legt Listen und Spalten an.

## Was wo liegt

| Datei | Inhalt |
|---|---|
| `werkbank-methode.js` | Die Methode als Daten: Schritte, Arten von Apps, Fragen mit Vorschlägen, Besonderheiten, Bausteine, Prüffragen. Neue Vorschläge kommen hier dazu. Wer die Methode ändert, ändert nur diese Datei. |
| `werkbank-core.js` | Speicher (SharePoint und Demo), Prompt bauen, Abschluss lesen, Einrichtung |
| `werkbank-app.js`, `werkbank-satz.js` | Oberfläche der Werkbank, Fragen und Satz |
| `werkbank-projekte.js` | Intranet-Seite |
| `werkbank-demo.js`, `demo/` | Beispieldaten und Beispielbilder, alles erfunden oder aus Prototypen |
| `klar/2.0/` | Design-Kit Klar mit den Looks Karton, Klar und Papier, Beschreibung in `doku/`, fertige Seiten in `vorlagen/` |
| `kontext/` | Eine Datei je Baustein und `vorlage/`, eine lauffähige Start-App |

## Prüfen

`python3 test/funktion.py` spielt die wichtigsten Abläufe durch, `python3 test/ansichten.py` macht Bilder aller Ansichten nach `test/bilder/`.

Dieses Repository ist öffentlich: keine echten Daten, Adressen oder Zugangsdaten ablegen.

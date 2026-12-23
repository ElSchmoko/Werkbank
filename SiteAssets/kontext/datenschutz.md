# Datenschutz

Für die Caritas gilt das **Gesetz über den Kirchlichen Datenschutz (KDG)** in der Fassung seit 1. März 2026 mit der Durchführungsverordnung (KDG-DVO), nicht die DSGVO. Diese Datei hilft beim Bauen. Sie ersetzt keine Beratung durch die betriebliche Datenschutzbeauftragte oder den betrieblichen Datenschutzbeauftragten, und eine KI kann nichts freigeben.

## Gilt immer

- **Bis zur Klärung nur erfundene Daten**, auch im Prototyp und im Chat.
- Vor echten Daten muss feststehen: Zweck und Rechtsgrundlage, welche Daten, wer sieht was, Löschfrist, ob Daten an Dritte oder KI gehen, Eintrag ins Verzeichnis der Verarbeitungstätigkeiten. Die Antworten als Entscheidung festhalten.
- Besondere Kategorien (Gesundheit, Religion, Herkunft …) und Daten von Klient*innen nur nach ausdrücklicher Freigabe. Im Zweifel nicht erheben. Hier kann eine Datenschutz-Folgenabschätzung nötig sein.

## Bausteine zum Auswählen

### Nur nötige Daten
Jedes Feld braucht einen Zweck; ohne Zweck kein Feld. Auswahl statt Freitext, denn in Freitext landen Dinge, die niemand speichern wollte. Neben Freitextfeldern steht: „Bitte keine Gesundheitsangaben.“ Geburtsjahr oder Altersgruppe statt Geburtsdatum, wenn es reicht.

### Wer sieht was
Vor dem Bauen eine Tabelle: Rolle, sieht, ändert, löscht. Durchgesetzt wird über **Listenrechte**, nicht über Ausblenden in der App. Personenbezogene Spalten, die nicht alle sehen dürfen, liegen in einer eigenen Liste mit eigenen Rechten.

### Löschfristen
Jeder Eintrag hat ein Datum, ab dem die Frist läuft. Die Verwaltung zeigt, was fällig ist, und löscht oder anonymisiert nach Bestätigung. An Papierkorb, Versionsverlauf und Exporte denken, auch dort liegen Daten.

### Pseudonymisierung
Name und Kontakt liegen getrennt in einer Schlüsselliste mit eigenen, engen Rechten. Überall sonst steht nur eine zufällige Kennung (nicht Personalnummer, nicht Initialen, kein Hash der E-Mail-Adresse). Pseudonyme Daten sind **weiterhin personenbezogen**; das KDG gilt.

### Anonymisierung
Für Auswertungen und Export: keine Namen, Kennungen oder Freitexte, Datum nur als Monat oder Quartal, Orte nur grob. **Gruppen unter 5 nicht ausweisen**, sondern „weniger als 5“ zeigen und auch Summen so runden, dass man nicht zurückrechnen kann. Anonym ist etwas erst, wenn niemand mit vertretbarem Aufwand auf eine Person schließen kann. Der Schwellenwert 5 ist unser Startwert, die Datenschutzbeauftragten können ihn höher setzen.

### Einwilligung
Eigenes, nicht vorangekreuztes Feld mit klarem Zweck. Gespeichert werden Zeitpunkt und Fassung des Textes. Widerruf ist so einfach wie die Zustimmung und wirkt sichtbar. Bei Beschäftigten ist Freiwilligkeit heikel, deshalb vorher klären, ob eine andere Grundlage passt.

### Auskunft und Export
Die Verwaltung findet alles zu einer Person über alle Listen und gibt es als lesbare Datei aus. Berichtigen und Löschen gehen von dort.

### Datenschutzhinweis
Kurzer Hinweis direkt am Formular: wofür, wie lange, wer es sieht, an wen man sich wendet, dazu der Link zur Datenschutzerklärung.

## Nicht machen

Personendaten in Adressen, Dateinamen, Fehlermeldungen, Konsole oder Browser-Speicher. Personendaten an fremde Dienste, auch nicht an Schrift-, Karten- oder KI-Dienste. Echte Daten als Testdaten.

## Vor der Übergabe prüfen

- [ ] Für jedes Feld ist der Zweck genannt.
- [ ] Die Rollentabelle stimmt mit den Listenrechten überein.
- [ ] Fristen laufen, Löschen erfasst alle Listen.
- [ ] Auswertungen zeigen keine kleinen Gruppen.
- [ ] Demo-Daten sind erkennbar erfunden.

# IT-Sicherheit

## Gilt immer

- **Alles im Browser ist sichtbar.** Keine Schlüssel, Kennwörter, Tokens oder geheimen Adressen im Code, auch nicht in Kommentaren oder im Repository.
- **Geschützt wird am Ort der Daten**, also über SharePoint-Rechte. Was die App nur ausblendet, ist nicht geschützt.
- Kein `eval`, kein `innerHTML` mit ungeprüften Daten, keine Skripte von fremden Servern im Betrieb.

## Bausteine zum Auswählen

### Rechte vergeben
So wenig Rechte wie nötig: Lesende, Beitragende, Besitzende. Bei „nur eigene Einträge“ die Listeneinstellung auf Elementebene setzen, nicht im Skript filtern. Für jede Rolle einmal mit einem passenden Testkonto prüfen.

### Eingaben prüfen
Länge, Format und erlaubte Werte prüfen, bevor gespeichert wird. Bei der Ausgabe immer maskieren (`Klar.esc()` oder `textContent`). Links nur mit `https:` zulassen, externe mit `rel="noopener"`. In CSV-Exporten Werte, die mit `=`, `+`, `-` oder `@` beginnen, mit einem Apostroph entschärfen.

### Änderungen festhalten
Wer hat wann was geändert: Versionsverlauf der Liste einschalten, wichtige Schritte (Freigabe, Löschung, Export) zusätzlich in eine Protokollliste schreiben. Keine Inhalte protokollieren, die gelöscht werden sollen.

### Sicher hochladen
Nur erlaubte Typen und Größen, Dateinamen säubern, Ablage in einem eigenen Ordner. SVG und HTML nicht zulassen.

### Sicherungskopie
Export als Datei aus der Verwaltung. Vor Änderungen an Spalten oder Massenänderungen zuerst sichern. Im Repository steht, wie man auf die vorige Version zurückgeht.

### Fremder Code
Bibliotheken mit fester Version, Lizenz und Quelle als Datei bei uns ablegen. Bekannte Lücken vor der Übernahme prüfen.

## Vor der Übergabe prüfen

- [ ] Eine lesende Person kann auch über die REST-Adresse nichts ändern.
- [ ] Der Text `<img src=x onerror=alert(1)>` erscheint in jedem Feld als Text.
- [ ] Im Repository und im Browser-Netzwerkprotokoll tauchen keine Geheimnisse auf.
- [ ] Es werden nur eigene Adressen geladen.

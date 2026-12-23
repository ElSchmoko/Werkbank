# Architektur

## Rahmen

- HTML, CSS und JavaScript **ohne Build-Schritt**. Kein SPFx, kein React, kein npm im Ergebnis.
- Daten in **SharePoint-Listen** über die REST-Schnittstelle. Kein Dataverse, keine Premium-Connectoren ohne Absprache.
- Eingebunden über das **Code-Editor-Webpart** einer SharePoint-Seite, Dateien in den Websiteobjekten (`SiteAssets`).
- Kommandozeile und PowerShell sind bei uns gesperrt. Einrichten, Aktualisieren und Sichern müssen **im Browser** gehen.
- Die App rechnet selbst. Power Automate nur für Eingänge und Auslöser.
- Der Code liegt auf GitHub. SharePoint ist nur der Ort, an dem er läuft.

## Dateien

```
SiteAssets/<app>/
  <app>.js        Oberfläche
  <app>-daten.js  Speicher: Demo und SharePoint hinter derselben Schnittstelle
  <app>.css       nur Anordnung, Rest kommt aus Klar
index.html        Vorschau außerhalb von SharePoint
PROJEKT.md        Beschreibung, Aufbau, Entscheidungen, Stand
```

Für den ersten Prototyp genügt eine Datei: [start.html](vorlage/start.html), mit dem Klar-Kern darin. Sie steht als Code im Prompt.

Für die echte App ist der Ausgangspunkt die [Vorlage](vorlage/): [index.html](vorlage/index.html), [app.js](vorlage/app.js), [daten.js](vorlage/daten.js), [app.css](vorlage/app.css). Sie läuft sofort, zeigt Liste, Suche, Formular, Laden, leer und Fehler und kann Demo wie SharePoint. Bau darauf auf, statt neu zu beginnen. Kann der Chat nur eine Datei zeigen, führ sie zu einer HTML-Datei zusammen und behalte die Trennung im Code.

## Drei Betriebsarten

| Modus | Bedeutung |
|---|---|
| `demo` | Erfundene Daten im Browser, Hinweis „Demo-Daten“ sichtbar |
| `sharepoint` | Echte Listen |
| `auto` | SharePoint, wenn die Listen da sind, sonst Demo |

Die Oberfläche kennt nur die Schnittstelle `alle()`, `neu(x)`, `aendern(id, x, etag)`, `loeschen(id)`, `rechte()`. Sie darf nicht wissen, woher die Daten kommen. Darum ist aus dem Prototyp später ohne Umbau die echte App zu machen.

## SharePoint-REST

- Lesen: `/_api/web/lists/getbytitle('…')/items?$select=…&$top=5000`, weitere Seiten über `__next` (oder `odata.nextLink`).
- Schreiben: Form Digest aus `/_api/contextinfo`. Ändern mit `X-HTTP-Method: MERGE` und `If-Match: <ETag>`.
- `412`: Jemand war schneller. Neu laden und zusammenführen, nicht überschreiben.
- `429` oder `503`: `Retry-After` abwarten, höchstens viermal wiederholen.
- Listen über 5.000 Einträge: Filterspalten indizieren, seitenweise lesen, nie ungefiltert auf nicht indizierte Spalten filtern.
- Rechte über `/_api/web/effectiveBasePermissions` prüfen. Ausblenden ist Komfort, geschützt wird über Listenrechte.
- Interne Spaltennamen ohne Umlaute und mit Kürzel der App (`DvStatus`). Anzeigenamen dürfen Umlaute haben.
- Einfacher Text als `Note` ohne Rich Text. Personen als Text oder Personenfeld, nie als freie Notiz.

## Einrichtung und Verwaltung

- Die App legt fehlende Listen, Spalten und Indizes selbst an: **Verwaltung → Einrichtung**, ein Knopf je Schritt. Vorhandenes bleibt unverändert.
- Die Verwaltung sehen nur Mitglieder und Besitzer*innen der Website.
- Sicherung und Umzug als JSON- oder CSV-Datei im Browser.

## Code

- Konfiguration in einem Objekt am Anfang (`siteUrl`, Listennamen, Modus, Look).
- Kleine Funktionen, sprechende Namen, Kommentare nur für das Warum.
- Jeder Text, der aus Daten kommt, geht durch `Klar.esc()` oder `textContent`.
- Keine Bibliothek, wenn 30 eigene Zeilen reichen. Braucht es eine, liegt sie als Datei bei uns, mit Version und Lizenz.
- Lange Listen ab etwa 200 Zeilen seitenweise oder mit „Mehr anzeigen“.

## Vor der Übergabe prüfen

- [ ] Läuft im Demo-Modus ohne Netz und ohne Fehler in der Konsole.
- [ ] Oberfläche und Speicher sind getrennt, `sharepoint` braucht keine Änderung an der Oberfläche.
- [ ] Neu laden, zurück und zwei offene Fenster verlieren keine Eingaben.
- [ ] Mit 2.000 Einträgen noch flüssig.

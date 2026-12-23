# Barrierefreiheit

Maßstab ist WCAG 2.1, Stufe AA. Klar erfüllt vieles davon schon, wenn man seine Bausteine benutzt.

- **Tastatur:** alles erreichbar, sinnvolle Reihenfolge, Fokus immer sichtbar, Dialoge fangen den Fokus und geben ihn zurück, `Esc` schließt.
- **Vorleseprogramm:** echte Elemente (`button`, `a`, `label`, `table`), eine `h1`, Überschriften ohne Sprünge, Alternativtexte, Meldungen über `aria-live`.
- **Sehen:** Text mindestens 4,5:1, Bedienelemente 3:1. Nichts nur über Farbe. Bei 200 % Zoom und 320 px Breite ohne seitliches Scrollen.
- **Formulare:** sichtbare Beschriftung, Fehler direkt am Feld und in Worten, Eingaben bleiben erhalten.
- **Bewegung:** `prefers-reduced-motion` beachten, nichts blinkt, nichts läuft von allein weg.
- **Diagramme:** auch als Tabelle.

## Bausteine zum Auswählen

### Einfache Sprache
Kurze Sätze, ein Gedanke pro Satz, bekannte Wörter, keine Abkürzungen. Mit Menschen aus der Zielgruppe prüfen.

### Erklärung zur Barrierefreiheit
Für öffentliche Seiten: Stand, bekannte Lücken, Kontakt für Rückmeldungen. Ob und in welcher Form sie Pflicht ist, klärt die Kommunikation.

## Vor der Übergabe prüfen

- [ ] Der wichtigste Ablauf geht nur mit Tastatur.
- [ ] Der wichtigste Ablauf geht mit einem Vorleseprogramm (NVDA oder VoiceOver).
- [ ] Bei 200 % Zoom geht nichts verloren.

# Design: Klar 2.0

Klar ist das Designsystem der Caritas Berlin für interne Apps. Vorbild ist die Presseschau: weiße Fläche, eine Schrift, große Titel, viel Ruhe. Rot ist ein Signal, keine Dekoration.

## Dateien

| Was | Wo |
|---|---|
| Stylesheet und Skript | `../klar/2.0/klar.css`, `../klar/2.0/klar.js` (Schrift im Ordner `fonts/`) |
| Alle Komponenten mit Markup | [komponenten.md](../klar/2.0/doku/komponenten.md) |
| Farben, Schrift, Abstände, Regeln | [grundlagen.md](../klar/2.0/doku/grundlagen.md) |
| Welche App-Form wofür | [muster.md](../klar/2.0/doku/muster.md) |
| Texte und Formate | [sprache.md](../klar/2.0/doku/sprache.md) |
| Diagramme | [diagramme.md](../klar/2.0/doku/diagramme.md) |
| Fertige Seiten zum Abschauen | [vorlagen/](../klar/2.0/vorlagen/): `liste-verwaltung`, `anmeldung`, `dashboard`, `explorer`, `webparts` |

**Im Prototyp** genügt der Klar-Kern aus der [Startdatei](vorlage/start.html): ein kleiner Ausschnitt mit denselben Klassen. **Im Betrieb** liegen sie auf SharePoint unter `/sites/<Site>/SiteAssets/klar/2.0/`. Keine fremden Server im Betrieb.

## Haltung

1. **Eine Sache pro Ansicht.** Was hier zu tun ist, steht groß und zuerst. Alles andere tritt zurück.
2. **Schrift trägt die Seite.** Rangfolge entsteht durch Größe und Stärke, nicht durch Farbe oder Kästen.
3. **Fläche flach, Dinge greifbar.** Nur was man anfassen, öffnen oder verschieben kann, bekommt Kante und Schatten (Kacheln, Karten, Tasten). Tabellen, Formulare, Diagramme und Text nie.
4. **Bild vor Text.** Ein Titel und eine kurze Zeile reichen. Muss etwas erklärt werden, ist die Ansicht falsch gebaut.
5. **Rot genau einmal pro Bereich:** Punkt hinter dem Titel, Hauptknopf, aktueller Bereich oder Fokus im Diagramm.
6. **Ohne Extras.** Keine fremden Schriften, keine CDNs im Betrieb, kein Framework.

## Seitengerüst

```html
<div class="kl" data-look="karton">
  <div class="kl-page">
    <div class="kl-top">
      <span class="kl-kicker">Caritas Berlin<span class="kl-hide-sm"> · Bereich</span></span>
      <div class="kl-top__right"><span class="kl-demo">Demo-Daten</span><a href="#verwaltung">Verwaltung</a></div>
    </div>
    <header class="kl-mast">
      <h1 class="kl-title">Name<span class="kl-dot">.</span></h1>
      <div class="kl-mast__tools"><!-- Suche, höchstens ein Hauptknopf --></div>
    </header>
    <!-- Inhalt -->
    <footer class="kl-foot"><span class="kl-meta">Quelle: Liste „…“</span><span class="kl-meta">Stand 14:14 Uhr</span></footer>
  </div>
</div>
```

`.kl` ist ein Block, der seine Breite vom Elternelement bekommt. Klar gestaltet nichts außerhalb davon. Nach dem Einfügen von Markup `Klar.init(root)` aufrufen.

## Die wichtigsten Bausteine

| Aufgabe | Klassen |
|---|---|
| Hauptknopf, Knopf, Textlink | `kl-btn kl-btn--primary`, `kl-btn`, `kl-link` |
| Suche und Filter | `kl-search`, `kl-filters` mit `kl-filter` |
| Tabelle, am Handy gestapelt | `kl-tablewrap` > `kl-table kl-table--stack` |
| Einfache Liste | `kl-list` mit `kl-list__title`, `kl-list__meta`, `kl-list__aside` |
| Kacheln mit Bild | `kl-tile` in `kl-grid` |
| Karte für Termine | `kl-card`, Datum als `kl-date`, Plätze als `kl-meter` |
| Formular | `kl-form` > `kl-field` mit `kl-field__label`, `kl-input`, `kl-select`, `kl-textarea` |
| Dialog, Seitenleiste | `dialog.kl-dialog`, `dialog.kl-drawer` |
| Status | `kl-status`, `--ok`, `--warn`, `--crit`, `--off`; immer mit Wort |
| Hinweis, Fehler | `kl-notice`, `kl-notice--warn`, `kl-notice--crit` |
| Laden, leer | `kl-loading` mit `kl-spinner`, `kl-state` |
| Kennzahlen | `kl-stats` mit `kl-stat__n` |
| Diagramme | `Klar.chart.months`, `columns`, `line`, `bars`, `stacked`, `heat` |
| Meldung nach einer Aktion | `Klar.toast('Gespeichert.', {type: 'ok'})` |
| Symbol | `Klar.icon('search')` |
| Datum und Zahl | `Klar.fmt.when(d)`, `Klar.fmt.date(d, 'short')`, `Klar.fmt.num(n)` |

Eigenes CSS nur für die Anordnung und nur mit Variablen (`var(--space-5)`, `var(--rule)`, `var(--ink-3)`). Keine eigenen Farben, Radien oder Schatten.

## Texte in der App

Deutsch, Sie-Form, so kurz wie möglich. Beschriftungen sind Hauptwörter, Knöpfe sind Verben („Verbindlich anmelden“, nicht „OK“). Fehler sagen, was zu tun ist. Keine Ausrufezeichen, keine Emoji. Neutral formulieren (Mitarbeitende), sonst Genderstern.

## Nicht machen

Verläufe, runde Etiketten, bunte Seitenstreifen, zweite Schrift, dunkler Hintergrund, Karten in Karten, zwei rote Knöpfe nebeneinander, Tortendiagramme, Hilfetexte unter offensichtlichen Feldern, Statistik über der eigentlichen Arbeit, erfundene Kennzahlen.

## Vor der Übergabe prüfen

- [ ] Beim Zusammenkneifen der Augen fällt genau eine Sache auf.
- [ ] Laden, leer, Fehler und lange Texte sind gestaltet.
- [ ] Bei 360 px und in einer schmalen SharePoint-Spalte ragt nichts heraus.
- [ ] Mit Tastatur bedienbar, Fokus sichtbar, runde Knöpfe haben `aria-label`.
- [ ] Demo-Daten sind als solche gekennzeichnet.

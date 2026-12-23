# App-Muster

The app portfolio repeats a few shapes. Start every new app from the nearest one; each has a live template in **Vorlagen** and a file in the kit (`vorlagen/*.html`). The Presseschau template is the reference for all of them.

| Pattern | Our apps | Template | Core pieces |
|---|---|---|---|
| **Magazin** | Presseschau, Neuigkeiten, Rückblicke | `VorlagePresseschau` | Masthead with edition switch, Stats with ChartMonths, Lead, Article grid, Section band, Filters, Table, Admin |
| **Dashboard** | Medienresonanz, Social-Media-Insights, Emissionen | `VorlageDashboard` | Masthead with Jahr/Gattung selects, Navigation areas, Stats, ChartStacked, ChartBars, ChartLine, StoryList counts |
| **Liste und Verwaltung** | Regelwerk (Steuern/Compliance), Info-Postfach, Kategorien-Pflege | `VorlageListe` | Search in the masthead, Filters, Table with Status, Dialog drawer, Field form, Admin |
| **Termine und Anmeldung** | Diversity-Trainings, Workshops, Raumbuchung | `VorlageAnmeldung` | EventDate cards with meter, Segmented audience switch, Notice, Dialog with Field form, toast |
| **Intranet-Webpart** | Adventskalender, Frage der Woche, Termine, Presseschau-Teaser | `VorlageWebparts` | `kl-wp__head`, Article, StoryList, List with EventDate, ChartBars for results; works in 1/3 columns |
| **Explorer** | Bistumsexplorer, Datenexplorer | `VorlageExplorer` | Side panel with small title, Search, checkbox filters, list; map surface, legend, `kl-box` info card, `kl-round` zoom |
| **Mediathek** | Caritas Mediathek | (the app itself) | Article with `kl-mosaic` album covers, photo grid, lightbox on `stage`, upload with `kl-drop` |

## Coming patterns

Built from the same pieces when the need arrives:

- **Dienstplan / Planung**: week grid as a `kl-table` with a sticky first column, people as `kl-avatar`, shifts as `kl-status`, conflicts as `kl-status--warn`.
- **Antrag und Freigabe** (requests, approvals): multi-step form with `kl-stepper`, summary as `kl-dl`, decision buttons in the dialog foot, history as `kl-list`; review lists as `kl-queue`.
- **Umfrage und Abstimmung**: `kl-radio`s, results as `Klar.chart.bars` with the person's own answer as focus.
- **Board** (Werkbank, Kanban): one `kl-tray` per stage with `kl-tile`s; ideas as `kl-tile--note`, things being worked out as `kl-tile--sketch`, then screenshots. No statistics above the board. On phones one tray per view, swiped sideways, with the stages as a row of buttons.
- **Verzeichnis** (people, Dienststellen, contacts): Search + Filters + `kl-grid` of open `kl-card`s, detail in a drawer, map link.
- **App-Portfolio und Bereitstellung**: catalogue as `kl-grid` of `kl-tile`s (screenshot, name, one line; live apps larger with `kl-tile--lg kl-tile--live`), deploy wizard with `kl-stepper` (Team-Website → Einstellungen → Listen anlegen → Fertig), installations in a `kl-table`.
- **Lernen** (Teams training, workshops): long-form `kl-prose` inside `kl-page`, illustrations in ink and red, chapters as `kl-sidenav`.

## Page skeleton

```html
<div class="kl">
  <div class="kl-page">
    <div class="kl-top">…</div>                    <!-- CARITAS BERLIN · BEREICH | Demo-Daten · Datum · Verwaltung -->
    <header class="kl-mast">                        <!-- 2px ink rule below -->
      <h1 class="kl-title">Name<span class="kl-dot">.</span></h1>
      <div class="kl-edition">…</div>               <!-- or kl-mast__tools -->
    </header>
    <nav class="kl-nav">…</nav>                     <!-- optional: areas -->
    <section class="kl-stats">…</section>           <!-- optional: Lage auf einen Blick -->
    <!-- content: lead, grid, band, filters + table … -->
    <a class="kl-biglink" href="…">…</a>            <!-- optional -->
    <footer class="kl-foot">…</footer>              <!-- Quelle · Stand -->
  </div>
  <dialog class="kl-dialog">…</dialog>
</div>
```

The Verwaltung is the same skeleton with `kl-title--sm` ("Verwaltung."), a `kl-back` link to the app and `kl-admin` (side navigation + panes) as content.

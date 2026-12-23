# Klar components

Every component with its rules and the markup of its live preview. Live previews: the "Klar" design-system artifact. Templates in `templates/` show them in context.

Groups: **Struktur**: Masthead, Section, Admin · **Aktionen**: Button, Segmented · **Eingabe**: Field, Search, Filters · **Inhalte**: Lead, Article, StoryList, EventDate, Status · **Daten**: Stats, Table, List · **Rückmeldung**: Notice, Dialog, Menu, Progress, State · **Grundlagen**: Navigation, Icons · **Diagramme**: VizPalette, ChartMonths, ChartColumns, ChartLine, ChartBars, ChartStacked, ChartHeat

## Masthead

The head of every Klar app, taken from the Presseschau: a quiet top line, the app's name set huge with a red period, and on the right either the edition switch or the page's tools.

### Anatomy
```html
<div class="kl-top">
  <span class="kl-kicker">Caritas Berlin<span class="kl-hide-sm"> · Medienresonanz</span></span>
  <div class="kl-top__right"><span class="kl-demo">Demo-Daten</span><span class="kl-meta kl-hide-sm">Dienstag, 8. Dezember 2026</span><a href="#">Verwaltung</a></div>
</div>
<header class="kl-mast">
  <h1 class="kl-title">Presseschau<span class="kl-dot">.</span></h1>
  <div class="kl-edition">…</div>            <!-- or <div class="kl-mast__tools">search, filters, one primary button</div> -->
</header>
<nav class="kl-nav">…</nav>                  <!-- optional: the app's areas -->
```
- **Top line** (`kl-top`): sender in `kl-kicker` ("Caritas Berlin · Bereich"), right side: `kl-demo` on sample data, today's date (`Klar.fmt.date(d,'weekday')`), the Verwaltung link for members and owners. Hairline below.
- **Title** (`kl-title`): the app's name in one word if possible, followed by `<span class="kl-dot">.</span>`. The red period is the Klar signature; it appears once per page. Verwaltung and secondary pages use `kl-title--sm`.
- **Right side**: `kl-edition` (period label + two `kl-round` arrows) for apps that show one period at a time; otherwise `kl-mast__tools` with search, compact filters and at most one primary button.
- The 2px ink rule under the masthead opens the page. Next comes either the KPI strip or the `kl-nav` tabs (red 2px underline on the current area).
- In narrow web parts, skip the masthead and use `kl-wp__head`.

Preview markup:

```html
<div class="kl-top"><span class="kl-kicker">Caritas Berlin<span class="kl-hide-sm"> · Medienresonanz</span></span><div class="kl-top__right"><span class="kl-demo">Demo-Daten</span><span class="kl-meta kl-hide-sm">Dienstag, 8. Dezember 2026</span><a href="#">Verwaltung</a></div></div>
<header class="kl-mast"><h1 class="kl-title">Presseschau<span class="kl-dot">.</span></h1>
<div class="kl-edition"><div class="kl-edition__txt"><div class="kl-edition__no">Dezember 2026</div><div class="kl-edition__sub">Laufender Monat</div></div><div class="kl-edition__nav"><button class="kl-round" type="button" aria-label="Vorherige Ausgabe"><svg class="kl-i"><use href="#kl-i-chevron-left"/></svg></button><button class="kl-round" type="button" aria-label="Nächste Ausgabe" disabled><svg class="kl-i"><use href="#kl-i-chevron-right"/></svg></button></div></div></header>
<nav class="kl-nav" aria-label="Bereiche"><a href="#" aria-current="page">Presse</a><a href="#">Social Media</a><a href="#">Karte</a></nav>
```

## Section

How a Klar page is divided: by rules and one grey band, never by boxes.

- `.kl-sh`: the section head, an uppercase `kl-sh__title` (13px, tracked) with a count, filter or link in a `kl-meta` or `kl-more` on the right.
- `.kl-sh--rule` adds the 2px ink rule above a major section ("Alle Meldungen"); `.kl-sh--hair` a 1px hairline for sub-sections in Verwaltung.
- `.kl-band`: the full-bleed grey band for one set-apart group per page, as the Presseschau's "Aus dem Caritas-Netzwerk". It reaches the page edges by itself inside `kl-page`.
- `.kl-biglink`: the closing link to "everything" (2px rule above, 20px, arrow that nudges right on hover).
- `.kl-foot`: hairline, then source or note on the left and "Stand 14:14 Uhr" on the right.
- `.kl-panehead` (Verwaltung): `kl-h2` title, one `kl-intro` sentence, the pane's primary action on the right.

Preview markup:

```html
<div class="kl-sh" style="padding-top:0"><h2 class="kl-sh__title">Weitere Berichte</h2><span class="kl-meta">12 Berichte</span></div>
<div class="kl-sh kl-sh--rule" style="margin-top:0"><h2 class="kl-sh__title">Alle Meldungen</h2><a class="kl-more" href="#">Zum Dashboard →</a></div>
<section class="kl-band" style="--pad:24px;margin-top:0"><div class="kl-sh"><h2 class="kl-sh__title">Aus dem Caritas-Netzwerk</h2><span class="kl-meta">3 Meldungen</span></div>
<ul class="kl-linklist"><li><a class="kl-story" href="#"><span class="kl-meta"><b>Caritas Berlin</b> · Heute, 10:30</span><span class="kl-h4 kl-story__title">Pressemitteilung: Kältehilfe startet</span></a></li><li><a class="kl-story" href="#"><span class="kl-meta"><b>Deutscher Caritasverband</b> · Gestern, 12:00</span><span class="kl-h4 kl-story__title">Wohnungslose Frauen: Was Berlin anders macht</span></a></li></ul></section>
<a class="kl-biglink" href="#"><span>Alle 136 Meldungen</span><span>→</span></a>
<footer class="kl-foot"><span class="kl-meta">Quelle: Liste „Medienresonanz-Automatisch“</span><span class="kl-meta">Stand 14:14 Uhr</span></footer>
```

## Admin

Every Klar app has a **Verwaltung** for site members and owners, built like the Presseschau's: masthead "Verwaltung." (`kl-title--sm`), a side navigation, panes.

- **Visibility**: show the Verwaltung link (top line) only to members and owners. Hiding is convenience; list permissions protect.
- **`.kl-admin`**: 220px `kl-sidenav` (tint background and a 3px red bar on the current pane; turns into a horizontal strip below 1080px) + the pane.
- **Einrichtung** first: `kl-group` per SharePoint list ("„Medienresonanz-Automatisch“"), each with `kl-checks` rows: green `kl-ok is-yes` circle when present, empty `is-no` circle and a small "Einrichten" button when missing, plus "Alles einrichten (n)" as the pane's primary action. The app checks itself; people never create columns by hand.
- **Einstellungen / Wartung**: `kl-tasks` rows (title, one-line explanation, control on the right).
- **Einbinden**: numbered `kl-steps` and the embed snippet in a dark `kl-code` block.
- **Review queues** (Meldungen, Postfach): `kl-queue` rows with meta, headline, reason, actions on the right and an extra row for checkboxes and links.
- `.kl-savebar` sticks to the bottom while there are unsaved changes; `kl-saved` confirms in green.

Preview markup:

```html
<div class="kl-admin" style="padding-top:0">
<nav class="kl-sidenav" aria-label="Verwaltung"><button type="button" aria-current="page">Einrichtung <span class="kl-count">2</span></button><button type="button">Meldungen</button><button type="button">Einstellungen</button><button type="button">Einbinden</button></nav>
<div><div class="kl-panehead"><div><h2 class="kl-h2">Einrichtung</h2><p class="kl-intro">Prüft die SharePoint-Listen dieser Website und legt Fehlendes an. Bestehende Einträge bleiben unverändert.</p></div><button class="kl-btn kl-btn--primary" type="button">Alles einrichten (2)</button></div>
<div class="kl-group"><h3>„Medienresonanz-Automatisch“</h3><ul class="kl-checks">
<li><span class="kl-ok is-yes"><svg class="kl-i"><use href="#kl-i-check"/></svg></span><span class="kl-checks__what">Liste</span><span class="kl-checks__det">63 Einträge</span><span></span></li>
<li><span class="kl-ok is-yes"><svg class="kl-i"><use href="#kl-i-check"/></svg></span><span class="kl-checks__what">Spalten</span><span class="kl-checks__det">Alle 10 vorhanden</span><span></span></li>
<li><span class="kl-ok is-no"></span><span class="kl-checks__what">Indizes</span><span class="kl-checks__det">Für Artikel-URL, Veröffentlicht, Status</span><button class="kl-btn kl-btn--sm" type="button">Einrichten</button></li></ul></div>
<div class="kl-tasks"><div class="kl-task"><div><h3>Neue Treffer</h3><p>Sofort zeigen oder erst nach Freigabe.</p></div><div class="kl-seg"><button type="button" aria-pressed="true">Sofort</button><button type="button" aria-pressed="false">Nach Freigabe</button></div></div></div>
<code class="kl-code">&lt;div id="presseschau-root"&gt;&lt;/div&gt;
&lt;script src="/sites/Kommunikation/SiteAssets/presseschau/presseschau.js"&gt;&lt;/script&gt;</code>
<div class="kl-savebar" style="position:static"><span class="kl-saved">Gespeichert</span><button class="kl-btn" type="button">Verwerfen</button><button class="kl-btn kl-btn--primary" type="button">Speichern</button></div></div></div>
```

## Button

Buttons are 38px high with 6px corners and a light `rule-2` outline that darkens to ink on hover (32px with `kl-btn--sm`).

| Class | Use |
|---|---|
| `kl-btn kl-btn--primary` | The one main action of a pane: Meldung hinzufügen, Alles einrichten, Speichern. Caritas red. |
| `kl-btn` | Everything else: Ausblenden, Einrichten, Export, Anmelden on a card. |
| `kl-btn kl-btn--ink` | A decisive action inside content when red is already used nearby (Abstimmen, Bearbeiten). |
| `kl-btn kl-btn--ghost` | Toolbars and table rows. |
| `kl-btn kl-btn--danger` | Delete; always confirm in a dialog. |
| `kl-round` | 36px round icon button: edition arrows, map zoom, closing dialogs. Always an `aria-label`. |
| `kl-more` | "Zum Dashboard →": 13px link with a hairline underline that turns red on hover. |
| `kl-link` | Inline text action ("Einordnung hinzufügen", "Filter zurücksetzen"). |
| `kl-read` | "Artikel lesen ↗" at the end of a story. |

States: `disabled` (50% opacity), `is-busy` (spinner, keeps its width). Labels are verbs, two words at most, never "OK".

Red appears once per pane. Cards in a grid get `kl-btn`, not red buttons; the red one is in the dialog that follows.

Preview markup:

```html
<div class="kl-stack" style="--gap:18px">
<div class="kl-actions"><button class="kl-btn kl-btn--primary" type="button">Meldung hinzufügen</button><button class="kl-btn" type="button">Ausblenden</button><button class="kl-btn kl-btn--ink" type="button">Abstimmen</button><button class="kl-btn kl-btn--ghost" type="button"><svg class="kl-i"><use href="#kl-i-link"/></svg>Link kopieren</button><button class="kl-btn kl-btn--danger" type="button"><svg class="kl-i"><use href="#kl-i-trash"/></svg>Löschen</button></div>
<div class="kl-actions"><button class="kl-btn kl-btn--sm" type="button">Einrichten</button><button class="kl-btn kl-btn--primary is-busy" type="button">Speichern</button><button class="kl-btn" type="button" disabled>Ausgebucht</button><button class="kl-round" type="button" aria-label="Vorherige Ausgabe"><svg class="kl-i"><use href="#kl-i-chevron-left"/></svg></button><button class="kl-round" type="button" aria-label="Nächste Ausgabe" disabled><svg class="kl-i"><use href="#kl-i-chevron-right"/></svg></button></div>
<div class="kl-actions" style="gap:24px"><a class="kl-more" href="#">Zum Dashboard →</a><button class="kl-link" type="button">Einordnung hinzufügen</button><a class="kl-read" href="#">Artikel lesen <svg class="kl-i"><use href="#kl-i-external"/></svg></a></div>
</div>
```

## Segmented

Two to five mutually exclusive views: "Letzte 30 Tage / Ausgeblendet", "Sofort / Nach Freigabe", audiences.

- A `rule-2` frame with 2px inner padding; the selected option is filled ink with white text, the others are `ink-2` text.
- Build it from `button[aria-pressed]` or from radio inputs (`<label><input type="radio"><span>…</span></label>`); counts go in `<em>`.
- More options or combinable choices belong in `kl-filter` selects.

Preview markup:

```html
<div class="kl-stack" style="--gap:16px">
<div class="kl-seg"><button type="button" aria-pressed="true">Letzte 30 Tage</button><button type="button" aria-pressed="false">Ausgeblendet</button></div>
<div class="kl-seg" role="radiogroup" aria-label="Zielgruppe"><label><input type="radio" name="b" checked><span>Alle <em>29</em></span></label><label><input type="radio" name="b"><span>Mitarbeitende <em>24</em></span></label><label><input type="radio" name="b"><span>Führungskräfte <em>5</em></span></label></div>
</div>
```

## Field

Labelled controls: 40px inputs with 6px corners, a `control` edge (3.2:1, so fields are visible to everyone) and a red 2px focus outline.

```html
<label class="kl-field">
  <span class="kl-field__label">Medium<span class="kl-req">*</span></span>
  <input class="kl-input">
  <span class="kl-field__hint">…</span>
  <span class="kl-field__error"><svg class="kl-i"><use href="#kl-i-error"/></svg>Dieses Datum gibt es nicht.</span>
</label>
```
- Controls: `kl-input`, `kl-textarea`, `kl-select > select`, `kl-check` and `kl-radio` (native inputs in red), `kl-switch`.
- Forms that add or edit an item inside a page sit in a grey `kl-panel` (8px corners, white inputs), as the Presseschau's "Meldung hinzufügen". Longer forms go in a `kl-dialog`.
- `kl-form` is one column; `kl-form--2` two (one below 760px); `kl-full` spans both.
- Errors: `is-invalid` on the field, one sentence that says what to do, shown on blur or submit.
- Current-user values from SharePoint (name, e-mail) are `readonly`.

Preview markup:

```html
<form class="kl-panel" onsubmit="return false"><h3 class="kl-h4" style="margin-bottom:16px">Meldung hinzufügen</h3><div class="kl-form kl-form--2">
<label class="kl-field kl-full"><span class="kl-field__label">Titel<span class="kl-req">*</span></span><input class="kl-input" value="Kältehilfe startet in den Winter"></label>
<label class="kl-field"><span class="kl-field__label">Medium<span class="kl-req">*</span></span><input class="kl-input" placeholder="z. B. rbb24"></label>
<label class="kl-field"><span class="kl-field__label">Mediengattung</span><span class="kl-select"><select><option>Print/Online</option><option>Radio</option><option>TV</option></select></span></label>
<label class="kl-field is-invalid"><span class="kl-field__label">Datum</span><input class="kl-input" value="31.02.2027"><span class="kl-field__error"><svg class="kl-i"><use href="#kl-i-error"/></svg>Dieses Datum gibt es nicht.</span></label>
<label class="kl-field"><span class="kl-field__label">Link <span class="kl-opt">(optional)</span></span><input class="kl-input" placeholder="https://"><span class="kl-field__hint">Ohne Link erscheint die Meldung ohne „Artikel lesen“.</span></label>
<label class="kl-field kl-full"><span class="kl-field__label">Kurztext</span><textarea class="kl-textarea" rows="3"></textarea></label>
<div class="kl-cluster kl-full" style="--gap:24px"><label class="kl-check"><input type="checkbox" checked>Top-Meldung</label><label class="kl-switch"><input type="checkbox" checked><span>Sofort zeigen</span></label></div>
</div><div class="kl-actions" style="margin-top:24px"><button class="kl-btn kl-btn--primary" type="button">Speichern</button><button class="kl-btn" type="button">Abbrechen</button></div></form>
```

## Search

An input with a search icon; `Klar.init()` shows the round clear button once there is text.

- Placeholder names what can be searched: "Titel oder Medium suchen".
- It filters as you type (debounce about 200ms) and updates the count in `kl-results`.
- In a masthead it sits in `kl-mast__tools` (360px); in a list it is the first, wider cell of `kl-filters`.

Preview markup:

```html
<label class="kl-search" style="max-width:520px"><svg class="kl-i"><use href="#kl-i-search"/></svg><span class="kl-vh">Suchen</span><input type="search" placeholder="Titel oder Medium suchen" value="Kältehilfe"><button class="kl-search__clear" type="button" aria-label="Suche leeren"><svg class="kl-i"><use href="#kl-i-close"/></svg></button></label>
```

## Filters

The Presseschau's "Alle Meldungen" filter row: search plus full-width selects in one grid, the count underneath.

- `.kl-filters`: grid of `kl-search` (2 parts) and up to four `kl-filter` selects whose first option names the dimension in plural ("Alle Jahre", "Alle Medien"). Override the columns with `--tpl`.
- A chosen filter gets `is-on` (ink edge, semibold) from `Klar.init()`.
- `.kl-results`: "136 Meldungen" and, when filtered, "Filter zurücksetzen".
- Below 760px the grid has two columns; `kl-filters--stack` puts one filter per row when the option labels are long.
- `.kl-tokens`: removable `kl-token`s for search terms and multi-select values.
- In a masthead, single `kl-filter` selects sit in `kl-mast__tools` (Jahr, Gattung).
- All charts and lists on the page react to the same filters.

Preview markup:

```html
<div class="kl-filters" style="padding-top:0"><label class="kl-search"><svg class="kl-i"><use href="#kl-i-search"/></svg><span class="kl-vh">Suchen</span><input type="search" placeholder="Titel oder Medium suchen"></label>
<span class="kl-filter"><select aria-label="Jahr"><option value="">Alle Jahre</option><option>2026</option></select></span>
<span class="kl-filter is-on"><select aria-label="Medien"><option value="">Alle Medien</option><option selected>rbb24</option></select></span>
<span class="kl-filter"><select aria-label="Gattung"><option value="">Alle Gattungen</option></select></span>
<span class="kl-filter"><select aria-label="Bereich"><option value="">Alle Bereiche</option></select></span></div>
<div class="kl-results"><span>14 Meldungen</span><button class="kl-link" type="button">Filter zurücksetzen</button></div>
<div class="kl-tokens"><button class="kl-token" type="button">„Kältehilfe“<svg class="kl-i"><use href="#kl-i-close"/></svg></button><button class="kl-token" type="button">rbb24<svg class="kl-i"><use href="#kl-i-close"/></svg></button></div>
```

## Lead

The Aufmacher: the one story a page opens with. A 3:2 picture (7 parts) beside the text (5 parts); on phones the picture goes edge to edge.

```html
<a class="kl-story kl-lead" href="…" target="_blank" rel="noopener">
  <span class="kl-media"><img src="…" alt=""></span>
  <div class="kl-lead__body">
    <div class="kl-kickrow"><span class="kl-toptag">Top-Meldung</span><span class="kl-meta"><b>Medium</b> · Heute, 06:40</span></div>
    <h2 class="kl-h1">Schlagzeile</h2>
    <p class="kl-dek">Teaser</p>
    <div class="kl-note"><span class="kl-kicker">Einordnung der Kommunikation</span><p>…</p></div>
    <span class="kl-read">Artikel lesen <svg class="kl-i"><use href="#kl-i-external"/></svg></span>
  </div>
</a>
```
- **Without a picture** (or when it fails to load): `kl-lead kl-lead--text` with a `kl-display` headline instead of `kl-h1`; the headline carries the page.
- **`kl-note`** (Einordnung) is the only place Klar allows a coloured bar: a 3px red rule left of a short editorial comment. One per story.
- The whole story is one link; hovering underlines the headline in red.

Preview markup:

```html
<a class="kl-story kl-lead" href="#" style="padding-top:0"><span class="kl-media"><img src="media/foto-11.jpg" alt=""></span><div class="kl-lead__body">
<div class="kl-kickrow"><span class="kl-toptag">Top-Meldung</span><span class="kl-meta"><b>Spree-Echo</b> · Heute, 06:40</span></div>
<h2 class="kl-h1">Kältehilfe startet mit 140 zusätzlichen Schlafplätzen in den Winter</h2>
<p class="kl-dek">Die Caritas Berlin öffnet drei weitere Notübernachtungen, erstmals auch für Frauen mit Hunden.</p>
<div class="kl-note"><span class="kl-kicker">Einordnung der Kommunikation</span><p>Kernbotschaft steht im Vorspann. Gut für Social Media aufzugreifen.</p></div>
<span class="kl-read">Artikel lesen <svg class="kl-i"><use href="#kl-i-external"/></svg></span></div></a>
```

## Article

A story in a grid: picture (16:10, 4px corners), meta line, headline, teaser. No frame around it.

- Meta line: `<span class="kl-meta"><b>Medium</b> · Heute, 15:30</span>`; add the genre after the medium ("Radio Mitte · Radio"). Times through `Klar.fmt.when()`.
- **No picture from the feed**: `kl-media kl-media--fallback` sets the outlet's name in light grey type as the picture, so rows stay aligned and no broken image ever shows.
- **Text-only grids** (`kl-article--text`): a 2px ink rule on top and a 22px headline, for rubrics without pictures.
- Grids: `kl-grid` has three columns, two below 1080px; below 760px it becomes one column with hairlines, and fallback tiles drop out (on a phone they would only add empty space).
- Teasers are clamped to three lines. Keep the outlet's headline wording.

Preview markup:

```html
<div class="kl-grid">
<article><a class="kl-story kl-article" href="#"><span class="kl-media"><img src="media/foto-03.jpg" alt=""></span><span class="kl-meta"><b>Märkische Zeitung</b> · Heute, 15:30</span><h3 class="kl-h3">Schuldnerberatung in Frankfurt (Oder) bis Februar ausgebucht</h3><p class="kl-dek">Steigende Energiekosten treiben immer mehr Haushalte in die Beratung.</p></a></article>
<article><a class="kl-story kl-article" href="#"><span class="kl-media kl-media--fallback"><span>Kirche heute</span></span><span class="kl-meta"><b>Kirche heute</b> · Samstag, 11:00</span><h3 class="kl-h3">Martinsfeste: Kitas sammeln für die Kältehilfe</h3></a></article>
<article><a class="kl-story kl-article kl-article--text" href="#"><span class="kl-meta"><b>Radio Mitte · Radio</b> · Gestern, 09:30</span><h3 class="kl-h3">Ankommen in der Pflege: Mentoring für neue Fachkräfte</h3><p class="kl-dek">Erfahrene Kolleginnen begleiten neue Pflegekräfte.</p></a></article>
</div>
```

## StoryList

Text lists of stories and counts, separated by hairlines.

- `.kl-rows`: source (150px) · headline · time. For "Neueste Meldungen" and compact reviews.
- `.kl-linklist`: two columns of meta + headline, as in the Caritas-Netzwerk band (`--cols:1` for one column).
- `.kl-countlist`: name and number, right-aligned in `ink-3`: "Medien", "Suchbegriffe".
- Headlines use `kl-h4 kl-story__title` inside an `a.kl-story`, so hover underlines them in red.

Preview markup:

```html
<div class="kl-cols kl-cols--2-1" style="--gap:40px">
<ul class="kl-rows">
<li><a class="kl-story" href="#"><span class="kl-rows__src">Spree-Echo</span><span class="kl-h4 kl-story__title">Lebensmittelausgaben am Limit</span><span class="kl-rows__when">Heute, 09:12</span></a></li>
<li><a class="kl-story" href="#"><span class="kl-rows__src">Hauptstadt-Kurier</span><span class="kl-h4 kl-story__title">Suchtberatung: Wartelisten werden länger</span><span class="kl-rows__when">Gestern, 17:05</span></a></li>
<li><a class="kl-story" href="#"><span class="kl-rows__src">Radio Mitte</span><span class="kl-h4 kl-story__title">Unsichtbar wohnungslos: Warum Frauen seltener Hilfe suchen</span><span class="kl-rows__when">Samstag, 11:00</span></a></li></ul>
<div><div class="kl-chart__head" style="margin-bottom:8px"><span class="kl-chart__title">Medien</span><span class="kl-meta">Berichte</span></div><ul class="kl-countlist"><li><span>Spree-Echo</span><span class="kl-c">14</span></li><li><span>Hauptstadt-Kurier</span><span class="kl-c">9</span></li><li><span>Radio Mitte</span><span class="kl-c">6</span></li></ul></div>
</div>
```

## EventDate

Dates set as type, and the open card that carries them.

- `.kl-card`: a card with edge and shadow in Karton and Papier; in the look Klar only a 2px ink rule on top. Use it for events and people; apps and projects are a `kl-tile`.
- `.kl-date` (day + `__m` month) or `kl-date--range` (weekdays above "20. – 21.").
- Places: `kl-meter__track` with one `<i>` per place (`is-on` = taken) up to about 20; `kl-meter__bar` with `--v:62%` beyond. `is-full` turns it red. Say it in words underneath: "13 von 16 belegt · 3 frei".
- Scarcity: `kl-status--warn` "Noch 3 frei" from three places down; full events get "Ausgebucht" and a disabled button.
- The button on a card is a plain `kl-btn`; the red one waits in the registration dialog.

Preview markup:

```html
<div class="kl-cols" style="--tpl:minmax(0,340px) minmax(0,1fr);--gap:48px">
<article class="kl-card"><div class="kl-cluster" style="justify-content:space-between"><span class="kl-kicker">Mitarbeitende</span><span class="kl-status kl-status--warn">Noch 3 frei</span></div>
<div class="kl-date kl-date--range"><span class="kl-date__wd">Mi</span><span></span><span class="kl-date__wd">Do</span><span class="kl-date__d">20.</span><span class="kl-date__sep">–</span><span class="kl-date__d">21.</span></div>
<p class="kl-meta">09:00–16:00 Uhr · Seminarraum 1</p>
<div class="kl-meter"><div class="kl-meter__track" aria-hidden="true"><i class="is-on"></i><i class="is-on"></i><i class="is-on"></i><i class="is-on"></i><i class="is-on"></i><i class="is-on"></i><i class="is-on"></i><i class="is-on"></i><i class="is-on"></i><i class="is-on"></i><i class="is-on"></i><i class="is-on"></i><i class="is-on"></i><i></i><i></i><i></i></div><div class="kl-meter__row"><b>13 von 16 belegt</b><span>3 frei</span></div></div>
<button class="kl-btn kl-btn--block" type="button">Anmelden</button></article>
<ul class="kl-list"><li><div class="kl-event"><div class="kl-date"><span class="kl-date__d">12</span><span class="kl-date__m">Dez.</span></div><div><div class="kl-list__title">Adventsmarkt in der Geschäftsstelle</div><div class="kl-list__meta">14:00 Uhr · Residenzstraße 90</div></div></div></li>
<li><div class="kl-event"><div class="kl-date"><span class="kl-date__d">16</span><span class="kl-date__m">Dez.</span></div><div><div class="kl-list__title">MS Teams für alle, die Teams nicht mögen</div><div class="kl-list__meta">10:00 Uhr · online</div></div></div></li></ul>
</div>
```

## Tile

An app or project as an object you can pick up: picture, title, one short line, marks. Tiles lie on a tray.

- `.kl-tray` (with `__head`): the recessed ground for a group. `is-over` while something is dragged above it.
- `.kl-tile` + `is-link` when the whole tile opens something: put the link on `kl-tile__title`, it covers the tile. `draggable="true"` gives the grab cursor; `is-drag` while dragging, `is-drop` after landing.
- **Material shows the stage**: `--note` for an idea (icon, no picture), `--sketch` for something being worked out (drawn lines; what is missing is `is-open`, dashed and red), no modifier for a screenshot, `--live` for apps in use. `--lg` for large tiles.
- `kl-tile__text`: one line of at most 60 characters that says what it is good for. It is clamped to two lines.
- `kl-marks`: up to six icons for what matters about the project, always in the same order: Personendaten `data-shield`, nach außen `send`, Kosten `euro`, KI `chip`, Zugriff von außerhalb `login`, öffentlich `globe`, Bestandsdaten `database`, Handy `smartphone`. `is-open` (red with a dot) while it still has to be settled. Every mark has a `title` and a `kl-vh` text, and the view has one legend.
- `kl-flag`: one word at the edge ("Neu", "Review"); `--ink` when it is not urgent ("Pilot"). At most one per tile.
- No progress bars, no status pills, no dates on a tile.
- `data-k="1"` to `"7"` sets the project colour. It only shows in the look Papier, so it may never carry meaning alone.

Preview markup:

```html
<div class="kl" data-look="karton" style="padding:20px 24px 28px"><div class="kl-cols" style="--tpl:minmax(0,.9fr) minmax(0,1fr) minmax(0,1.9fr);--gap:16px;align-items:start">
<section class="kl-tray"><h3 class="kl-tray__head">Idee<b>1</b></h3><article class="kl-tile kl-tile--note is-link" data-k="1"><span class="kl-flag">Neu</span><div class="kl-tile__body"><span class="kl-tile__glyph"><svg class="kl-i"><use href="#kl-i-car"/></svg></span><a class="kl-tile__title" href="#">Fahrzeugbuchung</a><p class="kl-tile__text">Unterwegs sehen, ob ein Auto frei ist.</p></div></article></section>
<section class="kl-tray"><h3 class="kl-tray__head">Klären<b>1</b></h3><article class="kl-tile kl-tile--sketch is-link" data-k="6"><span class="kl-tile__pic"><svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M24 35c28-3 62 2 97-1M23 63c70-4 150 3 274-2M25 89c44 3 96-4 150 0M24 113c36-3 80 2 117-1"/><path d="M240 24c17-2 38 0 54-1 3 6 1 14 2 21-18 1-39 0-58 1-1-7-1-15 1-22"/><path class="is-open" d="M25 136c88-3 180 2 270-2 2 15 0 30 1 46-90 2-182-1-271 1-2-15 1-31 0-46"/></svg></span><div class="kl-tile__body"><a class="kl-tile__title" href="#">Regelwerk Steuern</a><p class="kl-tile__text">Regeln finden statt Dokumente suchen.</p></div></article></section>
<section class="kl-tray"><h3 class="kl-tray__head">Bauen<b>2</b></h3><div class="kl-cols" style="--tpl:repeat(2,minmax(0,1fr));--gap:18px;align-items:start">
<article class="kl-tile is-link" data-k="3"><span class="kl-tile__pic"><img src="media/foto-03.jpg" alt=""></span><div class="kl-tile__body"><a class="kl-tile__title" href="#">Mediathek</a><p class="kl-tile__text">Fotos und Videos an einem Ort finden.</p><div class="kl-tile__foot"><ul class="kl-marks"><li class="is-open" title="Personenbezogene Daten – noch zu klären"><svg class="kl-i"><use href="#kl-i-data-shield"/></svg><span class="kl-vh">Personenbezogene Daten – noch zu klären</span></li><li title="Bestehende Daten"><svg class="kl-i"><use href="#kl-i-database"/></svg><span class="kl-vh">Bestehende Daten</span></li></ul><span class="kl-tile__v">0.7</span><span class="kl-avatar">JB</span></div></div></article>
<article class="kl-tile is-link" data-k="2"><span class="kl-tile__pic"><img src="media/foto-01.jpg" alt=""></span><div class="kl-tile__body"><a class="kl-tile__title" href="#">Kältebus</a><p class="kl-tile__text">Schichten planen und tauschen.</p><div class="kl-tile__foot"><ul class="kl-marks"><li title="Verursacht Kosten"><svg class="kl-i"><use href="#kl-i-euro"/></svg><span class="kl-vh">Verursacht Kosten</span></li><li title="Nutzt KI"><svg class="kl-i"><use href="#kl-i-chip"/></svg><span class="kl-vh">Nutzt KI</span></li></ul><span class="kl-tile__v">0.2</span><span class="kl-avatar">MO</span></div></div></article></div></section>
</div></div>
```

## Key

A toggle you press down. For properties and checklists that people tick off, instead of rows of checkboxes.

- `<label class="kl-key"><input type="checkbox"><span>Icon + word</span></label>`; the checkbox stays in the page, so keyboard and screen readers work as usual.
- `--tile`: icon above the word, for a fixed set of six to eight properties in a grid.
- One word, two at most. The full sentence goes into `title` and `aria-label`.
- Not for choosing one of several (use Segmented) and not for actions (use Button).

Preview markup:

```html
<div class="kl" style="padding:24px"><div class="kl-stack" style="--gap:28px">
<div style="display:grid;grid-template-columns:repeat(6,92px);gap:10px"><label class="kl-key kl-key--tile"><input type="checkbox" checked><span><svg class="kl-i"><use href="#kl-i-data-shield"/></svg>Personen&shy;daten</span></label><label class="kl-key kl-key--tile"><input type="checkbox"><span><svg class="kl-i"><use href="#kl-i-send"/></svg>Nach außen</span></label><label class="kl-key kl-key--tile"><input type="checkbox"><span><svg class="kl-i"><use href="#kl-i-euro"/></svg>Kosten</span></label><label class="kl-key kl-key--tile"><input type="checkbox" checked><span><svg class="kl-i"><use href="#kl-i-chip"/></svg>KI</span></label><label class="kl-key kl-key--tile"><input type="checkbox"><span><svg class="kl-i"><use href="#kl-i-globe"/></svg>Öffentlich</span></label><label class="kl-key kl-key--tile"><input type="checkbox"><span><svg class="kl-i"><use href="#kl-i-smartphone"/></svg>Handy</span></label></div>
<div class="kl-keys"><label class="kl-key"><input type="checkbox" checked><span>Demo</span></label><label class="kl-key"><input type="checkbox" checked><span>Rechte</span></label><label class="kl-key"><input type="checkbox"><span>KDG</span></label><label class="kl-key"><input type="checkbox"><span>Webpart</span></label><label class="kl-key"><input type="checkbox"><span>Zweite Person</span></label></div></div></div>
```

## Look

The same markup in three materials. `Klar.look(root, 'karton' | 'klar' | 'papier')`; Karton is the default and needs nothing.

- `kl-looks` is the switch for the top line: three small swatches with `data-look-set`, `aria-pressed` and an `aria-label`. Store the choice in localStorage and apply it before the first render.
- Papier needs `Klar.look()` (it adds the cut edge) and the two textures in `papier/` next to `klar.css`. In a single self-contained file embed them as data URIs.
- Dark photos and red signals look the same in all three. Check a new view in all three looks before handing over.

Preview markup:

```html
<span class="kl-looks" role="group" aria-label="Aussehen"><button type="button" data-look-set="karton" aria-pressed="true" aria-label="Karton"><i></i></button><button type="button" data-look-set="klar" aria-pressed="false" aria-label="Klar"><i></i></button><button type="button" data-look-set="papier" aria-pressed="false" aria-label="Papier"><i></i></button></span>
```

## Status

Small labels with 3px corners, 12px semibold.

| Class | Meaning |
|---|---|
| `kl-status--new` | Neu, In Prüfung (warm tint) |
| `kl-status--warn` | Noch 3 frei, bald fällig |
| `kl-status--ok` | Bestätigt, Gültig (green tint) |
| `kl-status--off` | False Positive, Abgelaufen (struck through, grey) |
| `kl-status--crit` | Fehler |
| `kl-status` | neutral: Entwurf, Ausgebucht |
| `kl-status--ink` | strong highlight, rare |

- `kl-tag` (11px) marks a row inside a table, e.g. "Caritas-Netzwerk".
- `kl-count` is the round red counter for things waiting ("Verwaltung 2"); `kl-count--quiet` for plain totals.
- `kl-demo` is the "Demo-Daten" label in the top line.
- The word carries the meaning, so colour never stands alone.

Preview markup:

```html
<div class="kl-stack" style="--gap:16px">
<div class="kl-cluster"><span class="kl-status kl-status--new">Neu</span><span class="kl-status kl-status--ok">Bestätigt</span><span class="kl-status kl-status--off">False Positive</span><span class="kl-status kl-status--crit">Fehler</span><span class="kl-status">Entwurf</span><span class="kl-status kl-status--ink">Top-Meldung</span></div>
<div class="kl-cluster" style="--gap:14px"><span class="kl-small">Pressemitteilung: Kältehilfe startet <span class="kl-tag">Caritas-Netzwerk</span></span><span class="kl-count">3</span><span class="kl-count kl-count--quiet">184</span><span class="kl-demo">Demo-Daten</span><span class="kl-avatar">MO</span></div>
</div>
```

## Stats

The Presseschau's "Lage auf einen Blick": a strip right under the masthead, cells separated by hairlines.

```html
<section class="kl-stats">
  <div><span class="kl-kicker">Berichte</span>
    <div class="kl-stat__row"><span class="kl-stat__n">17</span><span class="kl-stat__d">+16 ggü. November</span></div></div>
  <div class="kl-stat--wide">
    <div class="kl-stat__labrow"><span class="kl-kicker">Berichte pro Monat · 2026</span><a class="kl-more" href="#">Zum Dashboard →</a></div>
    <div id="months"></div></div>
</section>
```
- Values are 40px bold with tabular figures; the comparison follows on the same baseline in 13px `ink-3` ("+16 ggü. November", "Redaktionen").
- When the direction matters, use `kl-delta is-good` / `is-bad` with an arrow icon: meaning decides, not direction.
- `kl-stat--wide` spans two cells for the month strip (`Klar.chart.months`).
- Two or three numbers plus the strip; more numbers belong in a table.
- `kl-stats--rule` adds the 2px rule on top when the strip does not follow a masthead.
- Below 760px: two columns, the wide cell takes its own row.

Preview markup:

```html
<section class="kl-stats kl-stats--rule"><div><span class="kl-kicker">Berichte</span><div class="kl-stat__row"><span class="kl-stat__n">17</span><span class="kl-stat__d">+16 ggü. November</span></div></div>
<div><span class="kl-kicker">Medien</span><div class="kl-stat__row"><span class="kl-stat__n">8</span><span class="kl-stat__d">Redaktionen</span></div></div>
<div class="kl-stat--wide"><div class="kl-stat__labrow"><span class="kl-kicker">Berichte pro Monat · 2026</span><a class="kl-more" href="#">Zum Dashboard →</a></div><div id="m"></div></div></section>
```

```js
Klar.chart.months(document.getElementById('m'),{values:[14,11,17,9,12,8,5,10,15,3,9,17],focus:11,year:2026,now:new Date(2026,11,8),name:'Berichte',onSelect:function(m){Klar.toast(Klar.fmt.monthsLong[m]+' öffnen')}});
```

## Table

The Presseschau's list table: uppercase 12px heads over a 1px ink rule, hairlines between rows, no stripes, no vertical lines.

- Cells: `is-date` (14px `ink-3`, "8. Dez. 2026" via `Klar.fmt.date(d,'short')`), `is-title` (16px semibold, the row's link, red underline on hover), `is-sub` (14px `ink-2`), `is-num` (right, tabular), `is-min` (hugs its content: row actions).
- Sortable heads: `<th aria-sort="…"><button class="kl-sort">Datum <svg …arrow-down/></button></th>`.
- `kl-table--stack`: below 760px each row becomes a block with the column names as labels (`Klar.init()` fills them in). Use it on every table that may open on a phone.
- Long lists: "Weitere 50 anzeigen" (`kl-btn`) and "50 von 136" in `kl-pager`.

Preview markup:

```html
<div class="kl-tablewrap"><table class="kl-table kl-table--stack">
<thead><tr><th aria-sort="descending"><button class="kl-sort" type="button">Datum <svg class="kl-i"><use href="#kl-i-arrow-down"/></svg></button></th><th><button class="kl-sort" type="button">Titel</button></th><th>Status</th><th><button class="kl-sort" type="button">Medium</button></th></tr></thead>
<tbody>
<tr><td class="is-date">8. Dez. 2026</td><td class="is-title"><a href="#">Kältehilfe startet mit 140 zusätzlichen Schlafplätzen</a></td><td><span class="kl-status kl-status--ok">Bestätigt</span></td><td class="is-sub">Spree-Echo</td></tr>
<tr><td class="is-date">8. Dez. 2026</td><td class="is-title"><a href="#">Pressemitteilung: Kältehilfe 2026/27 startet</a> <span class="kl-tag">Caritas-Netzwerk</span></td><td><span class="kl-status kl-status--new">Neu</span></td><td class="is-sub">Caritas Berlin</td></tr>
<tr><td class="is-date">7. Dez. 2026</td><td class="is-title"><a href="#">Kiezfest am Richardplatz</a></td><td><span class="kl-status kl-status--off">False Positive</span></td><td class="is-sub">Berliner Stadtblatt</td></tr>
</tbody></table></div>
```

## List

Lists for things that are not stories.

- `.kl-list`: title, meta in `ink-3`, status or actions on the right, hairlines between.
- `.kl-dl`: label–value pairs for detail panels (labels in `ink-3`); stacks below 760px.
- `Klar.chart.bars`: a ranked list where an 8px bar is the chart (see ChartBars).

Preview markup:

```html
<div class="kl-cols" style="--gap:48px">
<div class="kl-stack" style="--gap:24px"><ul class="kl-list"><li><span class="kl-list__title">Presseschau</span><span class="kl-list__meta">Kommunikation · 3 Listen</span><span class="kl-list__aside"><span class="kl-status kl-status--ok">Aktiv</span></span></li><li><span class="kl-list__title">Dienstplan Kältebus</span><span class="kl-list__meta">Wohnungslosenhilfe · 1 Liste</span><span class="kl-list__aside"><span class="kl-status">Entwurf</span></span></li></ul>
<dl class="kl-dl"><dt>Rechtsgrundlage</dt><dd>§ 10b Abs. 3 EStG</dd><dt>Gilt für</dt><dd>Alle Gesellschaften</dd><dt>Geändert</dt><dd>14. Nov. 2026</dd></dl></div>
<figure class="kl-chart"><div class="kl-chart__head"><span class="kl-chart__title">Nach Kategorie</span></div><div class="kl-chart__plot" id="bl"></div></figure>
</div>
```

```js
Klar.chart.bars(document.getElementById('bl'),{name:'Berichte',limit:5,data:[{label:'Kältehilfe',value:168},{label:'Pflege',value:121},{label:'Migration',value:97},{label:'Armut und Schulden',value:84},{label:'Ehrenamt',value:61},{label:'Sucht',value:22}]});
```

## Notice

Messages in the page: tinted panels with 6px corners, an optional icon, one title and one sentence.

| Class | Use |
|---|---|
| `kl-notice` | neutral information (grey tint) |
| `kl-notice--ok` | it worked |
| `kl-notice--warn` | needs attention soon |
| `kl-notice--crit` | broken; name the fix in `__act` |
| `Klar.toast(text, {type})` | short confirmation after an action ("Link kopiert", "Gespeichert"), dark, 4.5 s, optional undo |
| `kl-saved` | inline green "Gespeichert" next to a save button |

Titles are statements ("Liste angelegt."). Technical details go to a `kl-log` or `kl-code` block.

Preview markup:

```html
<div class="kl-stack" style="--gap:10px">
<div class="kl-notice"><svg class="kl-i"><use href="#kl-i-info"/></svg><span class="kl-notice__title">Neue Treffer erscheinen sofort.</span><span class="kl-notice__text">Was nicht Caritas Berlin meint, hier ausblenden.</span></div>
<div class="kl-notice kl-notice--ok"><svg class="kl-i"><use href="#kl-i-success"/></svg><span class="kl-notice__title">Liste angelegt.</span><span class="kl-notice__text">9 Spalten, 3 Indizes.</span></div>
<div class="kl-notice kl-notice--warn"><svg class="kl-i"><use href="#kl-i-warning"/></svg><span class="kl-notice__title">Die Spalte „Mediengattung“ fehlt.</span><span class="kl-notice__text">Für Radio und TV einmal ergänzen.</span><button class="kl-btn kl-btn--sm kl-notice__act" type="button">Ergänzen</button></div>
<div class="kl-notice kl-notice--crit"><svg class="kl-i"><use href="#kl-i-error"/></svg><span class="kl-notice__title">Die Liste „Presseschau-Einstellungen“ fehlt.</span><span class="kl-notice__text">Ohne sie gelten die Standardwerte.</span><button class="kl-btn kl-btn--primary kl-btn--sm kl-notice__act" type="button">Einrichten</button></div>
<div><button class="kl-btn" type="button" onclick="Klar.toast('Link kopiert',{type:'ok'})">Toast zeigen</button></div></div>
```

## Dialog

Native `<dialog>`: `kl-dialog` centred (8px corners; a bottom sheet on phones) and `kl-drawer` from the right for a record's details.

- Open with `data-kl-open="id"` or `Klar.dialog.open('id')`; close with `data-kl-close`, a backdrop click or Esc. The close button is a `kl-round`.
- `__head`, `__body` (scrolls), `__foot` (actions right, note left). Widths: `--narrow` 440, default 600, `--wide` 920.
- Confirmations name the object and the consequence and repeat the verb on the button ("Ausblenden"), never "Ja/Nein".
- Forms: `<form method="dialog" id="…">`, the submit button in the foot with `form="…"`.

Preview markup:

```html
<div class="kl-actions"><button class="kl-btn kl-btn--primary" type="button" data-kl-open="d1">Dialog öffnen</button><button class="kl-btn" type="button" data-kl-open="d2">Seitenpanel öffnen</button></div>
<dialog class="kl-dialog kl-dialog--narrow" id="d1" aria-labelledby="d1t"><div class="kl-dialog__head"><h2 class="kl-dialog__title" id="d1t">Meldung ausblenden?</h2><button class="kl-round" type="button" data-kl-close aria-label="Schließen"><svg class="kl-i"><use href="#kl-i-close"/></svg></button></div><div class="kl-dialog__body"><p>„Kiezfest am Richardplatz“ wird als Fehltreffer markiert und zählt nicht mehr mit.</p></div><div class="kl-dialog__foot"><button class="kl-btn" type="button" data-kl-close>Abbrechen</button><button class="kl-btn kl-btn--primary" type="button" data-kl-close>Ausblenden</button></div></dialog>
<dialog class="kl-drawer" id="d2" aria-labelledby="d2t"><div class="kl-dialog__head"><span class="kl-kicker">Gemeinnützigkeit</span><button class="kl-round" type="button" data-kl-close aria-label="Schließen"><svg class="kl-i"><use href="#kl-i-close"/></svg></button></div><div class="kl-dialog__body kl-stack" style="--gap:16px"><h2 class="kl-h2" id="d2t">Zuwendungsbestätigungen für Sachspenden</h2><dl class="kl-dl"><dt>Rechtsgrundlage</dt><dd>§ 10b Abs. 3 EStG</dd></dl></div><div class="kl-dialog__foot"><button class="kl-btn kl-btn--ink" type="button">Bearbeiten</button></div></dialog>
```

## Menu

`kl-pop` is the floating panel (white, hairline, 8px corners, `shadow-pop`), `kl-menu` the actions inside, `kl-tip` the chart tooltip.

- Menus hold actions on one object; destructive items go last, below an `<hr>`, with `is-danger`.
- Set `aria-expanded` on the trigger, close on Esc and on outside click.
- Tooltips enhance, never gate: their values are also in labels or the table view.

Preview markup:

```html
<div style="position:relative;height:190px"><button class="kl-btn kl-btn--sm" type="button" aria-expanded="true"><svg class="kl-i"><use href="#kl-i-more"/></svg>Aktionen</button>
<div class="kl-pop" style="top:40px;left:0"><ul class="kl-menu"><li><button type="button"><svg class="kl-i"><use href="#kl-i-edit"/></svg>Einordnung schreiben</button></li><li><button type="button"><svg class="kl-i"><use href="#kl-i-image"/></svg>Bild hinzufügen</button></li><li><button type="button"><svg class="kl-i"><use href="#kl-i-copy"/></svg>Link kopieren</button></li><li><hr></li><li><button type="button" class="is-danger"><svg class="kl-i"><use href="#kl-i-trash"/></svg>Löschen</button></li></ul></div>
<div class="kl-tip is-on" style="left:320px;top:30px"><div class="kl-tip__head">Dezember 2026</div><div class="kl-tip__row"><span class="kl-tip__key" style="background:var(--viz-focus)"></span><b>145</b><span>Berichte</span></div><div class="kl-tip__row"><span class="kl-tip__key" style="background:var(--viz-context)"></span><b>133</b><span>2025</span></div></div></div>
```

## Progress

How far along something is.

- `kl-stepper`: 3px bars over the steps of a wizard (deploy an app, register); done ink, current red.
- `kl-progress`: 4px bar in red for running tasks (Wartung, imports); `is-indeterminate` when the end is unknown.
- `kl-meter`: capacity (see EventDate).
- `kl-skel`: grey placeholders in the shape of what is loading. On refresh, keep the old content instead of flashing skeletons.

Preview markup:

```html
<div class="kl-stack" style="--gap:24px"><ol class="kl-stepper"><li class="is-done">Team-Website</li><li class="is-current">Einstellungen</li><li>Listen anlegen</li><li>Fertig</li></ol>
<div class="kl-cols" style="--gap:32px"><div class="kl-stack" style="--gap:10px"><div class="kl-progress"><span style="--v:62%"></span></div><div class="kl-progress is-indeterminate"><span></span></div><div class="kl-meter"><div class="kl-meter__bar"><span style="--v:84%"></span></div><div class="kl-meter__row"><b>Uploads</b><span>84 %</span></div></div></div>
<div><div class="kl-skel kl-skel--text" style="width:60%"></div><div class="kl-skel kl-skel--text"></div><div class="kl-skel" style="height:80px;margin-top:10px"></div></div></div></div>
```

## State

What a view shows when there is nothing, while it loads, and when it fails. Every list, grid and chart needs all three.

- `kl-state`: no frame, left-aligned, a 28px title that states the situation, one sentence saying how it fills, the action that does it. `kl-state--sm` inside panes.
- `kl-loading`: spinner + what is loading; show it only after half a second.
- Errors: a `kl-notice--crit` in plain words plus the technical detail in a `kl-log` for IT.

Preview markup:

```html
<div class="kl-cols" style="--gap:40px"><div class="kl-state kl-state--sm"><h2>Noch keine Meldungen in diesem Monat.</h2><p>Der Sammel-Ablauf läuft täglich um 7 und 13 Uhr. Meldungen lassen sich auch von Hand erfassen.</p><button class="kl-btn kl-btn--primary" type="button">Meldung hinzufügen</button></div>
<div class="kl-stack"><div class="kl-loading" style="padding:8px 0"><span class="kl-spinner"></span>Meldungen werden geladen …</div><div class="kl-notice kl-notice--crit"><svg class="kl-i"><use href="#kl-i-error"/></svg><span class="kl-notice__title">Die Liste konnte nicht geladen werden.</span><span class="kl-notice__text">Bitte laden Sie die Seite neu.</span></div><pre class="kl-log">GET /_api/web/lists/getbytitle('Presseschau')/items
<span class="is-err">403 Zugriff verweigert</span></pre></div></div>
```

## Navigation

Ways to move inside an app. The current place is marked with `aria-current` or `aria-selected` and a 2px bar.

| Pattern | Use | Mark |
|---|---|---|
| `kl-nav` | the app's areas, under the masthead | red bar |
| `kl-tabs` | views inside a page or dialog | ink bar |
| `kl-sidenav` | panes of the Verwaltung | tint + red side bar |
| `kl-edition` + `kl-round` | previous / next period | arrows, disabled at the end |
| `kl-back` | one level up | names the target ("Zur Presseschau") |
| `kl-crumbs` | deep hierarchies only | — |
| `kl-pager` | "Weitere 50 anzeigen · 50 von 136" | — |

Tabs that switch panels: `data-kl-tabs` on the list, `role="tab"` + `aria-controls` on each tab; `Klar.init()` wires clicks and arrow keys.

Preview markup:

```html
<div class="kl-stack" style="--gap:22px"><nav class="kl-nav" aria-label="Bereiche"><a href="#" aria-current="page">Presse</a><a href="#">Social Media</a><a href="#">Karte</a></nav>
<div class="kl-tabs" role="tablist" style="margin:0"><button role="tab" aria-selected="true">Übersicht</button><button role="tab">Teilnehmende <span class="kl-count kl-count--quiet">16</span></button><button role="tab">Verlauf</button></div>
<div class="kl-cluster" style="--gap:32px"><a class="kl-back" href="#" style="margin:0"><svg class="kl-i"><use href="#kl-i-arrow-left"/></svg>Zur Presseschau</a><ol class="kl-crumbs" style="margin:0"><li><a href="#">Mediathek</a></li><li><a href="#">2026</a></li><li>Ehrenamtsempfang</li></ol><div class="kl-pager" style="margin:0"><button class="kl-btn" type="button">Weitere 50 anzeigen</button><span class="kl-meta">50 von 136</span></div></div></div>
```

## Icons

88 line icons on a 24px grid with a 1.8px stroke and round ends, matching the Presseschau's arrows. They take `currentColor`.

- Markup: `<svg class="kl-i"><use href="#kl-i-search"/></svg>` (klar.js injects the sprite) or `<i data-kl-icon="search"></i>`; in JavaScript `Klar.icon('search')`. Inside a shadow root use `Klar.icon()`, because sprite references do not cross shadow boundaries.
- Sizes: 20px default, `kl-i--sm` 16, `kl-i--xs` 12, `kl-i--lg` 28; buttons scale them to 16.
- Icons support a word; alone they need an `aria-label` on their button. No emoji, no filled icons.

Preview markup:

```html
<div class="kl-iconsheet" id="ic"></div><style>.kl-iconsheet{display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:2px}.kl-iconsheet div{display:grid;justify-items:center;gap:8px;padding:12px 4px;font-size:12px;color:var(--ink-3)}.kl-iconsheet .kl-i{width:24px;height:24px;color:var(--ink)}</style>
```

## VizPalette

Colour in Klar charts does one job at a time. The default is the Presseschau's: grey, with the one thing that matters in red.

| Job | Tokens | Rule |
|---|---|---|
| **Context + focus** | `viz-context`, `viz-focus` | Every bar grey, the shown month or own value red. The default for time columns. |
| **One series** | `viz-ink` | Ranked bar lists, single trend lines without a focus. |
| **Parts of one whole (≤ 3)** | `viz-mono-1…3` | Print/Radio/TV, intern/extern: shades, not hues. |
| **Different things (2–8)** | `viz-1 … viz-8` | Nachtblau, Ocker, Petrol, Pflaume, Moos, Rosé, Himmel, Siena, in this order; a ninth folds into "Sonstige". Maps and scatter plots: three at most. |
| **Magnitude** | `seq-*` red, `seqb-*` Nachtblau | Choropleths and heatmaps, 4–7 classes. |
| **Above / below** | `seqb-700 · div-mid · seq-600` | Change against a baseline. |
| **State** | `ok`, `warn` | Only when the colour means good or bad, with a word. |

Validated with the Machado colour-vision model: categorical adjacent ΔE ≥ 10.2 for colour-blind readers, ≥ 19.4 for everyone, all eight ≥ 3:1 on white; slots 1–3 also pass all pairs; the red ramp from `seq-300` passes as an ordinal scale. `viz-mono-3` is below 3:1, so grey parts always carry a legend and the table view.

Preview markup:

```html
<div id="pal"></div>
```

## ChartMonths

The Presseschau's month strip: twelve small grey bars, the shown month in red, every value above its bar. It is both a chart and the edition navigation.

```js
Klar.chart.months(el, {
  values: [14, 11, 17, 9, 12, 8, 5, 10, 15, 3, 9, 17],
  focus: 11, year: 2026, now: new Date(),   // months after "now" are shown as future
  name: 'Berichte',
  onSelect: function (m) { /* open that month */ }   // makes past months buttons
});
```
- HTML, not SVG: each month is a button with an accessible name ("Dezember 2026: 17 Berichte").
- Use it in the wide cell of `kl-stats`. For more space and axes, use ChartColumns.

Preview markup:

```html
<div style="max-width:620px"><div class="kl-stat__labrow"><span class="kl-kicker">Berichte pro Monat · 2026</span><a class="kl-more" href="#">Zum Dashboard →</a></div><div id="mm"></div></div>
```

```js
Klar.chart.months(document.getElementById('mm'),{values:[14,11,17,9,12,8,5,10,15,3,9,17],focus:11,year:2026,now:new Date(2026,11,8),name:'Berichte',onSelect:function(m){Klar.toast(Klar.fmt.monthsLong[m]+' öffnen')}});
```

## ChartColumns

Columns for one value per period or category, with axes.

```js
Klar.chart.columns(plotEl, {
  labels: Klar.fmt.months, values: [...], name: 'Berichte',
  focus: 'last',                         // index, label, 'last' or a function
  compare: {name: '2025', values: [...]}, // optional grey column beside each
  valueLabels: 'focus',                  // 'all' | 'focus' | 'none'
  unit: 'Berichte', height: 240, onSelect: function (i) {}
});
```
- With a focus and no comparison, every other column is grey (`viz-context`) and the focus is red: the Presseschau's look. With a comparison, the current year is ink and the previous year grey.
- Columns are at most 24px wide (14px with a comparison), with 2px rounded tops, on a `rule-2` baseline; gridlines `viz-grid`.
- Put it in `.kl-chart` with a `kl-chart__title` (uppercase label) and the kit adds "Als Tabelle" and the legend.

Preview markup:

```html
<div class="kl-cols" style="--gap:40px"><figure class="kl-chart"><div class="kl-chart__head"><div><h3 class="kl-chart__title">Berichte pro Monat</h3><p class="kl-chart__sub">2026, Dezember hervorgehoben</p></div></div><div class="kl-chart__plot" id="c1"></div></figure><figure class="kl-chart"><div class="kl-chart__head"><div><h3 class="kl-chart__title">2026 und 2025</h3><p class="kl-chart__sub">Vorjahr in Grau</p></div></div><div class="kl-chart__plot" id="c2"></div></figure></div>
```

```js
Klar.chart.columns(document.getElementById('c1'),{labels:Klar.fmt.months,values:[92,101,88,97,84,79,66,71,112,118,131,145],name:'Berichte',focus:'last',height:220});Klar.chart.columns(document.getElementById('c2'),{labels:Klar.fmt.months,values:[92,101,88,97,84,79,66,71,112,118,131,145],name:'2026',compare:{name:'2025',values:[81,85,90,78,74,70,58,66,95,104,120,133]},height:220});
```

## ChartLine

Lines for change over time.

- **Emphasis** (when one series has `focus: true`): the focus series is red, all others grey and named at their ends. "This year against earlier years".
- **Categories**: without a focus, two to four series take `viz-1…` and are named at their ends; more go into small multiples.
- A dashed `target` (`{name, values}` or `{name, value}`) shows a plan or goal.

```js
Klar.chart.line(plotEl, {labels: Klar.fmt.months, series: [
  {name: '2025', values: [...]}, {name: '2026', values: [...], focus: true}], height: 240});
```
- A crosshair snaps to the nearest label and lists every series; arrow keys move it.
- Never two y-axes.

Preview markup:

```html
<div class="kl-cols" style="--gap:40px"><figure class="kl-chart"><div class="kl-chart__head"><div><h3 class="kl-chart__title">Berichte pro Monat</h3><p class="kl-chart__sub">2026 gegenüber den Vorjahren</p></div></div><div class="kl-chart__plot" id="l1"></div></figure><figure class="kl-chart"><div class="kl-chart__head"><div><h3 class="kl-chart__title">Emissionen je m²</h3><p class="kl-chart__sub">kg CO₂e, Ist und Zielpfad</p></div></div><div class="kl-chart__plot" id="l2"></div></figure></div>
```

```js
Klar.chart.line(document.getElementById('l1'),{labels:Klar.fmt.months,height:220,series:[{name:'2024',values:[70,78,81,72,69,64,52,60,88,96,104,118]},{name:'2025',values:[81,85,90,78,74,70,58,66,95,104,120,133]},{name:'2026',values:[92,101,88,97,84,79,66,71,112,118,131,145],focus:true}]});Klar.chart.line(document.getElementById('l2'),{labels:['2019','2020','2021','2022','2023','2024','2025'],series:[{name:'Ist',values:[48,46.5,45,43,38.5,34.8,31.7],focus:true}],target:{name:'Zielpfad',values:[48,44.6,41.1,37.7,34.3,30.9,27.4]},area:true,height:220,format:function(v){return Klar.fmt.num(v,1)}});
```

## ChartBars

A ranked list in HTML whose 8px bar is the chart. The default for "which are the biggest"; it replaces pie and donut charts.

```js
Klar.chart.bars(el, {data: [{label: 'Berlin', value: 412}, …], focus: 'Berlin', limit: 6, sort: true});
```
- Bars are ink with a 2px rounded end; the focus is red; "Sonstige" (everything past `limit`) is grey.
- Values right-aligned, tabular; long names truncate with a tooltip.

Preview markup:

```html
<div class="kl-cols kl-cols--3" style="--gap:40px"><figure class="kl-chart"><div class="kl-chart__head"><h3 class="kl-chart__title">Nach Land</h3></div><div class="kl-chart__plot" id="b1"></div></figure><figure class="kl-chart"><div class="kl-chart__head"><h3 class="kl-chart__title">Nach Dienst</h3></div><div class="kl-chart__plot" id="b2"></div></figure><figure class="kl-chart"><div class="kl-chart__head"><h3 class="kl-chart__title">Intensität</h3></div><div class="kl-chart__plot" id="b3"></div></figure></div>
```

```js
Klar.chart.bars(document.getElementById('b1'),{name:'Berichte',data:[{label:'Berlin',value:412},{label:'Brandenburg',value:118},{label:'Bundesweit',value:87},{label:'Vorpommern',value:61}]});Klar.chart.bars(document.getElementById('b2'),{name:'Berichte',limit:5,data:[{label:'Wohnungslosenhilfe',value:151},{label:'Caritas Gesundheit',value:104},{label:'Migrationsdienst',value:88},{label:'Schuldnerberatung',value:71},{label:'Ehrenamt',value:58},{label:'Suchthilfe',value:25}]});Klar.chart.bars(document.getElementById('b3'),{name:'kg CO₂e/m²',focus:'Berlin',format:function(v){return Klar.fmt.num(v,1)},data:[{label:'Vorpommern',value:35.3},{label:'Brandenburg',value:31.8},{label:'Berlin',value:30.7}]});
```

## ChartStacked

Parts of a whole: stacked columns over time, or one segmented bar for one moment.

```js
Klar.chart.stacked(el, {labels: ['Q1','Q2','Q3','Q4'], series: [{name: 'Print und Online', values: […]}, …], total: true});
Klar.chart.segbar(el, {data: [{label: 'Print und Online', value: 1002}, …]});
```
- Up to three parts use the grey scale (`viz-mono-1…3`) automatically; four to eight use `viz-1…` (or pass `palette: 'mono' | 'color'`).
- Segments are separated by 2px white gaps; the top segment has rounded corners.
- Shares are printed inside segments wide enough to hold them; the rest go in the legend.

Preview markup:

```html
<div class="kl-cols kl-cols--2-1" style="--gap:40px"><figure class="kl-chart"><div class="kl-chart__head"><h3 class="kl-chart__title">Berichte nach Gattung</h3></div><div class="kl-chart__plot" id="s1"></div></figure><figure class="kl-chart"><div class="kl-chart__head"><h3 class="kl-chart__title">Anteil 2026</h3></div><div class="kl-chart__plot" id="s2"></div><div class="kl-chart__head" style="margin-top:24px"><h3 class="kl-chart__title">Fünf Kanäle</h3></div><div class="kl-chart__plot" id="s3"></div></figure></div>
```

```js
Klar.chart.stacked(document.getElementById('s1'),{labels:['Q1','Q2','Q3','Q4'],total:true,height:230,series:[{name:'Print und Online',values:[220,201,195,305]},{name:'Radio',values:[36,37,34,54]},{name:'TV',values:[25,22,20,35]}]});Klar.chart.segbar(document.getElementById('s2'),{data:[{label:'Print und Online',value:1002},{label:'Radio',value:171},{label:'TV',value:113}]});Klar.chart.segbar(document.getElementById('s3'),{data:[{label:'Facebook',value:41},{label:'Instagram',value:33},{label:'LinkedIn',value:12},{label:'TikTok',value:9},{label:'Newsletter',value:5}]});
```

## ChartHeat

A grid of cells on one sequential ramp: region × month, weekday × hour.

```js
Klar.chart.heat(el, {rows: […], cols: Klar.fmt.months, values: [[…]], ramp: 'red', name: 'Berichte'});
```
- Classes are round numbers ("unter 20", "20–40", …, "ab 80"), 3 to 7 of them; `ramp: 'blue'` when high values are not a warning.
- The same classes drive choropleth maps (Bistumsexplorer, Datenexplorer), so map and heatmap read alike. Empty cells are `tint`.

Preview markup:

```html
<figure class="kl-chart"><div class="kl-chart__head"><div><h3 class="kl-chart__title">Berichte nach Region und Monat</h3><p class="kl-chart__sub">2026</p></div></div><div class="kl-chart__plot" id="h"></div></figure>
```

```js
Klar.chart.heat(document.getElementById('h'),{name:'Berichte',rows:['Berlin','Brandenburg','Vorpommern','Bundesweit'],cols:Klar.fmt.months,values:[[58,64,55,60,52,49,40,44,70,74,82,93],[15,17,14,18,16,14,12,13,21,22,25,27],[7,8,6,8,7,6,5,5,9,10,12,13],[12,12,13,11,9,10,9,9,12,12,12,12]]});
```

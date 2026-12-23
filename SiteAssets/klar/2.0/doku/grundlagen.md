Klar is the design system for the apps Caritas im Erzbistum Berlin builds on SharePoint: the Presseschau, Medienresonanz, the Mediathek, registrations, list apps, maps, intranet web parts. **Its reference is the Presseschau.** Every rule here was read off that app: white ground, Inter set large and tight, the app's name with a red period, flat white pages with hairlines, grey charts with the one month that matters in red. Since 2.0 the things people pick up or open (project cards, app tiles, trays) are real objects with an edge and a shadow. Klar makes every other app look as if it came from the same desk.

**To build an app:** load `klar.css` and `klar.js`, put `class="kl"` on the app's root element, start from the nearest template (*App-Muster*), and use only the classes and tokens documented here. Every class starts with `kl-`, every value is a token.

## Principles

1. **Klar heißt klar.** One idea per view, one lead per page, one red thing per region. If a screen needs an explanation, change the screen.
2. **Type carries the page.** The app's name is the biggest thing on it; headlines are large and tight; meta lines are small and grey. Hierarchy comes from size and weight, never from colour or boxes.
3. **Flat page, real cards.** The page itself stays flat: a 2px ink rule opens it, hairlines separate rows. Only what can be picked up, moved or opened is an object: tiles, cards, trays, keys. Tables, forms, charts and running text never get a frame or a shadow.
4. **Picture before words.** An app is shown by its screenshot, a stage by its material, a property by an icon. Text is a title and one short line. If a label explains the obvious, delete it.
5. **Red is a signal.** Caritas red marks the period after the title, the primary action, the current area and the focus in a chart. Everything else is ink and grey.
6. **Fits into SharePoint.** Apps sit on white intranet pages next to Microsoft's UI. They are scoped to `.kl`, respond to their column, and never fight the page around them.
7. **Works without extras.** Apps run on SharePoint lists and plain HTML/JS. No feature depends on AI tokens, paid services or external CDNs; the font ships with the kit.
8. **Everyone can use it.** Text ≥ 4.5:1, control edges ≥ 3:1, a red 2px focus ring, state never shown by colour alone, every chart readable as a table.

## Three looks, one system

Set on the root element, `Klar.look(root, 'karton')` or `data-look="…"`. Markup and classes are the same in all three.

| Look | What it is | Use |
|---|---|---|
| **Karton** (default) | White cards with a cardboard edge on grey trays | Everything, unless there is a reason not to |
| **Klar** | Flat: hairline round the picture, text on the page | Next to dense Microsoft UI, reading pages, print |
| **Papier** | Coloured card stock with grain and cut edges on greyboard; the colour names the project (`data-k="1…7"`), the kind of paper names the stage | Boards and portals where projects must be told apart at a glance |

People may switch the look (`kl-looks`); the choice is stored per browser. An app sets its default in its config.

## The signature

- **Top line** (`kl-top`): "CARITAS BERLIN · BEREICH" on the left; Demo-Daten label, today's date and the Verwaltung link on the right; a hairline below.
- **Title** (`kl-title`): the app's name, 48–108px, weight 760, tracking −4.5%, followed by a red period: `Presseschau<span class="kl-dot">.</span>`. Once per page.
- **Edition or tools** on the right of the title, then a 2px ink rule.
- **Lage auf einen Blick** (`kl-stats`): two or three numbers and the month strip, right under the rule. Only where numbers are the point (Presseschau, dashboards). On a board or a list the first item comes first; never push the work below statistics and filters.
- **Closing**: a big link to everything (`kl-biglink`) and a footer with source and "Stand 14:14 Uhr".

## Voice and copy

German, formal *Sie*, short. Labels are nouns ("Medium"), buttons are verbs ("Meldung hinzufügen", "Ausblenden", "Verbindlich anmelden"). Titles in sentence case; uppercase only in kickers and section heads, set by CSS, never typed. Inclusive forms: neutral where possible ("Mitarbeitende"), otherwise the gender star ("Besitzer*innen"). No exclamation marks, no "Hier klicken", no emoji.

Dates follow the Presseschau: "Heute, 06:40", "Gestern, 17:05", "Samstag, 11:00" within a week, then "4. Dez."; in tables "8. Dez. 2026"; in the top line "Dienstag, 8. Dezember 2026". Numbers `1.284`, percentages `12 %` (narrow space). `Klar.fmt` produces all of these. Details in *Sprache und Texte*.

## Colour

| Token | Value | Use |
|---|---|---|
| `paper`, `surface` | #ffffff | Ground. Klar has one theme; there is no dark mode. |
| `tint` | #f4f4f4 | The grey band, form panels, notices, row hover, placeholders. |
| `ink` | #141414 | Text, icons, the 2px rules (`rule-ink`). |
| `ink-2` | #4b4b4b | Teasers, kickers, secondary text. |
| `ink-3` | #6b6b6b | Meta lines, dates, axis labels (5.3:1). |
| `rule` | #e2e2e2 | Hairlines between rows and cells. |
| `rule-2` | #cfcfcf | Outlines of buttons and filters, chart baselines. |
| `control` | #8f8f8f | Edges of inputs and checkboxes (3.2:1). |
| `red` | #CC1517 | Title period, primary button, current area, chart focus, focus ring (5.4:1). |
| `red-hover` | #a51113 | Hover on red, red text on tint. |
| `ok`, `warn`, `crit` | + `-ink`, `-tint` | Status, always with a word. |
| `stage` | #151515 | The one dark surface: behind photos in a lightbox, code blocks. |

Charts have their own tokens (`viz-*`, `seq-*`, `seqb-*`, `div-mid`); see *Datenvisualisierung*.

The Caritas red is HKS 13 in print; `#CC1517` is the screen value of the Presseschau. Logos with the flame cross are not drawn in code; the red period is the brand mark inside apps.

## Type

One family: **Inter** (variable, optical sizes), shipped with the kit as `Klar Inter` so it works on every intranet page without a CDN. `font-optical-sizing: auto` tightens large sizes; features `cv11` (single-storey a) and `ss03` (round quotes) are on. Hierarchy comes from size and weight, never from a second typeface.

| Style | Size / line / weight | Use |
|---|---|---|
| `kl-title` | 48–108 / .9 / 760 | The app's name, with the red period |
| `kl-display` | 34–68 / 1.03 / 680 | A lead without a picture |
| `kl-h1` | 30–48 / 1.06 / 680 | Lead headline |
| `kl-h2` | 28 / 1.15 / 700 | Pane and dialog titles |
| `kl-h3` | 20 / 1.25 / 620 | Article headlines (22 in text-only grids) |
| `kl-h4` | 17 / 1.35 / 600 | Row headlines, settings |
| `kl-dek` | 17 / 1.55 | Teasers in `ink-2` (15 in grids) |
| `kl-body` | 16 / 1.5 | Default |
| `kl-small` | 14 / 1.45 | Details |
| `kl-meta` | 13 / 18 | Medium in 600 `ink-2`, then "· Heute, 06:40" in `ink-3` |
| `kl-kicker` | 12 / 600 caps +8% | Top line, KPI labels, Einordnung |
| `kl-sh__title` | 13 / 650 caps +8% | Section heads |
| `kl-stat__n` | 40 / 700 tabular | KPI values |

Display sizes scale with the container (`cqi`), so a title in a narrow web part shrinks on its own. Tables, KPI values and axes use tabular figures.

## Layout and spacing

- 4px base: `space-1` 4, `space-2` 8, `space-3` 12, `space-4` 16, `space-5` 24, `space-6` 32, `space-7` 48, `space-8` 72.
- Page: `kl-page`, at most `page-max` 1360px, 32px side padding (24 below 1080, 16 below 760). Running text at most `measure` (64ch).
- Grids: `kl-grid` (three columns → two → a list), `kl-cols` with `--2-1`, `--1-2`, `--7-5`, `--3`.
- **Components respond to their container, not the window.** `.kl` is a size container named `kl`; breakpoints are 1080px and 760px. The same app works full-page, in a 2/3 section and in a 1/3 column.
- Controls are 38px (32 small), inputs 40px, round buttons 36px.

## Shape, lines, depth

- Small radii, each with one job: `radius-bar` 2 (chart bars), `radius-tag` 3 (status labels), `radius-media` 4 (pictures), `radius-control` 6 (buttons, inputs, notices), `radius-panel` 8 (form panels, dialogs, menus), `radius-round` (round buttons, counters, avatars).
- Lines: 2px `rule-ink` under the masthead and above major sections and text cards; 1px ink under table heads; `rule` hairlines everywhere else.
- `shadow-pop` for menus, tooltips and the map info card; `shadow-overlay` for dialogs, drawers and toasts. On the page only cards have depth, always through `--card-shadow` (edge plus contact shadow), `--card-lift` on hover and `--card-down` when pressed; trays are recessed with `--tray-shadow`. Never write a shadow by hand.

## Imagery

Photos of real people from our services, cropped by `object-fit: cover` in 3:2 (lead) or 16:10 (grid), 4px corners, a slow 1.03 zoom on hover. No filters, no text on faces. When a feed brings no picture, the outlet's name is set in light grey type as the picture (`kl-media--fallback`), never a stock placeholder or a broken image.

## Iconography

88 line icons (see *Icons*): 24px grid, 1.8px stroke, round caps and joins, `currentColor`. `<svg class="kl-i"><use href="#kl-i-NAME"/></svg>` or `Klar.icon('NAME')`. No emoji, no filled icons. Icon-only buttons have an `aria-label`.

## Motion

`dur-fast` 150ms for colours and borders, `dur-base` 200ms for tooltips and image zoom, `dur-slow` 320ms for dialogs, all on one `ease`. Objects answer the hand: a card lifts on hover, goes down when pressed, lands with a small settle after a drop, a key stays down when it is on. Nothing moves by itself; everything stops under `prefers-reduced-motion`.

## States

Every view that loads data has: loading (`kl-loading`, `kl-skel`), empty (`kl-state`), error (`kl-notice--crit` + `kl-log`), and the Demo-Daten label on sample data. Hover darkens outlines to ink and underlines headlines in red; focus is a 2px red outline offset by 3px; selected is ink fill (segmented) or a red bar (navigation); disabled is 50% opacity.

## How to build with Klar

1. Load the kit once per page: `klar.css` and `klar.js` from the central SiteAssets folder (see *SharePoint und Auslieferung*). 
2. Root element `<div class="kl">`, a block that takes its width from its parent. Nothing outside it is styled. For full isolation mount it in a shadow root with `Klar.shadow(host)`.
3. Start from the template closest to the job (*App-Muster*). Keep its order: top line → masthead → rule → Lage or areas → content → big link → footer.
4. Compose from documented classes. Page-specific CSS is for layout only and uses tokens (`var(--space-6)`, `var(--rule)`), never raw hex values, radii or shadows. Set the look with `Klar.look(root, name)`.
5. Charts: `Klar.chart.months | columns | line | bars | stacked | segbar | heat` inside a `.kl-chart` frame. Follow *Datenvisualisierung*.
6. Copy in German, formal Sie; dates and numbers through `Klar.fmt`.
7. Before handing over: check the empty, error and narrow (360px) states, keyboard focus, and that red appears at most once per region (the title period aside).

## Don't

Frames or shadows on anything that is not a card, tray or key · cards inside cards · the paper texture on tables, forms or charts · a second hand-made card style · progress bars on cards (use marks) · coloured left borders (the Einordnung note is the one exception) · category pills · gradients · dark page backgrounds · a second typeface · emoji as icons · two red buttons side by side · colour as the only signal · pie or donut charts · dual-axis charts · rainbow charts where grey and red would do · explanatory paragraphs where a label would do · features that need AI tokens to work.

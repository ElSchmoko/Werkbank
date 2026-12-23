# Datenvisualisierung

Klar charts look like the Presseschau's month strip: grey bars, the one that matters in red, the value written above it, nothing else. Pick the form, give colour one job, label sparingly, make every value reachable without hover.

## 1. Pick the form

| The question | Form | Klar |
|---|---|---|
| How much, and more than before? | A number, not a chart | `kl-stat__n` + `kl-stat__d` or `kl-delta` |
| A few numbers and the year at a glance | KPI strip with month strip | `kl-stats` + `Klar.chart.months` |
| How does it change over months or years? | Columns (≤ 24 periods) or a line (many points, several series) | `columns`, `line` |
| Which are the biggest? | Ranked bar list | `bars` |
| What share does each part have? | Segmented bar (one moment) or stacked columns (over time) | `segbar`, `stacked` |
| Where is it high? | Heatmap or choropleth map on one ramp | `heat`, map + `seq-*` |
| Above or below the target? | Line with a dashed target path | `line` with `target` |

Never: pie or donut charts, 3D, dual y-axes, more than seven colour classes, a chart with one bar (that is a number).

## 2. Give colour one job

1. **Context and focus** (the default): every mark `viz-context` grey, the one the chart is about `viz-focus` red: the current month, the own value, the selected district. One red mark or series per chart.
2. **One series without a focus** is `viz-ink`. A comparison year beside it is `viz-context`.
3. **Parts of one whole, up to three** (Print/Radio/TV, intern/extern): the grey scale `viz-mono-1…3`. `stacked` and `segbar` choose it by themselves.
4. **Different things, two to eight**: `viz-1` Nachtblau, `viz-2` Ocker, `viz-3` Petrol, `viz-4` Pflaume, `viz-5` Moos, `viz-6` Rosé, `viz-7` Himmel, `viz-8` Siena, in this order. Never cycled; a ninth folds into "Sonstige". Pass `slot` so a thing keeps its colour when filters remove others.
5. **Maps, scatter plots, small multiples**, where any two colours can touch: at most three categories (`viz-1…3`).
6. **Magnitude**: one hue from light to dark. `seq-*` (red) when high is a concern, `seqb-*` (Nachtblau) when it is good or neutral. 4–7 classes with round limits, stepped legend, empty areas `tint`.
7. **Diverging**: `seqb-700 … div-mid … seq-600`: grey at zero, blue below, red above.
8. **Status colours** (`ok`, `warn`) only when the colour means good or bad, and always with a word.

Validated with the Machado colour-vision model and OKLab distances: all eight categorical slots pass adjacent CVD ΔE ≥ 10.2, normal-vision ΔE ≥ 19.4 and 3:1 on white; slots 1–3 also pass all pairs; the red ramp from `seq-300` passes as an ordinal scale. `viz-context` (1.9:1) and `viz-mono-3` (1.7:1) are below 3:1 by design: grey marks are always labelled, in the legend and in the table view.

## 3. Marks

- Columns at most 24px wide (14px with a comparison), bars in lists 8px; 2px rounded data ends, square at the baseline; a `rule-2` baseline.
- Touching segments are separated by a 2px white gap.
- Lines 2px (focus 2.5px), round joins; end dots with a 2px white ring.
- Gridlines `viz-grid`, horizontal, 1px. No vertical gridlines, no chart borders, no backgrounds.
- Target and plan lines dashed `ink-2`; dashes mean "planned", never "grid".
- Area fills at 10% of the line colour.

## 4. Labels

- Label the marks the story is about: the focus column's value, line ends (up to four series), bar values in bar lists. The month strip labels every bar because it has only twelve.
- Text is `ink`, `ink-2` or `ink-3`, never the series colour; a swatch beside the text carries identity.
- Axis ticks are round numbers in 12px `ink-3`; from 10.000 on, compact ("12,9 Tsd."). German formatting throughout (`Klar.fmt`).
- Two or more series need a legend unless every line is named at its end.
- Every chart sits in a `.kl-chart` frame: `__title` (uppercase, what), `__sub` (unit and period), `__foot` ("Quelle: Liste Medienresonanz · Stand 14:14 Uhr").

## 5. Interaction and access

- Hover and keyboard focus show a tooltip (`kl-tip`): period first, then value in bold and the series name. Lines get a crosshair that snaps to the nearest label and lists all series; arrow keys move it.
- Tooltips never gate information: **Als Tabelle** (added by the kit to every `.kl-chart`) shows each value as a `kl-table`.
- Filters sit in one row above everything they scope; all charts on the page redraw for the same selection.
- Charts can be the navigation: in the Presseschau a click on a month opens that edition (`onSelect`).
- While new data loads, keep the old chart at reduced opacity rather than flashing an empty frame.

## 6. Maps

Maps (Bistumsexplorer, Datenexplorer) follow the same rules: white land on a barely grey ground, `rule-2` borders, the Erzbistum raised by a soft shadow, `seq-*` classes for values, red dots with a white ring for places, the selected place in ink. Legend bottom left on a white panel, round `kl-round` zoom buttons top right, the selected place's details in a white `kl-box` card with `shadow-pop`.

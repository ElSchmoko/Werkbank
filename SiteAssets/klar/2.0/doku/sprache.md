# Sprache und Texte

Klar apps speak like the Presseschau: plain German, formal *Sie*, as few words as possible. The page explains itself; text labels, it does not instruct.

## Rules

- **Labels are nouns, buttons are verbs.** "Medium", "Mediengattung" · "Meldung hinzufügen", "Ausblenden", "Alles einrichten", "Verbindlich anmelden". Never "OK", "Absenden", "Hier klicken".
- **Say what happened, not how the system feels.** "Liste angelegt." instead of "Erfolg!"; "Die Liste „Presseschau-Einstellungen“ fehlt." instead of "Fehler 404".
- **One sentence per message.** If something needs a paragraph of explanation, the screen is wrong. Panes in the Verwaltung get one `kl-intro` sentence at most.
- **Errors say what to do.** "Dieses Datum gibt es nicht." · "Bitte wählen Sie einen Dienst." Technical detail goes into a `kl-log` block for IT.
- **Inclusive.** Neutral where natural (Mitarbeitende, Teilnehmende, Ehrenamtliche); otherwise the gender star (Besitzer*innen).
- **Sentence case** for titles and buttons. Uppercase only where CSS sets it (kickers, section heads, table heads).
- **No exclamation marks, no emoji, no "Bitte beachten Sie".**
- **Confirmations name the object and the consequence.** "„Kiezfest am Richardplatz“ wird als Fehltreffer markiert und zählt nicht mehr mit." Button: "Ausblenden".
- **Empty states say how they fill.** "Noch keine Meldungen in diesem Monat. Der Sammel-Ablauf läuft täglich um 7 und 13 Uhr."
- **Headlines from outlets stay as they are.** Never rewrite a newspaper's headline; the Einordnung is where Caritas speaks.

## Formats (all from `Klar.fmt`)

| What | Format | Call |
|---|---|---|
| Meta line | Heute, 06:40 · Gestern, 17:05 · Samstag, 11:00 · 4. Dez. | `fmt.when(d)` |
| Table date | 8. Dez. 2026 | `fmt.date(d, 'short')` |
| Top line | Dienstag, 8. Dezember 2026 | `fmt.date(d, 'weekday')` |
| Date | 08.12.2026 | `fmt.date(d)` |
| Long | 8. Dezember 2026 | `fmt.date(d, 'long')` |
| Edition | Dezember 2026 | `fmt.date(d, 'month')` |
| Day | Di, 8. Dez. | `fmt.date(d, 'day')` |
| Time | 14:14 Uhr ("Stand 14:14 Uhr") | `fmt.date(d, 'time')` |
| Range | 1.–24. Dezember 2026 · 28. Nov. – 3. Dez. 2026 | `fmt.range(a, b)` |
| Number | 1.284 · 31,7 | `fmt.num(v, digits)` |
| Count | 1 Bericht · 17 Berichte | `fmt.plural(n, 'Bericht', 'Berichte')` |
| Large number | 12,9 Tsd. · 1,2 Mio. | `fmt.compact(v)` |
| Percent | 12 % | `fmt.pct(v)` |
| Change | +16 · –3 | `fmt.signed(v)` |
| Months | Jan … Dez / Januar … Dezember | `fmt.months`, `fmt.monthsLong` |

Time ranges with an en dash and no spaces: "09:00–16:00 Uhr", "13.–14. Januar". Separators in meta lines: a middle dot with spaces ("Spree-Echo · Heute, 06:40"); the medium is bold. Comparisons read "+16 ggü. November".

## Recurring words

Verwaltung (not Admin) · Einrichtung (setup) · Demo-Daten · Ausgabe (edition) · Laufender Monat · Lage auf einen Blick · Top-Meldung · Einordnung der Kommunikation · Weitere Berichte · Alle Meldungen · Fehltreffer / False Positive · Caritas-Netzwerk · Termin · Anmeldung · Dienst / Einrichtung (service, facility) · Gesellschaft (subsidiary) · Stand (as of) · Quelle (source).

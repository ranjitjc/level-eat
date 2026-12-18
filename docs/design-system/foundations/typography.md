# Typography

Fraunces for headings (`--font-serif` with `font-variation-settings: var(--font-serif-settings)`), Source Sans 3 for everything else. Use with `font: var(--text-...)`.

| Level | Phone | Tablet |
| --- | --- | --- |
| `--text-display` | order number on P-ORDER | not used |
| `--text-h1` | screen title | screen title |
| `--text-h2` | section (menu category) | order number on a card; section |
| `--text-h3` | card and dialog title | dialog title |
| `--text-body-lg` | status headline | order lines, customer name and number |
| `--text-body` | default | default |
| `--text-body-sm` | hints, meta | hints only, never anything read from a distance |
| `--text-caption` | badges | not used (use the large badge) |

- One `h1` per screen; heading levels follow structure, not size.
- Prices, totals, quantities, order numbers, phone numbers and times: `font-variant-numeric: tabular-nums`.
- Sentence case. No all caps.
- Fonts are served by the apps themselves (ADR 0001). Never use Roast's Google Fonts `@import`. See [code](assets-and-code.md).

# Badge (`rs-badge`)

**For** a one or two word status. **Not for** actions or sentences (use Alert).

**Anatomy:** pill, word. **Sizes:** default (`--badge-height`, `--text-caption`, phone); `lg` (new, `--badge-height-lg`, `--text-label`, tablet).

**Tones, fixed mapping** (use the same on both apps):

| Word | Tone |
| --- | --- |
| Received | `info` |
| In progress | `warning` |
| Ready | `success` |
| Picked up | `neutral` |
| Cancelled | `danger` |
| Sold out | `neutral` |
| New | `gold` |

**States:** none. **Tokens:** `-soft` fill with matching text; `neutral` is `--surface-sunken`/`--ink`; `gold` is `--gold-soft`/`--ink`; `--radius-pill`; `--space-3` sides.

**Accessibility:** plain text, not focusable, not a live region. Put it next to the thing it describes in reading order.

**Do** always show the word. **Don't** use colour or a dot alone.

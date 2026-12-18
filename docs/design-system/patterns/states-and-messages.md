# Loading, empty, error, offline and announcements

| State | Build it with |
| --- | --- |
| Loading | the loading text, `--ink-muted`, centred, `--space-8` around. No spinner or skeleton |
| Empty | the message in `--text-h3`, centred, one secondary Button if there is an action |
| Load error | `danger` Alert with "Try again" as its action |
| Reconnecting | `info` banner Alert |
| Offline | `warning` banner Alert; sending buttons unavailable |
| Success notice | `success` inline Alert |
| Stale or not confirmed | `warning` Alert |
| Not found / gone | `info` Alert with a Button back |

**Live region:** each app has one visually hidden `role="status" aria-live="polite"` element, present from load. Every "announced" string in the copy decks is written to it (including `w.con.back`), without moving focus. Don't also give the visible Alert `role="status"`. `p.order.ready` uses the same region, plus a `success` Alert with its title in `--text-h3`.

**Focus moves** only where the UX says: give the target `tabindex="-1"` if needed and focus it. On a screen change, focus the `h1`.

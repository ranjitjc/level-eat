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

**Live region:** each app has one visually hidden `role="status" aria-live="polite"` element, present from load. Every "announced" string in the copy decks is written to it (including `w.con.back`), without moving focus. While a modal dialog is open, that element is inert, so messages go to the dialog's own region instead ([Dialog](../components/dialog.md), "Live region"); only one of the two ever holds text. Don't also give the visible Alert `role="status"`. A `danger` Alert already speaks through `role="alert"` ([Alert](../components/alert.md)), so don't write the same words to the region too. `p.order.ready` uses the same region, plus a `success` Alert with its title in `--text-h3`.

**Focus moves** only where the UX says: give the target `tabindex="-1"` if needed and focus it. On a screen change, focus the `h1`.

# Dialog (`le-dialog`)

New (step 6; Roast has no modal). **For** confirming a tablet action that can't be undone (Picked up, Cancel). **Not for** notices (Alert) or reversible actions (Sold out).

**Anatomy:** scrim, panel, title, body, optional content (ChoiceGroup), inline Alert, two Buttons.

**Buttons:** confirm = `primary lg`; keep/dismiss = `secondary lg`. Dismiss first in reading order, confirm last (right).

**States:** open; saving (both unavailable, confirm busy); failed (danger or warning Alert, stays open, choice kept); offline (confirm unavailable with reason, dismiss works). If the order changed elsewhere it closes and the queue shows the notice.

**Staying open while saving.** `preventDefault()` on `cancel` is not enough: Chromium closes a modal on a second Escape anyway, and Android Back is likely to do the same. The component takes a `saving` boolean and does all of this:
1. `keydown` Escape on the dialog while saving: `preventDefault()`.
2. `cancel`: always `preventDefault()`; call `onDismiss` only when not saving.
3. `close` (the guarantee; 1 and 2 can be bypassed): if the element is no longer connected, or is open again, do nothing (the app removed it, or re-ran the effect). Otherwise the browser closed it on its own: if saving, call `showModal()` again and focus the confirm button; if not saving, call `onDismiss` so the app's state closes too.

This holds however many times Escape or Back is pressed. Once saving ends in failure, Escape, Back and the dismiss button work as usual, and the opening button opens the confirm again.

**Live region.** `showModal()` makes the rest of the page inert, including the app's live region. So the dialog renders its own as its last child (`<LiveRegion inDialog />`: the same visually hidden `role="status" aria-live="polite"` element), there and empty from the moment the dialog is. While a dialog is open, the announcer writes every message there and nothing to the app's region, including messages unrelated to the dialog (new order, connection changes). Choose the region when the message is written (after the announcer's short delay), not when `announce()` is called, so a message sent as the dialog closes goes to the app's region. Callers still just call `announce()`. See the [states pattern](../patterns/states-and-messages.md).

**Tokens:** `--scrim`, `--surface-raised`, `--radius-xl`, `--shadow-md`, `--space-5`, `--dialog-max`.

**Accessibility:** native `<dialog>` with `showModal()`, named by its title, described by its body. Focus starts on the dismiss button (or the first reason). Escape or Back dismisses, except while saving (below). Focus returns to the opening button, or to the screen title if that order has gone. If taller than the screen it scrolls inside: maximum height is the visible viewport (`dvh`) less `--space-4` top and bottom, with `overflow: auto`, so both Buttons can be reached at 200% text and zoom.

**Content:** title is the question with the order number; buttons name the outcome ("Yes, picked up", never "OK").

**Do** allow one at a time. **Don't** dismiss on a scrim tap.

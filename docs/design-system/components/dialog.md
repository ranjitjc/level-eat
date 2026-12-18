# Dialog (`le-dialog`)

New (step 6; Roast has no modal). **For** confirming a tablet action that can't be undone (Picked up, Cancel). **Not for** notices (Alert) or reversible actions (Sold out).

**Anatomy:** scrim, panel, title, body, optional content (ChoiceGroup), inline Alert, two Buttons.

**Buttons:** confirm = `primary lg`; keep/dismiss = `secondary lg`. Dismiss first in reading order, confirm last (right).

**States:** open; saving (both unavailable, confirm busy); failed (danger or warning Alert, stays open, choice kept); offline (confirm unavailable with reason, dismiss works). If the order changed elsewhere it closes and the queue shows the notice.

**Tokens:** `--scrim`, `--surface-raised`, `--radius-xl`, `--shadow-md`, `--space-5`, `--dialog-max`.

**Accessibility:** native `<dialog>` with `showModal()`, named by its title, described by its body. Focus starts on the dismiss button (or the first reason). Escape dismisses. Focus returns to the opening button, or to the screen title if that order has gone. If taller than the screen it scrolls inside: maximum height is the visible viewport (`dvh`) less `--space-4` top and bottom, with `overflow: auto`, so both Buttons can be reached at 200% text and zoom.

**Content:** title is the question with the order number; buttons name the outcome ("Yes, picked up", never "OK").

**Do** allow one at a time. **Don't** dismiss on a scrim tap.

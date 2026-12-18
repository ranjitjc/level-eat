# Button (`rs-btn`)

**For** actions. **Not for** navigation between rows of data (use a List link row) or choosing an option (ChoiceGroup).

**Anatomy:** optional icon, label.

**Variants** (`rs-btn--...`):
- `primary`: roast fill, gold keyline. One per screen or dialog. On the tablet queue each order card is its own unit and may have one (its next step).
- `secondary` (default): everything else.
- `quiet`: low emphasis (Back, Remove, Cancel order, Sign out). Its label is `--ink`.

There is no danger variant: destructive actions are confirmed in a Dialog, and the words carry the meaning.

**Sizes:** `md` (`--control-height`, `--text-button`); `lg` (new, `--control-height-lg`, `--text-button-lg`) for tablet order actions and the phone bottom action. Roast's `sm` (36px) is **not offered**. `block` (new): full width.

**States**
- Default, hover, pressed: as Roast.
- Focus: standard ring.
- Unavailable: use `aria-disabled="true"` (stays focusable, ignores activation), styled as Roast's disabled: `--surface-sunken` fill, `--line` border, `--ink-muted` text, no shadow. A reason must be visible ([pattern](../patterns/disabled-with-reason.md)).
- Busy: `aria-disabled="true"` and `aria-busy="true"`, same look, label changes to the saving text from the copy deck. No spinner. A second tap does nothing.

**Tokens:** `--roast`, `--roast-hover`, `--on-roast`, `--gold`, `--surface-raised`, `--surface-sunken`, `--gold-soft`, `--ink`, `--line-strong`, `--radius-md`, `--space-4`.

**Accessibility:** native `<button>`; `type="submit"` in forms. Where the visible label repeats ("Change", "Remove", "Mark sold out"), the accessible name starts with the visible text and adds the item name (WCAG 2.5.3). Space and Enter activate.

**Content:** verb first, from the copy deck, one line where it fits; wrap rather than truncate.

**Do** keep the label and position stable through busy. **Don't** hide an unavailable button, or put two primaries side by side.

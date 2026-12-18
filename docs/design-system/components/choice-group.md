# ChoiceGroup (`le-choice`)

New (ladder step 6). Roast List's `listbox` can't do multiple choice, limits or per-option disabling; native radios and checkboxes can.

**For** choosing one (bread, cancel reason) or several (ingredients). **Not for** actions (Button).

**Anatomy:** `fieldset`; `legend` (group name); hint; option rows: native control, name, optional price or Sold out Badge; error.

**Variants:** `single` (radios), `multiple` (checkboxes).

**States (option):** default; hover (`--surface-sunken`); focus (ring on the row); selected (`--selected` fill, checked control in `--gold-ink`, semibold name); unavailable (`disabled`, name `--ink-muted`, with a reason: Sold out Badge, or the group-full hint).
**States (group):** error (`--danger` icon and text above the options, focus moves to the first option).

**Tokens:** `--surface-raised`, `--selected`, `--line`, `--line-strong`, `--gold-ink` (`accent-color`), `--radius-md`, `--control-height`, `--space-3`.

**Accessibility:** the whole row is the `<label>` (target); `aria-describedby` links hint and error to the fieldset. Arrow keys move within radios; Space toggles checkboxes. Nothing preselected unless the flow says so. A full group disables only the unchosen options.

**Content:** hint from `p.item.hint.*`, always visible.

**Do** keep options in place when one sells out. **Don't** use custom-drawn controls without a native input.

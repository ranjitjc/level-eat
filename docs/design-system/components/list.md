# List (`rs-list`)

**For** rows of like things. **Not for** choosing options (ChoiceGroup) or tablet orders (Card). Roast's selectable `listbox` mode is not used in Phase 1.

**Anatomy:** row with title, meta, trailing (price or Badge), optional actions.

**Variants**
- `link` (new): the whole row is one link or button, one destination. Menu items, order banners on the menu. Nothing else interactive inside.
- `actions`: a static row with controls (cart line, sold-out row). On narrow screens the controls wrap under the text.
- `summary`: static rows, label and amount (totals, order contents). The total row is semibold.

**States:** default; hover (`--surface-sunken`, link rows only); focus ring; flagged (a `warning` Alert or line under the meta, naming the problem); sold out (Sold out Badge in trailing; the menu row still opens); gone (cart line no longer on the menu: `warning` line `p.item.gone` under the meta, no price, no QuantityStepper or "Change", only quiet "Remove").

**Tokens:** `--surface-raised`, `--line`, `--radius-lg`, `--radius-md`, `--space-3`, `--space-4`, `--ink`, `--ink-muted`.

**Accessibility:** `<ul>`/`<li>`; a link row holds an `<a>` covering the row, at least `--control-height`. Prices are text in the row, so they are part of the link's name. Totals may use `<dl>`.

**Content:** title is the item name from data; options in meta as words, comma separated.

**Do** separate rows with a `--line` hairline. **Don't** dim a sold-out row's text; the Badge says it.

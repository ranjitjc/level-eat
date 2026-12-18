# Card (`rs-card`)

**For** one self-contained object with its own actions: a tablet order. **Not for** menu items or settings rows (List).

**Anatomy:** eyebrow (badges), title, meta, body, footer (actions).

**Variants:** default; `order` (new): title `--text-h2`, body `--text-body-lg`, no max width (the grid sizes it), footer buttons `lg`, next step first and `block`, "Cancel order" quiet below it with `--space-3` between so it isn't hit by mistake.

**States:** default; busy (both buttons busy or unavailable, card unchanged). A card is not clickable.

**Tokens:** `--surface-raised`, `--line`, `--radius-lg`, `--space-5`, `--shadow-sm`, `--ink-muted`.

**Accessibility:** `<article>` named by its title; title is a heading one level below the screen title. Order lines are a `<ul>`.

**Content:** show every line and option; never truncate or collapse an order.

**Do** keep the same part order on every card. **Don't** tint the card by status (the Badge does that).

# Disabled with a reason

An unavailable action stays visible and focusable, and says why.

- Button with `aria-disabled="true"`; reason directly above or beside it, `--text-body-sm`, `--ink`, linked by `aria-describedby`.
- One reason may serve many buttons (the offline banner for all queue buttons): point each at it.
- Offer the way out next to it where UX gives one ("Back to your order").
- Busy buttons need no reason; the label says it.

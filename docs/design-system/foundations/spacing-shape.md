# Spacing, shape and depth

- Inside a control `--space-2`; between related items `--space-3`/`--space-4`; card padding and card gap `--space-5`; between sections `--space-6`; around empty and loading states `--space-8`.
- Radius: `sm` checkboxes; `md` buttons, inputs, rows; `lg` cards, alerts, lists; `xl` dialogs; `pill` badges.
- Depth: `--shadow-sm` on cards and the primary button; `--shadow-md` on dialogs. Prefer a `--line` hairline to more shadow.
- Focus, on every interactive element: `outline: var(--focus-width) solid var(--focus); outline-offset: var(--focus-offset)` on `:focus-visible`.

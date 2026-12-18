# QuantityStepper (`le-stepper`)

New, composed of two secondary `md` Buttons and a number (step 3). **For** a cart line's quantity (1 to 10).

**Anatomy:** minus Button, value (tabular), plus Button. Each button is `--control-height` square.

**States:** at 1, minus unavailable; at 10, plus unavailable and the `p.cart.max` text shows beside it. Removing is the separate Remove button.

**Accessibility:** `role="group"` named "Quantity" plus item; buttons named "Remove one {item}" and "Add one {item}"; icons `aria-hidden`; the new quantity is announced through the live region.

**Don't** use on the item screen (UX assumption UA2) or make the number typeable.

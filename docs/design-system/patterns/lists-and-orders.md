# Menu, cart and order queue

- **Menu:** `h2` per category, then a `link` List: name, price in trailing, Sold out Badge.
- **Cart:** `actions` List: name, options in meta, line total; under it QuantityStepper, quiet "Change" and "Remove". Then a `summary` List for subtotal, tax, total.
- **Cart line gone from the menu:** the `actions` row's gone state ([List](../components/list.md)), left out of totals. A `warning` Alert above the lines carries `p.cart.invalid`, and "Go to payment" is unavailable while the line is there.
- **Order queue:** grid of `order` Cards. Eyebrow: status Badge `lg`, plus New Badge until it moves. Title: order number. Meta: time. Body: first name and mobile, then lines with quantity first ("2 x ...") and options. Footer: next step `primary lg block`, then quiet "Cancel order".
- **New order below the screen:** `info` Alert, stuck under the TopBar, with a secondary Button (`t.queue.showNew`) that scrolls to it.
- **Sold out:** `h2` "Items" and "Ingredients"; `actions` Lists. Row: name, meta, Sold out Badge when off, secondary Button.

# 4. Phone states

Text is in [6](06-phone-copy.md) (`p.`) and the contract (`w.`). Every phone screen also has **reconnecting** (`w.con.reconnecting`) and **offline** (`w.con.offline`) banners (R-CON): last data stays on screen; browsing and cart edits still work; Pay and Try again are off. Status changes, sold-out flags and errors are announced without moving focus, except where "focus moves" is said.

**Busy states are announced** once, when they start, with the copy already on screen: `p.pay.placing` ("Placing your order") when Pay is sent, and `p.unsure.checking` ("Checking your order") when "Try again" is sent. A button label changing is not enough: write the string to the live region.

Back control label: P-ITEM and P-CART use `p.act.backToMenu`; P-PAY uses `p.act.backToOrder`. P-ITEM in edit mode returns to the cart, so it uses `p.act.backToOrder`. P-UNSURE uses `p.act.backToMenu` (see P-UNSURE).

Group names placed inside a sentence (`{group}`) are written in lower case ("no bread left", "from toppings").

## P-MENU (menu)

| State | Trigger | User sees | Copy | Action |
| --- | --- | --- | --- | --- |
| First load | app opens | wordmark, loading message | `p.menu.loading` | wait |
| Loaded | data in | categories, items, prices | `p.menu.title` | open item |
| Empty | menu has no items | message | `p.menu.empty` | `p.act.retry` |
| Load error | server failure or timeout | message | `p.menu.error` | `p.act.retry` |
| Offline first load | no network, nothing loaded | message | `p.menu.offline` | `p.act.retry` |
| Refreshing | reconnect | keeps menu; banner until current | `w.con.reconnecting` | browse |
| Item sold out | R-AVAIL-3 | item listed with mark, cannot be added | `w.soldout` | open to look |
| Just added | back from P-ITEM | confirmation | `p.menu.added` | keep browsing |
| Cart has items | cart not empty | button to the cart | `p.menu.viewOrder` | open P-CART |
| Cart empty | nothing added | no cart button | none | open item |
| Open order | stored order | banner per order | `p.menu.orderBanner` | open P-ORDER |
| Placing | attempt in flight | banner | `p.pay.placing` | wait; add is off |
| Unresolved attempt | R-ATT | banner with a button; adding off; no "View order" button, even if the cart has lines | `p.menu.unsureBanner`, `p.menu.unsureButton` | "Check your order" opens P-UNSURE |

## P-ITEM (build an item; also edit a line)

| State | Trigger | User sees | Copy | Action |
| --- | --- | --- | --- | --- |
| Loading | opened before menu is in | loading message | `p.menu.loading` | back |
| Not found | item no longer in menu | message | `p.item.gone` | `p.act.backToMenu` |
| Default | opened | name, groups with rule hints; nothing preselected. One price only: the current price, on the add button (on the save button in edit mode), with no second price under the name | `p.item.hint.*`, `p.item.add` | choose |
| Price update | option tapped | new price on the button | `p.item.add` | |
| Bread swap | second bread tapped | only the new one selected | none | |
| Group full | max reached | other options in group off | `p.item.full` | unselect one |
| Missing choice | add tapped below a minimum | error on the group, focus moves there | `p.item.err.bread` / `p.item.err.min` | choose |
| Ingredient sold out | already sold out | option off and marked | `w.soldout` | choose another |
| Sells out while open | live change | option unselected, notice, price updates | `p.item.removed` | choose another |
| Whole item sold out | R-AVAIL-3 | notice; add off | `p.item.soldout` | `p.act.backToMenu` |
| No bread left | every bread sold out | notice; add off | `p.item.noBread` | `p.act.backToMenu` |
| Edit mode | from P-CART "Change" | current choices selected | `p.item.save` | save or back |
| Quantity limit | identical line already at 10 | stays at 10, notice | `p.cart.max` | |
| Attempt unresolved | R-ATT-2 | add off with reason, and a button | `p.menu.unsureBanner`, `p.menu.unsureButton` | "Check your order" opens P-UNSURE; or back |
| Success | added or saved | return to menu or cart | `p.menu.added` | |

## P-CART (your order)

| State | Trigger | User sees | Copy | Action |
| --- | --- | --- | --- | --- |
| Empty | nothing added, or last line removed | message | `p.cart.empty` | `p.act.browse` |
| Restoring | reload, menu not yet in | loading message; pay off | `p.cart.loading` | wait |
| Load error | menu cannot load | message; lines not priced | `p.menu.error` | `p.act.retry` |
| Filled | lines exist | lines with options, quantity, line totals; subtotal, tax, total; no tip | `p.cart.*` | change, quantity, remove, go to payment |
| Quantity at 10 or 1 | limit | more or less button off | `p.cart.max` at 10 | |
| Line flagged, ingredient | R-AVAIL-4 | line names it | `p.cart.flag.ingredient` | Change or Remove |
| Line flagged, item | item sold out | line says so | `p.cart.flag.item` | Remove |
| Blocked | any flag | "Go to payment" off with reason | `p.cart.blocked` | fix lines |
| Flag clears | back on menu | flag gone, pay on | none | |
| Rejected at payment | `sold_out` reply | flags plus notice, focus moves to it | `p.cart.rejected` | fix lines |
| Order doesn't match the menu | `invalid_field` reply with `field: "cart"` | menu reloads; cart kept, with a notice, focus moves to it. The notice stays until a line is removed or the cart is left | `p.cart.invalid` | Remove, then add again from the menu |
| Line no longer on the menu | after that reload, a line's item or option is not in the menu | that line reads as gone, with no price and left out of totals; "Go to payment" off while it is there; the notice stays | `p.item.gone`, `p.cart.invalid` | Remove |

**Focus after "Remove".** Focus never drops to the page. No new copy: what receives focus is read out.

| Removed line | Focus goes to |
| --- | --- |
| Has a line after it | the name of the next line (now in its place) |
| Was at the bottom, others remain | the name of the line above |
| Was the only line | "Browse the menu" (`p.act.browse`) in the empty state |

The line name takes focus by script only (not an extra Tab stop); Tab then reaches that line's controls. Focus does not go to the next "Remove", so a second press cannot remove another item. This applies to every line, including flagged and gone lines.

## P-PAY (payment)

| State | Trigger | User sees | Copy | Action |
| --- | --- | --- | --- | --- |
| Default | from cart | total, pickup line, fields, privacy and test notes; no wallet buttons | `p.pay.*` | fill in |
| Field errors | Pay tapped with invalid fields | message at each field; focus moves to first | `w.err.*` | fix |
| Flag appears | live change | Pay off, link to cart | `p.cart.blocked` | `p.act.backToOrder` |
| Total changes before Pay | live price change | new total on button and a notice | `p.pay.totalChanged` | Pay |
| Offline or reconnecting | R-CON | Pay off with reason | `p.pay.offline` | wait |
| Placing | request sent | button locked; fields locked | `p.pay.placing` | wait up to 10 s |
| Declined | reply | message above Pay, focus moves; card fields empty, rest kept | `p.pay.declined` | another card |
| Price changed | reply | old and new total | `p.pay.priceChanged` | `p.pay.button` with new total |
| Closed | `store_closed` reply | message; cart kept | `p.pay.closed` | `p.act.backToMenu` |
| Server rejects a field | `invalid_field` (any `field` but `cart`) | as field errors | `w.err.*` | fix |
| Server rejects the order's contents | `invalid_field` with `field: "cart"` | goes to P-CART | `p.cart.invalid` | see P-CART |
| No clear reply | R-ATT | goes to P-UNSURE | | |
| Success | accepted | goes to P-ORDER | | |

## P-UNSURE (order not confirmed)

**Browse control.** A "Back to menu" control (`p.act.backToMenu`), in the same place as the other screens' back control, is on in every state below except Resolved and Discarded, including offline and checking. It opens P-MENU in its "Unresolved attempt" state, and "Check your order" there returns here. The device's Back does the same. It does not cancel or end the attempt; while checking, the retry carries on, the menu shows the "Placing" state and the result opens the matching screen. Card details already typed stay in memory (R-CARDMEM). Until the attempt ends, any route to P-CART or P-PAY opens P-UNSURE instead. "Try again" is still the only order action (R-ATT-2).

| State | Trigger | User sees | Copy | Action |
| --- | --- | --- | --- | --- |
| Unknown, same visit | 10 s, drop or server error | what happened, total, items | `p.unsure.title`, `p.unsure.body` | `p.act.retry` |
| Unknown, after reload | reopened | same, plus card fields only | `p.unsure.card` | fill in, retry |
| Card field errors | retry with invalid fields | field messages, nothing sent | `w.err.*` | fix |
| Offline | no connection | retry off with reason | `p.unsure.offline` | wait |
| Checking | retry sent | button locked | `p.unsure.checking` | wait |
| Still unknown | retry gets no clear reply | back to unknown with note | `p.unsure.still` | retry, or ask at counter |
| Resolved | any clear reply | P-ORDER, P-PAY or P-CART with that outcome. Price changed, closed, sold out, declined and invalid field (including `cart`) all start a normal new attempt. `attempt_expired` does not: see Discarded | | |
| Discarded | 24 h (R-ATT-5), or an `attempt_expired` reply | notice, cart empty | `p.unsure.expired` | `p.act.newOrder` |

## P-ORDER (order status)

Always shows: order number, status, headline, progress (Received, In progress, Ready, Picked up), items, total, `p.order.keep`, "Back to menu". No cancel button.

| State | Trigger | User sees | Copy | Action |
| --- | --- | --- | --- | --- |
| Loading | opened from banner or reload | loading message | `p.order.loading` | wait |
| Load error | server failure | message | `p.order.error` | `p.act.retry` |
| Offline, nothing loaded | no network | message | `p.order.offline` | `p.act.retry` |
| Offline or reconnecting, loaded | R-CON | last status with banner | `w.con.*` | wait |
| Received | new | number, headline | `p.order.received` | |
| In progress | tablet | headline | `p.order.inProgress` | |
| Ready | tablet | headline, prominent announcement | `p.order.ready` | go to counter |
| Picked up | tablet | final state; order forgotten on leaving | `p.order.pickedUp` | `p.act.newOrder` |
| Cancelled | tablet | reason and payment line; no progress | `p.order.cancelled`, `w.reason.*`, `p.order.noCharge` | `p.act.newOrder` |
| Not found | token unknown or purged | message; banner removed | `p.order.gone` | `p.act.backToMenu` |

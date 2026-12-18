# 6. Phone copy deck

Shared keys (`w.`) are in `../contract/03-wording.md`. Menu, item and option names and prices come from seed data.

| Key | Text | Notes |
| --- | --- | --- |
| `p.act.retry` | Try again | |
| `p.act.backToMenu` | Back to menu | |
| `p.act.browse` | Browse the menu | |
| `p.act.backToOrder` | Back to your order | |
| `p.act.newOrder` | Start a new order | |
| `p.menu.title` | Menu | |
| `p.menu.loading` | Loading the menu | |
| `p.menu.empty` | The menu isn't ready yet. Try again in a moment. | |
| `p.menu.error` | We couldn't load the menu. | |
| `p.menu.offline` | You're offline. Connect to see the menu. | |
| `p.menu.added` | {item} added to your order. | announced |
| `p.menu.viewOrder` | View your order ({count}) · {subtotal} | |
| `p.menu.orderBanner` | Order {number}: {status} | |
| `p.menu.unsureBanner` | Your last order isn't confirmed yet. Check it before you order again. | |
| `p.menu.unsureButton` | Check your order | opens P-UNSURE; on P-MENU and P-ITEM |
| `p.item.hint.one` | Choose 1 | |
| `p.item.hint.upTo` | Optional, up to {max} | min 0 |
| `p.item.hint.range` | Choose {min} to {max} | |
| `p.item.hint.exact` | Choose {min} | min = max, above 1 |
| `p.item.add` | Add to order · {price} | |
| `p.item.save` | Save changes · {price} | edit mode |
| `p.item.full` | You've chosen {max}. Remove one to choose another. | |
| `p.item.err.bread` | Choose a bread. | |
| `p.item.err.min` | Choose at least {min} from {group}. | `{group}` in lower case: "from toppings" |
| `p.item.removed` | {ingredient} just sold out, so we took it off. | announced |
| `p.item.soldout` | {item} is sold out. | |
| `p.item.noBread` | We're out of bread for this one, so it can't be ordered right now. | |
| `p.item.gone` | That item isn't on the menu. | |
| `p.cart.title` | Your order | |
| `p.cart.loading` | Loading your order | |
| `p.cart.empty` | Your order is empty. | |
| `p.cart.change` | Change | label includes item name |
| `p.cart.remove` | Remove | label includes item name; no confirm |
| `p.cart.qty` | Quantity | with "Add one {item}" and "Remove one {item}" |
| `p.cart.qty.more` | Add one {item} | |
| `p.cart.qty.less` | Remove one {item} | |
| `p.cart.max` | 10 is the most you can order of one item. | |
| `p.cart.subtotal` | Subtotal | |
| `p.cart.tax` | Sales tax (8.875%) | |
| `p.cart.total` | Total | |
| `p.cart.flag.ingredient` | Sold out: {names}. Change or remove this item. | |
| `p.cart.flag.item` | {item} is sold out. Remove it to continue. | |
| `p.cart.blocked` | Fix the sold-out items to continue. | |
| `p.cart.rejected` | Something sold out before we got your order: {names}. You haven't been charged. | |
| `p.cart.pay` | Go to payment | |
| `p.cart.invalid` | We couldn't place your order because something in it doesn't match our menu. You haven't been charged. Remove your items and add them again. | `invalid_field` with `cart` |
| `p.pay.title` | Payment | |
| `p.pay.pickup` | Pickup at the counter, as soon as it's ready. | |
| `p.pay.name` | First name | |
| `p.pay.phone` | Mobile number | hint `p.pay.privacy` |
| `p.pay.privacy` | The store uses your number for this order only. We delete it within 90 days. | [UXQ3] |
| `p.pay.card` | Card number | |
| `p.pay.expiry` | Expiry date (MM/YY) | |
| `p.pay.cvc` | Security code | hint: "3 digits on the back of your card" |
| `p.pay.cvc.hint` | 3 digits on the back of your card | |
| `p.pay.test` | Test checkout. No money is taken. Don't enter a real card. | [UXQ2] |
| `p.pay.button` | Pay {total} | |
| `p.pay.placing` | Placing your order | |
| `p.pay.offline` | You can pay once you're connected. | |
| `p.pay.declined` | Your card was declined. You haven't been charged. Try another card. | |
| `p.pay.totalChanged` | Your total changed to {total}. | |
| `p.pay.priceChanged` | Prices changed. Your total was {old} and is now {new}. You haven't been charged. | |
| `p.pay.closed` | The store isn't taking orders right now. You haven't been charged. | round 2 adds next opening time |
| `p.unsure.title` | Your order isn't confirmed yet | |
| `p.unsure.body` | We didn't hear back from the store. Tap Try again. If your order went through, we'll show it. If it didn't, we'll place it then. You won't be charged twice. | |
| `p.unsure.card` | Enter your card again to try again. We don't save card details. | |
| `p.unsure.checking` | Checking your order | |
| `p.unsure.still` | Still no answer. Try again shortly, or ask at the counter. | |
| `p.unsure.offline` | You're offline. Try again once you're connected. | |
| `p.unsure.expired` | We couldn't confirm your order from {date and time}. Check with the store before you order again. | |
| `p.order.title` | Order {number} | |
| `p.order.loading` | Loading your order | |
| `p.order.error` | We couldn't load your order. | |
| `p.order.offline` | You're offline. Connect to see your order. | |
| `p.order.received` | We've got your order. | |
| `p.order.inProgress` | We're making your order. | |
| `p.order.ready` | Your order is ready. Pick it up at the counter. | announced as "Order {number} is ready." |
| `p.order.announceReady` | Order {number} is ready. | |
| `p.order.pickedUp` | Picked up. Enjoy your food. | |
| `p.order.cancelled` | Your order was cancelled. | |
| `p.order.noCharge` | You won't be charged for this order. | [UXQ4] |
| `p.order.keep` | This order shows only in this browser. If you lose it, give your name at the counter. | hidden once cancelled or picked up |
| `p.order.gone` | We can't show this order any more. Ask at the counter if you need help. | |

Screen reader status changes use "Order {number}: {status}." (`p.menu.orderBanner` wording), except Ready.

## Page titles (`document.title`)

**NEW string (format only):** `p.doc.title` = "{screen} · LEVEL eat". `{screen}` is the text below; no new screen names. Set it on every screen change and when its values change. A live change to a title is not announced.

| Screen | `{screen}` | Full title, example |
| --- | --- | --- |
| P-MENU, every state | `p.menu.title` | Menu · LEVEL eat |
| P-ITEM, add or edit | the item's name | {item} · LEVEL eat |
| P-ITEM, loading or not found (no name to show) | `p.menu.title` | Menu · LEVEL eat |
| P-CART, every state | `p.cart.title` | Your order · LEVEL eat |
| P-PAY, every state | `p.pay.title` | Payment · LEVEL eat |
| P-UNSURE, every state | `p.unsure.title` | Your order isn't confirmed yet · LEVEL eat |
| P-ORDER, order loaded | `p.order.title` | Order {number} · LEVEL eat |
| P-ORDER, loading, load error, offline or not found (no number) | `p.cart.title` | Your order · LEVEL eat |

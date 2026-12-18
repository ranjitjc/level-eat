# Phase 1 ordering: which parts each demo screen uses

For UI. Not a layout. State handling is in [states and messages](../patterns/states-and-messages.md); every screen also has the reconnecting and offline banners.

| Screen | Need | Component and variant | Correct use |
| --- | --- | --- | --- |
| P-MENU | header | TopBar `phone` (wordmark) | `p.menu.title` is the `h1` |
| P-MENU | items | List `link`, Badge neutral "Sold out" | `h2` per category |
| P-MENU | order, unsure, placing banners | List `link` for order banners; Alert `warning` with action for unsure; Alert `info` for placing | the order row text is `p.menu.orderBanner`; the unsure action is `p.menu.unsureButton` |
| P-MENU | added; cart button | Alert `success`; Button `primary lg block` in action bar | no cart button while an attempt is unresolved |
| P-ITEM | back | TopBar `phone` back button | `p.act.backToMenu`; in edit mode `p.act.backToOrder` |
| P-ITEM | bread, ingredients | ChoiceGroup `single`, `multiple` | error on group; group name lower case mid-sentence |
| P-ITEM | add or save | Button `primary lg block`; unavailable with reason | the price in the label is the only item price on screen; none under the name |
| P-ITEM | sold-out notices | Alert `warning` | |
| P-ITEM | unresolved attempt | Alert `warning` with action; add unavailable with reason | `p.menu.unsureBanner`, `p.menu.unsureButton` |
| P-CART | lines | List `actions`, QuantityStepper, Button quiet | flagged line: `warning` line text; gone line: List gone state |
| P-CART | totals; pay | List `summary`; Button `primary lg block` | blocked: reason above |
| P-CART | order doesn't match the menu | Alert `warning`, `tabindex="-1"` | `p.cart.invalid`; takes focus |
| P-PAY | fields | Input (see its table) | [forms](../patterns/forms.md) |
| P-PAY | test note, privacy | Alert `info`; Input hint | |
| P-PAY | declined, price, closed | Alert `danger`; `warning` for price and closed | above Pay |
| P-PAY | pay | Button `primary lg block`, busy while placing | |
| P-UNSURE | back | TopBar `phone` back button | `p.act.backToMenu` in every state except resolved and discarded |
| P-UNSURE | explanation, order | Alert `warning`, body line only (`p.unsure.body`); List `summary` | `p.unsure.title` is the `h1` |
| P-UNSURE | card again; retry | Input; Button `primary lg block` | |
| P-ORDER | number, status | `--text-display` number, Badge (status tone) | one `h1` |
| P-ORDER | headline, progress | `--text-body-lg` (Ready: Alert `success`), ProgressSteps | hide steps when cancelled |
| P-ORDER | items, total | List `summary` | |
| P-ORDER | cancelled; back | Alert `danger` with body lines; Button `secondary` (new order: `primary`) | title `p.order.cancelled`; reason and payment line are body lines |
| T-SETUP | code and PINs | Input x3, Button `primary lg block` | centred column |
| T-SETUP | way to sign in | Button `secondary lg block`, below Save PIN | `t.act.goSignin`; in every state after the store check, unavailable only while saving |
| T-SETUP | success | Alert `success` on T-QUEUE | no success screen; sign-in name (typing only) is a body line that stays until the manager leaves the queue |
| T-SIGNIN | header | TopBar `tablet-signed-out` | `t.signin.title` is the `h1` |
| T-SIGNIN | A, tap: names | Buttons `secondary lg` in a grid | a tap is an action, not a selection |
| T-SIGNIN | B, type: name | Input "Sign-in name" with hint; Button `primary lg block` (`t.signin.next`) | centred column; Enter submits; empty error on the field |
| T-SIGNIN | PIN | PinPad; Alert `danger`/`warning` | see PinPad states |
| T-QUEUE | header | TopBar `tablet` | |
| T-QUEUE | orders | Card `order`, Badge `lg`, Button | [pattern](../patterns/lists-and-orders.md) |
| T-QUEUE | sound off; below; done, stale | Alert `warning` with Button; Alert `info` with Button (`t.queue.showNew`); Alert `success`/`warning` | |
| T-PICKUP | confirm | Dialog | |
| T-CANCEL | reason, confirm | Dialog with ChoiceGroup `single` | `t.cancel.err` on the group |
| T-SOLDOUT | lists | List `actions`, Badge `lg`, Button `secondary` | implied sold out: meta text `t.sold.implied` |
| Both | portrait tablet | rotate overlay | |

**Sign-in choice (owner, pending):** build one of A or B, never both. Until then previews label each T-SIGNIN frame A or B. The sign-in name Input applies to B only; PinPad applies to both.

Every state in the UX tables maps to the states pattern, the disabled-with-reason pattern or a component state above. No proposed additions are pending: the sign-in name Input and Alert body lines were accepted on 17 Dec 2026.

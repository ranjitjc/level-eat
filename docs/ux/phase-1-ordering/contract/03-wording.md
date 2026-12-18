# 3. Shared wording

Word for word. `{x}` is filled in by the app. Voice: short, plain, sentence case, no exclamation marks, no emoji.

## Status

| Key | Text |
| --- | --- |
| `w.status.received` | Received |
| `w.status.in_progress` | In progress |
| `w.status.ready` | Ready |
| `w.status.picked_up` | Picked up |
| `w.status.cancelled` | Cancelled |

Cancel reasons: `w.reason.<code>` and tablet labels are in [section 1](01-statuses.md).

## Availability

| Key | Text |
| --- | --- |
| `w.soldout` | Sold out |

## Field errors

| Key | Text |
| --- | --- |
| `w.err.name.empty` | Enter your first name. |
| `w.err.name.long` | Use 40 characters or fewer. |
| `w.err.phone` | Enter a US mobile number with 10 digits. |
| `w.err.card` | Enter a card number with 16 digits. |
| `w.err.expiry.format` | Enter the expiry date as MM/YY, like 08/29. |
| `w.err.expiry.past` | This card has expired. Use another card. |
| `w.err.cvc` | Enter the 3-digit security code. |

## Connection

| Key | Text |
| --- | --- |
| `w.con.reconnecting` | Reconnecting. What you see may be out of date. |
| `w.con.offline` | You're offline. What you see may be out of date. |
| `w.con.back` (announced to screen readers only) | Connected again. |

## Brand

| Key | Text |
| --- | --- |
| `w.brand.alt` (wordmark alt text) | LEVEL eat |

## Glossary

| Use | Means | Do not use in the UI |
| --- | --- | --- |
| Your order | the cart, before paying | cart, basket |
| Order {number} | a placed order | ticket |
| Sold out | unavailable | unavailable, 86'd, out of stock |
| Back on the menu | available again | enable, activate |
| Try again | resend or reload | retry, resubmit |
| Pay | place the order with a card | submit, checkout (as a button) |
| Counter | where food is collected | pickup point |

# 2. Ordering, payment, availability and connection rules

## Money

- **R-MONEY** Integer cents; shown as US dollars with two decimals (`$12.00`).
- **R-PRICE** Item price = base price + selected options (FR-MENU-05). Line total = item price x quantity.
- **R-TAX** 8.875% of the order subtotal, worked out once, rounded half up to the cent ($12.00 gives $1.07, total $13.07). No tip.

## Building and cart

- **R-GROUP** Each option group has a minimum and maximum. A build-your-own item needs exactly one bread.
- **R-QTY** 1 to 10 per line. Adding an item identical to a line (same item, same options) raises that line's quantity, to 10 at most. [UXQ5]
- **R-CART** The cart survives a reload. It is emptied when its order is accepted.

## Availability (UI word: "Sold out")

- **R-AVAIL-1** Staff switch a whole item or a single ingredient off and on. It lasts until switched back on.
- **R-AVAIL-2** A sold-out ingredient is sold out on every item that offers it.
- **R-AVAIL-3** An item is **shown** as sold out when it is switched off, or when any option group cannot reach its minimum from what is left.
- **R-AVAIL-4** A sold-out thing cannot be newly selected. A cart line that already holds one is flagged and blocks checkout (it is not removed). On the open item screen a selected ingredient that sells out is unselected, and the customer is told.
- **R-AVAIL-5** Accepted orders never change.

## Checkout fields (checked on the phone and the server)

| ID | Field | Valid when | Message key |
| --- | --- | --- | --- |
| R-NAME | First name | 1 to 40 characters after trimming | `w.err.name.empty`, `w.err.name.long` |
| R-PHONE | US mobile number | 10 digits after removing spaces, hyphens, dots, parentheses and a leading `+1` or `1` | `w.err.phone` |
| R-CARD | Card number | 16 digits after removing spaces | `w.err.card` |
| R-EXP | Expiry (MM/YY) | real month, not before the current month in New York | `w.err.expiry.format`, `w.err.expiry.past` |
| R-CVC | Security code | exactly 3 digits | `w.err.cvc` |

- **R-BLOCK** While any field is invalid, or the phone is not connected, or a cart line is flagged, nothing is sent and no attempt starts. (A retry of an unresolved attempt is not blocked by flags.)
- **R-CARDS** `4242 4242 4242 4242` succeeds. `4000 0000 0000 0002` and every other number are declined.
- **R-CARDMEM** Card details are never stored on the phone or logged. They may stay in memory only while an attempt is in flight or unresolved.

## Checkout attempt

An attempt starts when a place-order request is sent. It ends only on one of these, otherwise it is **unresolved**.

| Reply | Attempt | Phone does |
| --- | --- | --- |
| accepted | ends | clears cart, opens the order screen |
| declined | ends | stays on checkout; keeps cart, name, number; empties the card fields |
| rejected: `price_changed` | ends | shows old and new total; a new tap pays the new total |
| rejected: `sold_out` (with the names) | ends | opens the cart with lines flagged |
| rejected: `store_closed` | ends | stays on checkout; cart kept |
| rejected: `invalid_field` | ends | marks the field (for `cart`, see the next row) |
| rejected: `invalid_field` with `field: "cart"` | ends | there is no field to mark: reloads the menu, opens the cart, shows `p.cart.invalid` and moves focus to it; keeps the cart |
| rejected: `attempt_expired` | ends | an order may exist: does what R-ATT-5 does, showing `p.unsure.expired` with the time the attempt started |
| anything else: no reply in 10 seconds, dropped connection, reload or close, server error | **unresolved** | "Order not confirmed" screen |

- **R-ATT-1** One attempt creates at most one order and one successful payment, however often it is sent.
- **R-ATT-2** While unresolved: the customer can browse but cannot add, change or remove anything, edit name or number, or place another order. The only action is Try again.
- **R-ATT-3** A retry of an accepted order returns that order, whatever the price, stock, hours or card sent. A retry the server never accepted is checked as new.
- **R-ATT-4** After a reload, retry asks only for card details.
- **R-ATT-6** When an attempt ends, the name and number stored for it are deleted (NFR-PRIV-05). After a decline or rejection they stay filled in on screen, in memory only.
- **R-ATT-5** After 24 hours unresolved, the phone discards the attempt (with the stored name and number), empties the cart [UXQ6], says so, and allows a new order. An `attempt_expired` reply does the same at once.

## Order on the phone and the tablet

- **R-NUM** Order number is unique per store per New York day. Shown as "Order 14".
- **R-KEEP** The phone forgets an order once it receives Picked up (the open screen stays until left), and 24 hours after a cancellation.
- **R-MASK** The tablet gets the full mobile number only before pickup or cancellation. After that, only the last 4 digits.
- **R-QUEUE** Received, In progress and Ready orders, oldest first. A Received order is marked new until it moves.
- **R-SCOPE** Staff see and change their own store only. A phone reads only orders whose token it holds. Customers never see staff identity.

## Connection (both apps)

| ID | State | When | Behaviour |
| --- | --- | --- | --- |
| R-CON-1 | connected | live | nothing shown |
| R-CON-2 | reconnecting | connection lost, device has network | banner within 5 seconds of loss; screen keeps last data; send actions off |
| R-CON-3 | offline | device reports no network | as above, offline wording |

- Nothing is queued to send later. The customer or staff member taps again.
- On return the banner goes only after the screen shows current data.
- A staff action (status, cancel, sold out) with no reply in 10 seconds is "not confirmed": say so, re-enable the button, and let the live data show the truth. [UXQ7]

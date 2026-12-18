# Functional requirements: Phase 1 ordering pilot

Source: **Brief** (`docs/briefs/phase-1-pilot.md`), **Owner** (answers and decisions of 17 Dec 2026), **ADR** (found in docs, not decided by the owner), **QA** (added to close `docs/qa/phase-1-ordering/reviews/2026-12-17-requirements.md`), **Proposed** (Requirements' recommendation).

Status: **decided** means the owner has decided it (Q5, Q9, Q11, 17 Dec 2026). **Gate 1 approval covers every row marked proposed.** **[Qn]** marks a product choice the owner has not made, shown as "Proposed, confirm at gate 1"; **[An]** marks an assumption. Both are listed in `README.md`.

**(demo)** in the Priority column means the row is on the demo path: build it first (see `README.md`, "Demo path").

"Crew" means any signed-in staff member, including the manager. "Attempt" means a checkout attempt (FR-CHK-16).

## Menu

| ID | Requirement | Source | Priority | Status |
| --- | --- | --- | --- | --- |
| FR-MENU-01 | The phone app lists the menu by category, showing each item's name and price. | Brief | must (demo) | proposed |
| FR-MENU-02 | Categories, menu items, ingredients, options and prices are held in menu item and ingredient tables loaded from seed data. | Brief, Owner | must (demo) | proposed |
| FR-MENU-03 | A build-your-own item offers option groups, each with a minimum and maximum number of selections that the app and server enforce. | Brief, Proposed | must (demo) | proposed |
| FR-MENU-04 | Every build-your-own item requires exactly one bread choice. **[A2]** | Owner, Proposed | must (demo) | proposed |
| FR-MENU-05 | The item price shown equals the base price plus the prices of the selected options, and updates on each selection. | Proposed | must (demo) | proposed |
| FR-MENU-06 | The seed data holds at least 3 categories, 6 build-your-own items, 4 breads and 20 ingredients, all marked as sample data. **[A1]** | Owner, Proposed | must (demo) | proposed |
| FR-MENU-07 | An item cannot be added to the cart until every option group's minimum is met. | Proposed | must (demo) | proposed |

## Cart

| ID | Requirement | Source | Priority | Status |
| --- | --- | --- | --- | --- |
| FR-CART-01 | A customer can put several configured items in one cart. | Brief | must (demo) | proposed |
| FR-CART-02 | A customer can change the options of a cart line. | Brief | must | proposed |
| FR-CART-03 | A customer can set a cart line's quantity from 1 to 10. **[A3]** | Proposed | must | proposed |
| FR-CART-04 | A customer can remove a cart line. | Proposed | must | proposed |
| FR-CART-05 | The cart shows subtotal, sales tax and total before payment. | Owner, Proposed | must (demo) | proposed |
| FR-CART-06 | The cart is still there after the page is reloaded on the same browser. | Proposed | should | proposed |
| FR-CART-07 | A cart line containing an unavailable item or option is flagged, naming what is unavailable, before checkout. | Owner | must | proposed |
| FR-CART-08 | Checkout cannot be submitted while any cart line is flagged, except as a retry of an unresolved attempt (FR-CHK-17, 18). | Owner, Proposed, QA | must | proposed |

## Checkout

| ID | Requirement | Source | Priority | Status |
| --- | --- | --- | --- | --- |
| FR-CHK-01 | A customer can place an order without creating or signing in to an account. | Owner | must (demo) | proposed |
| FR-CHK-02 | Checkout requires a first name of 1 to 40 characters, not counting leading and trailing spaces. | Owner, Proposed | must (demo) | proposed |
| FR-CHK-03 | Checkout requires a US mobile number: after removing spaces, hyphens, dots, parentheses and a leading `+1` or `1`, exactly 10 digits remain. The number is not verified by SMS. **[Q17]** | Owner, Proposed, QA | must (demo) | proposed |
| FR-CHK-04 | Every order is for pickup as soon as possible; no pickup time can be chosen. | Owner | must (demo) | proposed |
| FR-CHK-05 | Sales tax is 8.875% of the order subtotal, applied to every item. **[A4]** | Owner, Proposed | must (demo) | proposed |
| FR-CHK-06 | Tax is calculated once on the order subtotal, not per line, and rounded half up to the nearest cent (a $12.00 subtotal gives $1.07 tax). **[Q2]** | Proposed | must (demo) | proposed |
| FR-CHK-07 | No tip can be added. | Owner | must | proposed |
| FR-CHK-08 | If the total calculated by the server differs from the total the customer was shown, nothing is charged, no order is created and the new total is shown for confirmation. A retry under FR-CHK-17 is not checked this way. | Proposed, QA | must | proposed |
| FR-CHK-09 | The server rejects a whole order that contains an unavailable item or option, with no charge, and says which are unavailable. A retry under FR-CHK-17 is not checked this way. | Owner, ADR, QA | must (demo) | proposed |
| FR-CHK-10 | Each accepted order gets an order number that is unique for that store on the America/New_York calendar day it was placed. **[A6]** | Proposed, QA | must (demo) | proposed |
| FR-CHK-11 | After an order is accepted, the phone shows its order number, items and total. | Brief, Proposed | must (demo) | proposed |
| FR-CHK-12 | Repeating a place-order request for the same attempt (retry, double tap or reload) creates no more than one order. **[Q3]** | Proposed | must | proposed |
| FR-CHK-13 | Repeating a place-order request for the same attempt records no more than one successful payment. **[Q3]** | Proposed | must | proposed |
| FR-CHK-14 | If the reply to placing an order is lost, a retry up to 24 hours after the attempt started gives the phone that same order, and the phone then follows its status under FR-ORDER-11, 13 and 14. **[Q3]** | Proposed, QA | must | proposed |
| FR-CHK-15 | While the outcome of a place-order request is unknown, the phone says so and offers a retry; it does not report the order as placed or as failed. **[Q3]** | Proposed | must | proposed |
| FR-CHK-16 | A checkout attempt starts when the phone sends a place-order request with no attempt unresolved (a submit blocked on the phone, for example by FR-PAY-14 or NFR-REL-02, sends none and starts none), and ends when the phone receives a reply saying the order was accepted, the payment was declined or the order was rejected, or when it is discarded under FR-CHK-23. Until then it is unresolved. **[Q3]** | QA, Proposed | must | proposed |
| FR-CHK-17 | A retry for an attempt the server has already accepted returns that order and takes no new payment, whatever the current price, availability, store hours or card details sent. **[Q3]** | QA | must | proposed |
| FR-CHK-18 | A retry for an attempt the server never accepted is checked as a new order (price, availability, store hours and payment). **[Q3]** | QA | must | proposed |
| FR-CHK-19 | The outcome of a place-order request is unknown if no reply has arrived 10 seconds after it was sent, or the connection drops or the page is closed or reloaded before a reply. **[Q3]** | QA, Proposed | must | proposed |
| FR-CHK-20 | An unresolved attempt, with its cart, first name and mobile number, is still there after a reload or reopening the same browser. **[Q3]** | QA | must | proposed |
| FR-CHK-21 | While an attempt is unresolved, the phone lets the customer place no other order and change nothing in the attempt's cart, first name or mobile number; the only ways forward are to retry or the discard of FR-CHK-23. **[Q3]** | QA, Proposed | must | proposed |
| FR-CHK-22 | A retry after a reload asks the customer to enter only the card details (FR-PAY-10) again. **[Q3]** | QA | must | proposed |
| FR-CHK-23 | The phone discards an attempt still unresolved 24 hours after it started, tells the customer to check with the store, and allows a new order. **[Q3]** | Proposed, QA | must | proposed |

## Payment (mocked)

| ID | Requirement | Source | Priority | Status |
| --- | --- | --- | --- | --- |
| FR-PAY-01 | Checkout has a card payment step that charges no real money. | Brief, Owner | must (demo) | proposed |
| FR-PAY-02 | A payment with the success test card (4242 4242 4242 4242) and fields that pass FR-PAY-11 to 13 always succeeds. **[A5]** | Owner, Proposed, QA | must (demo) | proposed |
| FR-PAY-03 | A payment with the decline test card (4000 0000 0000 0002) is always declined. A retry under FR-CHK-17 makes no payment. **[A5]** | Owner, Proposed, QA | must | proposed |
| FR-PAY-04 | Any other card number is declined. A retry under FR-CHK-17 is not declined and makes no payment. **[Q18]** | Proposed, QA | must | proposed |
| FR-PAY-05 | A declined payment creates no order. | Owner, Proposed | must | proposed |
| FR-PAY-06 | After a decline the cart and entered name and number are kept, so the customer can try another card. | Proposed | must | proposed |
| FR-PAY-07 | All payments go through a `PaymentProvider` interface, so another provider can replace the mock without changing order logic. | Brief, Owner | must (demo) | proposed |
| FR-PAY-08 | No Apple Pay or Google Pay option is offered. | Owner | must | proposed |
| FR-PAY-09 | Cancelling an order marks its mock payment as voided. | Proposed | should | proposed |
| FR-PAY-10 | The payment step asks for card number, expiry date (MM/YY) and security code, and nothing else (no cardholder name or postal code). **[Q22]** | QA, Proposed | must (demo) | proposed |
| FR-PAY-11 | The card number is valid when it is 16 digits after spaces are removed. **[Q22]** | QA, Proposed | must | proposed |
| FR-PAY-12 | The expiry date is valid when it is a real month that is not earlier than the current month in America/New_York. **[Q22]** | QA, Proposed | must | proposed |
| FR-PAY-13 | The security code is valid when it is exactly 3 digits. **[Q22]** | QA, Proposed | must | proposed |
| FR-PAY-14 | While any payment field is invalid, submitting sends no payment, creates no order and identifies the invalid field. **[Q22]** | QA, Proposed | must | proposed |

## Store hours

| ID | Requirement | Source | Priority | Status |
| --- | --- | --- | --- | --- |
| FR-STORE-01 | Each store has configurable opening and closing times for each day of the week. **[A7]** | Owner | must | proposed |
| FR-STORE-02 | A holiday table holds dated entries (closed, or special hours) that override the weekly hours for that date. | Owner | must | proposed |
| FR-STORE-03 | Whether the store is open is decided by the server's clock in the America/New_York time zone, not the phone's. | Proposed | must | proposed |
| FR-STORE-04 | Orders are accepted from opening time up to, but not including, 15 minutes before closing time (closing 21:00: accepted at 20:44:59, refused at 20:45:00), and refused otherwise. A retry under FR-CHK-17 is not refused. **[Q8]** | Proposed, QA | must | proposed |
| FR-STORE-05 | While orders are not accepted, the phone still shows the menu, says ordering is closed and gives the next time it opens. | Proposed | must | proposed |
| FR-STORE-06 | Weekly hours and holidays are changed with a documented command, with no code change and no editing screen in Phase 1. | Owner (Q9) | must | decided |
| FR-STORE-07 | A day's or holiday's closing time is later than its opening time on the same date, at latest 23:59; hours that run past midnight are refused. **[Q24]** | QA, Proposed | must | proposed |

## Order status (customer)

| ID | Requirement | Source | Priority | Status |
| --- | --- | --- | --- | --- |
| FR-ORDER-01 | An order's status is one of Received, In progress, Ready, Picked up or Cancelled. | Owner | must (demo) | proposed |
| FR-ORDER-02 | A newly accepted order has the status Received. | Owner, Proposed | must (demo) | proposed |
| FR-ORDER-03 | Status moves only forward one step (Received, In progress, Ready, Picked up), except for cancellation, and no change can be undone. | Owner (Q11) | must (demo) | decided |
| FR-ORDER-04 | The phone shows the order's current status and updates it without a refresh. | Brief, Owner | must (demo) | proposed |
| FR-ORDER-05 | No SMS or push notification is sent, and neither app asks for notification permission. | Owner | must | proposed |
| FR-ORDER-06 | A customer cannot cancel an order after placing it. | Owner | must | proposed |
| FR-ORDER-07 | Crew can cancel an order that is Received, In progress or Ready. **[Q11]** | Owner, Proposed | must | proposed |
| FR-ORDER-08 | A cancellation requires a reason chosen from a fixed list: out of an ingredient, customer asked, not collected, store closing, other. **[Q11]** | Owner, Proposed | must | proposed |
| FR-ORDER-09 | The phone shows a cancelled order as Cancelled, with its reason. **[Q11]** | Proposed | must | proposed |
| FR-ORDER-10 | Each status change and cancellation records which staff member made it and when. | Proposed | should | proposed |
| FR-ORDER-11 | After a reload or reopening the same browser, the phone shows the current status of each order whose token it still holds (FR-ORDER-13, 14). | ADR, Proposed, QA | must | proposed |
| FR-ORDER-12 | If the browser's stored data is lost (cleared, private browsing, another browser or a reinstall), the phone offers no way to recover the order; the order stays unchanged in the crew's queue. **[Q4]** | ADR, Proposed | must | proposed |
| FR-ORDER-13 | Once the phone receives Picked up for an order, it deletes its stored token for that order. | ADR | should | proposed |
| FR-ORDER-14 | The phone deletes its stored token for a Cancelled order 24 hours after the cancellation, at the next time the app is open. **[Q25]** | QA, Proposed | should | proposed |

## Order queue (tablet)

| ID | Requirement | Source | Priority | Status |
| --- | --- | --- | --- | --- |
| FR-QUEUE-01 | A newly accepted order appears on the store's tablet without a refresh. | Brief | must (demo) | proposed |
| FR-QUEUE-02 | The queue lists every order that is Received, In progress or Ready, oldest first. | Brief, Proposed | must (demo) | proposed |
| FR-QUEUE-03 | Each order shows its number, time placed, status, first name, mobile number, and every line with quantity and selected options. | Brief, Proposed | must (demo) | proposed |
| FR-QUEUE-04 | A Received order is visibly marked as new until its status changes. | Proposed | should | proposed |
| FR-QUEUE-05 | The tablet plays a sound when a new order arrives, once the browser allows sound. **[Q14]** | Proposed | should | proposed |
| FR-QUEUE-06 | Crew can move an order to its next status. | Brief, Owner | must (demo) | proposed |
| FR-QUEUE-07 | Crew can view the orders Picked up or Cancelled on the current America/New_York calendar day. **[Q20]** | Proposed, QA | should | proposed |
| FR-QUEUE-08 | Before pickup or cancellation the tablet shows the customer's full mobile number. **[Q12]** | Owner, Proposed | must (demo) | proposed |
| FR-QUEUE-09 | After an order is Picked up, the data sent to any tablet holds only the last 4 digits of the mobile number. | Owner, ADR | must (demo) | proposed |
| FR-QUEUE-10 | A Cancelled order's mobile number is masked in the same way as a Picked up order's. **[Q12]** | Proposed | should | proposed |
| FR-QUEUE-11 | A status change or cancellation based on an out-of-date status is rejected, and the tablet shows the current status. | Proposed | must | proposed |
| FR-QUEUE-12 | The tablet asks for confirmation before marking an order Picked up, and changes nothing unless it is confirmed. | Owner (Q11) | must (demo) | decided |
| FR-QUEUE-13 | The tablet asks for confirmation before cancelling an order, and changes nothing unless it is confirmed. | Owner (Q11) | must | decided |

## Availability

| ID | Requirement | Source | Priority | Status |
| --- | --- | --- | --- | --- |
| FR-AVAIL-01 | Crew can mark a menu item unavailable. | Brief, Owner | must (demo) | proposed |
| FR-AVAIL-02 | Crew can mark a single option (ingredient) unavailable; this applies to every item that offers it. **[Q10]** | Owner, Proposed | must | proposed |
| FR-AVAIL-03 | Crew can turn an unavailable item or option back on. | Owner | must (demo) | proposed |
| FR-AVAIL-04 | The phone does not let a customer newly select an unavailable item or option. | Brief, Owner | must (demo) | proposed |
| FR-AVAIL-05 | An item whose option group cannot reach its minimum from available options cannot be added to the cart. | Proposed | must | proposed |
| FR-AVAIL-06 | Unavailability lasts until crew turn the item or option back on; it does not reset overnight. **[Q10]** | Proposed | must | proposed |
| FR-AVAIL-07 | Changing availability does not alter orders already accepted. | Proposed | must | proposed |

## Staff sign-in

| ID | Requirement | Source | Priority | Status |
| --- | --- | --- | --- | --- |
| FR-AUTH-01 | Staff sign in on the tablet with a staff account and its 4-digit PIN. | Owner | must (demo) | proposed |
| FR-AUTH-02 | Each staff account is assigned to one store. | Owner | must (demo) | proposed |
| FR-AUTH-03 | An account is locked after 5 consecutive wrong PINs and stays locked until unlocked under FR-AUTH-09 or FR-AUTH-10. | Owner, Proposed | must | proposed |
| FR-AUTH-04 | A successful sign-in resets the account's wrong-PIN count to zero. | Proposed | must | proposed |
| FR-AUTH-05 | The seed data creates one store and exactly one manager account for it, with no PIN. | Owner, Proposed, QA | must (demo) | proposed |
| FR-AUTH-06 | On first run the manager sets their own PIN before the account can be used. | Owner | must (demo) | proposed |
| FR-AUTH-07 | First-run PIN setup works only once and only with a one-time setup code given to the person who installs the system. **[Q7]** | Proposed | must (demo) | proposed |
| FR-AUTH-08 | Crew accounts are created from seed data with no PIN, and the manager sets each one's PIN on the tablet. **[Q7]** | Proposed | must | proposed |
| FR-AUTH-09 | The manager can unlock a crew account on the tablet by setting a new PIN for it. **[Q6]** | Proposed | must | proposed |
| FR-AUTH-10 | A locked manager account is restored by a documented command run on the server, which clears its PIN and repeats first-run setup. **[Q6]** | Proposed | must | proposed |
| FR-AUTH-11 | Staff can sign out, after which the tablet shows no orders until someone signs in. | Proposed | must | proposed |
| FR-AUTH-12 | A staff session ends 12 hours after sign-in. **[Q16]** | Proposed | should | proposed |

## Apps and brand

| ID | Requirement | Source | Priority | Status |
| --- | --- | --- | --- | --- |
| FR-APP-01 | The customer app is a web app that can be added to the home screen on iOS Safari and installed on Android Chrome. | Owner | must | proposed |
| FR-APP-02 | The crew app is a separate app laid out for a landscape iPad or Android tablet. | Owner | must (demo) | proposed |
| FR-APP-03 | Both apps have an Oat (light) theme and an Espresso (dark) theme, using the Roast design system. | Owner, Brief | must | proposed |
| FR-APP-04 | The theme follows the device's light or dark setting, with Oat when there is none, and neither app has a theme switch. **[Q19]** | Proposed | should | proposed |
| FR-APP-05 | Both apps show the PNG wordmark that matches the active theme. | Owner | must | proposed |

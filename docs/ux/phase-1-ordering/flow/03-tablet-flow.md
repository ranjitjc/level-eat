# 3. Tablet flow

Entry: the tablet app, landscape. With no staff session, no order data is shown.

```mermaid
flowchart TD
  open([Open app]) --> s{Signed in?}
  s -- no, fresh install --> S[T-SETUP]
  s -- no --> L[T-SIGNIN]
  s -- yes --> Q[T-QUEUE]
  S -->|PIN saved| Q
  S -->|Go to sign in| L
  L -->|manager with no PIN| S
  L -->|correct PIN| Q
  Q -->|Mark picked up| K[T-PICKUP confirm] --> Q
  Q -->|Cancel order| X[T-CANCEL reason and confirm] --> Q
  Q <-->|Orders / Sold out| A[T-SOLDOUT]
  Q -->|Sign out or 12 hours| L
  A -->|Sign out or 12 hours| L
```

## First run (manager)

1. Opens the app: "Set up this store".
2. Enters the one-time setup code, a 4-digit PIN, and the PIN again.
3. Taps "Save PIN". Lands on the queue, signed in. The code never works again.

Setup is needed again after a manager reset. Crew who already have a PIN tap "Go to sign in" instead.

## Sign in [UXQ1]

**Step 1 is PENDING the owner's choice:** A, taps their name; or B, types their sign-in name and taps "Next". Then, in both: 2. Enters 4 digits; the fourth signs in (no extra button). 3. Lands on the queue.

## Run an order

1. A new order appears at the end of the queue, marked "New", with a sound.
2. "Start order", then "Mark ready". One tap each.
3. At handover, "Mark picked up", then confirm. The order leaves the queue and the number is no longer shown.

## Cancel

"Cancel order" on the order, choose a reason, "Cancel this order". "Keep order" or closing changes nothing.

## Sold out and back

1. "Sold out" tab. 2. Find the item or ingredient. 3. "Mark sold out" (no confirm; it is reversible). 4. Phones update within 2 seconds. 5. "Put back on menu" undoes it.

## How it shows on the phone

| Tablet action | Phone |
| --- | --- |
| Start order / Mark ready / Mark picked up | P-ORDER status, headline and announcement change |
| Cancel | P-ORDER "Cancelled" with the reason; the menu banner says Cancelled |
| Item sold out | P-MENU "Sold out"; P-ITEM Add turns off; P-CART line flagged |
| Ingredient sold out | P-ITEM option off (unselected if chosen); P-CART lines flagged; items with no bread left show "Sold out" on P-MENU |
| Back on the menu | Marks and flags clear; an unselected ingredient stays unselected |

## Edge cases

| Case | What happens |
| --- | --- |
| Order changed on another tablet while a confirm is open | The confirm closes and says what happened |
| Same button tapped twice | Button locks while saving; a stale change is rejected (FR-QUEUE-11) |
| Session ends mid-action | Sign-in screen with `t.signin.expired`; the action is not saved |
| Offline | Data stays on screen, action buttons off (R-CON) |

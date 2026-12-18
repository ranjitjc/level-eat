# 2. Phone flow

Entry: the app's link or home-screen icon. No sign-in. It opens on the menu, or on "Order not confirmed" if an attempt is unresolved.

```mermaid
flowchart TD
  open([Open app]) --> unsure{Unresolved attempt?}
  unsure -- yes --> U[P-UNSURE]
  unsure -- no --> M[P-MENU]
  M -->|tap item| I[P-ITEM]
  I -->|Add to order| M
  M -->|View order| C[P-CART]
  M -->|tap order banner| O[P-ORDER]
  C -->|Change| I
  C -->|Go to payment| P[P-PAY]
  P -->|Pay, accepted| O
  P -->|declined, closed, invalid| P
  P -->|price changed| P
  P -->|sold out| C
  P -->|no clear reply| U
  U -->|Try again: accepted| O
  U -->|declined, price changed, closed| P
  U -->|sold out| C
  U -->|Back to menu| M
  M -->|Check your order| U
  U -->|24 hours| D[Discarded notice] --> M
  O -->|Back to menu| M
```

## Happy path (also the demo script)

1. **Menu.** Sees categories, items and prices. Taps an item.
2. **Item.** Picks one bread and ingredients; the price updates on each tap. Taps "Add to order". Returns to the menu with a short confirmation and a "View order" button with the item count and subtotal.
3. **Your order.** Sees lines, subtotal, sales tax, total. Taps "Go to payment".
4. **Payment.** Enters first name, mobile number, card number, expiry, security code. Taps "Pay $13.07". Button locks and reads "Placing your order".
5. **Order.** Sees the order number, "Received", items and total. The status moves to "In progress", "Ready", "Picked up" with no refresh.

Use made-up names and numbers in every demo and test (NFR-DATA-10).

## Branches and edge cases

| Case | What happens |
| --- | --- |
| Back from item without adding | Choices are dropped, no prompt. Back from an edit keeps the old line |
| Bread or required choice missing | Not added; the group is named and focus moves to it |
| Sold out while browsing, building or in the cart | R-AVAIL-4; live, no refresh |
| Back from payment | Name and number kept in memory until the app is closed; card fields are emptied (R-CARDMEM) |
| Double tap on Pay | One request from the button; the server also makes it one order (R-ATT-1) |
| Back or navigation while placing | Allowed; the attempt carries on and the menu shows the "placing" banner. The result opens the matching screen |
| Reload or close while placing | Reopens on P-UNSURE |
| Offline before Pay | Pay is off with a reason; no attempt starts |
| Returning customer with an open order | Menu shows a banner per order (newest first); they can order again |
| Stored data lost, private browsing, another browser | No order shown; the order stays with the crew. P-ORDER warns about this in advance (FR-ORDER-12) |
| Order link no longer known (purged) | P-ORDER "not found", with a way back to the menu |

No notification permission is asked for, and there is no cancel button.

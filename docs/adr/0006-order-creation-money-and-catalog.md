# 0006. One order-creation operation, money in cents, stable catalog IDs

- Status: Accepted (2026-12-17). Approved by the Code Reviewer (`docs/reviews/design/15-code-reviewer-adrs-gate1.md`); the FR-STORE links it asked for (m5) are added.
- Date: 2026-12-17
- Requirements: FR-MENU-02 to 07; FR-CART-05; FR-CHK-02 to 11; FR-PAY-05, 07; FR-ORDER-02; FR-AVAIL-02, 05, 07; FR-STORE-03, 04; NFR-EXT-01 to 04; NFR-L10N-02; NFR-DATA-06, 10.

## Context

Placing an order is the first demo step. Its data formats are hard to change later, and Phases 2 to 4 add payment, POS and delivery sources (brief, "Out of scope").

## Decision

1. **One operation creates orders**: `createOrder(input, source)` in `apps/api`, which does not know about HTTP. The phone's route calls it with source `phone_app`; `orders.source` records it (NFR-EXT-01, 04). Nothing else inserts orders.
2. **Inside one transaction and the store lock**, after the attempt-key lookup (ADR 0005): validate, check hours, check availability, price from the server's menu, compare `expected_total_cents` (FR-CHK-08), take payment through `PaymentProvider`, write the order, payment and events (ADR 0003). A rejection or decline writes nothing.
3. **Money is integer cents** with the currency code `USD`, in the database and on the wire, in fields ending `_cents` (NFR-EXT-03). The client never sends a price that is trusted.
4. **Tax** is a single function in `packages/shared`, used by phone and server, in integers: the rate is stored per order as parts per 100,000 (`8875`), and `tax = floor((subtotal * rate + 50000) / 100000)` (FR-CHK-05, 06). $12.00 gives $1.07.
5. **Order lines are copies**: names, option names and unit prices are written to the order's rows, so later menu or availability changes do not alter it (FR-AVAIL-07).
6. **Order number**: a counter per store per America/New_York date, taken under the store lock; unique on (`store_id`, `business_date`, `order_number`) (FR-CHK-10). It starts at 1; its display format is UX's. Dates use Node's built-in `Intl`; no date library.
7. **Menu shape**: categories, items, option groups (minimum and maximum), and options that each point to an **ingredient** with a price. Bread is a group with minimum and maximum 1. Availability is set on a **menu item** or an **ingredient**, so one switch covers every item offering it (FR-AVAIL-02). "Can this item be ordered" is one shared function (FR-AVAIL-05).
8. **Seed data carries fixed UUIDs** written in the seed files. Loading upserts by ID and never generates one, so IDs survive renames and reloads (NFR-EXT-02). Reloading does not reset availability, PINs, order counters or orders. Seed data is made up (NFR-DATA-10).

## Options considered

- **Decimal or floating-point money.** Floats round badly; decimals need care at every boundary. Cents meet NFR-EXT-03 directly.
- **IDs derived from names.** A rename would change the ID. Rejected.
- **Order lines that only reference the menu.** A price change would rewrite history. Rejected.
- **A database sequence for order numbers.** Cannot restart per store per day.

## Consequences

Easier: a second order source or payment provider plugs into one place. Harder: order rows repeat menu text; removing a seeded item needs a soft-remove flag, not a delete. Revisit for a menu editor, multiple tax rates or currencies, or a real payment provider (no network call inside the store lock).

## Security and privacy

- **Who can reach what.** Anyone may call place-order and read the menu. All prices, totals and checks are the server's. Input is checked with zod and size limited.
- **Network.** HTTPS outside localhost.
- **Secrets.** None added.
- **Personal data.** First name and mobile number on the order only (NFR-PRIV-01), purged under ADR 0003, Decision 13. No card data stored.
- **Open before hosting:** nothing limits how many mock orders one caller can place. A limit needs a requirement.

## Requirements

FR-MENU-02 to 07; FR-CART-05; FR-CHK-02 to 11; FR-PAY-05, 07; FR-ORDER-02; FR-AVAIL-02, 05, 07; FR-STORE-03, 04; NFR-EXT-01 to 04; NFR-L10N-02; NFR-DATA-06, 10.

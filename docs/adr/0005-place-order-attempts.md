# 0005. A lost place-order reply: attempt key and safe retry

- Status: Proposed (2026-12-17). Becomes Accepted when the Code Reviewer approves it (`docs/adr/README.md`). Checkout is not built before then (tracker P1-26).
- Date: 2026-12-17. Revised 2026-12-17 after `docs/reviews/design/15-code-reviewer-adrs-gate1.md` (M3, m4).
- Requirements: FR-CHK-08, 09, 12 to 23; FR-CART-08; FR-ORDER-11; NFR-REL-02; NFR-SEC-01, 02, 07, 12, 13; NFR-PRIV-05; NFR-DATA-01, 08, 09.

## Context

If the reply to placing an order is lost, the phone has no order token, and a plain retry would create a second order (`docs/reviews/design/09-code-reviewer-third-check.md`, section 6). The owner approved at Gate 1: unknown after 10 seconds, retry is the only action until a reply, give up after 24 hours, a retry never charges twice but places the order if the server never got it. The server keeps only token hashes (ADR 0003), so it cannot send the first token again.

## Decision

1. **The phone makes the attempt key**: 16 bytes from `crypto.getRandomValues`, base64url (128 bits, NFR-SEC-12; `crypto.randomUUID` has only 122 and is not used).
2. **The phone saves the attempt before sending**: `{ attempt_key, started_at, cart, first_name, mobile_number }` in `localStorage`. No card data, ever (FR-CHK-22, NFR-SEC-07). If storage fails, it is kept in memory for the session.
3. **The key travels in the POST body** of place-order, never in a URL or header that is logged (NFR-SEC-13).
4. **The server stores its SHA-256 hash** in `orders.attempt_key_hash`, unique per `store_id`. The hash goes when the order is purged.
5. **Order of checks**, all inside the store lock of the order-creation operation (ADR 0006):
   1. Check only the envelope: a well-formed key and a bounded body. Card, name and cart contents are **not** validated yet.
   2. Look the key hash up. **Found**, and the order is 24 hours old or less: reply `accepted` with that order, and stop. No price, availability, hours, card or payment check (FR-CHK-17). Found but older: reply `attempt_expired` (Decision 7).
   3. Not found: validate and check it as a new order (FR-CHK-18).
6. **Tokens.** Every `accepted` reply issues a **new** random order token and adds its hash to `order_tokens`; earlier ones stay valid. So a double tap or a repeated retry never leaves the phone holding a dead token. An order keeps at most 10 (the oldest is dropped).
7. **Only a reply that carries an outcome ends an attempt** (FR-CHK-16): a body matching the shared schema with `accepted`, `declined` or `rejected`. A timeout, a dropped connection, a 429, a 5xx or any other body leaves it unresolved. The `rejected` reasons are the contract's (`docs/ux/phase-1-ordering/contract/02-rules.md`, "Checkout attempt"):

| `reason` | Also in the reply | When |
| --- | --- | --- |
| `price_changed` | `total_cents`, the new total | The server's total differs from `expected_total_cents` (FR-CHK-08) |
| `sold_out` | `sold_out`: a list of `{ target_type, target_id, name }`, one per unavailable item or ingredient | Something in the cart is switched off or removed from the menu (FR-CHK-09) |
| `store_closed` | | The store is not taking orders |
| `invalid_field` | `field`: `first_name`, `mobile_number`, `card_number`, `expiry`, `security_code` or `cart` (the first that fails) | A value fails its rule. `cart` covers an unknown ID, a group minimum or maximum, or a quantity outside 1 to 10 |
| `attempt_expired` | | The server holds an order for this key, created more than 24 hours ago. It creates nothing, charges nothing and issues no token |

   With a well-formed envelope, every failed check gives one of these outcomes, so a bad cart cannot leave the phone stuck. `attempt_expired` means an order **may exist**: the phone treats it as the 24-hour discard (R-ATT-5) and tells the customer to check with the store. It never says the order was not placed. It is rare, because the phone discards the attempt at 24 hours itself (clock differences, or a retry right at the limit).
8. **The phone's rules** (FR-CHK-19 to 23): unknown after 10 seconds; abort the old request before retrying; while unresolved, no edit and no other order, also in another tab (check storage before sending); a retry after reload asks for card details only; on `accepted`, save the order entry (ADR 0003, Decision 12) **before** deleting the attempt; on any end, or 24 hours after `started_at`, delete the attempt with its name and number (NFR-PRIV-05). While offline, send nothing and queue nothing (NFR-REL-02).
9. **A hosted deployment refuses a purge age of 1.** The retry guarantee needs the order to outlive the 24-hour window. `APP_ENV` is `development`, `test` or `hosted`, and unset counts as `hosted`. Unless it is `development` or `test`, the API and the `purge` command refuse to run with `PURGE_AGE_DAYS` below 2 (`purge --all` is not affected). This narrows the range in ADR 0003, Decision 13, for hosted deployments only.

## Options considered

- **Return the original token.** Needs the token stored readably. Rejected.
- **Derive the token from the key with a server secret.** Stable across retries, but adds a secret, and the token is then not random as NFR-SEC-02 asks.
- **Replace the token on each retry.** Two concurrent replies could arrive in the wrong order and leave the phone with a dead one. Rejected.
- **Let the phone make the order token.** Breaks NFR-SEC-02 (server generated).
- **Match on name, number and cart.** Guesses; would swallow a real second order.
- **Record declined and rejected attempts too.** It would contradict FR-CHK-18 when a rejection reply is lost.

## Consequences

Easier: one rule covers retry, double tap and reload; no new secret or service.

Harder and risks:

- Holding the key is as good as holding the token for 24 hours. Treat it as a secret.
- A very late first request, arriving after a retry has already been answered `declined` or `rejected`, could still create an order the phone does not know about. Aborting the old request makes this unlikely, not impossible. **Revisit before real payments (Phase 2).**
- The mock payment runs inside the database transaction. A real provider must not: Phase 2 needs a stored attempt with the provider's idempotency key, in a new ADR.
- A purge age of 1 is left for developer machines and CI only (Decision 9). NFR-DATA-08 still says 1 to 83 everywhere; Requirements must record the hosted minimum of 2.

## Security and privacy

- **Who can reach what.** Anyone may place an order. Only the holder of a key can get that order back, and only in its store.
- **Network.** Key, name, number and card fields cross over HTTPS (localhost excepted). The card fields reach the mock provider and are not stored or logged.
- **On the phone.** Name and number stay only while the attempt is unresolved, 24 hours at most (deleted at the next app open if it was closed).
- **Logs.** `attempt_key` and `attempt_key_hash` are redacted (ADR 0001).

## Build tests

Retry after an accepted order, with changed price, closed store, unavailable item and a decline card: same order, one payment. Ten concurrent requests with one key: one order, every returned token works. A retry for a never-accepted key is checked afresh. No key in logs. Browser storage holds no name or number after accept, decline, reject and discard. Each `reason` comes from `packages/shared` and matches the contract. A retry of an order more than 24 hours old gets `attempt_expired` and no new order or payment. With `APP_ENV` unset or `hosted`, start-up with `PURGE_AGE_DAYS=1` is refused.

## Requirements

FR-CHK-08, 09, 12 to 23; FR-CART-08; FR-ORDER-11; NFR-REL-02; NFR-SEC-01, 02, 07, 12, 13; NFR-PRIV-05; NFR-DATA-01, 08, 09.

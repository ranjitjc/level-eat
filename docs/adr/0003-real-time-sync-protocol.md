# 0003. Real-time sync protocol

- Status: Accepted (2026-12-17); Decisions 3, 5, 7 and the message sketch amended by [ADR 0008](0008-sync-baseline-under-store-lock.md) (Proposed, 2026-12-18). Approved by the Code Reviewer (`docs/reviews/design/15-code-reviewer-adrs-gate1.md`). History: proposed 2026-12-17. Revised 2026-12-17 after the Code Reviewer's review of ADRs 0001 to 0003 (`docs/reviews/design/02-code-reviewer-adrs.md`) and the owner's decisions on event-log retention and message validation (`docs/reviews/design/05-architect-owner-decisions.md`). Revised 2026-12-17 after the Code Reviewer's re-check (`docs/reviews/design/07-code-reviewer-recheck.md`). Revised 2026-12-17 after the Code Reviewer's third check (`docs/reviews/design/09-code-reviewer-third-check.md`; changes in `docs/reviews/design/10-architect-s1.md`).
- Date: 2026-12-17. Updated 2026-12-17 after Gate 1 (`docs/reviews/design/12-architect-gate1-updates.md`): purge age, attempt key, phone storage.
- Requirements: FR-CART-07, 08; FR-CHK-09, 14, 17, 20; FR-ORDER-04, 11 to 14; FR-QUEUE-01, 09, 10; FR-AVAIL-04; NFR-SYNC-01 to 07; NFR-REL-01, 03; NFR-SEC-01 to 04, 10; NFR-PRIV-03; NFR-DATA-01, 02, 03, 05, 07, 08, 09; NFR-OPS-03. The timing targets and how they are measured are in `docs/requirements/phase-1-ordering/non-functional.md`, "Sync timing definitions" (2 seconds from tap to rendered screen; 5 seconds from network back, app visible or server up).

## Context

Two apps must show the same order state, and the customer phone must also show menu and availability changes before any order exists. Customers' phones lose signal, go to sleep and reconnect. The crew tablet can be left on a counter and reconnect after Wi-Fi drops. Each app must catch up on changes it missed while disconnected, without the staff or customer refreshing.

Forces:

- Orders are the shared state, and the server is the only source of truth. Two writers (customer and crew) must not conflict.
- Live updates use WebSockets (owner's choice, ADR 0001).
- Mobile browsers suspend background sockets, so reconnection is normal, not rare.
- Event ordering matters. A client that resumes from a sequence number must not miss an event that was committed later than one it already has.
- A customer socket receives only some of the store's events (its order, and the public catalog). A gap check that uses one store-wide number would report false gaps for it.
- Customers may only see their own order. The crew sees the whole store. Anyone may read the public menu and availability, which hold no personal data.
- Phase 1 runs one API instance (Decision 10). The in-process fan-out and the head rule depend on it.

## Decision

1. **The server is the only writer.** Clients send commands as HTTP POSTs (for example place order, move order to next stage, mark item unavailable). A client shows a pending state until the server confirms. The client never edits shared state directly.

2. **Every change writes events in the same transaction, with three counters.** Each store row holds two counters, and each order row holds one:
   - `stores.event_seq` numbers every event of the store. This is `seq`, and it is the cursor of the `store` stream (crew).
   - `stores.catalog_seq` numbers the `catalog` stream: menu and availability changes for the store.
   - `orders.event_seq` numbers the `order` stream: events for one order. This is `stream_seq` for that order.

   A command takes the store row lock, increments the counters for the events it writes, writes the change and one event row per event `{store_id, seq, stream, order_id (null for catalog), stream_seq, type, payload, created_at}`, then commits. Because every write for one store takes the same lock, commit order matches `seq` order for the store. Each stream's `stream_seq` is contiguous, with no gaps from other streams, because each stream is numbered only by its own events.

3. **Push after commit, inside the store's write mutex.** The API process holds an in-process mutex per store from the commit until every event of that commit has been handed to the send queue of each subscribed socket. Then it releases the mutex. A subscribed socket receives only the events of the streams it subscribed to.

4. **Three streams, each with its own cursor and its own scope.**
   - `store` (crew only, staff token for that store): every event of the store. Cursor is `seq`.
   - `catalog` (any customer socket, no token): menu and availability changes for the store. Cursor is `catalog_seq`. The payload carries no personal data and no staff identity (`changed_by` is not sent to customers).
   - `order` (customer with that order's token; no other customer): events of one order. Cursor is that order's `stream_seq`.

   A socket can hold several subscriptions. A customer phone holds `catalog` from the first screen, and adds its `order` subscription after checkout.

5. **Subscribe, then read (no missed change).** For each subscription, in this order:
   1. Register the subscription for live events. It is not yet **live**. Events committed while the next steps run are buffered for it.
   2. Read, under the store's write mutex, so the read never runs between a commit and its push. S is the stream's current number at the read. The **baseline** is a `replay` of the events after the client's cursor, possibly empty, only if all of these hold: the client sent a cursor; the cursor is not above S; the log still holds every event of the stream after it (including when there are none); and the replay is at most 64 KB of serialized events. Otherwise it is a `snapshot` of the stream's state at S. A snapshot holds current state only, never history, so its size does not grow with the time the client was away. It replaces the client's state for that stream and sets the client's last applied number to S, **even when S is lower** than the client's cursor.
      - A cursor above S means the server's numbers went backwards (database restored from a backup, or reseeded, while the app stayed open). Replaying nothing would leave the client ignoring every new event.
      - The size limit is there because a browser delivers a message only when all of it has arrived, so a very large replay on a weak link would trip the 3-second liveness rule (Decision 9), and the reconnect would ask for the same replay again. Build may tune the 64 KB figure.
   3. In one step under the write mutex: hand the baseline to the socket's send queue, then the buffered events with a number greater than S, in order, and mark the subscription **live**. Every subscription gets a baseline, even an empty one.
   4. Send live events as they commit.

   The client applies events of a stream in number order and ignores any event at or below its last applied number for that stream. That covers duplicates when a replay overlaps a live push. A snapshot is not an event: it is always applied (step 2). Apps keep cursors in memory only, so a reload takes a snapshot.

   Build tests: a cursor above S gets a snapshot, the client's cursor drops to S, and the next event (S + 1) is applied. A replay over the size limit is sent as a snapshot.

   A `hello` for an order token that matches no order (purged, or never existed) is answered with `{ type: "unavailable", stream: "order", ref: <position in the hello's subscriptions> }`. The socket and its other subscriptions stay open.

6. **Gap check, per stream.** For each stream the client applies only `stream_seq` equal to last applied + 1. If it receives a greater value, it closes the socket and reconnects from its last applied cursor for each stream. The gap check never compares numbers from two different streams. On the `store` subscription the stream's number is `seq`, for every row whatever its `stream` value. Each order is its own `order` stream: its messages carry `order_id`, and the client keeps a cursor per order.

   Worked example (two orders at one store, store `seq` 1500 to 1502):

   ```text
   commit 1500  order A  -> A stream_seq 1
   commit 1501  order B  -> B stream_seq 1
   commit 1502  order A  -> A stream_seq 2

   Phone for order A holds order cursor 1 and receives:
     { type: "event", stream: "order", stream_seq: 2, seq: 1502, ... }
     last applied 1, received 2: contiguous. Applied. No reconnect.
   The phone never receives 1501 (order B) and does not need it.
   Crew (store stream) holds cursor 1501 and receives 1502: contiguous. Applied.
   ```

   A phone that compared the store `seq` (1500, then 1502) would see a gap on every other order's commit and reconnect in a loop. That is why each stream has its own numbers.

7. **Head messages detect a lost push within about one second.** Every second the server sends each socket a `head` with the committed counter of each of its **live** subscriptions (Decision 5), for example `{ "type": "head", "streams": { "catalog": 7, "orders": { "<order_id>": 2 } } }`. A subscription that is not yet live is left out. The head is sent even when no subscription is live (`streams` is then empty), because it also keeps the client's liveness timer running (Decision 9). The head is read and handed to the send queue under the store's write mutex, so it never falls between a commit and its push, and it is queued after the baseline of every stream it names. The client also uses a head value only for a stream whose baseline it has applied. If such a value is above the client's last applied number, the client treats it as a gap and reconnects from its cursors (Decision 6). A push lost on a live socket is therefore found within about 1 second, not at the next event. One read per store per second serves every socket of that store.

   Worked example (a head during the handshake):

   ```text
   The phone's catalog subscription is live (7). At checkout it adds order A, committed at 1.
   server registers A (not live) and reads it under the mutex: S = 1
   commit: A stream_seq 2        -> buffered for A
   head tick                     -> { catalog: 7, orders: {} }   A is left out: no gap
   server queues snapshot S=1, then buffered event 2, and marks A live
   next head                     -> { catalog: 7, orders: { A: 2 } }   phone applied 2: no gap
   ```

   Build test: force a commit and a head tick between the snapshot read and the snapshot send. The client does not reconnect and ends at the committed number.

8. **Reconnect.** The client reconnects with backoff that starts small and is capped low enough to meet the 5-second resync target. It also resyncs when the page becomes visible again or the network comes back. Exact values are set by Build and tested on the chosen host.

9. **Connection rules.**
   - **Origin check on upgrade.** The server refuses the WebSocket upgrade (HTTP 403) unless the `Origin` header is one of the allowed app origins (ADR 0002 deploy checklist).
   - **Hello deadline.** The first message must be `hello` within 5 seconds of the socket opening. If it is not, the server closes the socket. Any other message before `hello` also closes it.
   - **Tokens in `hello`.** `hello` carries the subscriptions and their tokens. Tokens are never in the URL. To add a subscription on an open socket (the order, after checkout), the client sends another `hello` holding only the new one. It gets the same checks and the Decision 5 steps. The 5-second deadline applies to the first `hello` only.
   - **Subscription limits.** Every baseline is read under the store's write mutex, so the number a socket can ask for is bounded.
     - A socket has at most one `catalog` subscription, one `store` subscription and one `order` subscription per `order_id`. A subscription counts from the moment it is registered, before it is live.
     - A repeat of one the socket already has (in the same `hello` or a later one, with any cursor or store) is **ignored**: no baseline, no snapshot or replay read, no error, and the existing subscription carries on. A client that needs a resync closes the socket and reconnects (Decision 6).
     - A socket accepts at most **20 subscriptions** and **20 `hello` messages**, counting every `hello`, including ones that only repeat or get `unavailable`. One `hello` holds at most 20 subscriptions (in its schema). Going over any of these closes the socket.
     - To stay inside the limit, a phone subscribes to the orders of at most the 19 newest entries in its list (Decision 12).
     - Build test: a repeated `hello` causes no second snapshot read; the 21st `hello` closes the socket.
   - **Heartbeats and pong timeout.** The server sends a WebSocket ping every 20 seconds (browsers answer it automatically). If no pong arrives within 10 seconds, the server closes the socket. On the client, if no message of any kind (head, event, replay or snapshot; browser code does not see pings) arrives for 3 seconds, the client closes the socket and reconnects. Build may tune the 20-second interval against the host's idle timeout (ADR 0002).
   - **Message schemas (owner approved, zod).** Every client message is checked against a zod schema from `packages/shared` before any field is used. A message that fails the check closes the socket.

10. **Phase 1 runs one API instance.** Push fan-out (Decision 3), the head rule (Decision 7) and the write mutex all live in one process. Running two instances would drop pushes between them. The deploy checklist pins the instance count to one. Moving to more than one instance needs a new ADR, with the cross-instance fan-out chosen (for example Postgres LISTEN/NOTIFY, or a message broker).

11. **Scoping and the cart check.** The server authorises each subscription when `hello` arrives: a customer order token gets only that order's stream; a staff token gets only the store assigned to it; the catalog needs no token and holds only public data. Commands are checked the same way.
    - The phone flags an unavailable item in the cart from the `catalog` stream, before checkout (the flag wording is from the UX contract).
    - Checkout re-checks availability on the server. The place-order command checks every item and option against availability inside the store lock and rejects the whole order if any is unavailable, returning which ones. The cart flag is a convenience; the server check is the rule, so a stale cart cannot place an unavailable item.

12. **The phone's order token.** Guest checkout has no account, so the token is the phone's only way back to its order.
    - **Storage.** `localStorage` on the customer app's origin: a list of `{ order_id, order_token, placed_at, cancelled_at }`, one entry per order (`cancelled_at` only once cancelled, from the server's time). It is written as soon as the place-order response arrives. No name, phone number, order contents or cursor is stored by these entries, so after a reload the phone sends no cursor and gets a snapshot. If storage cannot be written, the entry is kept in memory for that session.
    - **The unresolved attempt** is stored separately: attempt key, cart, first name and mobile number, until the attempt ends or 24 hours after it started (ADR 0005). It is the only place the phone keeps a name or number.
    - **Removal.** An entry is removed when the phone applies the Picked up status; 24 hours after `cancelled_at`, at the next time the app is open (FR-ORDER-14); when the server answers `unavailable` (the order was purged); or 90 days after `placed_at`, at the next app open (NFR-DATA-03), whichever comes first.
    - **Lost token.** Cleared site data, private browsing, a reinstalled app, browser eviction of unused storage, or a move from Safari to the home-screen app on iOS (separate storage; check on a real iPhone) can lose it. The phone then cannot show the order, and Phase 1 has no recovery. The order itself is unaffected: the crew still has the name and phone number. What the customer sees and reads is UX's to decide.
    - **Build test.** After a reload the phone resubscribes to its order and shows the current status. After Picked up the entry is gone.

13. **Purge (one rule; the log stays contiguous).** **Purge age** is the setting `PURGE_AGE_DAYS`: whole days, **1 to 83, default 83**. The API (and the purge command) refuses to start with any other value (NFR-DATA-08). The API runs the purge **at startup, before it listens** (NFR-DATA-05), and every hour, per store, in one transaction, under the store's write mutex and row lock. The **cutoff** is the purge age **minus 2 hours**, so data is deleted before it passes the age even with an hourly run (an order 82 days old is left alone).
    1. **Orders.** For each order created at or before the cutoff: set `payload` to null on every `store_events` row with its `order_id` (the row stays, with its `seq`, `stream_seq`, `stream`, `order_id`, `type` and `created_at`); then delete its `order_item_options`, `order_items`, `payments`, `order_tokens`, `order_status_changes` and `orders` rows (which removes the `attempt_key_hash`, name and number).
    2. **Log trim.** Take the highest `seq` of the store whose `created_at` is at or before the cutoff, and delete every `store_events` row of that store with `seq` at or below it. Rows are only ever removed from the oldest end, never from the middle.
    3. **Staff sessions** that expired more than 7 days ago are deleted (ADR 0004).

    **While the API is stopped.** A developer or CI database is exempt and is purged at the next start. A hosted server, test ones included, runs the same purge as a separate hourly job (ADR 0002, "The 90-day limit on the host"; NFR-DATA-09). That job takes the row lock only and writes no events. So a baseline (Decision 5) checks and reads the log in one repeatable-read transaction.

    Catalog rows have no order and hold no personal data or staff identity, so only step 2 removes them. The same applies to any `store_events` row with `stream` = `store`: it has no `order_id`, so step 1 cannot find it, and it **must hold no personal data**. An event `type` never holds personal data. A cleared row is replayed as `{ type: "event", stream, stream_seq, seq, order_id, purged: true }`: the client advances its cursor, drops any local copy of that order and applies nothing else. So no live customer data passes the purge age, 7-day backups keep every copy within 90 days (ADR 0002), and replay never meets a hole.

    **Purge test.** Two orders with interleaved events, one of them due, plus a catalog event between them, with events for the due order on day 0 and day 2. Run the purge, then replay from a cursor before them: numbers are contiguous on every stream, the due order's rows arrive as `purged` with no payload, no name or phone number of that order remains in any table, and the other order and the catalog rows are unchanged. Then age the whole prefix and check that trim removes only the oldest end and that an older cursor gets a snapshot. With a controlled clock: an order 82 days old is unchanged and one 83 days old is gone at the default; a lower age works; start-up with 0 or 84 fails.

14. **Gate: the staff-auth ADR (ADR 0004).** **No staff sign-in code and no `store` subscription code is written until ADR 0004 is Accepted.** That includes any code that issues or checks a staff token, so staff commands wait too. ADR 0004 covers the staff token's lifetime, storage and scope, PIN hashing, lockout and unlock, the setup code, rate limits, and how an open `store` socket ends when its session does (close code 4401).

15. **Attempt key: a retry is answered first (ADR 0005).** Place-order carries a phone-made key. A retry of an accepted attempt is answered from the key **before** the price, availability, hours and payment checks of Decision 11. The reply carries the order and a **new** order token (the first was sent only once, and only its hash was kept), so the phone gets access to the order; all of an order's tokens stay valid. Concurrent requests with one key take the store lock in turn and give one order. An `order` subscription is authorised by any of the order's tokens.

Sketch of the messages (names are provisional; the contract lives in `packages/shared`):

```text
client -> server  { type: "hello", subscriptions: [
                      { stream: "catalog", store: "<public store id>", cursor: 7 },
                      { stream: "order", order_token: "<token>", cursor: 1 } ] }
client -> server  { type: "hello", subscriptions: [
                      { stream: "store", staff_token: "<token>", cursor: 1501 } ] }
server -> client  { type: "replay", stream: "order", order_id, events: [...] }    or
server -> client  { type: "snapshot", stream: "order", order_id, stream_seq: 2, state: {...} }
server -> client  { type: "event", stream: "order", order_id, stream_seq: 2, seq: 1502, ... }
server -> client  { type: "unavailable", stream: "order", ref: 1 }
server -> client  { type: "head", streams: { catalog: 7, orders: { "<order_id>": 2 } } }    to a phone
server -> client  { type: "head", streams: { store: 1502 } }                                 to the tablet
```

## Options considered

- **One store-wide sequence for every client, with the gap check on it.** Rejected. A customer sees only some of the numbers, so every other order's commit looks like a gap and forces a reconnect loop (the worked example in Decision 6).
- **Skip markers: send the customer a message for every store `seq`, with filtered events as empty markers.** Rejected. It keeps one number, but it tells every customer how many orders the store is handling, and it sends traffic that carries no content.
- **Per-stream numbers with a gap check per stream (chosen).** Each client checks only numbers it can see contiguously. No markers, no leak of other orders' activity.
- **Trust the TCP connection and give no bound on a lost push.** Rejected. A quiet period after a lost push could leave the phone showing stale state for minutes. The head message bounds it at about 1 second.
- **Server-Sent Events plus HTTP POST.** Works for one-way updates. Chosen against because the owner asked for WebSockets, and a single socket is simpler to test for the 2-second target. Revisit if WebSockets misbehave on iOS Safari.
- **Socket.IO.** Has reconnect and rooms built in. Rejected: it brings its own protocol and would not remove the need for our sequence cursor. Adds a dependency for little gain.
- **Polling every 1 to 2 seconds.** Simple. Rejected: wastes phone battery, adds load on every client, and gives no cursor semantics for missed changes.
- **Vendor real-time (Firebase, Supabase).** Rejected in ADR 0001 (account and vendor lock-in, and the owner has not chosen a vendor).
- **Global sequence (one Postgres sequence for all stores).** Rejected. A sequence value can be handed out before an earlier one commits, so a client could resume past an event it never saw. A per-store counter taken under a row lock avoids this.
- **Client-side optimistic state with server reconciliation.** Rejected for Phase 1. Adds conflict rules for little gain with one store and one writer per order. UX may ask for an immediate "sent" state, which is a display choice, not a sync change.
- **CRDTs or a local-first database.** Rejected as far too heavy for a single-store order queue.

## Consequences

Easier:

- A client that was offline for an hour gets a clean catch-up, either as replay or as a snapshot.
- The 2-second target can be tested end to end with two browser contexts.
- Store, order and catalog scoping is one rule on the server, testable in isolation.
- A customer phone can show availability before any order exists.

Harder:

- Writes for one store are serialised by the counter row lock and the in-process mutex. Fine for one store. A high-volume store would need a different design (new ADR).
- Every socket gets a head message each second. Cheap for one store; revisit with the store count.
- The event log is kept for the purge age (83 days at most) and trimmed from the oldest end, and an order's events lose their payload when the order is purged (Decision 13; with 7-day backups, the owner's 90-day limit). A snapshot covers any cursor older than the log, so trimming never loses state, only replay history.
- A client that missed more than 64 KB of events gets current state, not each change (Decision 5). Revisit the limit, or how long the client waits for a baseline, if a snapshot itself approaches it.
- After a database restore or reseed, a cursor above the new number is caught (Decision 5). A cursor the new numbering has already passed cannot be told apart, so reload any open app after a restore (deploy checklist).
- The client needs a small state machine (connecting, live, resyncing). It is one helper in `packages/shared`, so both apps behave the same. **backend-build owns it** (as it owns `packages/shared`) and covers it with Vitest tests in that package: baseline, gap, duplicate, head before and after baseline, and `purged` rows. frontend-build uses it from the apps, covers its own wiring (storage, page visibility, network events) in the apps' tests, and asks backend-build for changes to the helper. The helper takes the socket and those browser signals from its caller, so it can be tested without a browser. `e2e/` covers both apps together.
- Phase 1 is limited to one API instance (Decision 10).

Risks:

- Background tabs and sleeping phones miss events until they resume. The resume-on-visible rule covers this, but it must be tested on real devices.
- **API process crash.** Every socket closes with the process. Each client reconnects and replays from its cursors, so no committed event is lost.
- **A push that fails on a live socket.** The server closes any socket whose send fails, so the client reconnects and replays. A push that is never handed to a socket at all is caught by the next head, within about 1 second. Test both paths.
- Event payloads must not carry full phone numbers to the tablet after pickup. Masking happens in the payload, not only in the UI, so the rule holds for any client. The server masks when it sends, so a replay of an event stored before pickup is masked too.

Revisit if: the store count grows, write load per store is high, the event log must be kept longer than the purge age, the API must run more than one instance, or the 2-second target cannot be met on the chosen host.

## Security and privacy

- **Who can reach what.**
  - Catalog stream: any client that reaches the public customer app. Read-only. Menu and availability only.
  - Order stream: the holder of that order's token. Only that order's events.
  - Store stream: a staff token for the store assigned to it. The whole store's events, with masked phone numbers after pickup.
  - Commands are checked on the server against the token's scope and store on every request.
- **Encryption.** WSS (TLS) in every environment that is not a developer's localhost.
- **Tokens.**
  - Order token: generated by the server with at least 128 random bits. It is sent only in the place-order response, over HTTPS; a retry of the same attempt gets a new one (Decision 15). The phone sends it in the `hello` message, or in a request header where a header is possible. It is never in a URL path or query, and never logged. The server stores only SHA-256 hashes (`order_tokens`). To check a token it hashes what it received and looks the order up by that hash (an indexed, unique lookup); it never compares raw tokens in application code. A plain hash is enough because the token itself is random; no slow password hash is needed. Browsers cannot set headers on a WebSocket, so the socket always uses the `hello` message. On the phone the token is in `localStorage` (Decision 12), where any script on the app's origin can read it: the customer app loads no third-party scripts, and a token reads only one order.
  - Staff token: its rules (lifetime, storage on the tablet) are in ADR 0004. It gates the code (Decision 14).
  - Redaction: the one list is in ADR 0001, "Log redaction".
- **Personal data in events.** Events carry the customer's first name and phone number to the crew (needed for the queue). After pickup or cancellation the message for the tablet carries only the last 4 digits (FR-QUEUE-09, 10). The order and catalog streams hold the same personal data as the order they belong to, and the catalog holds none. **Retention (owner decision: 90 days for any copy):** Decision 13 is the one purge rule. An order's event payloads are cleared when the order, its payments and its token hashes are deleted; the emptied rows leave the log when it is trimmed.
- **Connection rules.** Origin check on upgrade, a 5-second hello deadline, rate limits on connections per IP and per token, a cap on client message size, per-socket limits on subscriptions and `hello` messages, and the 20-second ping with a 10-second pong timeout (Decision 9).
- **Input validation (owner approved, zod).** Every client message is validated against its zod schema before use (Decision 9). A message that fails validation closes the socket.

## Requirements

- Serves (brief): "Goal" (live sync), "In scope for Phase 1" (tests that prove the apps stay in sync).
- FR-CART-07, 08; FR-CHK-09, 14, 17, 20; FR-ORDER-04, 11 to 14; FR-QUEUE-01, 09, 10; FR-AVAIL-04.
- NFR-SYNC-01 to 07; NFR-REL-01, 03; NFR-SEC-01 to 04, 10; NFR-PRIV-03; NFR-DATA-01, 02, 03, 05, 07, 08, 09; NFR-OPS-03.
- NFR-REL-01 (show "not connected" within 5 seconds) is met by the 3-second liveness rule of Decision 9; NFR-REL-03 by committing before confirming.

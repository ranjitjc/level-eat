# Real-time sync

Summary of ADR 0003. The ADR is the source of truth.

## The rule in one paragraph

The server is the only writer. A command writes a change and its events in one transaction, under a per-store lock, so events commit in store `seq` order. After commit, the server pushes the events, inside the store's write mutex, to the sockets subscribed to them. Each stream (store, catalog, order) has its own cursor and its own contiguous numbers. A client applies a stream's events only when the number is the last applied plus one. A reconnecting app sends its cursors; the server replays what it missed, or sends a snapshot if it sent no cursor, the log no longer reaches back to it, the cursor is above the server's number, or the replay would be over 64 KB.

## Three streams

| Stream | Who | Cursor | Holds |
| --- | --- | --- | --- |
| `store` | crew tablet (staff token, its store) | store `seq` | every event of the store |
| `catalog` | any customer phone (no token) | `catalog_seq` | menu and availability changes; no personal data, no staff identity |
| `order` | the customer phone for that order (order token) | the order's `stream_seq` | that order's events |

A phone holds `catalog` from its first screen and adds `order` after checkout.

## Worked example: two orders, no false gap

Store `seq` runs 1500 to 1502. Order A and order B are both open.

```text
commit 1500  order A  -> A stream_seq 1
commit 1501  order B  -> B stream_seq 1
commit 1502  order A  -> A stream_seq 2

Phone for order A holds order cursor 1 and receives:
  { type: "event", stream: "order", stream_seq: 2, seq: 1502, ... }
  last applied 1, received 2: contiguous, applied, no reconnect.
Crew (store stream) holds cursor 1501 and receives 1502: contiguous, applied.
```

The phone never sees 1501 and does not need to. Checking the store `seq` on the phone would report a gap at every other order's commit; that is why each stream is numbered on its own.

## Flow

1. The app opens `/ws`. The server refuses the upgrade unless the `Origin` header is an allowed app origin.
2. The app sends `hello` within 5 seconds, with its subscriptions and tokens (never in the URL). No `hello` in time means the server closes the socket. A further `hello` adds a subscription (the order, after checkout). A socket has one subscription per stream (one per order); a repeat is ignored. More than 20 subscriptions or 20 `hello` messages closes the socket (ADR 0003, Decision 9).
3. For each subscription, holding the store's lock, the server reads the baseline, marks the subscription live and sends the baseline: `replay` (events after the cursor, possibly none) or `snapshot` (current state and number; it replaces the app's state and cursor, even with a lower number). Writes take the same lock, so nothing commits in between (ADR 0008).
4. The app applies each stream's events in order, ignores any event at or below its last applied number, and closes and reconnects on a gap.
5. Every second the server sends `head` with the committed number of each **live** subscription only. A head ahead of the app's last applied number is a gap, so a lost push is found within about 1 second. A stream still being set up is left out, so it cannot cause a false gap.
6. The server pings every 20 seconds and closes a socket with no pong within 10 seconds. The app closes and reconnects if no message of any kind arrives for 3 seconds.

## The phone's order token

Kept in `localStorage` with the order id, removed at Picked up, 24 hours after cancellation, when the server says the order is gone, or after 90 days. If it is lost the phone cannot show the order (ADR 0003, Decision 12).

## A lost place-order reply

The phone saves an attempt (random key, cart, name, number) before sending. A retry with the same key returns the same order and a new token, with no second charge (ADR 0005).

## Purge

Order data goes before it is 83 days old (`PURGE_AGE_DAYS`, 1 to 83; at least 2 on a hosted deployment, ADR 0005), and backups last 7 days, so no copy passes 90. The order's rows are deleted and its event payloads cleared, so the log keeps its numbers. The log is trimmed only from its oldest end. A cleared event is replayed as `purged` and only moves the cursor (ADR 0003, Decision 13).

## Staff gate

No staff sign-in or `store` subscription code until ADR 0004 is Accepted (ADR 0003, Decision 14). A `store` socket is closed with code 4401 when its session ends.

## Targets

- A change shows on the other app within 2 seconds, from tap to screen (NFR-SYNC-01 to 04).
- An app shows the current state within 5 seconds of network back, app visible or server up (NFR-SYNC-05 to 07).
- "Not connected" shows within 5 seconds of losing the connection (NFR-REL-01).

The definitions are in `docs/requirements/phase-1-ordering/non-functional.md`.

## Constraints

- Phase 1 runs one API instance. The write mutex, the push fan-out and the head rule live in that process. Scaling out needs a new ADR (deploy checklist pins the count to one).
- A cart's unavailable-item flag comes from the `catalog` stream, but checkout re-checks availability on the server and rejects the order if an item is unavailable.

## Open points

- Exact reconnect backoff values: Build sets them so the 5-second target holds on the chosen host.
- Whether the crew's first screen after sign-in should always take a snapshot rather than a replay (Build decides; no product effect).

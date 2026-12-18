# 0008. Sync baseline under the store lock, and `unavailable` names its hello

- Status: Proposed (2026-12-18). Amends [ADR 0003](0003-real-time-sync-protocol.md), Decisions 3, 5, 7 and the message sketch. The rest of ADR 0003 stands.
- Date: 2026-12-18
- Requirements: NFR-SYNC-01 to 07; NFR-REL-01, 03; FR-ORDER-04, 11 to 14

## Context

The Phase 1 API (`apps/api/src/sync/hub.ts`) departs from ADR 0003 in two ways (`docs/reviews/develop/03-code-reviewer-backend.md`, M1). It does not buffer events during a subscription, and `unavailable` carries an extra `hello` field.

## Decision

1. **The store mutex covers the whole write** (Decision 3): it is taken before the write transaction starts and held until every event of the commit is in the send queues.
2. **A baseline is one critical section** (replaces the steps of Decision 5). Holding the store mutex, the server reads the baseline (in one repeatable-read transaction), registers the subscription as live and hands the baseline to the send queue. There is no buffer and no "registered but not live" state. The replay, snapshot, cursor and size-limit rules of Decision 5 are unchanged.
3. **Heads** (Decision 7) are still read and queued under the mutex, so a head never names a stream whose baseline is not yet queued. The worked example of a head during the handshake no longer applies.
4. **`unavailable`** is `{ type: "unavailable", stream, ref, hello, reason? }`. `hello` is the number of the `hello` message on this socket, counting from 1. `ref` is the position in that message's subscriptions. `reason: "unauthorized"` is sent for the `store` stream.
5. **Build test** (replaces the "force a commit" tests of Decisions 5 and 7). Pause only the baseline read, through a test seam. While it is paused, send a command for the same store and let a head tick fall due. The command must not commit. Release the read. The socket gets the baseline at S, then event S+1; no head names the stream before its baseline; the client ends at S+1 without reconnecting. The test must fail if the read is moved outside the mutex.

## Options considered

- **Under-lock baseline (chosen).** No write for the store can commit or push between the read, the registration and the send, so no event is missed and no head runs ahead. Less state than buffering.
- **Buffering, as ADR 0003 described.** Rejected. It is only needed if the lock is released between the read and the send, and here it is not.

## Consequences

- Writes and heads for a store wait while a baseline is read and serialised. ADR 0003 already read under the mutex, and replay size is capped, so this is fine for one store. Revisit if reconnect bursts delay commands.
- The guarantee depends on every event writer in the API taking the mutex before its transaction (today `apps/api/src/context.ts`). A new writer that bypasses it breaks sync. The separate purge job writes no events.
- One API instance is still required (ADR 0003, Decision 10).
- Backend Build owes the test in Decision 5. The current test ("a change commits while a baseline is being read") races the two and does not force the overlap.

## Security and privacy

No change to who can reach what, what is encrypted or what is stored. `hello` is a per-socket count and holds no personal data.

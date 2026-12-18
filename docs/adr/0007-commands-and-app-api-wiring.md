# 0007. Crew commands and how the apps reach the API

- Status: Proposed (2026-12-17). Becomes Accepted when the Code Reviewer approves it (`docs/adr/README.md`). The crew commands also wait for ADR 0004.
- Date: 2026-12-17. Revised 2026-12-17 after `docs/reviews/design/15-code-reviewer-adrs-gate1.md` (M4).
- Requirements: FR-ORDER-01, 03, 07, 08, 10; FR-QUEUE-02, 03, 06, 07, 09, 10, 11; FR-AVAIL-01, 02, 03, 06; NFR-REL-02, 03; NFR-SEC-03, 04, 10; NFR-PRIV-03, 04; NFR-OPS-01.

## Context

The demo path has crew status changes and marking things unavailable. Two tablets can act on one order. Two apps and an API run on separate ports in development and on separate domains if hosted (ADR 0002).

## Decision

### Commands

1. **Status change is conditional**: the command names `from` and `to`. The only allowed pairs are those of the contract (section 1, "Allowed changes"): `received` to `in_progress`, `in_progress` to `ready`, `ready` to `picked_up`, and to `cancelled` (with a reason) **only** from `received`, `in_progress` or `ready`. A `picked_up` or `cancelled` order never changes (FR-ORDER-07). The server updates only if the pair is allowed and the order is still `from`. Otherwise it answers 409 `status_conflict` with the current order (FR-ORDER-03, FR-QUEUE-11). The pairs, statuses and reasons come from `packages/shared`. Build tests: cancelling a picked-up order, or a cancelled one, is refused and writes nothing.
2. Each change writes a row in `order_status_changes` (from, to, staff ID, reason, time) in the same transaction (FR-ORDER-10). It is purged with its order. Staff identity is never sent to phones (NFR-PRIV-03).
3. **Availability is set, not toggled**: `{ target_type: item | ingredient, target_id, available }`. Repeating it changes nothing and writes no event.
4. The confirmations of FR-QUEUE-12 and 13 are screen behaviour; the server has no "confirm" step.
5. No command is queued or re-sent automatically (NFR-REL-02). After a failed one, the app shows the state the stream gives.
6. **What the tablet receives**: the `store` snapshot holds unfinished orders, today's finished ones and current availability. After Picked up or Cancelled, any message carries `mobile_last4` and no `mobile_number` (FR-QUEUE-09, 10).

### Wiring

7. Apps call **relative paths** `/api/...` and `/ws` in development, through the Vite dev and preview proxy to the API on `127.0.0.1:3000`. Customer app: port 5173. Crew app: port 5174. So local work, CI and the phone tunnel need no CORS.
8. The API still checks the WebSocket `Origin` against `ALLOWED_ORIGINS` (ADR 0003, Decision 9), which lists the two app origins. For a phone test, the tunnel's origin is added for that session only.
9. For a hosted build the API base URL is a build setting and the API must send CORS headers for the two app origins. That needs either `@fastify/cors` (**pending owner approval**) or a small hand-written hook. Nothing on the demo path needs it.
10. The apps' public store ID is a build setting that defaults to the seeded store's fixed ID (ADR 0006). Staff requests take the store from the session (ADR 0004).
11. Errors use one shared shape, `{ error: { code, ... } }`, with codes defined in `packages/shared`.
12. Apps load everything from their own origin, fonts included (NFR-PRIV-04).

## Options considered

- **Version numbers on orders** for conflicts. Works, but the status itself is enough while status only moves forward.
- **Last write wins.** Would let a stale tablet skip or repeat a step. Rejected.
- **A toggle command.** A repeat would undo itself. Rejected.
- **CORS in development.** Needs more configuration and, for phone testing, two tunnel hostnames.

## Consequences

Easier: retrying or double-tapping a crew command is safe. Harder: the proxy makes development differ from a hosted build, so the hosted smoke test must cover CORS and WSS. Revisit if statuses can ever move back, or the apps and API share a domain.

## Security and privacy

- **Who can reach what.** Status and availability commands need a staff session for that store (NFR-SEC-03, 04).
- **Network.** HTTPS and WSS outside localhost. Through a tunnel, expose the app servers, which proxy the API (ADR 0001, "Phone testing").
- **Secrets.** None added. Build settings for the apps are public and must hold no secret.
- **Personal data.** `order_status_changes` links a staff ID to an order for up to the purge age.

## Requirements

FR-ORDER-01, 03, 07, 08, 10; FR-QUEUE-02, 03, 06, 07, 09, 10, 11; FR-AVAIL-01, 02, 03, 06; NFR-REL-02, 03; NFR-SEC-03, 04, 10; NFR-PRIV-03, 04; NFR-OPS-01.

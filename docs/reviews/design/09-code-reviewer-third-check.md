# Code Reviewer third check: Phase 1 ADRs 0001 to 0003

Date: 2026-12-17 · Branch: phase-1/kickoff (working tree) · Reviewer: Code Reviewer agent

## 1. Verdict

**CHANGES NEEDED.** R1 to R10 and R12 are fixed, but the layout change for R11 makes `pnpm test` fail (T1, blocker), and the new "further `hello`" rule has no limit (S1, major).

| ADR | Verdict on content |
| --- | --- |
| 0001 Tech stack | **APPROVED** (one minor, M3) |
| 0002 Hosting | **APPROVED** |
| 0003 Real-time sync | **CHANGES NEEDED** (S1) |

All three stay Proposed until requirement IDs are linked (`docs/adr/README.md`).

## 2. What was reviewed

Reports 07 and 08; ADRs 0001 to 0003; `docs/adr/README.md`; `system-overview.md`, `real-time-sync.md`, `data-model.md`, `deploy-checklist.md`; `.claude/hooks/layout.json`, `role-guard.mjs`, `scripts/guards.test.ts`; `docs/plan/phase-1-tasks.md`; report 01 (for the R8 references).

## 3. Checks run

Run on Node 20.20.2; the repo wants >=22.13 <23 (pnpm warned).

| Command | Result |
| --- | --- |
| `pnpm install --frozen-lockfile` | Passed |
| `pnpm typecheck` | Passed (no workspace packages yet) |
| `pnpm lint` | Passed |
| `pnpm test` | **Failed**: 29 tests, 26 pass, 3 fail (see T1). First failure: `keeps each Build agent in its own code`, `2 !== 0` at `scripts/guards.test.ts:143` |
| `pnpm build` | Passed (nothing to build) |
| `pnpm test:e2e`, `pnpm audit` | Not run: no apps or server yet, lockfile not changed |

## 4. Status of R1 to R12

| # | Status | Evidence |
| --- | --- | --- |
| R1 | Fixed | ADR 0003 Decisions 5 and 7: heads name live subscriptions only; the head is queued under the mutex after the baseline; worked example and Build test. The original case no longer reconnects. |
| R2 | Fixed | ADR 0003 Decision 13: order rows deleted, event payloads cleared, log trimmed from the oldest end only; `purged` marker and test. ADR 0001, `data-model.md`, `real-time-sync.md` and the checklist agree. |
| R3 | Fixed | `data-model.md`, `store_events` constraints: unique (`store_id`, `seq`) plus two partial unique indexes and a duplicate-insert test. Not run on PostgreSQL (no code yet). |
| R4 | Fixed | ADR 0003 Decision 12: `localStorage`, removal, 90-day expiry, lost-token behaviour, reload test. |
| R5 | Fixed | `data-model.md`: every table in the sketch has `store_id` (`stores.id` for the root); store-scoped foreign keys. |
| R6 | Fixed | ADR 0001 "Log redaction" is the one list; ADR 0003 and the checklist point to it; Build test. |
| R7 | Fixed | ADR 0003 Decision 14; ADR 0001 staff sign-in row; tracker P1-15 records the gate. |
| R8 | Fixed | Both references name report 01 items 4 and 6, which are the right items. |
| R9 | Fixed | `vite-plugin-pwa` is owner approved in ADR 0001 (lines 28, 47, 91). |
| R10 | Fixed | ADR 0001 line 107 and checklist line 63: open check with a manual stop. |
| R11 | **Fixed, but broke the tests** | The root config files that exist are listed under backend. See T1. |
| R12 | Fixed | ADR 0003 Consequences: backend-build owns and tests the helper. |

**Owner approvals:** `vite-plugin-pwa`, Cloudflare Tunnel with Cloudflare Access, and the 2-hour limit are recorded as decided in ADR 0001, the checklist, `system-overview.md` and tracker P1-03.

**Extra changes in report 08:**

| Change | Result |
| --- | --- |
| Order messages and heads keyed by `order_id` | Consistent across Decisions 6 and 7, the message sketch and Decision 13. |
| A further `hello` adds a subscription; unknown order token gets `unavailable` | Consistent with Decisions 5 and 12, but unlimited: S1. |
| Liveness counts messages, not pongs | Correct for browsers, and `real-time-sync.md` agrees. See M1. |
| Phone numbers masked on send | Right rule, covers replay. ADR 0001 wording disagrees: M3. |

**Report 02 findings still open:** 13 and 15 (Requirements), 20 (Architect and Chief of Staff, tracker P1-24), 21 (Architect, staff-auth ADR).

## 5. Findings

| # | severity | what's wrong | where (file:line) | breaks | owner | fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | **Blocker** | **`pnpm test` fails with the new layout, so CI would fail on the pull request.** Three tests: (a) `guards.test.ts:143` expects frontend-build to write `apps/web/`, which the layout no longer lists; (b) line 192 expects backend-build's copy into `apps/web/` to be blocked, and it is now allowed; (c) line 216: `pnpm-lock.yaml` is listed as backend-only, but `role-guard.mjs` lines 119 and 124 give it to both Build agents. | `.claude/hooks/layout.json:3-4`; `scripts/guards.test.ts:143,192,216` | `CLAUDE.md` (CI runs `pnpm test`; never loosen a test) | Chief of Staff (the user edits `layout.json`); backend-build (the test file) | `pnpm-lock.yaml` is removed from `layout.backend` (both roles keep it through `role-guard.mjs`). The tests use `apps/customer/` or `apps/crew/` in place of `apps/web/`, keeping every allow and block assertion, with that reason stated. `pnpm test` passes 29 of 29. |
| S1 | Major | **Repeat `hello` has no limit.** Before this change a socket subscribed once. Now any anonymous socket can send `hello` for `catalog` (no token, no cursor) in a loop. Each one reads a snapshot under the store's write mutex, so order placement and crew commands queue behind it. The stated rate limits cover connections per IP and per token, not messages on an open socket. A repeat of an already live subscription is also undefined. | `docs/adr/0003-real-time-sync-protocol.md:89,183` | Security check on network input; "repeated requests"; the 2-second target | Architect | Decision 9 allows one subscription per stream (and per `order_id`) per socket, says what a repeat does (ignored, or the socket closes), and caps subscriptions and `hello` messages per socket. Build test: a repeated `hello` causes no second snapshot read. |
| M1 | Minor | A browser delivers a message only when all of it has arrived. A baseline that takes over 3 seconds (a tablet replaying days of events on weak Wi-Fi) trips the liveness rule, and the reconnect asks for the same replay again. | `0003:43,90` | 5-second resync target | Architect | Above a set size the server sends a snapshot instead of a replay, or the client allows longer while it waits for a baseline. |
| M2 | Minor | A cursor above the server's number (database restored from backup, or reseeded, while the tablet stays open) gets an empty replay. The client then ignores every new event at or below its cursor and shows stale state without an error. | `0003:43,47` | Restart case; nothing fails silently | Architect | Decision 5: a cursor above S gets a snapshot, which resets the client's cursor. Test it. |
| M3 | Minor | ADR 0001 calls masking "a display rule"; ADR 0003 says it happens in the payload, not only in the UI. Build could follow either. | `docs/adr/0001-phase-1-tech-stack.md:111`; `0003:166` | Masking rule | Architect | ADR 0001 says the stored value is unmasked and the server masks what it sends. |

## 6. Lost place-order response (recorded, does not block)

If the response is lost after the order commits, the phone has no token and a retry places a second order.

- **Owner:** Architect (decision); UX (wording); Requirements (the requirement). Needed before checkout is built. The tracker does not list it yet: Chief of Staff to add it.
- **Fixable:** yes. A request key is an additive column and endpoint rule. It changes "returned once" (ADR 0001 line 98; ADR 0003 line 179), so edit those while the ADRs are Proposed, or supersede them.
- **For that decision:** the key can obtain a token, so treat it as one: at least 128 random bits, saved on the phone before the request is sent, stored hashed, and added to the redaction list.

## 7. What Build may start on

As far as these ADRs go, and subject to the tracker's own gates (P1-15 waits for gate 2, P1-14) and the requirement IDs:

- **May start:** workspace setup, shared schemas, database schema and migrations, menu and availability reads, event writing, replay, heads, purge, log redaction, order token handling.
- **Wait for S1:** the server's `hello` and subscription handling.
- **Wait for the staff-auth ADR:** staff sign-in, staff tokens and commands, the `store` subscription.
- **Wait for the decision in section 6:** place-order and checkout.
- **Fix first:** T1, before any pull request.

## 8. Not checked

- PostgreSQL behaviour of the new indexes: run the duplicate-insert test on PostgreSQL 17.
- The tests on Node 22 (run on Node 20 here). The three failures follow directly from the file contents.
- `pnpm test` at HEAD was not run; that T1 is new is inferred from the diff and the test code.
- Cloudflare Access session length, `localStorage` behaviour on a real iPhone, Render terms.

## 9. Notes

Optional, not findings.

- The message sketch could show the `head` shape for the `store` stream.
- Say that any `store_events` row with `stream` = `store` holds no personal data, since purge finds rows by `order_id` and such rows have none.
- `docs/adr/README.md` line 15 still says "per-store sequence"; ADR 0003 now has three streams.

## Counts

Blocker 1 (T1) · Major 1 (S1) · Minor 3 (M1, M2, M3)

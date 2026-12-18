# Code Reviewer: Phase 1 ADRs after the Gate 1 updates

Date: 2026-12-17 · Branch: phase-1/kickoff (working tree) · Reviewer: Code Reviewer agent

## 1. Verdict

**CHANGES NEEDED.** ADRs 0001, 0002, 0003 and 0006 are approved. ADRs 0004, 0005 and 0007 each have at least one Major; all the fixes are small wording or rule changes.

| ADR | Verdict | Open findings |
| --- | --- | --- |
| 0001 Stack | **APPROVED** | none |
| 0002 Hosting | **APPROVED** (cron job cost still needs the owner) | m6, m7 |
| 0003 Real-time sync | **APPROVED** | none |
| 0004 Staff sign-in | **CHANGES NEEDED** | M1, M2, m1, m2, m3 |
| 0005 Lost place-order reply | **CHANGES NEEDED** | M3, m4 |
| 0006 Order creation | **APPROVED** | m5 |
| 0007 Commands and wiring | **CHANGES NEEDED** | M4 |

**Requirement links.** I checked the IDs listed in all seven ADRs against `functional.md` and `non-functional.md`. All exist. So 0001, 0002, 0003 and 0006 meet both conditions in `docs/adr/README.md` and may be marked **Accepted** (the Architect changes the status).

## 2. What was reviewed

- Report 12; ADRs 0001 to 0007 and `docs/adr/README.md`; the five pages in `docs/architecture/`.
- Against the approved requirements (`functional.md`, `non-functional.md`, `README.md`), the decisions log in `docs/plan/phase-1-tasks.md`, and reports 07, 09, 11 and 13.
- `docs/ux/phase-1-ordering/contract.md` and its three sections; flow sections 02 to 07 and 09 where the ADRs touch them.

## 3. Checks run

| Command | Result |
| --- | --- |
| `pnpm lint` | Passed (ESLint and Prettier) |
| `pnpm test` | Passed: 29 tests, 29 pass, 0 fail, 0 skipped (script tests; no workspace packages yet) |
| `pnpm install`, `typecheck`, `build`, `test:e2e`, `audit` | Not run: `git status` shows only files under `docs/` changed, and there are no apps or packages |

## 4. Findings

No blockers.

| # | severity | what's wrong | where (file:line) | breaks | owner | fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| M1 | Major | **The manager reset can leave the manager locked.** Only the crew unlock says the failed count is reset. The manager reset clears the PIN and issues a setup code, and setup sets the PIN and clears the code. Neither resets `failed_attempts`. Case: 5 wrong PINs, run the reset command, finish setup, sign in: `account_locked`. In the demo the manager is the only account that can sign in. | `docs/adr/0004-staff-authentication.md:35,64` (rule at `:31`) | FR-AUTH-10 | Architect | The reset command, or setup, sets `failed_attempts` to 0. Build test: lock the manager, reset, set up, sign in succeeds. |
| M2 | Major | **Sign-in replies do not support the UX states.** The ADR answers an account with no PIN like a wrong PIN (`invalid_credentials`), and `account_locked` carries no role. UX shows "You don't have a PIN yet" for no-PIN crew, and different locked text for crew and manager. An attempt on a no-PIN account also counts toward the lock. Build cannot satisfy both. | `docs/adr/0004-staff-authentication.md:27,32`; `docs/ux/phase-1-ordering/flow/05-tablet-states.md:31,34`; `flow/07-tablet-copy.md:36-38` | Copy is word for word (`CLAUDE.md`); one reply contract | Architect, with UX | One side changes: either the ADR adds a reply for no PIN and says how the app knows the role, stating what it reveals to a signed-out caller, or UX drops the states. |
| M3 | Major | **Place-order reason codes differ from the contract.** ADR: `unavailable`, `price_changed`, `closed`, `invalid`, `attempt_expired`. Contract: `sold_out` (with names), `price_changed`, `store_closed`, `invalid_field` (marks the field). Three codes differ, and `attempt_expired` has no contract row or wording. A phone built from the contract and a server built from the ADR disagree on a sold-out reply. | `docs/adr/0005-place-order-attempts.md:21,22`; `docs/ux/phase-1-ordering/contract/02-rules.md:45-48` | The contract is the source of truth for statuses, rules and wording (`CLAUDE.md`); FR-CHK-09 | Architect (ADR); UX (add `attempt_expired`) | The ADR uses the contract's codes (or UX changes them), says `sold_out` returns the names and `invalid_field` the field, and `attempt_expired` is in the contract with what the phone does. |
| M4 | Major | **A finished order can be cancelled, as the rule is written.** "Only if the order is still `from`, and `to` is the next step or Cancelled" accepts `from: picked_up, to: cancelled`, and `cancelled` to `cancelled`. | `docs/adr/0007-commands-and-app-api-wiring.md:15` | FR-ORDER-07; contract section 1, "Allowed changes" | Architect | Cancel is allowed only when `from` is `received`, `in_progress` or `ready`. Build test: cancelling a picked-up order is refused. |
| m1 | Minor | The reply to the 5th wrong PIN is not stated (`invalid_credentials` or `account_locked`). UX shows the locked message on the 5th. | `docs/adr/0004-staff-authentication.md:27,32`; `flow/05-tablet-states.md:34` | FR-AUTH-03 wording | Architect | The ADR says which reply. |
| m2 | Minor | Setup reply codes are not named (wrong, expired, already used, limited), and "works once" does not require a conditional update, so two concurrent setups could both pass. | `docs/adr/0004-staff-authentication.md:63,64` | FR-AUTH-07 | Architect (UX for expired wording) | Codes named; the code is cleared by a conditional update; test with two concurrent requests. |
| m3 | Minor | Setup returns the sign-in name and no token; UX lands on the queue signed in. | `docs/adr/0004-staff-authentication.md:64`; `flow/03-tablet-flow.md:24` | FR-AUTH-06 flow | Architect | The ADR says the app signs in with the returned name and the PIN just entered, or setup returns a session. |
| m4 | Minor | The retry guarantee needs a purge age of at least 2 days, but 1 is allowed everywhere. At 1 day the cutoff is 22 hours, so a retry between 22 and 24 hours places a second order. | `docs/adr/0005-place-order-attempts.md:43`; `0003-real-time-sync-protocol.md:116` | FR-CHK-12, 13 | Requirements and Architect (report 12, question 5) | A hosted deployment refuses 1, or the requirement records the exception. |
| m5 | Minor | The order operation checks store hours, but no ADR links FR-STORE-03 or 04. | `docs/adr/0006-order-creation-money-and-catalog.md:5,14,43` | Traceability | Architect | Add the FR-STORE IDs. |
| m6 | Minor | One bullet says the purge runs "once a day" and then "hourly, not daily". | `docs/adr/0002-phase-1-hosting.md:38` | NFR-DATA-09 clarity | Architect | Say hourly only. |
| m7 | Minor | The checklist says rate limits are on for the order endpoint; no ADR has one, and line 26 says it is undecided. | `docs/architecture/deploy-checklist.md:26,53` | ADR 0006, "Open before hosting" | Architect | Line 53 covers only what is decided. |

## 5. Notes on the earlier findings and the Gate 1 changes

- The fixes from reports 07 and 09 are still in place in ADR 0003 and the data model (heads, purge, indexes, subscription limits, large replay, cursor above the server's number).
- The lost-reply gap (report 09, section 6) is answered by ADR 0005. Only M3 and m4 are open on it.
- The 90-day wording in ADRs 0001 and 0002 matches the decisions log: only developer machines and CI are exempt.

## 6. Open points (not decided here)

- **How crew pick their account.** ADR 0004 line 26 says no endpoint lists staff to a signed-out caller, which rules out tap-to-name as written, while also saying the question is UX's. If names are tapped, the ADR must add a list endpoint, and NFR-SEC-03 ("staff data request") should be checked against it. If names are typed, UX changes T-SIGNIN. The sign-in screen waits for this; the sign-in request by name does not.
- **Render Cron Job.** Awaits the owner. It blocks hosting only.

## 7. What Build may start on

**Tracker gate first.** `docs/plan/phase-1-tasks.md` (P1-15) makes backend Build depend on gate 2 (P1-14), and P1-16 (frontend) depends on P1-15. By the tracker, no Build starts yet whatever these ADRs say. With the demo on 23 Dec, the Chief of Staff should ask the owner whether to let the items below start before gate 2.

As far as the ADRs go:

| Status | Work |
| --- | --- |
| **May start** (0001, 0003, 0006) | Workspace setup and CI; shared types and schemas for menu, money, tax and statuses; database schema and migrations, leaving `staff_sessions` and sign-in code until 0004; seed data with fixed IDs; menu and availability reads; `createOrder` with tax, order numbers and the mock payment provider; event writing; the `catalog` and `order` streams, replay, heads; purge; log redaction; order tokens; the sync helper |
| **May start** (0007, unaffected parts: items 7 to 12) | Vite proxy, ports, origin check, error shape |
| **Wait for 0005** (M3) | The place-order route, its reply schema, checkout and the unresolved-attempt screens. This is the first demo step: fix first. |
| **Wait for 0004** (M1, M2) | Staff sign-in, setup, tokens, every staff command, the `store` stream. So the crew queue and sold-out wait. |
| **Wait for 0007** (M4) and 0004 | Status change and availability commands |
| **Waits for the account-picking choice** | The sign-in screen (and a staff list endpoint, if chosen) |

Suggested order: Architect fixes M3, then M1, M2 and M4; a re-check of the changed lines only.

## 8. Not checked

- Render backup windows and cron price (ADR 0002 and report 12); the OWASP scrypt settings against the current guidance; PostgreSQL behaviour of the indexes. No code exists.
- The UX documents as designs: that is QA's. I read them only for contradictions with the ADRs.
- `user-stories.md` and `traceability.md` were not read.

## 9. Notes

Optional, not findings.

- FR-PAY-09 (cancel voids the mock payment, "should") is not mentioned in ADR 0007.
- `account_locked` against `invalid_credentials` shows that a sign-in name exists. Worth weighing with tablet enrolment before hosting.
- Housekeeping: tracker P1-26 still says "Not started"; the requirements README still says "proposed"; `traceability.md` needs its ADR column (report 12).

## Counts

Blocker 0 · Major 4 (M1 to M4) · Minor 7 (m1 to m7)

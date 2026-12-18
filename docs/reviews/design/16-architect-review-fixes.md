# Architect: fixes for review 15

Date: 2026-12-17. Branch: phase-1/kickoff (working tree). Answers `15-code-reviewer-adrs-gate1.md`.

## Findings

| # | Done |
| --- | --- |
| M3 (first demo step) | ADR 0005 uses the contract's reason codes: `price_changed` (new total), `sold_out` (IDs and names), `store_closed`, `invalid_field` (`field`), plus `attempt_expired`, now defined. |
| M1 | ADR 0004: the reset command and setup set `failed_attempts` to 0; Build test added. |
| M2 | ADR 0004: `no_pin` and `account_locked` replies carry `role`; what this reveals is stated. |
| M4 | ADR 0007: the allowed pairs are listed; cancel only from `received`, `in_progress`, `ready`; Build tests added. |
| m1 | The 5th wrong PIN replies `account_locked`. |
| m2 | Codes `setup_done`, `setup_code_expired`, `setup_code_invalid`; one conditional update; concurrency test. |
| m3 | Setup returns a session, the same reply as sign-in. |
| m4 | ADR 0005, Decision 9: only `APP_ENV=development` or `test` allows a purge age of 1; unset counts as hosted. |
| m5 | FR-STORE-03, 04 added to ADR 0006. |
| m6 | ADR 0002 says hourly only. |
| m7 | Deploy checklist no longer claims an order rate limit. |

One addition not in the findings (in ADR 0004): a signed-out "is setup needed" check returning `{ setup_required }`. UX's T-SETUP trigger needs it and no ADR provided it.

## ADR status

- **Accepted:** 0001, 0002, 0003, 0006. The m5 to m7 changes are wording or traceability and change no decision.
- **0002:** the Render Cron Job's cost is still the owner's to approve. The status line excludes it.
- **Proposed, need a Code Reviewer re-check of the changed text:** 0004, 0005, 0007.

## What Build does differently

- Checkout reply reasons come from `packages/shared` with the contract's codes; every failed check on a well-formed request is an outcome, never a bare error.
- New `APP_ENV` variable; add `APP_ENV=development` to `.env.example` and `test` in CI.
- Sign-in and setup replies, codes and tests as in ADR 0004.
- Status changes check the shared transition table.
- The place-order route still waits for the re-check of 0005.

## UX changes needed

Paths are under `docs/ux/phase-1-ordering/`. Suggested wording is UX's to change.

| Where | Change | For |
| --- | --- | --- |
| `contract/02-rules.md:48` (`invalid_field`) | Say what the phone does when `field` is `cart` (there is no field to mark). Recommended: open the cart, as for `sold_out`, with a message (new key). | M3 |
| `contract/02-rules.md`, new row after `:48` | `rejected: attempt_expired`, attempt ends, phone does what R-ATT-5 does: deletes the attempt, name and number, empties the cart, shows `p.unsure.expired` with the attempt's start time, allows a new order. No new copy key. | M3 |
| `flow/04-phone-states.md:71` | Add the `cart` case. | M3 |
| `flow/04-phone-states.md:85-86` | "Discarded" is also triggered by an `attempt_expired` reply, which is not a "start a new attempt with that outcome" case. | M3 |
| `flow/05-tablet-states.md:31` | Trigger is the sign-in reply `no_pin` with role crew, so it shows after the 4th digit. | M2 |
| `flow/05-tablet-states.md:34` | Note that the reply `account_locked` carries the role that picks `t.signin.locked.crew` or `.manager`. The 5th-wrong trigger already matches. | M2, m1 |
| `flow/05-tablet-states.md:9` | Trigger is the setup-needed check; also shown when sign-in replies `no_pin` with role manager. | M2 |
| `flow/05-tablet-states.md:9` and `flow/03-tablet-flow.md:8` | Give T-SETUP a "Go to sign in" action (`t.act.goSignin`). After a manager reset, setup is needed again, and without it crew with PINs cannot sign in on a signed-out tablet. | M1, M2 |
| `flow/05-tablet-states.md:14-15`, new row | "Expired code" state for `setup_code_expired`. | m2 |
| `flow/07-tablet-copy.md`, after `:23` | New key `t.setup.err.code.expired`. Suggested: "That setup code has expired. Ask the person who installed the system for a new one." | m2 |

No change for m3: `flow/05:20` and `flow/03:24` (queue, signed in) now match.

## Requirements changes needed

| Where (`docs/requirements/phase-1-ordering/`) | Change |
| --- | --- |
| `non-functional.md:58` (NFR-DATA-08) | Range is 2 to 83 on a hosted deployment; 1 is allowed only on developer machines and CI. Verification: hosted start-up with 1 is refused. |
| `user-stories.md`, near `:227` | Matching acceptance criterion. |
| `functional.md:56` (FR-CHK-17) | Returning the accepted order is limited to 24 hours after its creation; after that the reply is a rejection that sends the customer to the store. |
| `functional.md`, FR-AUTH or NFR-SEC | Record that sign-in tells a signed-out caller that a named account has no PIN or is locked, and its role (checked against NFR-SEC-03: it returns no staff data beyond this). |
| Already raised in report 12, still open | Rate limits and the 24-hour setup-code expiry. |

## Still with the owner (not decided)

1. Tap a name or type a name at sign-in. Recommended: tap a name (UXQ1 already assumes it, and it is quicker on a counter tablet); it then needs a signed-out staff list endpoint in ADR 0004 and a check of NFR-SEC-03. It blocks the sign-in screen only.
2. The paid Render Cron Job. Recommended: approve it. It blocks hosting only.

## Checks

Documents only; no code or tests changed, so no commands were run.

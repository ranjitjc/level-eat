# Code Reviewer: re-check of ADRs 0004, 0005 and 0007

Date: 2026-12-17 · Branch: phase-1/kickoff (working tree) · Reviewer: Code Reviewer agent

## 1. Verdict

**ADRs APPROVED.** M1 to M4 and m1 to m7 are closed, with no new blocker or major in the ADR text. The UX documents have not yet caught up (U1 to U3), and they hold back parts of frontend Build.

| ADR | Verdict | Note |
| --- | --- | --- |
| 0001 Stack | **APPROVED**, rightly Accepted | |
| 0002 Hosting | **APPROVED**, rightly Accepted | The Cron Job cost is **not** approved; the status line and the ADR index say so |
| 0003 Real-time sync | **APPROVED**, rightly Accepted | 0005 narrows its purge age range on hosted servers and says so |
| 0004 Staff sign-in | **APPROVED**: may be marked Accepted | n2; list endpoint still open (owner) |
| 0005 Lost place-order reply | **APPROVED**: may be marked Accepted | n1 |
| 0006 Order creation | **APPROVED**, rightly Accepted | m5 closed |
| 0007 Commands and wiring | **APPROVED**: may be marked Accepted | |

## 2. What was reviewed

- Reports 15 and 16; ADRs 0004, 0005 and 0007; the diff of ADRs 0001 to 0003, the ADR index and `docs/architecture/`; ADR 0006's status and requirement lines.
- Against the contract (statuses and rules), tablet states and copy, phone states and copy, the functional requirements, part of the non-functional requirements and the task tracker.

**Accepted statuses.** The 0001 to 0003 changes against the last commit are the Gate 1 updates that report 15 approved. Report 16 lists only m5 to m7 since then, and I saw no changed decision. Limit: the version report 15 read was never committed, so I could not diff against it.

## 3. Checks run

| Command | Result |
| --- | --- |
| `pnpm lint` | Passed (ESLint and Prettier) |
| `pnpm test` | Passed: 29 tests, 29 pass, 0 fail, 0 skipped (script tests; no workspace packages yet) |
| `pnpm install`, `typecheck`, `build`, `test:e2e`, `audit` | Not run: only files under `docs/` are changed, and there are no apps or packages |

## 4. Earlier findings

| # | Status | Evidence |
| --- | --- | --- |
| M1 | Closed | The reset command and the setup update set `failed_attempts` to 0; lock, reset, set up, sign in is a Build test (0004) |
| M2 | Closed in the ADR | `no_pin` and `account_locked` carry `role`, and what this reveals is stated. UX side: U2 |
| M3 | Closed in the ADR | Codes match contract section 2; `sold_out` returns names, `invalid_field` the field; `attempt_expired` is defined. UX side: U1 |
| M4 | Closed | Allowed pairs match contract section 1; cancel only from `received`, `in_progress`, `ready`; tests named (0007) |
| m1 | Closed | The 5th wrong PIN replies `account_locked` |
| m2 | Closed | Three codes named; one conditional update; concurrency test |
| m3 | Closed | Setup returns a session, same shape as sign-in |
| m4 | Closed | Only `APP_ENV` `development` or `test` allows a purge age of 1; unset counts as hosted |
| m5 | Closed | FR-STORE-03, 04 linked in 0006 |
| m6 | Closed | 0002 says hourly only |
| m7 | Closed | The checklist no longer claims an order rate limit |

**The signed-out "setup needed" check (0004): acceptable.** It returns one boolean: the store's manager has no PIN. It returns no name, ID, role list or session. A caller learns that setup is pending (first run, or after a manager reset) but still needs a 50-bit code, limited by device, IP and store, that expires in 24 hours. `setup_done` already reveals the same fact. A caller could use setup tries to trip the 40-failure store pause, which the ADR's consequences already cover for sign-in and leave to the hosting decision. See n2.

## 5. Open findings

No blockers. No open finding is against an ADR's decision.

| # | severity | what's wrong | where | breaks | owner | fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| U1 | Major | `invalid_field` with `field: "cart"` has no field to mark and no wording, so the customer would see nothing. `attempt_expired` has no contract row, and "Discarded" lists only the 24-hour timer. | `docs/ux/phase-1-ordering/contract/02-rules.md:48-49`; `flow/04-phone-states.md:71,85-86` | Contract is the source of truth; copy is word for word; nothing fails silently (ADR 0005, Decision 7) | UX | Contract row for `attempt_expired` (copy `p.unsure.expired` exists); `cart` behaviour and a new copy key; phone states match |
| U2 | Major | After a manager reset, setup is needed again and T-SETUP has no way to sign-in, so crew with PINs on a signed-out tablet are stuck until the manager finishes setup. `setup_code_expired` has no state or wording. | `flow/05-tablet-states.md:9,14-15`; `flow/07-tablet-copy.md:22-23`; `flow/03-tablet-flow.md:8` | FR-AUTH-10; ADR 0004 refusals | UX | "Go to sign in" on T-SETUP (`t.act.goSignin` exists); an expired-code state and key |
| U3 | Minor | Triggers do not name the replies: `no_pin` with role crew or manager, `account_locked` with role, setup-needed check. The copy already exists. | `flow/05-tablet-states.md:9,31,34` | Traceability to ADR 0004 | UX | Triggers name the replies |
| n1 | Minor | Two requirements are wider than the ADR: FR-CHK-17 returns an accepted order with no time limit (ADR: 24 hours); NFR-DATA-08 allows 1 everywhere (ADR: not on hosted). A phone following FR-CHK-23 does not retry after 24 hours. | `docs/requirements/phase-1-ordering/functional.md:56`; `non-functional.md:58` | Requirement and ADR disagree | Requirements | Wording as in report 16 |
| n2 | Minor | NFR-SEC-03 refuses every "staff data request" without a session. The requirements change in report 16 covers `no_pin` and `account_locked` but not the setup-needed check. | `non-functional.md:35`; ADR 0004, "First run" | NFR-SEC-03 | Requirements | The recorded exception includes `{ setup_required }` |

## 6. UX changes in report 16: what they block

| Report 16 row | Blocks Build? |
| --- | --- |
| `invalid_field` with `cart` (contract, phone states) | **Yes**, that case in the phone checkout (U1). The server reply may be built |
| `attempt_expired` contract row and "Discarded" trigger | No: ADR 0005 and existing copy give the behaviour. Add the row before phone checkout is finished |
| T-SETUP "Go to sign in" | **Yes**, T-SETUP is not finished without it (U2) |
| Expired-code state and `t.setup.err.code.expired` | **Yes**, that state's text only (U2) |
| `no_pin`, `account_locked`, setup-needed triggers | No (U3) |

## 7. What Build may start

**Tracker gate first.** `docs/plan/phase-1-tasks.md` still makes backend Build (P1-15) depend on gate 2 (P1-14), and frontend (P1-16) on P1-15. Starting before gate 2 is the owner's call, to be recorded by the Chief of Staff.

As far as the ADRs go:

| Status | Work |
| --- | --- |
| **May start, backend** | All of it for the demo path: workspace and CI, shared package, schema and seed, place-order with the attempt key, sync streams, purge, sign-in, setup, sessions, lockout, the `store` stream, status and availability commands |
| **May start, frontend** (after its tracker dependency) | Phone app, including checkout and the unresolved-attempt screens, except the `cart` message (U1); crew queue, status and sold-out screens |
| **Waits for UX** | The `cart` message; the T-SETUP sign-in action and expired-code text |
| **Waits for the owner** | T-SIGNIN and any staff list endpoint. UX draws "tap a name", which ADR 0004 does not yet provide. If the owner has chosen it, the Architect adds the endpoint (and its NFR-SEC-03 exception) and it gets a short re-check before that route is built |
| **Waits for the owner, hosting only** | The Render Cron Job |

The sign-in screen is on the demo path, so the account-picking choice is the most urgent open item.

## 8. Not checked

- The UI designs being written in `docs/ui/`, and the UX documents as designs.
- Render prices and backup windows; the scrypt settings against current OWASP guidance. No code exists.

## 9. Notes

Optional, not findings.

- ADR 0005: a request that fails the envelope check (for example a body over the size bound) gets no outcome and stays unresolved for 24 hours. Set the bound well above any real cart.
- ADR 0004: ten tries on a locked or no-PIN account block that tablet's sign-ins for 15 minutes.
- ADR 0004: say whether the setup code is accepted in lower case or with spaces.

## Counts

Open: Blocker 0 · Major 2 (U1, U2, both UX) · Minor 3 (U3, n1, n2). Against the ADRs' decisions: none.

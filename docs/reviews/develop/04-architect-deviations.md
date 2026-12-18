# Architect: backend review findings (M1, m1, m5, deviations)

## Result

M1: agreed, the code keeps ADR 0003's guarantees. Writers hold the store mutex across the transaction and the push (`apps/api/src/context.ts`), and the baseline read, registration and send run under the same mutex. No code change to the protocol is needed. This was checked by reading; no tests were run.

## Records

| ADR | Status | Covers | Requirements |
| --- | --- | --- | --- |
| 0008 (new, amends 0003) | Proposed | Under-lock baseline, `hello` on `unavailable`, new Build test | NFR-SYNC-01 to 07; NFR-REL-01, 03; FR-ORDER-04, 11 to 14 |
| 0009 (new, amends 0002) | Proposed | No-build runtime (Node >=22.18), `STORE_ALWAYS_OPEN`, purge without `PIN_PEPPER` | NFR-OPS-01; NFR-DATA-09; FR-STORE-04, 05 |

0002 and 0003 changed only in their Status lines. Also updated: the ADR index, `real-time-sync.md`, `system-overview.md`, `deploy-checklist.md`.

## What Build must do

- **Backend Build:** replace the racing test with the forced one in ADR 0008, Decision 5.
- **Backend Build (before hosting, not the demo):** make `purge` load only `DATABASE_URL`, `PURGE_AGE_DAYS` and `APP_ENV` (ADR 0009).
- The `STORE_ALWAYS_OPEN` test asked for in m1 is still open (Backend Build).

## Open questions

None.

## Next

The Code Reviewer reviews ADR 0008 and 0009. On approval their status becomes Accepted.

# Code Reviewer final check: ADR fixes, layout and guard tests

Date: 2026-12-17 · Branch: phase-1/kickoff (working tree) · Reviewer: Code Reviewer agent

## 1. Verdict

**APPROVED.** S1, M1, M2, M3, the section 9 notes and T1 are fixed. No blockers, majors or minors are open from this check.

| Item | Verdict |
| --- | --- |
| S1 repeat `hello` | **APPROVED** |
| M1 large replay | **APPROVED** |
| M2 cursor above the server's number | **APPROVED** |
| M3 masking wording | **APPROVED** |
| Section 9 notes (1 to 3) | **APPROVED** |
| ADR 0001 | **APPROVED** |
| ADR 0002 | **APPROVED** (from report 09; not re-read) |
| ADR 0003 | **APPROVED** |
| `scripts/guards.test.ts` (T1) | **APPROVED** |
| `.claude/hooks/layout.json` | **APPROVED** |

The ADRs stay **Proposed** until requirement IDs are linked (`docs/adr/README.md`).

## 2. What was reviewed

Reports 09 and 10; ADR 0003; ADR 0001; `docs/adr/README.md`; `real-time-sync.md`, `data-model.md`, `deploy-checklist.md`; `git diff` of `.claude/hooks/layout.json` and `scripts/guards.test.ts`; the write rules in `role-guard.mjs`.

## 3. Checks run

Run on **Node 20.20.2**, the default in this session. The repo wants >=22.13 <23 (pnpm warned). I did not switch to Node 22.

| Command | Result |
| --- | --- |
| `pnpm install --frozen-lockfile` | Passed (engine warning) |
| `pnpm test` | **Passed**: 29 tests, 29 pass, 0 fail, 0 skipped, 0 todo. No workspace packages yet, so these are the script tests. |
| `pnpm lint` | Passed (ESLint and Prettier) |
| `pnpm typecheck`, `pnpm build` | Not rerun: not asked for, and there are no packages yet |
| `pnpm test:e2e`, `pnpm audit` | Not run: no apps or server, no dependency change in the reviewed diff |

## 4. Evidence

| Item | Evidence |
| --- | --- |
| S1 | ADR 0003 Decision 9 "Subscription limits" (lines 94 to 99): one subscription per stream and per `order_id`, repeats ignored with no read, 20 subscriptions and 20 `hello` messages per socket, 20 per `hello` in the schema, Build test. Security line 196 and `real-time-sync.md` "Flow" step 2 agree. |
| M1 | Decision 5 step 2 (lines 43 to 45): a replay over 64 KB becomes a snapshot; Build test; Consequences line 169. |
| M2 | Decision 5 step 2 and line 49: a cursor above S gets a snapshot that lowers the cursor; Build test; Consequences line 170; checklist line 73; `real-time-sync.md` agrees. |
| M3 | ADR 0001 line 111, ADR 0003 line 179 and `data-model.md` "Personal data" now say the same: stored unmasked, masked in what the server sends. |
| Notes | `head` shape for `store` (ADR 0003 line 138); `store`-stream rows hold no personal data (line 119, `data-model.md` line 42); three streams in the ADR index. |
| T1 | The test diff only renames `apps/web` paths to `apps/customer` or `apps/crew` and adds one allow assertion for `apps/crew/`, with the reason in a comment. No assertion was removed, skipped or loosened. |
| Layout | Adds `apps/customer/` and `apps/crew/` in place of `apps/web/`, matching ADR 0001 "Folder layout". `pnpm-lock.yaml` is not listed; `role-guard.mjs` gives it to both Build agents. |

The Architect's choices (20 and 20, repeats ignored, 64 KB) are sound and consistent with each other.

## 5. Findings

None.

## 6. Not checked

- The tests on Node 22: run `pnpm test` under Node 22 (`nvm use`), or rely on CI on the pull request.
- ADR text was checked as it stands. The files are untracked, so there is no diff to show that nothing outside report 10's list changed.
- The open items from report 09 that are not ADR fixes (the lost place-order response in section 6, and the report 02 findings) were not rechecked.

## 7. Notes

Optional, not findings.

- A phone already holding 19 order subscriptions on an open socket that places another order would send a 21st subscription and be closed. It recovers on reconnect by subscribing to the 19 newest (Decision 9), so this costs one reconnect in a very unlikely case.

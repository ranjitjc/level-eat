# Code review: Phase 1 backend, re-check

18 Dec.

## Verdict

**CHANGES NEEDED**, for one reason only: the API tests have still not been run by a reviewer (B1). On reading, M1, M2 and m1 to m7 are fixed, and I found no new defect in the changed code.

**ADR 0008: APPROVED. ADR 0009: APPROVED.** These do not depend on B1.

## What was reviewed

- Branch `phase-1/kickoff` (HEAD `6ee6cd0`), uncommitted work. The backend files are untracked, so git cannot show what changed since review 03. I followed the file list in `05-backend-fixes.md`.
- Read: `sync/hub.ts`, `staff/auth.ts`, `input.ts`, `app.ts`, `cli.ts`, `config.ts`, `orders/create-order.ts`, `limits.test.ts`, `sync.test.ts`, `staff.test.ts`, `purge-and-setup.test.ts`, `helpers.ts`, `check-node.mjs`, both `package.json` files, `pnpm-workspace.yaml`. For context: `context.ts`, `events.ts`, `commands.ts`, `orders/commands.ts`, `purge.ts`, `packages/shared` (`api.ts`, `fields.ts`, `sync-client.ts`).
- Against review 03, ADR 0003, 0008 and 0009, and the deploy checklist.

## Checks run

This shell has **Node 20.20.2**. The role guard allows only the exact check commands, so I could not put Node 22 on the path, and I did not try to work round it.

| Command | Result |
| --- | --- |
| `pnpm --filter @level-eat/api test` | **Not run**: stopped by `check-node.mjs`, "Please use Node 22 ... This is Node 20.20.2". 0 tests. It stops before the database, so I do not know whether 127.0.0.1:5433 is up |
| `pnpm --filter @level-eat/shared test` | 19/19 passed (on Node 20) |
| `pnpm test:scripts` | 31/31 passed (on Node 20) |
| `pnpm --filter @level-eat/api typecheck` | Passed |
| `pnpm --filter @level-eat/shared typecheck` | Passed |
| `pnpm typecheck` | Failed in Frontend Build's `packages/design-system/src/layout.tsx:57` (TS2540). The root `tsc` step and `shared` passed; `apps/api` was cut off here and passed on its own run |
| `pnpm lint` | ESLint: 1 error, 4 warnings, all in `apps/customer`; no backend file reported. **Prettier did not run** (it follows ESLint) |
| `pnpm audit --prod` | No known vulnerabilities |
| `pnpm audit` | 4 moderate, all under `apps/customer > vite-plugin-pwa > workbox-build > glob`. The esbuild advisory is gone |
| `pnpm install`, `pnpm test`, `pnpm build`, `pnpm test:e2e` | Not run. Install would change `node_modules` while Frontend Build works; `pnpm test` stops on Node 20; the API's build is the same `tsc` as its typecheck; the apps are unfinished |

## Findings

| # | Severity | What's wrong | Where | Breaks | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| B1 | Blocker (check not completed, not a code defect) | The API tests have not been rerun by a reviewer. "93/93" is the author's claim only | `apps/api/test/`; `apps/api/package.json:11` | Review rule: rerun, don't trust | Chief of Staff | The reviewer's session starts with Node 22 on its path (for example the user runs `nvm alias default 22`, then restarts the session), the database is up, and `pnpm --filter @level-eat/api test` is green on the reviewer's run |

No major or minor findings.

## Earlier findings (by reading; their tests not run by me)

| # | State |
| --- | --- |
| M1 | Closed. ADR 0008 records both departures. The forced test (`sync.test.ts:154-178`) would fail if the read moved outside the lock: the command would commit during the pause |
| M2 | Closed. Failed send, slow consumer, pong timeout and both limits in `limits.test.ts`; lost push and 4401 after reset in `sync.test.ts` |
| m1 | Closed. ADR 0009; accept and refuse cases at 03:00 New York |
| m2 | Closed. Over the limit closes with 1013, counted under the store lock |
| m3 | Closed. Control characters and lone surrogates refused or unmatched; strict UUID for store IDs |
| m4 | Closed. Reset of the count and session insert share one transaction holding the staff row; `reset-manager` also updates the row before revoking |
| m5 | Closed. `loadPurgeConfig` reads three settings; the test runs the command with no pepper |
| m6 | Closed. Seen working: the API test command stopped with the Node 22 message |
| m7 | Closed. Override in place, advisory gone from `pnpm audit`. `db:generate` not rerun by me |

## The old racing sync test

**Not a finding.** `sync.test.ts:140-151` is still there beside the forced test. ADR 0008 Decision 5 replaces the *required* test, and that test now exists. The old one asserts something true under any timing (numbers stay contiguous and end at the committed one), and deleting a test needs the user's say. Keep it. Its name promises an overlap it does not force, so a rename would help (optional).

## ADRs

- **0008: APPROVED.** The context names the finding and requirements, the options are real, and the code matches Decisions 1 to 5. Its main risk, a new event writer that skips the mutex, is stated. Among the files read, events are written only through `writeStore`.
- **0009: APPROVED.** The code matches all three decisions. It does not contradict ADR 0002 beyond the amendment it states, and the purge job holds less than before.
- **Architect, on acceptance:** set both to Accepted, and update the "(Proposed)" mention in ADR 0003's status line. ADR 0009 Decision 3 ("Until then the command still requires the pepper") and the deploy checklist line "First confirm `purge` runs without it" are now out of date.

## Not checked

- Every API test, a migration on a real database, `pnpm dev`, `pnpm e2e:serve`, CI, sync timing and load.
- Prettier on the backend files.
- After B1: place one order with both apps open and move it to Picked up.

## Notes (optional)

- **Demo, 23 Dec:** this machine defaults to Node 20, so `pnpm dev` will stop with the Node 22 message. Run `nvm use` first, or change the default.
- A token over 20 subscriptions gets 1013 and the client retries. If that client had been live before, the backoff may restart at 250 ms each time. It takes more than 20 live sockets on one token, so it is not a demo risk.
- For hosting: Node's type stripping does not apply under `node_modules`. It works here because `@level-eat/shared` is a workspace link; a deploy that copies the package in (such as `pnpm deploy`) would fail to start. Worth a line in ADR 0009.
- Commit `pnpm-lock.yaml` together with Frontend Build's `package.json` files.

## B1 follow-up (18 Dec, after the owner started the database and set Node 22 as default)

- **Node in the reviewer's shell:** still 20.20.2. `node -v` on its own is blocked by the role guard; the version comes from the test command's output.
- `pnpm --filter @level-eat/api test`: **not run**. `check-node.mjs` stopped it: "Please use Node 22 (22.18 or later ...). This is Node 20.20.2." **0 passed, 0 failed.** The database was not reached.
- I did not try to run Node 22 from `~/.nvm/versions/node/`: the guard allows only the exact check commands.
- **B1: still open.** The new nvm default has not reached this session's environment.
- **Backend overall: CHANGES NEEDED**, on B1 only. No code defect is open; ADR 0008 and 0009 stay APPROVED.
- **To close:** restart the whole Claude Code session from a new terminal where `node -v` shows 22, then repeat this one command.

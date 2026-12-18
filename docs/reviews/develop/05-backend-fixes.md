# Backend Build: fixes from the backend code review

18 Dec, branch `phase-1/kickoff`, nothing committed. All Backend Build findings are fixed. The repo-wide checks are still red because of Frontend Build's unfinished code (see Checks).

## Findings

| Finding | What was done |
| --- | --- |
| B1 (Chief of Staff) | Database up, Node 22: API tests 93/93 on my run. The reviewer still needs to rerun them |
| M1 (Architect) | No protocol change needed. The ADR 0008 Decision 5 test is added (`sync.test.ts`, with a seam `onBaselineRead`); it fails when the read is moved outside the store lock (tried, then restored) |
| M2 | New `limits.test.ts`: failed send, slow consumer, pong timeout, per-IP limit, per-token limit. `sync.test.ts`: 4401 after `reset-manager`, and a push that never reaches a socket shows in the next head |
| m1 | Tests: `STORE_ALWAYS_OPEN=true` in development accepts an order at 03:00 New York; off, or hosted, refuses it |
| m2 | Over 20 subscriptions per token the socket closes with 1013, never `unavailable`; the count is now taken under the store lock |
| m3 | Control characters and lone surrogates: `invalid_field` (`first_name`) on an order, no match for a sign-in name. Store IDs use the strict UUID pattern (`src/input.ts`) |
| m4 | Count reset and session insert are one transaction holding the staff row; the test forces a PIN reset in between and fails on the old code |
| m5 | `purge` reads only `DATABASE_URL`, `PURGE_AGE_DAYS`, `APP_ENV` (`loadPurgeConfig`); the test runs the command with no pepper |
| m6 | `scripts/check-node.mjs` stops `dev`, `test`, `setup:env`, `db:up`, `e2e:*` and the API scripts with "Please use Node 22"; tried on Node 20 |
| m7 | `pnpm-workspace.yaml` overrides `@esbuild-kit/core-utils>esbuild` to `^0.25.0`; esbuild 0.18 is gone from the lockfile and `db:generate` still runs ("No schema changes") |
| ADR 0008, 0009 | Nothing else required: every event writer takes the lock before its transaction, and `erasableSyntaxOnly` is set for the API and shared. Both ADRs are still Proposed (Code Reviewer) |

## Changes for the clients

No change to `packages/shared`. A token's 21st subscription now closes the socket (1013), which `createSyncClient` treats as a reconnect. Frontend Build needs to do nothing. No storage change or migration, and no new setting.

## Checks (Node 22)

| Check | Result |
| --- | --- |
| API tests | 93/93 |
| Shared tests / script tests | 19/19, 31/31 |
| Typecheck and build, root scripts, shared and API | Pass |
| ESLint and Prettier on `apps/api`, `packages/shared`, `scripts`, root files | Pass |
| `pnpm typecheck`, `pnpm build`, `pnpm test` | **Fail** in `packages/design-system`: `src/layout.tsx` 57 and 59, TS2540 |
| `pnpm lint` | **Fail**: 1 error in `apps/customer` (`src/screens/unsure.tsx`, unused `zonedParts`), 4 warnings |
| `pnpm audit --prod` | No known vulnerabilities |
| `pnpm audit` | **4 moderate**, all `apps/customer > vite-plugin-pwa > workbox-build > glob` (and its `minimatch`) |
| My own API on port 3111 | Health and menu answered; stopped afterwards |
| `pnpm test:e2e` | Not run (apps unfinished) |

## Files

`apps/api/src/`: `input.ts` (new), `app.ts`, `cli.ts`, `config.ts`, `sync/hub.ts`, `staff/auth.ts`, `orders/create-order.ts`. `apps/api/test/`: `limits.test.ts` (new), `helpers.ts`, `sync.test.ts`, `staff.test.ts`, `purge-and-setup.test.ts`. `apps/api/package.json`, `scripts/check-node.mjs` (new), `scripts/env.test.ts`, `package.json`, `eslint.config.js` (Node globals for `scripts/*.mjs`), `pnpm-workspace.yaml`, `pnpm-lock.yaml`, build notes 01 to 03.

`pnpm-lock.yaml` also carries the dependencies Frontend Build added: commit it with their `package.json` files.

## Open points

1. **Frontend Build:** fix the typecheck and lint errors above. Its progress file asked for no root-file change at the time of this report.
2. **Frontend Build, Architect:** the new audit advisories are build-time only, under `vite-plugin-pwa`. Recommended: accept and record for the demo.
3. **Chief of Staff:** ADR 0008 says to replace the old racing test. I added the forced test and kept the old one, since nothing may be deleted without approval. Recommended: leave it.

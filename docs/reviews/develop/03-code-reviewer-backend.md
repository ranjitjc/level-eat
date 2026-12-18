# Code review: Phase 1 backend

## Verdict

**CHANGES NEEDED.** I found no security hole or broken requirement on the demo path by reading the code, but the API tests did not run (no database), two accepted-ADR deviations are not recorded, and some connection safeguards have no test.

## What was reviewed

- Branch `phase-1/kickoff`, uncommitted work: `apps/api/`, `packages/shared/`, `scripts/`, root setup files, `docker-compose.yml`, CI. Frontend Build's folders were ignored.
- Against ADR 0001 to 0007, the UX contract (statuses, rules, shared wording), the requirements, the build notes and the deploy checklist.
- `e2e/playwright.config.ts` and `e2e/README.md` also show as modified. They belong to the Test Author and were not reviewed.
- The drizzle snapshot JSON was not read, and the migration SQL was only compared with `schema.ts` by eye.

## Checks run

This shell has **Node 20.20.2**, not Node 22. Every pnpm command warned `Unsupported engine`. I could not switch versions.

| Command | Result |
| --- | --- |
| `pnpm install --frozen-lockfile` | Passed |
| `pnpm typecheck` | Passed |
| `pnpm lint` | Passed (ESLint and Prettier) |
| `pnpm test` | **Failed**: shared 19/19 passed; API ran **0 tests**, `PostgreSQL is not reachable`, `ECONNREFUSED 127.0.0.1:5433` |
| `pnpm --filter @level-eat/api test` (retried later) | **Failed** the same way |
| `pnpm --filter @level-eat/shared test` | 19/19 passed |
| `pnpm test:scripts` | 30/30 passed |
| `pnpm build` | Passed |
| `pnpm audit --prod` | No known vulnerabilities |
| `pnpm audit` | 1 moderate (dev only, finding m7) |
| `pnpm test:e2e` | Not run, as briefed |

The role guard does not allow `docker` or `pnpm db:up`, so I could not start the database. I started no container.

## Deviations (build notes, section 3)

| Deviation | Code | Needs the Architect? |
| --- | --- | --- |
| Baseline read and sent under the store lock, no buffer | Acceptable. No commit can fall between the read, the registration and the send, so it gives the guarantee of ADR 0003 Decision 5 | **Yes**: it replaces an accepted procedure (M1) |
| `unavailable` gained `hello` | Acceptable. `ref` alone is ambiguous across several hellos | **Yes**: protocol change to ADR 0003 (M1) |
| `STORE_ALWAYS_OPEN` | Acceptable, see below | Yes, a short note: it switches off FR-STORE-04 in dev and test (m1) |
| API runs TypeScript, no emitted build, Node >= 22.18 | Acceptable for Phase 1. `erasableSyntaxOnly` is set for the API | Yes, a short note before hosting: ADR 0002 says "Node 22 build" (m1) |

**Can `STORE_ALWAYS_OPEN` be on when hosted?** Not with a correct configuration. `apps/api/src/config.ts:59` ignores it when `APP_ENV` is `hosted`; unset or empty counts as `hosted` (`config.ts:10,43`); any other value refuses to start; a test covers the unset case (`purge-and-setup.test.ts:127`, not run today). The deploy checklist requires `APP_ENV=hosted`. The one remaining route is a host wrongly set to `development` or `test`, which would also relax the purge-age floor.

## Findings

| # | Severity | What's wrong | Where | Breaks | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| B1 | Blocker (check not completed, not a code defect found) | The API tests (orders, staff, sync, purge, logs) have not been run by a reviewer, and nothing was run on Node 22. "All pass" is still only the author's claim | `apps/api/test/` | Review rule: rerun, don't trust | Chief of Staff | Database up (`pnpm db:up`) and Node 22, then `pnpm test` rerun by the reviewer and green. On Node 20 the socket tests and `pnpm dev` would fail anyway |
| M1 | Major | Two departures from ADR 0003 are only in the build notes: no subscribe-then-buffer step, and a new `hello` field | `apps/api/src/sync/hub.ts:252-259,272-296`; `packages/shared/src/sync.ts:141-142` | ADR 0003, Decisions 5 and 7 (including its "force a commit between read and send" build test) | Architect | ADR 0003 amended to match the code, or the code changed to match it |
| M2 | Major | No test for: a failed send closing the socket (ADR 0003 asks to "test both paths"), the per-IP and per-token socket limits, the slow-consumer cut-off, the pong timeout. The test titled "... and a reset made by command" exercises only sign-out and expiry, so 4401 after `reset-manager` is untested | `apps/api/src/sync/hub.ts:139,159,186-193,269`; `apps/api/test/sync.test.ts:213-227` | ADR 0003 Consequences; ADR 0004 Sessions | Backend Build | A test for each, and the reset case added or the title corrected |
| m1 | Minor | `STORE_ALWAYS_OPEN` and the no-build runtime are not in any ADR. Its `true` path in development also has no direct test | `apps/api/src/config.ts:59`; `apps/api/package.json:7` | CLAUDE.md, ADR rule | Architect (note), Backend Build (test) | A line in an ADR each; one test that the flag accepts an order outside hours |
| m2 | Minor | Over the 20-per-token limit the server answers `unavailable`. For an order, the client marks it `gone` and the phone is told to delete its only token; for the store, the tablet signs out | `apps/api/src/sync/hub.ts:269`; `packages/shared/src/sync-client.ts:255-262` | ADR 0003, Decision 12 (`unavailable` means purged) | Backend Build | A limit refusal closes the socket (or has its own reason) and never reads as "purged" |
| m3 | Minor | A NUL character passes the name check, then PostgreSQL rejects the insert: 500, so the phone's attempt stays unresolved and every retry fails. Same 500 for `sign_in_name` with NUL, and for a `store_id` of 36 hyphens (passes the loose regex) | `packages/shared/src/fields.ts:9-12`; `apps/api/src/staff/auth.ts:88`; `sync/hub.ts:227` | ADR 0005, Decision 7 (every failed check gives an outcome) | Backend Build | `invalid_field` for control characters; use the strict UUID pattern from `app.ts:42` |
| m4 | Minor | Sign-in resets the count and creates the session in two separate statements. A manager's PIN reset landing between them revokes sessions first, then the old-PIN session is inserted and survives | `apps/api/src/staff/auth.ts:141-147` | ADR 0004, Sessions (a PIN reset revokes) | Backend Build | Both in one transaction holding the staff row |
| m5 | Minor (before hosting) | `purge` loads the whole config, so the hosted Cron Job also needs `PIN_PEPPER`; ADR 0002 gives it only `DATABASE_URL` and `PURGE_AGE_DAYS`. Without it the job fails and data is not purged | `apps/api/src/cli.ts:14`; `config.ts:9` | ADR 0002, "While the API is stopped"; NFR-DATA-09 | Backend Build, or Architect for the checklist | `purge` needs only its own settings, or the ADR and checklist list the pepper |
| m6 | Minor | `engines` needs Node >= 22.18 but nothing enforces it. With this machine's default Node 20, `pnpm dev` starts Docker and then fails on `node src/cli.ts` | `scripts/dev.ts:6-11`; `package.json:8-10` | NFR-OPS-01; demo risk | Backend Build | Scripts stop at the start with "use Node 22", or `engine-strict` |
| m7 | Minor | `drizzle-kit` brings a deprecated `esbuild` 0.18 with a moderate advisory (GHSA-67mh-4wv8-2f99). It concerns esbuild's dev server, which this use does not start | `apps/api/package.json:30` | `pnpm audit` | Backend Build | Accept and record, or override the version |

## Security: what held on reading

- Every HTTP body and socket message is checked with zod, with size limits; path IDs are checked.
- Staff endpoints and the store stream take store and role from the session, never the request.
- Tokens are 256 random bits, stored only as hashes; PINs are peppered scrypt compared in constant time; attempts are counted before the check.
- Logs drop error messages and raw URLs; no body or socket payload is logged.
- Phone numbers are masked in live events, replays and snapshots; order and catalog streams carry no name, number or staff identity.
- The database and API bind to loopback; `.env.example` holds placeholders only; no new outbound request.

## Not checked

- Any API test, migration against a real database, `pnpm dev`, `pnpm e2e:serve`, and CI itself. Please run `pnpm db:up && pnpm test` on Node 22, then place one order and move it to Picked up with both apps open.
- `purge --all` uses a far-future date (`purge.ts:19`); only the test I could not run proves PostgreSQL accepts it.
- Sync timing and load targets (the build notes say they are not measured).
- CI's end-to-end step stays red until both apps exist.

## Notes (optional)

- Optional extra guard: refuse `APP_ENV=development` or `test` when `HOST` is not a loopback address.
- For Frontend Build: a tablet left connected past New York midnight keeps yesterday's finished orders until it resubscribes; filter by `status_changed_at` or resync (FR-QUEUE-07).
- Reseeding writes no catalog event, so reload open apps after `pnpm db:seed` (it runs on every `pnpm dev`).
- The setup-code hash is compared with `!==` (`auth.ts:186`). Low risk with a hash and rate limits.
- A few queries filter by ID without `store_id` (`hub.ts:396,462`; `create-order.ts:66`). The IDs come from the server, so nothing leaks.

# Code review: two pre-release fixes for v0.1.0

18 December 2026

## Verdict

**APPROVED.** No blockers or majors: the secret-in-log scan still catches every secret wherever application code could write it, and the version bump matches the design system.

## What was reviewed

Branch `phase-1/kickoff`, uncommitted changes to:

- `apps/api/test/purge-and-setup.test.ts` and `apps/api/test/sync.test.ts`, against `docs/reviews/develop/12-backend-pin-test.md`, ADR 0001 "Log redaction", `apps/api/src/log.ts`, `app.ts`, `orders/views.ts` and `events.ts`.
- `packages/design-system/package.json` and `src/styles.css`, against `docs/design-system/README.md` and `CHANGELOG.md`.

Not reviewed, as briefed: `CHANGELOG.md`, `docs/releases/`, `docs/reviews/release/` (Release Reviewer), `scripts/` and `docs/guides/` (the owner's work).

## Checks run

| Command | Result |
| --- | --- |
| `pnpm install --frozen-lockfile` | Passed, lockfile up to date |
| `pnpm typecheck` | Passed |
| `pnpm lint` | Exit 1. ESLint passed; Prettier flags one file only, the known stray `.playwright-mcp/page-2026-12-18T14-39-59-388Z.yml` (untracked, not part of this change) |
| `pnpm test` | Passed: design-system 15, shared 19, api 94, crew 40, customer 36, scripts 36; 0 failed, 0 skipped |
| `pnpm build` | Passed |

## Is the scan weaker?

No, for any realistic leak.

- The secret list is unchanged, and every line is still scanned. `'"9046"'` became `'9046'`, which is stricter.
- The first pattern removes `time`, `pid` and `hostname` only where the logger puts them, straight after `level` at the start of a line. The same keys later in a line are still scanned, and the new test shows this for `time`, `pid`, `responseTime`, `pin` and `msg`.
- `responseTime` and the port are removed only just before their fixed messages at the end of a line.
- If the log format changes so that a pattern stops matching, the three `not.toMatch` / `not.toContain` checks fail the test.
- The `req` serializer logs method, route pattern and IP only (`apps/api/src/log.ts:64`), so there is no random client port left to collide with `9046`.
- In `sync.test.ts`, only the holder's own order id is replaced. The number, name, last four digits and the other customer's order id are still checked. The customer view carries no other random id (`apps/api/src/orders/views.ts:14`).

## Version 0.1.2

`package.json` and the `styles.css` header now agree with `docs/design-system/README.md:3` and the 0.1.2 entry in its changelog.

## Findings

| # | Severity | What's wrong | Where | Breaks | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Minor | An empty untracked scratch file is left in the test folder. It is not run and holds nothing, but `git add -A` or `git add apps` would commit it. It is not one of the changes under review. | `apps/api/test/zz-dump.test.ts.tmp` | Repo hygiene | Backend Build | Left out of the commit, and removed once the owner agrees to the deletion |

## Not checked

- `pnpm test:e2e`: not run. The diff changes API test files, a version number and a CSS comment, with no product behaviour.
- The chance failure itself was not reproduced; the fix was judged from the code, and the suite was run once.

## Notes (optional)

- An application log call with the message `request completed` and a `responseTime` field as its last field would be stripped too. This is contrived and needs no change.

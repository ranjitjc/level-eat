# Backend Build: the chance failure in the log-redaction test

18 December 2026, branch `phase-1/kickoff`. Test code only: no product code, API or storage change. Nothing for Frontend Build. No commit made.

## Cause

The test searched the whole log text for the PIN `8317`. Each line also carries numbers that differ on every run: `time`, `pid`, `hostname`, `responseTime`, and the listening port in the first message. Any of them can spell out the PIN. The product did not leak it.

## Fix

- `apps/api/test/purge-and-setup.test.ts`: `withoutRunNumbers` removes only those values before the scan. Each pattern is tied to the place where the logger writes the value (the start of the line, or just before its fixed message at the end). It edits the text and does not parse the JSON, so a repeated key cannot hide a value.
- `apps/api/test/sync.test.ts`: the same fault in the order-stream check for `0142`. The holder's own random order id is replaced before the scan. The other customer's order id is still checked.

## Why it is as strict

- The same secrets are searched for, in every line. No line, field or secret is dropped.
- `8317` under any other key, including a `time`, `pid` or `responseTime` added by application code, or as a message, is still found. A new test proves this, and proves the run's own numbers are removed.
- The log test also fails if the logger's format changes so that the patterns stop matching.
- Stricter in one place: the wrong PIN was searched as `"9046"` (text only) and is now searched as `9046`, so a leak as a number is caught too.

## The other secret-in-log assertions

- Setup code, tokens, attempt key, card numbers and mobile numbers (same test): long values that these run numbers cannot realistically spell. The only ids in the captured log are fixed seed ids.
- `PIN_PEPPER` in the purge command's stderr, and `short-secret` in the config error: fixed words, no chance match.
- Outside the logs: `Duedate`, `2125550111`, `2125550142` and `Testa` cannot realistically collide. `0142` could (fixed above).

## Results

`pnpm --filter @level-eat/api test`, after the last edit: 3 runs, each 5 files and 94 tests passed. Before the last edit (two more format assertions), 5 runs, each 94 passed. The package typecheck, and ESLint and Prettier on `apps/api/test`, pass. The root `pnpm test`, `lint` and `build` were not run, as Frontend Build was editing at the same time and only API tests changed.

To look at real log and socket output, the two test files had a temporary file write added, which was then removed by restoring the copies taken just before. It wrote to the session's scratchpad only.

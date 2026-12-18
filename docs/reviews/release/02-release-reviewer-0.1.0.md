# Release review: LEVEL eat 0.1.0

18 December 2026. Branch `phase-1/kickoff`, HEAD `610c410` plus the uncommitted release files and fixes.

## Verdict: NO-GO

The code is ready, but the notes, checklist and commands still assume pull request #1 will carry it. It was merged before the code, so following them would tag a `main` with no Phase 1 code and leave two reviewed fixes uncommitted.

Failed checks: 1, 7 and 8. All failures belong to Release and are text changes. No product code needs to change.

## The eight checks

| # | Check | Result | Evidence |
| --- | --- | --- | --- |
| 1 | Every change is in the notes | **Fail** | The features in `CHANGELOG.md` match the commits, but every entry cites `(#1)`. `origin/main` is `b8198ec`, the merge of PR #1 at `6ee6cd0`, with no difference in files from `6ee6cd0`. All code commits (`f666f00` to `610c410`) come after it. The pin-test fix and design-system 0.1.2 (review 13) are not in "Changes included". |
| 2 | Every change was reviewed | Pass | Backend: reviews 06 and 07, APPROVED. Apps and e2e: 09 and 10. QA fixes: 11. Uncommitted fixes: 13. QA re-check: Pass, no new issue. No open blocker or major; the four minors of review 11 are listed as known. The UX and design-system doc commits and the agent-rule commits have no verdict of their own, as the notes say. |
| 3 | Checks pass, run here | Pass, with one note | See below. `pnpm lint` exits 1 only for a file Git ignores. |
| 4 | Versions | Pass | `apps/api`, `customer`, `crew` and `packages/shared` are 0.1.0, as in the changelog. `packages/design-system` is 0.1.2, as is `docs/design-system/`. First release, so there is no older client to break. The notes' stale version table is counted under check 8. |
| 5 | No secrets or personal data | Pass | No match in the diff from `6ee6cd0` for private keys, `sk_live_`, `ghp_` or `AKIA`. `.env.example` holds placeholders only, and it is the only `PIN_PEPPER=` match. `.env` is ignored. None seen in the changelog, notes or author's report. `pnpm audit`: 4 moderate, 0 high or critical, reason stated. |
| 6 | Data is safe | Pass | One new migration, `0000_naive_gwen_stacy.sql`, never modified since it was added. The checklist backs up before `pnpm db:migrate` when the local database holds data to keep. |
| 7 | Can be shipped and undone | **Fail** | Settings names match `apps/api/src/config.ts` and `.env.example`; the smoke test is present. The merge step names a PR that is already merged, the commit command omits files, and the rollback does not say which merge to revert (failures 1 to 3). |
| 8 | Notes are true | **Fail** | Failures 1, 4 and 5. |

### Checks run by me, 18 December 2026

| Command | Result |
| --- | --- |
| `pnpm install --frozen-lockfile` | Pass |
| `pnpm typecheck` | Pass |
| `pnpm lint` | Exit 1. ESLint passes; Prettier flags only `.playwright-mcp/page-2026-12-18T14-39-59-388Z.yml`, which Git ignores |
| `pnpm test` | Pass on the first run: design system 15, shared 19, API 94, tablet 40, phone 36, scripts 36; 0 failed, 0 skipped |
| `pnpm build` | Pass |
| `pnpm test:e2e` | Pass: 34 of 34 (`e2e/runs/2026-12-18_1310_610c410/summary.md`). The two `setup-code` stack traces are expected |
| `pnpm audit` | 4 moderate, all under `vite-plugin-pwa > workbox-build` |

`CLAUDE.md` adds no further check.

## Failures

| # | What's wrong | Where | Owner | Fixed means | Blocks |
| --- | --- | --- | --- | --- | --- |
| 1 | The documents say the release reaches `main` through PR #1 and tell the owner to merge it. It is already merged and holds no code. Tagging `main` now would tag a release without the apps. | `CHANGELOG.md` (every `(#1)`); notes: header, "Changes included", "Checks", "Before"; author's report: header, "Commands" | Release | They say PR #1 carried only the earlier documents, and the code goes in a new PR from `phase-1/kickoff` to `main`. The commands include opening it. The tag comes after that merge, with a step to confirm `apps/` is on `main`. No PR number is written until GitHub gives one. | Yes |
| 2 | The staging command omits `apps/api/test/purge-and-setup.test.ts`, `apps/api/test/sync.test.ts`, `packages/design-system/package.json`, `packages/design-system/src/styles.css` and reviews 12 and 13. The release would ship 0.1.1 and the chance test failure. | Author's report, "Commands" | Release | All six are staged by path, with this report. `scripts/`, `docs/guides/`, `.playwright-mcp/`, `e2e/runs/` and `apps/api/test/zz-dump.test.ts.tmp` stay out, so no `git add apps` or `git add -A`. | Yes |
| 3 | "Revert the merge" is ambiguous now that there are two merges. Reverting `b8198ec` (PR #1) would not remove the code. | Notes, "Rollback" | Release | It names the new release PR's merge commit, not `b8198ec`. | Yes |
| 4 | Stale facts: design system listed as 0.1.1 and as a known issue; the chance test failure listed as open; check results from before the fixes (API 93, a failed first run); review 13 missing. | Notes: "Changes included", "Versions", "Known issues", "Checks"; author's report | Release | Updated to the figures above, with both fixes listed under review 13. | Yes |
| 5 | The notes say CI on PR #1 checks what will be committed. PR #1 merged before the code and before `.github/workflows/ci.yml` was committed. | Notes, "Checks" and "Before" | Release | The checklist requires a green CI run on the new PR before the merge. | Yes |

## Not blocking

| What | Owner |
| --- | --- |
| Empty scratch file `apps/api/test/zz-dump.test.ts.tmp` (review 13, finding 1). Leave it out; delete only with the owner's agreement. | Backend Build |
| `pnpm lint` fails on this machine because of the ignored `.playwright-mcp/` file, so the demo checklist's `pnpm lint` passes only on a clean checkout, which the checklist already asks for. | Chief of Staff |
| Keep the dashboard work on its own branch. Anything pushed to `phase-1/kickoff` joins the release PR. | Chief of Staff |

## What I couldn't check

- **CI.** I have no GitHub access. I know of no CI run on this code; the new PR's run is the one to wait for.
- **Exactly what will be committed.** The uncommitted dashboard changes were in the tree, so `test` and `lint` included them. CI on the new PR covers this.
- **Untracked QA run folders.** They are due to be committed and I did not scan them for secrets; my diff searches cover tracked files only. I did not open any `results.json`.
- **Remote state.** I did not fetch; `origin/main` is as this clone last saw it, and matches the brief.
- Real devices, the installed PWA, a screen reader, the demo machine, and the rollback itself.

## Next

Release fixes failures 1 to 5. A short re-review of those documents then decides GO. The test results stand if no code changes.

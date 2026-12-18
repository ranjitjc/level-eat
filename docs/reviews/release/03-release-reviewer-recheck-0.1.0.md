# Release re-check: LEVEL eat 0.1.0

18 December 2026. Branch `phase-1/kickoff`, HEAD `610c410` (same as `origin/phase-1/kickoff` as this clone last saw it) plus the uncommitted release files and fixes. Follows `02-release-reviewer-0.1.0.md`.

## Verdict: GO

All five failures are fixed, and the commit and pull request commands stage the right files and lead to a tag only after the code is confirmed on `main`. GO covers this content; the merge still needs a green CI run on the new pull request.

## The five failures

| # | Result | Evidence |
| --- | --- | --- |
| 1 PR #1 | Fixed | No `(#1)` left in `CHANGELOG.md`. Changelog, notes and author's report say PR #1 carried only the earlier documents. The commands open a new, unnumbered PR, list `apps/` on its merge commit, and only then tag that commit. |
| 2 Staging | Fixed | The two test files, two design-system files and reviews 12 and 13 are staged by path. Compared with `git status`, everything left unstaged is meant to be: five dashboard files, `zz-dump.test.ts.tmp` and `e2e/runs/`. Nothing is staged yet. |
| 3 Rollback | Fixed | Names the release PR's merge commit, tagged `v0.1.0`, with `git revert -m 1` in a new PR, and says not to revert `b8198ec`. |
| 4 Stale facts | Fixed | Design system 0.1.2, review 13 and both fixes are listed; the check figures match my run; the two closed known issues are gone. |
| 5 CI | Fixed | The notes no longer rely on PR #1. The checklist requires a green CI run on the new PR before the merge. |

## The eight checks

| # | Check | Result |
| --- | --- | --- |
| 1 | Every change is in the notes | Pass (was Fail) |
| 2 | Every change was reviewed | Pass, carried from review 02 |
| 3 | Checks pass | Pass, carried. Code is unchanged. I re-ran only `pnpm lint` after the document edits: the same single warning, on the Git-ignored `.playwright-mcp/` file |
| 4 | Versions | Pass, carried |
| 5 | No secrets or personal data | Pass. I also read the untracked QA summaries, progress note, re-check report and `fixes.app.spec.ts` that the commit adds: test values only, no secret seen. Git ignores `results.json` and `artifacts/`; I opened no `results.json` |
| 6 | Data is safe | Pass, carried |
| 7 | Can be shipped and undone | Pass (was Fail) |
| 8 | Notes are true | Pass (was Fail) |

## The commands

- Every path given to `git add` exists. `git add docs/qa/phase-1-ordering` adds only Markdown among the untracked files, plus the modified run index.
- No force push, branch switch, delete or `git add -A`. The push is to the branch's own upstream.
- `git ls-tree --name-only <merge commit> apps/` lists the three app folders, so it works as the check before tagging.

## Not blocking, but act on these

| What | Who |
| --- | --- |
| The housekeeping agent stops on changes its brief does not mention. The brief should say that the dashboard files, `apps/api/test/zz-dump.test.ts.tmp` and `e2e/runs/` stay uncommitted on purpose. | Chief of Staff |
| Merge the release PR before the dashboard PR. The dashboard work is on `feature/dashboard-timeline-zoom` (`dae6fd2`, based on `main`, the same content as the uncommitted files here). If it merges first, `v0.1.0` includes it although the notes say it does not. | Owner |
| The notes call the dashboard PR "#2". I cannot query GitHub. If GitHub gave it another number, or it is not open yet, correct that one reference in the notes and author's report. | Release |
| `gh pr checks --watch` run straight after `gh pr create` may say no checks are reported yet. Run it again; it is not a green result. | Housekeeping |

The failures table is empty: no check fails.

## What I couldn't check

- CI, the pull request numbers and the live state of the remote. I did not fetch.
- Running the commands: they were checked by reading them.
- `docs/plan/` records added after this verdict. They must be records only; any code or release document change needs a new look.
- Real devices, the installed PWA, a screen reader, the demo machine and the rollback itself.

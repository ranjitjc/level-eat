# Release 0.1.0: author's report

18 December 2026. Branch `phase-1/kickoff`, HEAD `610c410`. Updated after review 02 (NO-GO). Pull request #1 was merged at `6ee6cd0` with the earlier documents only; the code needs a new pull request.

## Version

**0.1.0**, the first release (no tag, no earlier changelog). It matches the version already in `apps/*/package.json` and `packages/shared/package.json`, so no version field I own changed. The design-system package is 0.1.2 (reviewed in `develop/13`).

## Files written

- `CHANGELOG.md` (new)
- `docs/releases/0.1.0.md` (new): notes, check results, deploy checklist, rollback
- this report

## Checks

The figures are the Release Reviewer's run in review 02, with both fixes in the tree; I did not run them again, as only release documents have changed since. Install, typecheck, test (first run), build and end to end (34 of 34) pass. `pnpm lint` exits 1 only for a Git-ignored file in `.playwright-mcp/`. `pnpm audit`: the 4 accepted moderates.

## For the Release Reviewer to weigh

1. No CI run on this code is known. The new pull request's run must be green before the merge.
2. Checks ran with the owner's uncommitted dashboard changes in the tree.
3. Two sets of commits carry no verdict of their own (UX and design-system doc updates; agent team rules). See "Changes included".
4. Changelog lines carry no pull request number, because GitHub has not given the new one yet.

## Left out

Uncommitted `scripts/` and `docs/guides/agent-dashboard.md` changes (owner's, pull request #2), `.playwright-mcp/`, `e2e/runs/`, `apps/api/test/zz-dump.test.ts.tmp`.

## Response to review 02

1. **PR #1.** Changelog, notes and this report now say PR #1 carried only the earlier documents and the code goes in a new, unnumbered PR. The commands open it, confirm `apps/` is on `main`, and only then tag.
2. **Staging.** The two test files, the two design-system files and reviews 12 and 13 are staged by path, as is `docs/plan`. The excluded paths stay out.
3. **Rollback.** It names the release PR's merge commit (tagged `v0.1.0`) and says not to revert `b8198ec`.
4. **Stale facts.** Design system 0.1.2, the fixed test, the new check figures and review 13 are in; the two closed items are off the known issues.
5. **CI.** The notes no longer rely on PR #1. The checklist requires a green CI run on the new PR before the merge.

## Commands (after the Release Reviewer says GO)

Run from the repo root on `phase-1/kickoff`. Stage by path, never `git add -A` or `git add apps`. `docs/reviews/release` takes in this report and the reviewer's reports.

```sh
git add CHANGELOG.md docs/releases/0.1.0.md docs/reviews/release docs/plan \
  docs/reviews/develop/12-backend-pin-test.md \
  docs/reviews/develop/13-code-reviewer-release-fixes.md \
  apps/api/test/purge-and-setup.test.ts apps/api/test/sync.test.ts \
  packages/design-system/package.json packages/design-system/src/styles.css \
  docs/qa/phase-1-ordering tests/qa/phase-1-ordering
git status
git commit -m "Release 0.1.0: changelog, notes, pre-release fixes, final QA records" -m "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
git push origin phase-1/kickoff
gh pr create --base main --head phase-1/kickoff --title "Release 0.1.0: Phase 1 pilot" \
  --body "Phase 1 code and the 0.1.0 release records. PR #1 carried only the earlier documents. Notes: docs/releases/0.1.0.md

🤖 Generated with [Claude Code](https://claude.com/claude-code)"
gh pr checks phase-1/kickoff --watch
```

`git status` should show nothing staged from `scripts/`, `docs/guides/`, `.playwright-mcp/` or `e2e/runs/`.

The owner merges the new pull request with a merge commit, only when CI is green. Then, using the number `gh pr create` printed:

```sh
gh pr view <new PR number> --json mergeCommit --jq .mergeCommit.oid
git fetch origin
git ls-tree --name-only <merge commit> apps/
```

The last command must list `apps/api`, `apps/crew` and `apps/customer`. If it does not, stop and do not tag. If it does:

```sh
git tag -a v0.1.0 <merge commit> -m "LEVEL eat 0.1.0"
git push origin v0.1.0
```

This tags the commit by its hash, so there is no need to switch branches with the dashboard changes still in the tree.

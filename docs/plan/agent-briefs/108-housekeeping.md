# Brief 108: housekeeping, Check state of PR #1

The exact prompt sent to the agent (session log entry at 2026-12-18T17:59:16.496Z):

Read-only check in /Users/ranjit/dev/git/level-eat. Change nothing: no commit, push, branch switch, merge or new PR. A Release agent is editing files at the same time. Run `git fetch`, `gh pr view 1 --json state,mergedAt,mergedBy,headRefName,headRefOid,baseRefName,mergeCommit`, `gh pr list --state open`, `git log --oneline origin/main -5`, and `git log --oneline origin/main..origin/phase-1/kickoff`. Report: whether PR #1 is merged, when and by whom (login only, no email), at which head commit, and which commits on phase-1/kickoff are not on main. Reply in eight lines at most.

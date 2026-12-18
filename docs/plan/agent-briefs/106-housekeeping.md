# Brief 106: housekeeping, Open dashboard pull request

The exact prompt sent to the agent (session log entry at 2026-12-18T17:58:43.891Z):

Goal: the owner asked for their uncommitted agent-dashboard work to go in its own pull request (expected to be #2), to be merged after PR #1. Repo /Users/ranjit/dev/git/level-eat. QA is running in the main working tree, which is on phase-1/kickoff: do NOT switch branch, stash, reset, restore or stage anything there.

Files in scope, only these: scripts/agent-dashboard.test.ts, scripts/agent-dashboard/public/app.js, scripts/agent-dashboard/public/model.js, scripts/agent-dashboard/public/styles.css, docs/guides/agent-dashboard.md. Check `git status --short scripts/ docs/guides/` and tell me if other dashboard files changed.

Steps: (1) `git fetch`, then check whether these files differ between origin/main and origin/phase-1/kickoff (`git diff --stat origin/main origin/phase-1/kickoff -- <files>`). If they are the same on both (and exist on main), base the new branch feature/dashboard-timeline-zoom on origin/main. If they differ, base it on origin/phase-1/kickoff and make that the PR's base branch; say which. (2) `git worktree add` that branch in /private/tmp/claude-501/s/326844790033/scratchpad/dashboard-worktree, and apply the owner's uncommitted diff of exactly those files there. If it does not apply cleanly, stop and report. (3) Commit "Agent dashboard: zoom the timeline", push the branch (never main), and open a PR with `gh pr create`: title "Agent dashboard: timeline zoom"; description: what changed (from the diff), "Merge after PR #1.", and "Not yet reviewed by the Code Reviewer; tests not run by an agent." No email address in the description.
Do not merge. Delete nothing, including the worktree and the owner's uncommitted changes. Reply in four lines: base branch, commit, PR URL, anything unexpected.

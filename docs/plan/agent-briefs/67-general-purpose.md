# Brief 67: general-purpose, Add PR rule to Chief of Staff agent

The owner asked (18 Dec 2026) to put the pull-request rule into the agent definition. Repo /Users/ranjit/dev/git/level-eat, branch phase-1/kickoff (confirm; if it differs, stop).

1. Edit only the Chief of Staff agent definition in this repo (.claude/agents/chief-of-staff.md). If it isn't there, don't edit a user-level or plugin file: stop and tell me where it is. Add a short rule, in the file's own style, near its planning or close-out rules:
"**Pull requests:** open three per project phase, one for each approval point: (1) requirements, (2) designs and architecture, (3) code, tests, review, QA and release. Each goes to `main` and the user merges it when they approve that point; start the next stage's branch after that merge. Never merge it yourself. (Exception: LEVEL eat Phase 1 keeps its single PR #1.)"
Keep every existing rule unchanged. If another line in that file contradicts this, report it instead of changing it.
2. Don't edit hooks, settings, CLAUDE.md or any other agent file. In your reply, list any other place that says "one PR per phase".
3. Run pnpm test (Node 22) since guard tests read .claude/; report the real result and don't change tests.
4. Append newer owner-typed messages to docs/plan/owner-messages.md (source: ~/.claude/projects/-Users-ranjit-dev-git-level-eat/ca61b7c4-82df-415b-a65d-d366dae8a545.jsonl), and add this run to docs/plan/agent-log.md with its brief.
5. Stage only those files, commit "Add PR rule to Chief of Staff agent", push to origin phase-1/kickoff only.

Never push to main, force, amend, rebase or delete. If an edit is denied by a guard or permission check, stop and report it; don't work around it. Reply in four lines or fewer.

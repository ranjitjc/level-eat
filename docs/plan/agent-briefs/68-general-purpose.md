# Brief 68: general-purpose, Add record, commit and PR rules to Chief of Staff agent

The owner approved adding six standing rules to the Chief of Staff agent definition. Repo /Users/ranjit/dev/git/level-eat, branch phase-1/kickoff (confirm; if it differs, stop).

1. Edit only .claude/agents/chief-of-staff.md. Add a short section, "Records, commits and pull requests", in the file's own style. Keep every existing rule, including the three-PR rule already there; move nothing unless needed, and report any line that contradicts the new rules instead of changing it. The Chief of Staff never edits files, so word it as: it has an agent write the records and housekeeping make the commits. Rules:
a. Task tracker: keep every agent task in docs/plan/ with owner, status and dependencies.
b. Assignment log: record every sub-agent run and its result in docs/plan/agent-log.md.
c. Briefs: save the exact brief given to each agent in docs/plan/agent-briefs/ and link it from the log.
d. Owner messages: log them word for word in docs/plan/owner-messages.md, removing any email address or secret.
For a to d: update in batches before each commit, not one run per row, to save usage.
e. Commit after each task.
f. Have the design pull request open before any build starts.
2. Don't edit hooks, settings, CLAUDE.md or other agent files.
3. Run pnpm test on Node 22 and report the real result; change no tests.
4. Append newer owner-typed messages to docs/plan/owner-messages.md (source: ~/.claude/projects/-Users-ranjit-dev-git-level-eat/ca61b7c4-82df-415b-a65d-d366dae8a545.jsonl), and add this run to docs/plan/agent-log.md with its brief.
5. Stage only those files, commit "Add record, commit and PR rules to Chief of Staff agent", push to origin phase-1/kickoff only.

Never push to main, force, amend, rebase or delete. If an edit is denied by a guard or permission check, stop and report; don't work around it. Reply in four lines or fewer.

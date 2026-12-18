# Brief 27: general-purpose, Update decisions and agent logs

Record-keeping in /Users/ranjit/dev/git/level-eat (branch phase-1/kickoff). Don't commit, push or delete anything. The Requirements agent is writing docs/requirements/ and docs/reviews/define/; don't touch those.

1. docs/plan/phase-1-tasks.md, decisions log, dated 17 Dec 2026, decided by user:
- 90 days is the absolute limit for any copy of order data, backups included; live data purged at 83 days with 7-day backups
- Store hours and holidays changed by documented command; no screen in Phase 1
- Order statuses forward only, no undo; confirm step before Picked up and Cancel
- Demo priority: place order, crew queue, status tracking, mark item unavailable, built first
Set P1-05 to "In progress (re-check: pass with fixes)".
2. docs/plan/owner-messages.md: append any owner-typed messages newer than the last entry, verbatim (source: ~/.claude/projects/-Users-ranjit-dev-git-level-eat/ca61b7c4-82df-415b-a65d-d366dae8a545.jsonl; owner's words only; if none, change nothing).
3. docs/plan/agent-log.md: set row 22 to "Done", row 25 to "Pass with fixes (2 major, 7 minor)" with report docs/qa/phase-1-ordering/reviews/2026-12-17-requirements-recheck.md; add rows 26 (requirements | Fix re-check findings | Running | docs/reviews/define/03-requirements-fixes.md) and 27 (general-purpose | Update decisions and agent logs | Done | -). Save the briefs for rows 25, 26 and 27 to docs/plan/agent-briefs/NN-<agent>.md, verbatim, and link them. Agent transcripts are under /private/tmp/claude-501/-Users-ranjit-dev-git-level-eat/ca61b7c4-82df-415b-a65d-d366dae8a545/tasks/<agentId>.output; the brief is the first user message. Row 25's agentId is ac976e322024eb6e1; find rows 26 and 27 by their first message. If one isn't available, mark it so; don't reconstruct it.

If anything is not permitted, stop and tell me; don't work around it. Reply in three lines or fewer.

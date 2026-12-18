# Brief 63: general-purpose, Handoff note and logs

The owner is about to restart Claude Code; a new session won't remember this one. Write a handoff and bring the records up to date in /Users/ranjit/dev/git/level-eat (branch phase-1/kickoff). Edit only docs/plan/. Don't commit, push or delete.

1. docs/plan/handoff.md (short, plain): where Phase 1 stands and what to do next. State:
- Gates 1 and 2 approved; PR #1 https://github.com/ranjitjc/level-eat/pull/1, not to be merged until the phase is done; demo 23 Dec 2026; release v0.1.0.
- Owner rules: at most two sub-agents at a time; a commit per task; log every assignment with its brief, and the owner's messages.
- Backend built and fixed (93 API, 19 shared, 31 script tests by Build's account). Review: CHANGES NEEDED on B1 only (reviewer's shell was Node 20; docs/reviews/develop/06). Database runs with pnpm db:up on 127.0.0.1:5433; Node 22 is now the owner's default.
- Frontend built (docs/build/phase-1-ordering-frontend.md, docs/reviews/develop/progress/03-frontend-build.md): typecheck, lint, build, 38 unit tests pass; e2e 6 passed, 28 failed because of two test faults (scratch copy passed 34/34); not yet reviewed.
- Next, in order: (1) code-reviewer reruns `pnpm --filter @level-eat/api test` to close B1; (2) test-author fixes the two faults (chooseRequired waits for a checkbox in the Bread radio group; page-wide getByText also matches the design system's hidden live region) without weakening tests, and reruns; (3) code-reviewer reviews the frontend and test changes; (4) qa checks the built product (include the design minor fixes, report 23, not yet verified); (5) release, release-reviewer, owner's go/no-go.
- Open for the owner: approve @types/react and @types/react-dom (already added by Frontend) and jsdom as a DOM test library (recommended).
- Open small items: SocketLike type rejects the browser WebSocket (backend-build); add the pnpm dev row to CLAUDE.md (frontend notes say what else is open); ADRs 0008 and 0009 approved by the reviewer, status still to be set to Accepted (architect); real devices, PWA install, sound and screen readers unchecked.
Verify facts against the reports before writing; where they disagree with this list, follow the reports and say so.
2. docs/plan/agent-log.md and agent-briefs/: add all runs after the last row, with results, briefs verbatim (first user message of each transcript under /private/tmp/claude-501/-Users-ranjit-dev-git-level-eat/ca61b7c4-82df-415b-a65d-d366dae8a545/tasks/).
3. docs/plan/owner-messages.md: append newer owner-typed messages verbatim (source: ~/.claude/projects/-Users-ranjit-dev-git-level-eat/ca61b7c4-82df-415b-a65d-d366dae8a545.jsonl; owner's words only).
4. docs/plan/phase-1-tasks.md: update statuses for backend, frontend, tests and PR.

If something isn't permitted, stop and tell me. Reply in three lines or fewer.

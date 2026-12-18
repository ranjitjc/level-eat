# Handoff: Phase 1, 18 Dec 2026

## Where it stands

- Gates 1 (requirements) and 2 (designs and architecture) are approved.
- PR #1 is already merged at `6ee6cd0` (2026-12-18T13:23:38Z), so it is no longer open: https://github.com/ranjitjc/level-eat/pull/1.
- PR #2 (dashboard work, base main, commit `dae6fd2`) is open; the owner asked for it as a separate PR.
- Release v0.1.0: QA final PASS; release review NO-GO (5 text failures), fixed, then **GO** (`docs/reviews/release/03-release-reviewer-recheck-0.1.0.md`). The PIN test fix and design system 0.1.2 are approved (`docs/reviews/develop/13-code-reviewer-release-fixes.md`).
- Demo 23 Dec 2026.
- Branch `phase-1/kickoff`. Earlier commits, all pushed: `f666f00` (backend), `7bbefcd` (design system and apps), `f546d5a` (end-to-end tests), `7d041a3` (reviews, ADRs 0008 and 0009, handoff). Frontend review commits since: `07442e4` (pushed), `c2b8825`, `de1bad9`, `13145dc` (push state not recorded here).
- `e2e/runs/` and one QA run summary (`docs/qa/phase-1-ordering/runs/2026-12-18_005507/summary.md`) are left uncommitted on purpose.
- CI's end-to-end step is expected to fail until the two test faults are fixed.
- Backend: built and fixed (93 API, 19 shared, 31 script tests, by Build's account). Review: **APPROVED**. B1 is closed: the API tests were rerun on Node 22 and passed 93/93 (`docs/reviews/develop/07-code-reviewer-b1.md`). Backend changes are uncommitted.
- Frontend: built in `7bbefcd`. The frontend review (`docs/reviews/develop/09-code-reviewer-frontend.md`) said CHANGES NEEDED; the findings were fixed (`c2b8825`), the flaky phone-number test was fixed (`de1bad9`), and jsdom was added (`13145dc`). The end-to-end suite passes 34/34, twice.
- Re-check by the Code Reviewer: **APPROVED** (`docs/reviews/develop/10-code-reviewer-frontend-recheck.md`). The owner approved `@types/react`, `@types/react-dom` and jsdom on 18 Dec (`owner-messages.md`, message 24).
- **QA of the built product** (briefs 85 and 89): first run cut off by the usage limit; the restarted run gave **PASS WITH FIXES (5 major, 3 minor)**. Frontend fixed all 10 (`cfd88c1`). Code re-check of the fixes: **APPROVED with 4 minors** (`docs/reviews/develop/11-code-reviewer-qa-fixes.md`, brief 97). UX and Design Systems answers are done (briefs 91, 92, 99, 100).
- **QA re-check is running** (brief 102).
- Commits pushed since the last handoff: `698dd70`, `046de83`, `8e15980` (design system 0.1.2), `0a0e97e` (UX), `cfd88c1` (QA fixes 1 to 8, review minors N1, N2), `6e4672d` (dialog and PinPad docs), `ea348dd` (code review of the QA fixes). Some commit runs stopped to ask before committing; the log rows for them say so.
- **Uncommitted, outside the plan records:** `scripts/agent-dashboard*` and `docs/guides/agent-dashboard.md` (modified), `docs/qa/phase-1-ordering/progress/02.md` and the QA run folders under `docs/qa/phase-1-ordering/runs/`, and `e2e/runs/`. The owner says the agent-dashboard work is theirs and it stays out of PR #1 (message 25); it goes in PR #2.

## Owner's rules

- At most two sub-agents at a time.
- A commit per task.
- Log every assignment with its brief (`agent-log.md`, `agent-briefs/`), and the owner's messages (`owner-messages.md`).
- From Phase 2, three PRs per project phase, one per approval point: (1) requirements, (2) designs and architecture, (3) code, tests, review, QA and release. Each is merged by the owner when they approve that point. Phase 1 keeps the single PR #1, unmerged until the phase is done. (owner, 18 Dec)

## Next, in order

Done: QA final PASS; the release is GO. For the owner, in order:

1. Merge the v0.1.0 release PR after CI is green.
2. Tag v0.1.0 on that merge commit, following `docs/releases/0.1.0.md`.
3. Only then merge PR #2 (the dashboard).
4. Run `pnpm dev` and place one order before 23 Dec.

Open for the owner: `apps/api/test/zz-dump.test.ts.tmp` (empty) and the scratchpad dashboard worktree await their OK to delete. Nothing is deleted without it.

## Open small items

- `SocketLike` in `packages/shared` rejects the browser `WebSocket` type (backend-build).
- Add the `pnpm dev` row to `CLAUDE.md`. Other open points are in the frontend notes.
- ADRs 0008 and 0009 are approved by the reviewer; status still to be set to Accepted (architect).
- Not checked: real devices, PWA install, sound, screen readers.

## Running it

- Node 22 is now the owner's default. Start Claude Code from a new terminal where `node -v` shows 22, or B1 cannot close.
- Database: `pnpm db:up`, on 127.0.0.1:5433.
- Sample store hours are 10:00 to 22:00 New York; orders are refused outside them.
- A stray `.playwright-mcp/` folder in the repo breaks Prettier locally (`pnpm lint` or `pnpm test` may fail on it). Remove it only with the owner's OK, since deleting needs their approval.
- At the owner's request, the local `postgresql@18` service and dev servers from other projects were stopped. `brew services start postgresql@18` restarts the service.

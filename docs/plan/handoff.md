# Handoff: Phase 1, 18 Dec 2026

## Where it stands

- Gates 1 (requirements) and 2 (designs and architecture) are approved.
- PR #1: https://github.com/ranjitjc/level-eat/pull/1. **Do not merge until the phase is done.**
- Demo 23 Dec 2026. Release v0.1.0.
- Branch `phase-1/kickoff`. Earlier commits, all pushed: `f666f00` (backend), `7bbefcd` (design system and apps), `f546d5a` (end-to-end tests), `7d041a3` (reviews, ADRs 0008 and 0009, handoff). Frontend review commits since: `07442e4` (pushed), `c2b8825`, `de1bad9`, `13145dc` (push state not recorded here).
- `e2e/runs/` and one QA run summary (`docs/qa/phase-1-ordering/runs/2026-12-18_005507/summary.md`) are left uncommitted on purpose.
- CI's end-to-end step is expected to fail until the two test faults are fixed.
- Backend: built and fixed (93 API, 19 shared, 31 script tests, by Build's account). Review: **APPROVED**. B1 is closed: the API tests were rerun on Node 22 and passed 93/93 (`docs/reviews/develop/07-code-reviewer-b1.md`). Backend changes are uncommitted.
- Frontend: built in `7bbefcd`. The frontend review (`docs/reviews/develop/09-code-reviewer-frontend.md`) said CHANGES NEEDED; the findings were fixed (`c2b8825`), the flaky phone-number test was fixed (`de1bad9`), and jsdom was added (`13145dc`). The end-to-end suite passes 34/34, twice.
- Re-check by the Code Reviewer: **APPROVED** (`docs/reviews/develop/10-code-reviewer-frontend-recheck.md`). The owner approved `@types/react`, `@types/react-dom` and jsdom on 18 Dec (`owner-messages.md`, message 24).
- **QA is running** on the built product (brief 85).

## Owner's rules

- At most two sub-agents at a time.
- A commit per task.
- Log every assignment with its brief (`agent-log.md`, `agent-briefs/`), and the owner's messages (`owner-messages.md`).
- From Phase 2, three PRs per project phase, one per approval point: (1) requirements, (2) designs and architecture, (3) code, tests, review, QA and release. Each is merged by the owner when they approve that point. Phase 1 keeps the single PR #1, unmerged until the phase is done. (owner, 18 Dec)

## Next, in order

Done: B1 closed (backend APPROVED); the frontend review's changes are made and re-checked (APPROVED); the owner's approvals are given. Nothing is open for the owner in this file.

1. QA runs on the built product (brief 85, running). Its findings N1 and N2 go to Frontend Build.
2. QA also checks the design minor fixes (`docs/reviews/design/23-ui-minor-fixes.md`, not yet verified).
3. release (changelog, v0.1.0), then release-reviewer, then the owner's go/no-go.

## Open small items

- `SocketLike` in `packages/shared` rejects the browser `WebSocket` type (backend-build).
- Add the `pnpm dev` row to `CLAUDE.md`. Other open points are in the frontend notes.
- ADRs 0008 and 0009 are approved by the reviewer; status still to be set to Accepted (architect).
- Not checked: real devices, PWA install, sound, screen readers.

## Running it

- Node 22 is now the owner's default. Start Claude Code from a new terminal where `node -v` shows 22, or B1 cannot close.
- Database: `pnpm db:up`, on 127.0.0.1:5433.
- Sample store hours are 10:00 to 22:00 New York; orders are refused outside them.
- At the owner's request, the local `postgresql@18` service and dev servers from other projects were stopped. `brew services start postgresql@18` restarts the service.

# Handoff: Phase 1, 18 Dec 2026

## Where it stands

- Gates 1 (requirements) and 2 (designs and architecture) are approved.
- PR #1: https://github.com/ranjitjc/level-eat/pull/1. **Do not merge until the phase is done.**
- Demo 23 Dec 2026. Release v0.1.0.
- Branch `phase-1/kickoff`. Latest work commits, all pushed: `f666f00` (backend), `7bbefcd` (design system and apps), `f546d5a` (end-to-end tests), `7d041a3` (reviews, ADRs 0008 and 0009, handoff).
- `e2e/runs/` and one QA run summary (`docs/qa/phase-1-ordering/runs/2026-12-18_005507/summary.md`) are left uncommitted on purpose.
- CI's end-to-end step is expected to fail until the two test faults are fixed.
- Backend: built and fixed (93 API, 19 shared, 31 script tests, by Build's account). Review: **APPROVED**. B1 is closed: the API tests were rerun on Node 22 and passed 93/93 (`docs/reviews/develop/07-code-reviewer-b1.md`). Backend changes are uncommitted.
- Frontend: built and committed in `7bbefcd`. Typecheck, lint, build and 38 unit tests pass. End to end: the two test faults are fixed (uncommitted, in `e2e/`); the suite passes 34/34 (`docs/reviews/develop/08-test-author-fixes.md`). **Frontend and test review is running** (`docs/reviews/develop/09-code-reviewer-frontend.md`, not yet written).

## Owner's rules

- At most two sub-agents at a time.
- A commit per task.
- Log every assignment with its brief (`agent-log.md`, `agent-briefs/`), and the owner's messages (`owner-messages.md`).
- From Phase 2, three PRs per project phase, one per approval point: (1) requirements, (2) designs and architecture, (3) code, tests, review, QA and release. Each is merged by the owner when they approve that point. Phase 1 keeps the single PR #1, unmerged until the phase is done. (owner, 18 Dec)

## Next, in order

Done: B1 closed (backend APPROVED); the two e2e test faults fixed (34/34).

1. code-reviewer finishes the frontend and test review (brief 71, running).
2. qa checks the built product, including the design minor fixes (`docs/reviews/design/23-ui-minor-fixes.md`, not yet verified).
3. release, then release-reviewer, then the owner's go/no-go.
4. Owner approval of `@types/react`, `@types/react-dom` and jsdom is still open (see below).

## Open for the owner

- Approve `@types/react` and `@types/react-dom` (already added by Frontend Build), and jsdom as a DOM test library (recommended).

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

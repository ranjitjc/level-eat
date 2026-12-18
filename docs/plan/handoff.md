# Handoff: Phase 1, 18 Dec 2026

## Where it stands

- Gates 1 (requirements) and 2 (designs and architecture) are approved.
- PR #1: https://github.com/ranjitjc/level-eat/pull/1. **Do not merge until the phase is done.**
- Demo 23 Dec 2026. Release v0.1.0.
- Branch `phase-1/kickoff`. Latest work commits, all pushed: `f666f00` (backend), `7bbefcd` (design system and apps), `f546d5a` (end-to-end tests), `7d041a3` (reviews, ADRs 0008 and 0009, handoff).
- `e2e/runs/` and one QA run summary (`docs/qa/phase-1-ordering/runs/2026-12-18_005507/summary.md`) are left uncommitted on purpose.
- CI's end-to-end step is expected to fail until the two test faults are fixed.
- Backend: built and fixed (93 API, 19 shared, 31 script tests, by Build's account). Review: CHANGES NEEDED on B1 only, because the reviewer's shell was Node 20 and the API tests did not run (`docs/reviews/develop/06-code-reviewer-backend-recheck.md`).
- Frontend: built, **not yet reviewed**. Typecheck, lint, build and 38 unit tests pass. End to end: 6 passed, 28 failed because of two test faults; a scratch copy with them corrected passed 34 of 34 (`docs/build/phase-1-ordering-frontend.md`, `docs/reviews/develop/progress/03-frontend-build.md`).

## Owner's rules

- At most two sub-agents at a time.
- A commit per task.
- Log every assignment with its brief (`agent-log.md`, `agent-briefs/`), and the owner's messages (`owner-messages.md`).
- From Phase 2, three PRs per project phase, one per approval point: (1) requirements, (2) designs and architecture, (3) code, tests, review, QA and release. Each is merged by the owner when they approve that point. Phase 1 keeps the single PR #1, unmerged until the phase is done. (owner, 18 Dec)

## Next, in order

1. code-reviewer reruns `pnpm --filter @level-eat/api test` to close B1.
2. test-author fixes the two faults without weakening tests, then reruns:
   - `chooseRequired` waits for a checkbox in the Bread radio group.
   - Page-wide `getByText` also matches the design system's hidden live region.
3. code-reviewer reviews the frontend and test changes.
4. qa checks the built product, including the design minor fixes (`docs/reviews/design/23-ui-minor-fixes.md`, not yet verified).
5. release, then release-reviewer, then the owner's go/no-go.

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

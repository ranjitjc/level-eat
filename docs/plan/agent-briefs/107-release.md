# Brief 107: release, Prepare v0.1.0 release

The exact prompt sent to the agent (session log entry at 2026-12-18T17:58:59.729Z):

Goal: prepare LEVEL eat v0.1.0 (Phase 1 pilot, payment mocked) for the owner's go/no-go. Demo 23 Dec 2026.

Context: repo /Users/ranjit/dev/git/level-eat, branch phase-1/kickoff, PR #1 to main (the owner merges and tags; you do neither). Verdicts: backend APPROVED (docs/reviews/develop/07), frontend APPROVED (10), QA fix round APPROVED (11), QA final PASS (docs/qa/phase-1-ordering/reviews/2026-12-18-recheck-phase-1.md). e2e 34/34. Owner approved @types/react, @types/react-dom, jsdom and the fontsource packages.

Known items for the release notes: the 4 open minors in docs/reviews/develop/11-code-reviewer-qa-fixes.md (finding 1, a failed save not heard by a screen reader behind another confirm, to fix before public use); 4 moderate build-time advisories accepted; not checked: real devices and Android Back, PWA install, sound by ear, real screen reader and zoom; sample store hours 10:00 to 22:00 New York; QA's recommendation to run `pnpm dev` once and take one order end to end before the demo; the sign-in wait copy says "Wait a moment" though the wait can reach 15 minutes. CLAUDE.md still lacks a `pnpm dev` row and ADRs 0008 and 0009 may still read Proposed: list these with owners, don't edit them.

Uncommitted changes in scripts/ and docs/guides/agent-dashboard.md are the owner's own work, NOT part of this release (it is going to a separate PR): leave them out. So are .playwright-mcp/ and e2e/runs/.

Create: CHANGELOG.md entry, version bumps to 0.1.0, docs/releases/0.1.0.md (notes, deploy checklist, rollback).
Done means: everything the Release Reviewer needs is written, with checks you ran and their real results.
Constraints: no commit, tag, push or deploy; delete nothing. A housekeeping run is making a separate git worktree at the same time: ignore it. If blocked or unsure, return the question. Reply in five lines at most.

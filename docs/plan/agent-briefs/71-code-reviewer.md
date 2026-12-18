# Brief 71: code-reviewer, Review frontend and test changes

Goal: the independent code review of LEVEL eat Phase 1's frontend and the latest end-to-end test fixes, before QA. Demo is 23 Dec, release v0.1.0.

Context: repo /Users/ranjit/dev/git/level-eat, branch phase-1/kickoff. Frontend work is committed in 7bbefcd (packages/design-system, apps/customer, apps/crew); notes in docs/build/phase-1-ordering-frontend.md. The end-to-end fixes are uncommitted changes in e2e/; the Test Author's report is docs/reviews/develop/08-test-author-fixes.md (it claims 34/34, run folder e2e/runs/2026-12-18_0916_972b73d/; read summary.md, never results.json). Earlier, review 06 (docs/reviews/develop/06-code-reviewer-backend-recheck.md) saw a typecheck error in packages/design-system/src/layout.tsx and an ESLint error in apps/customer while the frontend was unfinished: confirm both are gone. Backend is APPROVED (07-code-reviewer-b1.md). Frontend Build added @types/react and @types/react-dom; the owner has not yet approved them, so note that but it is not a code defect. Node 22 is required. The database is on 127.0.0.1:5433. Design sources: docs/ux/ (contract and copy decks), docs/design-system/, docs/ui/, ADRs in docs/adr/; read indexes, then only the sections you need.

Create: docs/reviews/develop/09-code-reviewer-frontend.md, and keep a progress file at docs/reviews/develop/progress/05-code-reviewer.md.

Done means: you have rerun typecheck, lint, unit tests, build and the end-to-end suite yourself (or say exactly why one could not run); checked correctness, security, tests, use of the shared package and tokens, copy word for word on a sample, and that the e2e changes do not weaken any test; and given APPROVED or CHANGES NEEDED with each finding's file, line, severity and owner.

Constraints: do not edit code or other docs, do not work round your role guard, do not delete anything (ask me first). If anything blocks you or is ambiguous, stop and return your questions instead of guessing. Reply in five lines at most.

# Brief 58: code-reviewer, Review backend

Review the Phase 1 backend, uncommitted on branch phase-1/kickoff in /Users/ranjit/dev/git/level-eat: apps/api/, packages/shared/, scripts/, the root setup files and CI (see git status). Demo 23 Dec; put correctness, security and fit with the ADRs first. Frontend Build is writing packages/design-system/ and apps/customer, apps/crew at the same time, and may run installs and the API: ignore its files, and if a root check fails only because of them, say so.

Read: CLAUDE.md; docs/build/phase-1-ordering.md (section 3 lists deviations: STORE_ALWAYS_OPEN dev/test only, API runs TypeScript without an emitted build on Node >=22.18, unavailable gained hello, baseline sent under the store lock instead of buffering); docs/reviews/develop/progress/01-backend-build.md; docs/adr/0001 to 0007; docs/requirements/phase-1-ordering/ (demo rows); the UX contract. Say whether each deviation is acceptable or needs the Architect. Check STORE_ALWAYS_OPEN cannot be on in a hosted deployment.

Rerun typecheck, lint, tests and build yourself on Node 22. The database runs in Docker on 127.0.0.1:5433; stop any container you start, don't remove it or its data. Don't run e2e.

Create: docs/reviews/develop/03-code-reviewer-backend.md with APPROVED or CHANGES NEEDED, findings with file, line, severity and owner. Edit nothing you review; delete nothing. If blocked, return the question. Reply in five lines or fewer.

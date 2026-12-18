# Brief 61: code-reviewer, Re-review backend fixes and ADRs 0008, 0009

Re-check the Phase 1 backend. Demo 23 Dec. Read your report docs/reviews/develop/03-code-reviewer-backend.md, then docs/reviews/develop/05-backend-fixes.md and 04-architect-deviations.md, docs/adr/0008 and 0009, and the changed code only.

Rerun the backend tests yourself on Node 22 (its binaries are under ~/.nvm/versions/node/ if the shell defaults to 20): pnpm --filter @level-eat/api test, pnpm --filter @level-eat/shared test, pnpm test:scripts. Try them as they are; if the database on 127.0.0.1:5433 is down, don't try to get round your guard, just report that. Frontend Build is still writing apps/customer, apps/crew and packages/design-system, so repo-wide typecheck, lint and build may fail on its files: check and report only the backend's.

Note: the old racing sync test that ADR 0008 says to replace is still there; say whether that's a finding. Verdict on ADR 0008 and 0009 too.

Create: docs/reviews/develop/06-code-reviewer-backend-recheck.md, APPROVED or CHANGES NEEDED, with owners. Edit nothing you review; delete nothing. Reply in five lines or fewer.

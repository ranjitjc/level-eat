# Brief 16: backend-build, Update guard tests for new layout

Goal: fix 3 failing tests (of 29) in scripts/guards.test.ts, so CI passes. They fail because the owner changed .claude/hooks/layout.json for Phase 1: the frontend folders are now packages/design-system/, apps/customer/ and apps/crew/ (no apps/web/), and backend also owns the root config files.

Repo: /Users/ranjit/dev/git/level-eat, branch phase-1/kickoff. Read finding T1 in docs/reviews/design/09-code-reviewer-third-check.md (lines cited: scripts/guards.test.ts 143, 192, 216), .claude/hooks/layout.json and .claude/hooks/role-guard.mjs.

Do: update only scripts/guards.test.ts to use apps/customer/ or apps/crew/ where it used apps/web/. Keep every allow and block assertion with the same intent; add a short comment giving the reason for the change. Do not skip, loosen or delete any test or assertion. The reviewer already had "pnpm-lock.yaml" removed from layout.json, which should settle the line 216 failure. Do not edit layout.json or role-guard.mjs.

Use Node 22 from .nvmrc if available. Run pnpm test, pnpm lint and pnpm typecheck.

Done means: pnpm test passes 29 of 29, lint and typecheck pass, and the number of assertions has not dropped. Don't commit.

If a test can only pass by weakening it, stop and return the question instead.

Reply in five lines or fewer with the real results.

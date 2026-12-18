# Brief 18: code-reviewer, Final check of ADRs and test change

Goal: a short final check before the Phase 1 ADRs and a test change are committed.

1. ADRs: your finding S1, M1, M2, M3 and section 9 notes in docs/reviews/design/09-code-reviewer-third-check.md. The fixes are listed in docs/reviews/design/10-architect-s1.md. Read only the changed sections, plus what you need to check they don't contradict each other. Note the Architect's choices: 20 subscriptions and 20 hello messages per socket, repeats ignored, a replay over 64 KB becomes a snapshot.
2. Code: scripts/guards.test.ts was changed by backend-build (git diff it) to match the new .claude/hooks/layout.json (finding T1). Check that no assertion was skipped, loosened or removed, then run pnpm test and pnpm lint yourself. Use Node 22 if available.
Also check .claude/hooks/layout.json (git diff).

Create: docs/reviews/design/11-code-reviewer-final.md with APPROVED or CHANGES NEEDED per item, real test results, and owner and severity for anything open.

Constraints: edit nothing you review; delete nothing. If blocked, return the question. Reply in five lines or fewer.

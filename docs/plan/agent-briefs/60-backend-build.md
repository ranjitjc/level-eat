# Brief 60: backend-build, Fix backend review findings

Fix batch from the backend code review. Demo 23 Dec. Read docs/reviews/develop/03-code-reviewer-backend.md and docs/reviews/develop/04-architect-deviations.md (with docs/adr/0008 and 0009).

Fix every Backend Build finding: M2 (a test for each untested safeguard, and the reset case), m1 (test for STORE_ALWAYS_OPEN), m2, m3, m4, m5 (purge needs only its own settings, as the Architect recorded), m6 (scripts stop early with "use Node 22"), m7 (record the dev-only advisory or override if safe, without adding a library). Also anything the ADRs 0008 and 0009 require of the code.

The database runs in Docker on 127.0.0.1:5433; start it with pnpm db:up if needed. Use Node 22. Run typecheck, lint, test and build and report real results. Never skip, loosen or delete a test.

Frontend Build is working in apps/customer, apps/crew and packages/design-system and may be running the API: don't touch its folders, avoid changing the API contract in packages/shared (if a fix needs it, note exactly what changed in docs/build/phase-1-ordering.md), and don't stop other processes. Also check its progress file docs/reviews/develop/progress/03-frontend-build.md for root-file changes it asks of you, and make them if ready.

Report: docs/reviews/develop/05-backend-fixes.md, one line per finding. Don't commit or push; delete nothing. If blocked, return the question. Reply in five lines or fewer.

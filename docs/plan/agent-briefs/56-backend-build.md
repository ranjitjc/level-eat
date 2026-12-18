# Brief 56: backend-build, Build Phase 1 backend (restart)

Goal: build the Phase 1 backend for the LEVEL eat ordering pilot, demo path first. Gates 1 and 2 are approved. Demo is 23 Dec 2026; today is 18 Dec. An earlier run of this brief paused before writing any repo file so a PR could be opened; it is open now (PR #1), so build. You don't need it merged: stay on branch phase-1/kickoff. You already pulled the postgres:17 image.

Frontend Build starts as soon as your API contract is settled, so write packages/shared early.

Read: CLAUDE.md; docs/adr/ (README, then 0001 to 0007, all Accepted); docs/architecture/ (index, then what you need); docs/requirements/phase-1-ordering/ (rows marked demo); docs/ux/phase-1-ordering/contract.md and its sections (source of truth for statuses, rules, wording); docs/reviews/design/18-code-reviewer-recheck.md. .claude/hooks/layout.json lists your folders.

Build, in this order:
1. Workspace setup: rename the root package to level-eat, packages/shared, apps/api, Docker Compose PostgreSQL 17 published on 127.0.0.1:5433, API on 127.0.0.1:3000, scripts, pnpm dev, .env.example, CI running everything on a pull request. Gitignore docs/qa/**/runs/*/artifacts/ and docs/qa/**/results.json.
2. packages/shared: types, schemas, statuses, reason codes, money and tax, wording codes, API and sync message contract, client sync helper (ADR 0003).
3. Database schema, migrations, seed (sample menu with our own names, ingredients, store, hours, one manager with setup code).
4. Order creation and place-order with attempt key, mock payment, order token (ADR 0005, 0006).
5. Catalog, order and store streams; heads, replay, snapshot.
6. Staff setup, sign-in by typed name, lockout (ADR 0004); status, cancel and sold-out commands (ADR 0007).
7. Purge job, log redaction, documented commands for PIN reset and store hours.

Rules: follow the ADRs; values and copy from the contract; only owner-approved libraries (Fastify, Drizzle and drizzle-kit, pg, zod, @fastify/websocket, Vitest; Node's scrypt). Any other dependency: stop and ask. Write tests with the code, including the Build tests the ADRs and reviews name. No secrets in the repo. Never skip, loosen or delete a test. Node 22 from .nvmrc. Don't edit app folders, e2e/ (the Test Author is writing it now), docs outside docs/build/ and your progress file, or layout.json. Don't commit or push; delete nothing. Don't stop other processes on this machine.

Keep docs/build/phase-1-ordering.md (how to run, API contract as built, done and not done). Keep a progress file at docs/reviews/develop/progress/01-backend-build.md, updated after each step, noting after step 2 that the contract is ready.

If something blocks you, return the question and finish what doesn't depend on it. Reply in five lines or fewer with real test results.

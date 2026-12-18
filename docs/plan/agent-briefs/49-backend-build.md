# Brief 49: backend-build, Build Phase 1 backend, demo path

Goal: build the Phase 1 backend for the LEVEL eat ordering pilot, demo path first. The owner approved the requirements (gate 1) and the designs and architecture (gate 2, 18 Dec 2026). Demo is 23 Dec; today is 18 Dec. Frontend Build and the end-to-end tests start as soon as your API contract is settled, so settle and write packages/shared early.

Read: CLAUDE.md; docs/adr/ (README, then 0001 to 0007); docs/architecture/ (index, then sections you need); docs/requirements/phase-1-ordering/ (rows marked demo); docs/ux/phase-1-ordering/contract.md and its sections (source of truth for statuses, rules, wording); docs/reviews/design/18-code-reviewer-recheck.md (what was cleared; open minors). .claude/hooks/layout.json lists your folders.

Build, in this order:
1. Workspace setup: rename the root package to level-eat, packages/shared, apps/api, Docker Compose PostgreSQL 17, scripts, pnpm dev, .env.example, CI so it runs everything on a pull request. Also gitignore docs/qa/**/runs/*/artifacts/ and docs/qa/**/results.json.
2. packages/shared: types, schemas, statuses, reason codes, money and tax, wording codes, API and sync message contract, and the client sync helper (ADR 0003).
3. Database schema, migrations and seed data (sample menu with our own names, ingredients, store, hours, one manager with setup code).
4. Order creation and place-order with the attempt key, mock payment, order token (ADR 0005, 0006).
5. Catalog, order and store streams; heads, replay, snapshot.
6. Staff setup, sign-in, lockout (ADR 0004); order status, cancel and sold-out commands (ADR 0007).
7. Purge job, log redaction, the documented commands for PIN reset and store hours.

Rules: follow the ADRs; values and copy come from the contract; use only owner-approved libraries (Fastify, Drizzle and its kit, pg, zod, @fastify/websocket, Vitest; scrypt from Node). Any other dependency: stop and ask. Listen on 127.0.0.1. Write tests with the code, including the Build tests the ADRs and reviews name. No secrets in the repo. Never skip, loosen or delete a test. Use Node 22 from .nvmrc. Don't edit app folders, docs outside docs/build/, or layout.json. Don't commit or push; delete nothing.

Keep docs/build/phase-1-ordering.md (index plus section files if long): how to run it, the API contract as built, what is and isn't done. Keep a progress file at docs/reviews/develop/progress/01-backend-build.md, updated after each step, so the work can resume if cut off. After step 2, note in the progress file that the contract is ready.

If something blocks you (for example Docker isn't available, or an ADR is unclear), return the question instead of guessing, and finish what doesn't depend on it. Reply in five lines or fewer with real test results.

# Brief 64: housekeeping, Commit backend, frontend, tests before restart

Commit all pending work in /Users/ranjit/dev/git/level-eat on branch phase-1/kickoff (confirm; if it differs, stop) before the owner restarts. No other agent is running. Run git status first. Stage by path, never `git add -A` blindly. Never commit .env, node_modules, dist, e2e/runs/, any test-results or playwright-report folder, docs/qa/**/runs/*/artifacts/, or any results.json (don't open those). If you see a secret or a file you're unsure about, leave it out and say so.

Commits:
1. "Add Phase 1 backend: API, shared package and workspace setup": apps/api/, packages/shared/, scripts/, .github/, docker-compose.yml and root setup files (package.json, pnpm-*.yaml, tsconfig*, eslint/prettier/vitest config, .env.example, .gitignore, .nvmrc if changed)
2. "Add design system and both apps": packages/design-system/, apps/customer/, apps/crew/, and docs/build/
3. "Add end-to-end acceptance tests (two known test faults open)": e2e/
4. "Add build reviews, ADRs 0008 and 0009, and handoff": docs/adr/, docs/architecture/, docs/reviews/, docs/plan/
Anything else pending that isn't excluded: report it, don't guess.

Push to origin phase-1/kickoff only. Never push to main, merge, force-push, amend, rebase or delete. If blocked, stop and return the question. Reply in five lines or fewer: hashes, push result, what is left uncommitted.

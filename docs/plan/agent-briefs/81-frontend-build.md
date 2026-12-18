# Brief 81: frontend-build, Add jsdom test dependency

The exact prompt sent to the agent (session log entry at 2026-12-18T14:32:47.202Z):

Goal: the owner has approved (18 Dec) keeping @types/react and @types/react-dom, and adding jsdom as a test-only dependency. In /Users/ranjit/dev/git/level-eat, branch phase-1/kickoff, add jsdom as a devDependency where frontend tests need a DOM, and use it for tests that are only possible with one, above all the real `storage` event wiring in apps/customer/src/main.tsx and the tab-return resync in both apps (review 09, findings 2 and 5). Keep it small; add no other dependency (ask if you need one, including a testing library).
Create: the package.json and lockfile changes, the tests, one line in docs/build/phase-1-ordering-frontend.md recording the approval, progress in docs/reviews/develop/progress/08-frontend-build.md.
Done means: `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` pass with real counts. Do not run test:e2e.
Constraints: your folders only, no git commands (a commit of e2e/ files is in progress), never skip or loosen a test, delete nothing. If blocked or unsure, return the question. Reply in four lines at most.

# Brief 75: frontend-build, Fix frontend review findings

The exact prompt sent to the agent (session log entry at 2026-12-18T14:23:09.425Z):

Goal: fix the Code Reviewer's findings on LEVEL eat Phase 1's frontend so it can go to QA. Demo is 23 Dec, release v0.1.0.

Context: repo /Users/ranjit/dev/git/level-eat, branch phase-1/kickoff. Read docs/reviews/develop/09-code-reviewer-frontend.md (findings 2 to 6 are yours; finding 1 belongs to the Test Author, who may be working in e2e/ at the same time). Your build notes: docs/build/phase-1-ordering-frontend.md. Node 22 is needed (PATH=/opt/homebrew/bin if your shell has Node 20).

Create:
- Finding 2 (major): cart, orders and attempt are re-read before every change and write, the screen follows a `storage` event, orders are merged not overwritten (ADR 0005 Decision 8, R-ATT-2). Add a unit test with two controllers on one store that fails before the fix.
- Finding 3 (major): a controller unit test for every path the finding lists (phone and tablet). Fix any bug they expose.
- Finding 4: decided by the Chief of Staff: follow the contract (R-CARDMEM, docs/ux/phase-1-ordering/contract/02-rules.md). Card fields stay in memory only while an attempt is in flight or unresolved; clear them after price_changed, store_closed, sold_out, invalid_field and Back from payment. Name and number are kept. Add tests. UX will correct docs/ux/phase-1-ordering/flow/02-phone-flow.md line 47; do not edit it.
- Finding 5: a deliberate resync on return to the tab shows and announces nothing unless it takes longer than a short delay, in both apps, with a test.
- Finding 6: record the four build-time advisories in your build notes as accepted until a fixed release allows an update.
- Updated build notes, and a progress file at docs/reviews/develop/progress/06-frontend-build.md.

Done means: `pnpm typecheck`, `pnpm lint`, `pnpm test` and `pnpm build` pass, with real counts. Do not run `pnpm test:e2e` (the Test Author is using it); the Code Reviewer runs it on re-check.

Constraints: stay in your folders (packages/design-system, apps/customer, apps/crew, your notes and progress file). Add no new dependency; ask if you need one. No commits. Never skip or loosen a test. Delete nothing without asking. If anything blocks you or is ambiguous, stop and return your questions instead of guessing. Reply in five lines at most.

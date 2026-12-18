# Brief 70: test-author, Fix two e2e test faults

Goal: LEVEL eat Phase 1 (demo 23 Dec) has a built frontend and backend, but the end-to-end suite shows 6 passed, 28 failed because of two faults in the tests themselves. Fix them so the suite tests the real app correctly. CI's end-to-end step fails until this is done.

Context: repo /Users/ranjit/dev/git/level-eat, branch phase-1/kickoff. The two faults:
1. `chooseRequired` (e2e/support/phone.ts) waits for a checkbox in the Bread radio group.
2. Page-wide `getByText` also matches the design system's hidden live region.
Details: docs/build/phase-1-ordering-frontend.md and docs/reviews/develop/progress/03-frontend-build.md (Frontend Build corrected a scratch copy and got 34/34; verify for yourself against the requirements and the contract, don't just copy). Your earlier report is docs/reviews/develop/02-test-author.md. Before changing a locator, check the intended behaviour and wording in docs/requirements/ and the feature contract under docs/ux/ (read the index, then only the sections needed).
Running: Node 22 is needed (if your shell has Node 20, use PATH=/opt/homebrew/bin). Database is on 127.0.0.1:5433 (`pnpm db:up`); e2e uses its own `leveleat_e2e` database. Sample store hours are 10:00 to 22:00 New York and orders are refused outside them; if that affects a run, say so. A Code Reviewer may be running the API tests at the same time.

Create: the fixes in e2e/; a report at docs/reviews/develop/08-test-author-fixes.md (each change and why it does not weaken the test, the real run result, the run folder, any remaining failures with their owner); and keep a progress file at docs/reviews/develop/progress/04-test-author.md.

Done means: a full `pnpm test:e2e` run on the real app, with its true result recorded. Every test still asserts what it asserted before (the hidden live region must not be able to satisfy a visible-text assertion, and any check that the live region announces something stays intact). Any remaining failure is explained as a test fault (fixed) or an app fault (reported to its owner).

Constraints: edit only your own files (e2e/ and the report and progress files). Never skip, loosen or delete a test, and do not edit app or package code. Never open results.json; read summary.md. Do not delete anything, including old run folders; ask me first. If you are blocked or something is ambiguous, stop and return your questions instead of guessing. Reply in five lines at most.

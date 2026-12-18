# Brief 78: test-author, Fix flaky phone-number test

The exact prompt sent to the agent (session log entry at 2026-12-18T14:29:18.532Z):

Goal: clear the one blocker from the Phase 1 frontend review of LEVEL eat (demo 23 Dec). In /Users/ranjit/dev/git/level-eat, branch phase-1/kickoff, read finding 1 in docs/reviews/develop/09-code-reviewer-frontend.md: US-10.2 is flaky because customer() in e2e/support/data.ts picks from only 100 phone numbers, so another open order can share the picked-up order's number.
Create: a fix that makes a collision impossible for the US-10.2 number (and look for the same fault elsewhere in e2e/), without loosening any assertion; a short section appended to docs/reviews/develop/08-test-author-fixes.md; progress in docs/reviews/develop/progress/07-test-author.md.
Done means: two consecutive full `pnpm test:e2e` runs on the real app, with both real results and run folders recorded. The frontend code changed since review 09 (two-tab handling, card fields, quiet resync), so report any new failure with its owner rather than adjusting a test to fit. Node 22 (PATH=/opt/homebrew/bin if needed); database on 127.0.0.1:5433.
Constraints: edit only e2e/ and your report and progress files. No git commands (a commit of other files is in progress). Never skip or loosen a test, never open results.json, delete nothing. If blocked or unsure, return the question. Reply in five lines at most.

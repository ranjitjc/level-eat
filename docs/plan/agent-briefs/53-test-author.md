# Brief 53: test-author, Demo-path end-to-end tests

Goal: write the end-to-end acceptance tests for the Phase 1 demo path, independently of the code being written. Demo 23 Dec (today 18 Dec). Both gates are approved.

Read: CLAUDE.md; docs/requirements/phase-1-ordering/ (user stories and rows marked demo); docs/ux/phase-1-ordering/ (contract first, then flows, states and copy); docs/ui/phase-1-ordering/ for structure; docs/adr/0001, 0003 to 0007 only as needed; e2e/ as it exists.

Write in e2e/ (Playwright): place an order on the phone, see it on the crew tablet within 2 seconds, move it through statuses with the confirm steps and see the phone follow, cancel with a reason, mark an item or option sold out and see it on the phone and cart, payment decline, lost reply without duplicate order, staff setup and typed-name sign-in with lockout, resync within 5 seconds after reconnect. Phone tests at phone size, tablet at landscape. Use only made-up names and numbers. Select by role and contract wording.

The app doesn't exist yet: Backend Build is writing apps/api and packages/shared now, and frontend follows. Don't edit app or package code or root config; if the suite needs a root change or a dev-server setup, list it for Backend Build. Run what you can and report honestly that they can't pass yet. Never skip or weaken a test to make it pass.

Report: docs/reviews/develop/02-test-author.md (tests mapped to stories, assumptions, needs from Backend and Frontend). Progress file: docs/reviews/develop/progress/02-test-author.md, updated as you go. Delete nothing. If blocked, return the question. Reply in five lines or fewer.

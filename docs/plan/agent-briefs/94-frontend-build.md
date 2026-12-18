# Brief 94: frontend-build, Fix QA and review findings

The exact prompt sent to the agent (session log entry at 2026-12-18T17:42:49.966Z):

Goal: one fix round for LEVEL eat Phase 1 (demo 23 Dec): QA's 8 issues and code review's 2 minors.

Context: repo /Users/ranjit/dev/git/level-eat, branch phase-1/kickoff. Read docs/qa/phase-1-ordering/reviews/2026-12-18-built-phase-1.md (issues 1 to 8) and docs/reviews/develop/10-code-reviewer-frontend-recheck.md (N1, N2). Design answers, just written, to follow word for word:
- docs/design-system/components/dialog.md "Staying open while saving" and "Live region"; patterns/states-and-messages.md "Live region" (`danger` messages are not also written to the region: see apps/crew/src/controller.ts around lines 510 and 538); components/pin-pad.md "States" (Too many tries).
- docs/ux/phase-1-ordering/flow/: "Page titles" in 06-phone-copy.md and 07-tablet-copy.md; 04-phone-states.md (preamble: busy announcements; end of P-CART: focus after Remove); 05-tablet-states.md (preamble, T-SETUP, T-SIGNIN with keys returning after retry_after_seconds or 60 s, T-PICKUP, T-CANCEL).

Create: the fixes, fix issue 1 first; unit tests for each; updated docs/build/phase-1-ordering-frontend.md (including N2's stale lines); progress file docs/reviews/develop/progress/10-frontend-build.md, updated after each item. QA's failing checks are in tests/qa/phase-1-ordering/p-app.spec.ts and t-app.spec.ts: do not edit them; run them if you can (`npm --prefix tests/qa run qa -- phase-1-ordering`, with the apps running) and report results. Say how you handled a real Chromium double Escape, which jsdom cannot show.
Done means: all 10 items fixed; `pnpm typecheck`, `lint`, `test`, `build` and `test:e2e` pass with real counts. Node 22; database 127.0.0.1:5433; store hours 10:00 to 22:00 New York. Stop any server you start.
Constraints: your folders only; no new dependency; never skip or loosen a test; no git commands (a commit of docs and tests may be running); delete nothing. If blocked or unsure, return the question. Reply in five lines at most.

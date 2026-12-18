# Test Author: fixes to two faults in the end-to-end suite

18 Dec 2026, branch `phase-1/kickoff`. Only `e2e/` and these two review files changed; no app or package code.

## Result

**34 passed, 0 failed, 0 skipped, 0 flaky.** `pnpm test:e2e`, no arguments, against the real app, 72 s of tests. Run folder: `e2e/runs/2026-12-18_0916_972b73d/`. `pnpm typecheck` and `pnpm lint` pass.

- One full run after the last change; it was not run a second time to look for flakiness.
- Opening hours did not affect the run; no order was refused.
- The two `setup-code` stack traces in the console are expected: the command refuses once the manager has a PIN, and the suite then runs `reset-manager` (`e2e/support/env.ts`).

## Changes, and why they do not weaken a test

1. **`chooseRequired` (`e2e/support/phone.ts`).** The Bread hint "Choose 1" (`p.item.hint.one`) matched `Choose (\d+)`, so the helper waited for a checkbox in a radio group. Groups that contain radios are now skipped; bread is still chosen first. A required checkbox group is still filled to its minimum, and still fails if it has too few boxes.
2. **Hidden live region.** New `shown(scope, text)` in `e2e/support/ui.ts`: `getByText` minus the `role="status" aria-live="polite"` element (design system, `patterns/states-and-messages.md`) and anything inside it. Every page-wide text check for something that should appear now uses it, as do the three "banner or notice is hidden" checks in `resync.spec.ts`. The expected words and timeouts are unchanged.
   - This is stricter than before: the hidden region, which Playwright counts as visible, can no longer satisfy a visible-text check.
   - It selects by the design system's rule, not by the app's `#root` element as the Frontend Build scratch copy did.
   - `toHaveCount(0)` checks still search the whole page, live region included, so "this must not appear" is as strict as before.

No test asserted an announcement explicitly, so none was changed or removed.

## Failures

None.

## Left open (not faults in this run)

- **Announcements are not checked by any acceptance test** (for example `p.order.announceReady`, `w.con.back`, `t.queue.announce`). Cover with a screen reader check by QA, or ask me to add assertions on the live region.
- `t.sold.done.off` and `.on` are marked "announced" in the tablet copy deck, and US-12.5 also checks them as visible text, as it did before. The app shows a success notice, so it passes. If UX intends announce only, those two checks should move to the live region.
- The coverage gaps and the question about where crew PINs are set in `02-test-author.md` still stand. Its requirement-to-test table is now proven against the app and can go to the Requirements agent for `traceability.md`.

# QA re-check: the eight Phase 1 fixes

Date: 2026-12-18. Branch `phase-1/kickoff`, `6e4672d` (from the brief; QA runs no git).

## 1. Verdict

**Pass.** All 8 issues are closed, and the re-check found no new issue. Nothing here holds Release.

The four minors of code review 11 are still open and are not counted or repeated here, as the brief asked. Its finding 1 (a failed save is silent to a screen reader while another order's confirm is open) is a narrow WCAG 4.1.3 gap: worth fixing before the public sees it.

## 2. What was reviewed

- The fixed areas only: `packages/design-system/src/` (`dialog.tsx`, `announcer.tsx`, `pin-pad.tsx`, `list.tsx`), `apps/crew/src/` (`controller.ts`, `app.tsx`, `screens/queue.tsx`, `setup.tsx`, `signin.tsx`), `apps/customer/src/` (`app.tsx`, `screens/cart.tsx`, `unsure.tsx`).
- Against: the [first review](2026-12-18-built-phase-1.md); UX `flow/04` to `07`; `components/dialog.md`, `pin-pad.md`; `patterns/disabled-with-reason.md`; WCAG 2.2 AA. Code review 11 (approved).

**How the app was tested.** The dev servers were down, and the QA guard does not allow `pnpm dev`, so nothing was started or left running. `pnpm build` passed, and the checks loaded `apps/*/dist` inside Chromium, with the API and live connection answered there and the menu built from `apps/api/src/seed/data.ts`. Service workers were blocked. Neither app uses StrictMode, so effects run as in dev. Frontend Build's dev-server run [`124555`](../runs/2026-12-18_124555/summary.md) passed the earlier double-Escape checks.

## 3. Checks run

| Run | Command (after `npm --prefix tests/qa run qa -- phase-1-ordering`) | Result |
| --- | --- | --- |
| [`2026-12-18_125808`](../runs/2026-12-18_125808/summary.md) | `--grep ".app." --grep-invert "running API"` | 78 passed, 2 failed: only the probe that the dev servers answer on 5173 and 5174 (they were down) |
| [`2026-12-18_125415`](../runs/2026-12-18_125415/summary.md) | all checks, before the app checks could load built files | 133 design checks passed; the 52 app checks failed, connection refused |

`2026-12-18_125703` also passed the same 78 but has no summary (`--reporter` replaced the saving reporter). `125441` is the probe alone.

**The two failures Frontend Build reported: both were faults in QA's checks, not in the app.**

- "setup, with errors": `getByText` also found the live region, which `flow/05` requires to carry the message. Now scoped to `#root`.
- "new order while a confirm is open": the listener read only the region on `body`; `dialog.md` puts the text in the dialog's own region. The listener now reads both. So that this is not looser, new checks require that the dialog's text is in the accessibility tree and that nothing goes to the inert region.

**Specs added:** `fixes.app.spec.ts` (issues 1 to 8). **Changed:** `app.ts` (listener; loads built apps when the servers are down), `t-app.spec.ts`, `p-app.spec.ts` (block service workers; the locator above). No check was removed.

## 4. The eight issues

| # | Issue | Status | What showed it |
| --- | --- | --- | --- |
| 1 | Double Escape while saving | **Closed** | Real Chromium, pick-up and cancel: five Escapes, Escape after a tap on the text, a scrim tap and three forced `close()` calls left it open with focus on confirm, and one request sent. Server error and no reply then showed in the dialog with the reason kept and buttons on; Escape closed it and the button opened it again. Success closed it. A forced close while not saving also left the button working. |
| 2 | Live region inert under a modal | **Closed** | New order, reconnecting, connected again, "Saving" and "not confirmed" were exposed in the accessibility tree with the dialog open; after closing, text goes to the app's region. |
| 3 | Busy states not announced | **Closed** | All five strings announced ("Signing in" and "Saving your PIN" once). |
| 4 | Setup messages not announced | **Closed** | Eight messages announced, repeats too, with focus as the `flow/05` table. The "PINs don't match" check that never ran passes. |
| 5 | One page title everywhere | **Closed** | Titles match `flow/06` and `flow/07`; loading and load-error titles by reading only. |
| 6 | Focus dropped after "Remove" | **Closed** | Next line (flagged), line above, then "Browse the menu", by keyboard, with visible focus. A gone line is code review 11, finding 2. |
| 7 | "Try again" with no linked reason | **Closed** | The check that never ran passes: it points at the visible banner while reconnecting and at the reason when offline. |
| 8 | No "Too many tries" state | **Closed** | `pin-pad.md` has the state. Keys return after the reply's time, after 60 s without one, and with the connection if offline; message linked and gone afterwards, field focused, prompt announced; Back cancels the timer. |

## 5. Issues

No new issues.

## 6. Not checked

- **The apps on the dev servers with the real API:** the two read-only checks against the running API were not run, and QA did not rerun `pnpm test:e2e` (code review 11: 34 passed). Run `pnpm dev` once on the demo machine and do one order end to end.
- **The installed PWA** (service worker blocked here).
- **Real devices:** Android Back on a confirm (only a forced `close()` stood in for it), iPad or Android tablet, Safari, sleep and wake during the PIN wait.
- **Screen reader:** VoiceOver or TalkBack, especially whether text in a newly opened dialog's region is read the first time.
- Anything outside the eight fixes beyond what the rerun app and design checks cover.

## 7. Questions

None.

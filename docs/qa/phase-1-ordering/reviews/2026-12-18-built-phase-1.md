# QA review: Phase 1 as built, before v0.1.0

Date: 2026-12-18. Branch `phase-1/kickoff`, `13145dc` (from the brief; QA runs no git).

## 1. Verdict

**Pass with fixes.** No blockers: ordering, sync, two phone tabs, contrast in both themes, 200% text and keyboard reach all pass. There are 5 major issues and 3 minor ones. Issue 1 is the one to fix before the demo.

## 2. What was reviewed

- The phone app (`apps/customer`), tablet app (`apps/crew`) and `packages/design-system`, running as dev servers on 5173 and 5174.
- The design minor fixes of `docs/reviews/design/23-ui-minor-fixes.md`, in `docs/ui/phase-1-ordering/`.
- Against: `docs/briefs/phase-1-pilot.md`; `docs/ux/phase-1-ordering/` (contract 02 and 03, flows 02 to 09); `docs/design-system/` (tokens, patterns, Dialog, Button, Alert, PinPad, QuantityStepper, TopBar); WCAG 2.2 AA.
- Code review 10 is approved. Its N1 and N2 are not repeated here.

**How the app was tested.** Most app checks answer the API and the live connection inside the browser, using the shapes in `packages/shared`, so every state can be reached and nothing is written to the developer database. The menu was read from the running API. One check per app also loads against the real API, read only. Real-stack behaviour rests on the end-to-end suite (34/34, Code Reviewer, two runs); QA did not rerun it.

## 3. Checks run

`npm --prefix tests/qa run qa -- phase-1-ordering` (with `--grep` for parts).

| Run | What | Result |
| --- | --- | --- |
| [`2026-12-18_123955`](../runs/2026-12-18_123955/summary.md) | all design checks, after the helper changes | 133 passed, 0 failed |
| [`2026-12-18_123742`](../runs/2026-12-18_123742/summary.md) | app checks | 39 passed, 13 failed: 11 product (issues 1 to 6), 2 from QA's own probe of preview ports that were never required (since removed) |
| [`2026-12-18_123814`](../runs/2026-12-18_123814/summary.md) | double Escape again, with the way out | 0 passed, 2 failed (issue 1) |
| [`2026-12-18_123922`](../runs/2026-12-18_123922/summary.md) | full suite | design 133 passed; all 52 app checks failed because **the dev servers had stopped** (connection refused; QA did not stop them) |

The summaries label every run "HTML designs" because the runner only knows `QA_BASE_URL`; the app specs use their own addresses. Runs `123539` and `123545` have artifacts but no summary (QA passed `--reporter`, which replaces the saving reporter).

**Two new checks have not run**, because the servers stopped: "PINs don't match reaches a screen reader" (part of issue 4) and "unavailable Try again has a linked reason" (issue 7). Both findings come from reading the code.

**Specs added:** `app.ts` (helper), `p-app.spec.ts`, `t-app.spec.ts`, `probe.app.spec.ts`, `index.fixes.spec.ts`. **Changed:** `p-order.spec.ts` (full content of the offline and reconnecting frames); `shared.ts` (exports `measure`, knows the app's class names).

**Faults in QA's own checks, fixed:** the dialog check flagged inner padding, not the height limit; the hidden live region counted as overflow; PinPad's hidden account-name input counted as a small target; a second tab was expected to show an empty cart, when it correctly shows the unconfirmed order and then the menu (R-ATT-2); a locator matched both the visible text and the live region. No assertion about the product was loosened.

## 4. Requirements check

| Criterion | Result |
| --- | --- |
| Menu with categories, items, options, prices from seed data | Met |
| Order flow on the phone and queue on the tablet, synced with no refresh | Met, apart from issue 1 (timing rests on the end-to-end suite) |
| Payment mocked, behind a replaceable interface | Mock behaviour met (R-CARDS, end-to-end); the interface was not re-checked |
| Roast branding | Met |
| Tests that prove sync, run by CI | Met as configured (`.github/workflows/ci.yml` runs `pnpm test:e2e`); no GitHub run was seen |
| Nothing from Phases 2 to 4 | Met, in what was read |
| Copy word for word | Met, by reading both `strings.ts` files and `wording.ts` against the decks |
| WCAG 2.2 AA (NFR-A11Y-01) | Partly met: issues 2 to 5 |
| 44 px targets (NFR-A11Y-03) | Met |
| Contrast, Oat and Espresso, follows the device | Met on every screen state checked |
| 200% text; 320 px phone; 640 wide tablet | Met |
| Keyboard reach, visible focus, not hidden by sticky bars | Met |
| Focus on screen change and dialog open, close and Tab trap | Met (focus after cart Remove: issue 6) |
| Two phone tabs | Met: one order only, both tabs keep their lines, the second tab cannot change or start an order while one is sending |
| No card data kept (NFR-SEC-07); phone makes no outside request (NFR-PRIV-04) | Met |

**Design minor fixes (review 23): verified.** Quiet "Change" and "Remove" on flagged lines, full P-ORDER offline and reconnecting frames, dialog maximum height and scrim on `--space-4`, and no "pending" or "A / B" labels all pass in run `123955`. `p-pay.html` and `p-order.html` keep their "Open" notes on purpose, as report 23 says.

FRs and user stories were not walked one by one; their acceptance criteria rest on the end-to-end suite.

## 5. Issues

| # | Severity | What's wrong | Where | Breaks | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Major | On a confirm dialog, **Escape twice while it is saving** closes the dialog although the app thinks it is open. If the save then fails or gets no reply, no message shows, and **"Mark picked up" (or "Cancel order" on that order) does nothing** from then on. Way out: open and close the other confirm on that order, or reload. Chromium 159; an Android Back press is likely the same (not tested). A save that succeeds is unaffected. | `packages/design-system/src/dialog.tsx` `onCancel` (lines 49 to 52); `apps/crew/src/controller.ts` `closeConfirm` (lines 615 to 617); `apps/crew/src/screens/queue.tsx` `key` (line 133). Runs `123742`, `123814`. | `components/dialog.md` "saving", "failed"; UX `flow/05` T-PICKUP, T-CANCEL "Failure or not confirmed" | Frontend Build | However often Escape or Back is pressed, the dialog stays open while saving, or the app's state closes with it; the button always opens the confirm again and a failure is shown. |
| 2 | Major | While a confirm dialog is open, **a screen reader is given nothing from the live region** (the modal makes it inert). Lost: "New order {number}.", connection changes, and "We couldn't confirm that..." (a warning Alert with no role). "That didn't save" still works (`role="alert"`). | `apps/crew/src/app.tsx` line 60 (region on `body`); `packages/design-system/src/announcer.tsx`; `queue.tsx` lines 295 to 301. Run `123742`, two checks. | WCAG 4.1.3; `patterns/states-and-messages.md` "Live region" | Frontend Build (Design Systems to say in `dialog.md` how the region works with a modal) | Messages written while a dialog is open are exposed to assistive technology. |
| 3 | Major | **Busy states are not announced**: "Placing your order", "Checking your order", "Saving" (and, by reading, "Signing in", "Saving your PIN"). Only a button label or plain paragraph changes. | `apps/customer/src/screens/pay.tsx` line 73, `unsure.tsx` line 83; `apps/crew/src/screens/queue.tsx` line 188, `soldout.tsx` line 76, `signin.tsx` line 73, `setup.tsx` line 91. Run `123742`. | WCAG 4.1.3; UX `flow/04` preamble | Frontend Build | Each is written to the live region when it starts. |
| 4 | Major | **Setup messages are not announced** and focus does not go to them: "Too many tries..." (run), and by reading "We couldn't confirm that. Tap Save PIN again.", "This store is already set up..." and "The PINs don't match..." (focus moves to the first PIN field, the message is tied to the second). | `apps/crew/src/screens/setup.tsx` lines 15 to 19, 39 to 42, 81. Run `123742`. | WCAG 4.1.3, 3.3.1; `patterns/forms.md` | Frontend Build | Each message is announced, or focus lands on something that carries it. |
| 5 | Major | **Every screen has the title "LEVEL eat"**, in both apps. | `apps/customer/index.html` line 9, `apps/crew/index.html` line 8. Run `123742`. | WCAG 2.4.2 | Frontend Build (UX if the wording should differ from the screen titles) | `document.title` names the current screen. |
| 6 | Minor | **After "Remove" in the cart, focus drops to the page body**, also after the last line. | `apps/customer/src/screens/cart.tsx` lines 140 to 147. Run `123742`. | WCAG 2.4.3 (focus order); no UX rule says where it goes | Frontend Build (UX to say where) | Focus lands on the next line, or on the empty-state action. |
| 7 | Minor | On "Order not confirmed" while reconnecting, **"Try again" is off with no linked reason** (the banner shows, but `aria-describedby` is set only when offline). Found by reading; check not run. | `apps/customer/src/screens/unsure.tsx` lines 72 and 81 | `patterns/disabled-with-reason.md` | Frontend Build | The button points at the visible reason whenever it is off. |
| 8 | Minor | Carried over from the design review: **PinPad has no "Too many tries" state** in the design system. As built, every key but Back stays off until Back is pressed; nothing says when they return. | `docs/design-system/components/pin-pad.md` "States"; `apps/crew/src/controller.ts` line 437 | UX `flow/05` T-SIGNIN "Too many tries" | Design Systems (UX for timing) | The state and when keys return are written, and the app matches. |

## 6. Not checked

- **Real devices:** iPhone, iPad or Android tablet, Safari; Android Back on the dialog; screen lock and unlock; rotation on the device.
- **PWA:** the built app, manifest, service worker, install and update (no preview server was running).
- **Sound:** the new-order tones by ear, and "Turn on sound" on a real tablet.
- **Screen reader:** VoiceOver or TalkBack. The checks read the live region and Chromium's accessibility tree, not speech. Please also listen to a missing-choice error on the item screen (it is tied to the group, not the radio).
- **Real browser zoom** (simulated by text size and viewport width).
- **PIN paste and AutoFill**, and whether the store tablet offers to save PINs.
- **Real-stack tablet flow by QA** (no sign-in on the developer database); the end-to-end suite, unit tests, typecheck and lint were not rerun.
- A CI run on GitHub.

## 7. Questions

None block the verdict. For the owner: should issues 2 to 5 wait until after v0.1.0? Recommended: fix issue 1 first; 3, 4 and 5 are small and worth taking with it.

## 8. Notes (optional, not issues)

- **Demo timing:** outside 10:00 to 22:00 New York, Pay answers "The store isn't taking orders right now" with no opening time (round 2). Only the manager account can sign in (round 2).
- A second phone tab shows "We didn't hear back from the store" while the first is still sending (already noted in code review 10).
- At 10 of an item, the live region says "10" but not the limit text.

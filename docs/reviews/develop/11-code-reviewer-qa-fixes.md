# Code review: Phase 1 QA fix round

18 Dec 2026. Branch `phase-1/kickoff`.

## 1. Verdict: APPROVED

All eight QA findings and N1, N2 are closed and every check passes (lint apart from a known stray file); four new minor points do not block QA's re-check.

Counts: 0 blocker, 0 major, 4 minor.

## 2. What was reviewed

- `0a0e97e..6e4672d`: `cfd88c1` (fixes) and `6e4672d` (doc alignment). The fixes were uncommitted when the checks started; `apps/` and `packages/` were unchanged by the commit afterwards (no local changes left in them).
- Against: QA review `2026-12-18-built-phase-1.md` (1 to 8), review 10 (N1, N2), `dialog.md`, `pin-pad.md`, `patterns/states-and-messages.md`, UX `flow/04` to `07`, and the Chief of Staff's two decisions (forced-closed dialog reopens; focus goes to the PIN field).
- No package manifest or lockfile change, so no new dependency and no `pnpm audit`. No server, protocol or role change.

## 3. Checks run (by me)

| Command | Result |
| --- | --- |
| `pnpm install --frozen-lockfile` | Pass, lockfile up to date |
| `pnpm typecheck` | Pass |
| `pnpm lint` | Exit 1. ESLint passes; Prettier reports one file only, `.playwright-mcp/page-2026-12-18T14-39-59-388Z.yml` (stray, untracked, left alone) |
| `pnpm test` | Pass: design system 15, shared 19, API 93, tablet 40, phone 36, scripts 36 (scripts include the uncommitted dashboard changes) |
| `pnpm build` | Pass, all packages and apps |
| `pnpm test:e2e` | Pass: 34 passed, 0 failed, 0 skipped, 0 flaky (`e2e/runs/2026-12-18_1251_0a0e97e/summary.md`) |

The two `setup-code` stack traces in the end-to-end console are expected (`08-test-author-fixes.md`). No existing test was changed, skipped or deleted; three test files are new.

## 4. Findings being closed

| Item | Status | Evidence |
| --- | --- | --- |
| QA 1: Escape twice while saving | **Closed** (real browser left to QA) | `dialog.tsx:53-68`: Escape and `cancel` refused, a forced `close` reopens on the confirm button, and calls `onDismiss` when not saving. `queue.tsx:257` passes `saving`. `dialog.test.tsx` |
| QA 2: live region inert under a modal | **Closed** (one narrow gap, finding 1) | `dialog.tsx:75`, `announcer.tsx`: region chosen when the text is written. "New order" and "not confirmed" reach the dialog |
| QA 3: busy states | **Closed** | All five strings are announced when the action starts (both controllers). Matches `flow/04` and `flow/05` |
| QA 4: setup messages | **Closed** | Every message announced, repeats included; focus follows the `flow/05` table (`setup.tsx:17-26`). Field errors have no `role="alert"`, so nothing is said twice |
| QA 5: page titles | **Closed** | Both apps match the title tables in `flow/06` and `flow/07` |
| QA 6: focus after Remove | **Closed** (one edge, finding 2) | `cart.tsx:44-55` follows the `flow/04` table; tested |
| QA 7: "Try again" reason | **Closed** | `unsure.tsx:81`; the banner is present whenever the button points at it |
| QA 8: too many tries | **Closed** | Keys return after the reply's time or 60 s, on return to the tablet and on reconnecting; Back clears the timer; focus to the field; prompt announced. `pin-pad.md` and `flow/05` now agree |
| N1: local `lineKey` | **Closed** | Removed; `cartLineKey` from the shared package is used (typecheck passes) |
| N2: stale build notes | **Closed** | Both stale lines are gone (see finding 4 for new ones) |

## 5. New findings

| # | Severity | What's wrong | Where (file:line) | Breaks | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Minor | A save that fails while **another** order's confirm is open is silent to a screen reader: its `danger` Alert is behind the modal (inert), and the string is no longer written to the live region. Case: tap "Start order" on 14, open "Cancel order" on 15, then 14 gets a server error. | `apps/crew/src/controller.ts:554-558` | WCAG 4.1.3; `states-and-messages.md` "Live region" | Frontend Build | `t.action.error` is announced when a confirm is open for a different order. |
| 2 | Minor | After "Remove", if the line that receives focus is an item that has left the menu, its name is empty, so focus lands on an empty span and nothing is read. Case: cart of Fries then a removed-from-menu item; Remove Fries. | `apps/customer/src/screens/cart.tsx:54`; `apps/customer/src/menu-data.ts:46` | `flow/04` "Focus after Remove" (gone lines included; what takes focus is read out) | Frontend Build (UX for what to read; the blank name is already an open item) | Focus lands on something with text for a gone line. |
| 3 | Minor | No test covers the tablet passing `saving` to the confirm dialog: `dialog.test.tsx` renders `Dialog` alone, so deleting line 257 would leave the new tests green. Rated minor, not major, because the behaviour itself is tested in the component and the wiring is one prop. | `apps/crew/src/screens/queue.tsx:257` | Tests for changed behaviour | Frontend Build | A test opens a confirm in the app, holds the save, and finds the dialog still open after `close()`. |
| 4 | Minor | The build notes' first two "Open" items (UX and Design Systems docs disagree with the build) were settled by `6e4672d`. | `docs/build/phase-1-ordering-frontend.md`, "Open" | Accuracy of the record QA reads | Frontend Build | Both lines removed. |

## 6. Not checked

- Double or repeated Escape in a real browser. The unit tests stand in for `showModal` and `close` in jsdom, and I ran no browser probe; the build notes' Chromium result is Build's claim. QA's `t-app` check should be rerun.
- Android Back on a confirm, real phone and tablet, sleep and wake during the PIN wait.
- Speech from a real screen reader, including whether a region inside a newly opened dialog is read the first time.
- The QA app checks and the two the build notes say need a change (I did not run or open them).
- That the new tests fail on the old code (I change no code).

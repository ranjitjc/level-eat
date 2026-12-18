# Code review: Phase 1 frontend, re-check of review 09

18 Dec 2026. Branch `phase-1/kickoff`, HEAD `13145dc`.

## 1. Verdict: APPROVED

All six findings from review 09 are closed, every check passes and both end-to-end runs were green; two new minor points do not block QA.

Counts: 0 blocker, 0 major, 2 minor (new).

## 2. What was reviewed

- `04d31a6..13145dc`: `c2b8825` (findings 2 to 6, UX flow line), `de1bad9` (finding 1), `13145dc` (jsdom and two `main.test.ts` files, committed during this review).
- Against: review 09, contract section 2 (R-CARDMEM, R-ATT, R-CON, R-BLOCK, R-QTY), ADR 0005, phone states, build notes, `08-test-author-fixes.md`.

## 3. Checks run (by me, on `13145dc`, Node 22.24.0)

| Command | Result |
| --- | --- |
| `pnpm install --frozen-lockfile` | Pass, lockfile up to date |
| `pnpm typecheck` | Pass |
| `pnpm lint` | Pass, ESLint and Prettier |
| `pnpm test` | Pass: design system 15, shared 19, API 93, crew 21, customer 30, scripts 31 |
| `pnpm build` | Pass, all packages |
| `pnpm test:e2e`, run 1 | Pass: 34 passed, 0 failed, 0 skipped, 0 flaky (`e2e/runs/2026-12-18_0935_13145dc/summary.md`) |
| `pnpm test:e2e`, run 2 | Pass: 34 passed (`e2e/runs/2026-12-18_0936_13145dc/`, console result) |
| `pnpm audit` | 4 moderate, the same four under `vite-plugin-pwa > workbox-build`; nothing from jsdom |

The two `setup-code` stack traces in the end-to-end console are expected (`08-test-author-fixes.md`).

## 4. Review 09 findings

| # | Was | Status | Evidence |
| --- | --- | --- | --- |
| 1 | Blocker: US-10.2 flaky | **Closed** | `customer()` gives 0100 to 0198, `pickupCustomer()` 0199, used by US-10.2. No assertion changed. Two green runs. |
| 2 | Major: second tab duplicates and loses orders | **Closed** | `refresh()` before cart changes, pay, retry and edit, and on `storage`; kept orders are read from storage before writing; a reply to an attempt another tab ended is handled. Two-controller and jsdom tests. |
| 3 | Major: untested failure paths | **Closed** | Every path listed now has a controller test, phone and tablet. |
| 4 | Minor: card kept after refusals | **Closed** | `withoutCard` on every ending and on Back from payment; flow line now matches R-CARDMEM. Tested. |
| 5 | Minor: banner flash on return to tab | **Closed** | 1 s grace in both apps; offline still shows at once. Tested in controllers and jsdom. |
| 6 | Minor: build-time advisories | **Closed** | Recorded as accepted in the build notes; matches my audit. |

## 5. New findings

| # | Severity | What's wrong | Where (file:line) | Breaks | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| N1 | Minor | `lineKey` is a second version of the shared `cartLineKey`, and differs: it does not sort the option IDs. No failing case in normal use, since options are saved in menu order. | `apps/customer/src/controller.ts:129`; used at `:568` and `apps/customer/src/screens/item.tsx:41`; shared one at `packages/shared/src/menu.ts:154` | `CLAUDE.md`: use the shared package, never a local copy (R-QTY) | Frontend Build | Both uses call `cartLineKey`; `lineKey` is removed. |
| N2 | Minor | The build notes' "Open" list still says flow line 47 keeps card fields, and "UX is to correct the flow". `c2b8825` corrected it. "End to end ... not rerun after the review 09 fixes" is also out of date. | `docs/build/phase-1-ordering-frontend.md`, "Open" and "Test results" | Accuracy of the record QA reads | Frontend Build | Stale line removed; end-to-end result updated. |

## The three build choices

- **Quiet resync, up to 1 s, send buttons on: accepted.** A deliberate resync is not a lost connection (R-CON-1), and a slow one still shows well inside the 5 s of R-CON-2. Offline is not masked, so ADR 0005 Decision 8 ("while offline, send nothing") holds. Within that second the screen may be stale, but the server rejects a wrong total, a sold-out line and an out-of-date status, and a lost reply to Pay becomes a safe unresolved attempt.
- **Pay does nothing if another tab changed the cart: accepted.** It charges nothing the customer was not shown, and the screen is updated for the next tap. See the note below on equal totals.
- **Four build-time advisories accepted: agreed.** All moderate, all in the service worker build tool, none shipped.

## 6. Not checked

- That the two-tab tests fail on the old controller, and the wiring tests fail without the wiring (Build's claims; I change no code).
- `pnpm audit --prod` (not rerun; all four advisories are under a dev dependency).
- A real phone or tablet, PWA install and update, the sound, screen readers, keyboard and focus, 200% text, layout against `docs/ui/`.
- Please try: two real phone tabs, one paying while the other sits on payment; lock a phone and a tablet for some minutes, unlock, and watch for a banner flash; Escape twice on a tablet confirm dialog (carried over from review 09).

## 7. Notes (optional, not findings)

- Payment shows only the total. If another tab swaps the cart for one with the same total before this tab gets the `storage` event, the first tap does nothing and says nothing.
- A second tab shows "Order not confirmed" while the first is still sending, and can retry it. The server makes one order per key. If that retry is declined while the first request is still travelling, the first tab says nothing and the late-request risk in ADR 0005 "Consequences" applies. It needs two tabs used within 10 seconds; revisit before real payments.
- jsdom is a test-only, owner-approved dependency. ADR 0001 could list it with the fonts (Architect).

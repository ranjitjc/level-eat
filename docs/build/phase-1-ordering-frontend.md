# Phase 1 ordering: frontend build notes

18 Dec 2026. Built from design system 0.1.1, the approved screens in `docs/ui/phase-1-ordering/` and the UX copy decks. Sign-in is the typed-name set (B).

## Run

Node 22 (`.nvmrc`). `pnpm install --frozen-lockfile`, then `pnpm dev`: phone app `http://localhost:5173`, tablet `http://localhost:5174` (both proxy `/api` and `/ws`, ADR 0007). Checks: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm test:e2e`. The service worker and manifest exist only in the built app (`pnpm --filter @level-eat/customer build` then `preview`).

## Where things are

| Part | Code |
| --- | --- |
| Tokens | `packages/design-system/src/styles.css` imports `docs/design-system/tokens.css` itself, so there is no copy to drift |
| Components | `packages/design-system/src/`: Button, Badge, Alert, Input, List rows, OrderCard, ChoiceGroup, Dialog, TopBar, QuantityStepper, PinPad, ProgressSteps |
| Patterns | same folder: live region (`announcer.tsx`), action bar, loading, empty, screen title, device theme |
| Phone rules and state | `apps/customer/src/controller.ts`, `storage.ts`; copy in `strings.ts` |
| P-MENU, P-ITEM, P-CART, P-PAY, P-UNSURE, P-ORDER | `apps/customer/src/screens/` (`menu`, `item`, `cart`, `pay`, `unsure`, `order`) |
| Tablet rules and state | `apps/crew/src/controller.ts`; copy in `strings.ts` |
| T-SETUP, T-SIGNIN, T-QUEUE with T-PICKUP and T-CANCEL, T-SOLDOUT | `apps/crew/src/screens/` (`setup`, `signin`, `queue`, `soldout`); portrait overlay in `app.tsx` |

Both apps use `createSyncClient` from `@level-eat/shared` (ADR 0003), with offline, online and page-visible signals.

## Behaviour to know (review 09 fixes)

- **More than one phone tab** (ADR 0005 Decision 8, R-ATT-2): storage is the truth. The phone controller re-reads cart, orders and attempt before every change and write, and on the `storage` event (`refresh`). Kept orders are read, changed and saved, never overwritten from a tab's own copy. A tab that finds another tab's attempt shows the unconfirmed order and asks for the card. Pay does nothing if the stored cart is not the one that was on screen. A cart line is found again by item and options, not position.
- **Card details** (R-CARDMEM): in memory only while being typed on payment, or while an attempt is in flight or unresolved. Cleared after every reply that ends an attempt and on Back from payment. Name and number are kept.
- **Return to the tab** (both apps, R-CON-1): a resync from a live connection is shown and announced only if it takes longer than `RESYNC_GRACE_MS` (1 second). Until then the screen counts as live, so send actions stay on; the server checks each send.

## Test results

- Unit (18 Dec, after the review 09 fixes): design system 15, shared 19, API 93, tablet 21, phone 30, scripts 31, all pass (counts include the jsdom tests added later that day). Typecheck, lint and build pass. The six two-tab tests fail against the earlier controller.
- Unit tests use server rendering and the controllers, except `test/main.test.ts` in each app, which runs `main.tsx` in jsdom (`storage` event, tab-return resync). Keyboard and focus behaviour is still only covered by the end-to-end suite, and only in part.
- End to end, first build (the suite has since been corrected; not rerun after the review 09 fixes): **6 passed, 28 failed** (`e2e/runs/2026-12-18_0835_6ee6cd0/`, run with `--timeout=15000`, so marked partial). 23 stop at fault 1 below and 5 at fault 2.
- A scratch copy with only those two faults corrected passed 34 of 34.

## Suspected test faults (Test Author)

1. `e2e/support/phone.ts`, `chooseRequired`: the Bread hint "Choose 1" matches `/Choose (\d+)/`, so it waits for a checkbox in a radio group. Skip groups with no checkbox.
2. `getByText` over the whole page finds announced strings twice: the visible notice and the one hidden live region the design system requires (`patterns/states-and-messages.md`). The live region is outside `#root`, so `page.locator('#root').getByText(...)` fixes it.

## Choices to check

- The phone also stores `expected_total_cents` with the unresolved attempt (ADR 0005 lists the other fields), so a retry sends the total the customer saw.
- The order card title is "Order {number}" (contract glossary; the tablet deck has no key).
- An item emptied by a group other than bread uses `p.item.soldout`.
- Saving an edited line shows `p.menu.added` on the cart, as the P-ITEM success frame does.

## Open

- UX: `flow/02-phone-flow.md` line 47 still says card fields are kept on "Back from payment". The build follows R-CARDMEM (Chief of Staff decision); UX is to correct the flow.
- UX: after a reload, a pending order whose item has left the menu shows a blank name on P-UNSURE and P-CART (the cart stores IDs only).
- UX: signed-out tablet screens show the offline banner but cannot show "Reconnecting": there is no socket before sign-in.
- Backend Build: `SocketLike` in `packages/shared` does not accept the browser's `WebSocket` type; both apps cast it.
- Component tests for keyboard and focus are not written yet (jsdom is now available).
- Approved by the owner (18 Dec): `@types/react` and `@types/react-dom` stay, and jsdom is a test-only dev dependency of both apps.
- Not checked: real phone and tablet, PWA install, the new-order sound by ear, an automated accessibility scan, screen readers, 200% text.

## Accepted advisories (build time only)

`pnpm audit` on 18 Dec: 4 moderate, all under `apps/customer > vite-plugin-pwa 1.3.0 > workbox-build 7.4.1 > glob 11.1.0 (> minimatch 10.2.6)`. `pnpm audit --prod` was clean at review; none of this ships to the apps.

| Advisory | Package |
| --- | --- |
| GHSA-g3hv-75wg-m249 | minimatch |
| GHSA-c859-jr93-m5j4 | minimatch |
| GHSA-3g3m-2fjr-6pw4 | glob |
| GHSA-c6wh-w8c3-cv3g | glob |

Accepted until a fixed release allows an update. The newest `workbox-build` (7.4.1) asks for `glob ^11`, and `vite-plugin-pwa` 2.0.0 still uses that `workbox-build`.

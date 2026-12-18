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

## Behaviour added by the QA fix round (18 Dec)

| Item | How it works | Code |
| --- | --- | --- |
| QA 1: confirm while saving | `Dialog` takes `saving`. Escape `keydown` and `cancel` are refused; if the browser closes it anyway (`close`), it is opened again with focus on confirm | `design-system/src/dialog.tsx` |
| QA 2: live region and modal | The dialog renders `<LiveRegion inDialog />`; the announcer picks the region when the text is written. `danger` failures are left to their `role="alert"` | `announcer.tsx`, `crew/src/controller.ts` |
| QA 3: busy states | "Placing your order", "Checking your order", "Saving", "Signing in", "Saving your PIN" are announced when they start | both controllers |
| QA 4: setup messages | Announced every time; form messages keep focus on "Save PIN"; "already set up" moves it to "Go to sign in" | `crew/src/controller.ts`, `screens/setup.tsx` |
| QA 5: page titles | `p.doc.title` and `t.doc.title`, set on each screen change | `app.tsx` in both apps |
| QA 6: focus after Remove | Next line's name, else the line above, else "Browse the menu" | `customer/src/screens/cart.tsx`, `list.tsx` (`titleRef`) |
| QA 7: "Try again" reason | Points at the banner while reconnecting | `screens/unsure.tsx` |
| QA 8: too many tries | Keys return after `retry_after_seconds`, or 60 s; also checked on return to the tab and on reconnecting. The PIN field takes focus and the prompt is announced | `crew/src/controller.ts`, `pin-pad.tsx` (`focusKey`) |
| Review 10 N1 | `cartLineKey` from `@level-eat/shared`; the local `lineKey` is gone | phone app |

Real Chromium double Escape: the cancelled `keydown` stops the close. A probe also tapped the scrim, pressed Escape four times and then called `close()` three times during a save; the dialog stayed open each time, and the failure then showed in it. Android Back was not tried on a device.

## Test results

- Unit (18 Dec, after the QA fixes): design system 15, shared 19, API 93, tablet 40, phone 36, scripts 36, all pass. Typecheck and build pass. ESLint passes; `pnpm lint` stops at Prettier on an untracked tool file in `.playwright-mcp/`, and passes without that folder.
- Component tests in jsdom cover the dialog and its live region, focus after Remove, setup focus, the PIN pad timing and page titles (`crew/test/dialog.test.tsx`, `crew/test/fixes.test.tsx`, `customer/test/fixes.test.tsx`). The rest use server rendering and the controllers.
- End to end (18 Dec, after the QA fixes): **34 passed** (`e2e/runs/2026-12-18_1248_0a0e97e/`).
- QA's app checks (`docs/qa/phase-1-ordering/runs/2026-12-18_124555/`): 50 passed, 2 failed. Both failures are in how the check looks, not in the app (below).

## QA checks that need a change (QA)

1. `t-app.spec.ts`, "setup, with errors": `getByText('Enter the setup code.')` now finds the field error and the live region, which the UX requires. Scope it to `#root`.
2. `t-app.spec.ts`, "a new order that arrives while a confirm is open": `listen` in `app.ts` reads only `body > .le-vh`. While a dialog is open the text is in the dialog's region (`dialog.md`). The probe above read "New order 29." there.

## Choices to check

- The phone also stores `expected_total_cents` with the unresolved attempt (ADR 0005 lists the other fields), so a retry sends the total the customer saw.
- The order card title is "Order {number}" (contract glossary; the tablet deck has no key).
- An item emptied by a group other than bread uses `p.item.soldout`.
- Saving an edited line shows `p.menu.added` on the cart, as the P-ITEM success frame does.

## Open

- UX and Design Systems: `flow/05` says that if the browser closes a confirm while saving anyway, the app treats it as closed; `dialog.md` says the dialog opens it again. The build follows `dialog.md`. A failure still shows on the order if the confirm is not up.
- Design Systems: `pin-pad.md` says focus is not moved when the keys return; `flow/05` says the PIN field takes focus. The build follows the UX.
- UX: after a reload, a pending order whose item has left the menu shows a blank name on P-UNSURE and P-CART (the cart stores IDs only).
- UX: signed-out tablet screens show the offline banner but cannot show "Reconnecting": there is no socket before sign-in.
- Backend Build: `SocketLike` in `packages/shared` does not accept the browser's `WebSocket` type; both apps cast it.
- Component tests do not yet cover all keyboard and focus behaviour (for example the PIN pad's hardware keys).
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

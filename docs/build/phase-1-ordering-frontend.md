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

## Test results

- Unit: design system 15, phone 11, tablet 12, all pass. Typecheck, lint and build pass.
- There is no DOM library, so unit tests use server rendering and the controllers. Keyboard and focus behaviour is only covered by the end-to-end suite, and only in part.
- End to end, suite unchanged: **6 passed, 28 failed** (`e2e/runs/2026-12-18_0835_6ee6cd0/`, run with `--timeout=15000`, so marked partial). 23 stop at fault 1 below and 5 at fault 2.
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

- UX: R-CARDMEM allows card details only while an attempt is in flight or unresolved; the phone flow keeps them on "Back from payment". The build follows the flow and empties them on decline, success and discard.
- UX: after a reload, a pending order whose item has left the menu shows a blank name on P-UNSURE and P-CART (the cart stores IDs only).
- UX: signed-out tablet screens show the offline banner but cannot show "Reconnecting": there is no socket before sign-in.
- Backend Build: `SocketLike` in `packages/shared` does not accept the browser's `WebSocket` type; both apps cast it.
- Owner: `@types/react` and `@types/react-dom` were added for type checking. A DOM test library (jsdom or happy-dom) would let components be tested for keyboard and focus.
- Not checked: real phone and tablet, PWA install, the new-order sound by ear, an automated accessibility scan, screen readers, 200% text.

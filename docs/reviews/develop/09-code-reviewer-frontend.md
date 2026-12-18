# Code review: Phase 1 frontend and end-to-end fixes

18 Dec 2026. Branch `phase-1/kickoff`, HEAD `972b73d`.

## 1. Verdict: CHANGES NEEDED

The code builds, type checks, lints and passes unit tests, but the end-to-end suite failed on one of my two runs (a flaky test), a second open tab can duplicate an order and lose a kept order, and several checkout and staff failure paths have no test.

Counts: 1 blocker, 2 major, 3 minor.

## 2. What was reviewed

- Commit `7bbefcd`: `packages/design-system`, `apps/customer`, `apps/crew`.
- The uncommitted `e2e/` changes, with `08-test-author-fixes.md`.
- Against: contract sections 2 and 3, phone and tablet states and copy decks, ADRs 0001, 0004, 0005, the states-and-messages pattern, `packages/shared`.

## 3. Checks run (by me)

| Command | Result |
| --- | --- |
| `pnpm install --frozen-lockfile` | Pass, lockfile up to date |
| `pnpm typecheck` | Pass. The `layout.tsx` error seen in review 06 is gone |
| `pnpm lint` | Pass, ESLint and Prettier. The `apps/customer` error from review 06 is gone |
| `pnpm test` | Pass: design system 15, shared 19, API 93, crew 12, customer 11, scripts 31 |
| `pnpm build` | Pass, all packages; customer service worker generated |
| `pnpm test:e2e`, run 1 | **Fail: 33 passed, 1 failed** (US-10.2). `e2e/runs/2026-12-18_0919_972b73d/` |
| `pnpm test:e2e`, run 2 | Pass: 34 passed. `e2e/runs/2026-12-18_0921_972b73d/` |
| `pnpm audit --prod` | No known vulnerabilities |
| `pnpm audit` | 4 moderate, all `vite-plugin-pwa > workbox-build > glob/minimatch` |

Node 22.24.0.

## 4. Findings

| # | Severity | What's wrong | Where | Breaks | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Blocker | US-10.2 is flaky. `customer()` picks from only 100 phone numbers, and open orders pile up over a run. In run 1 the picked-up order (Testa mbm7d, last 4 `0154`) shared its number with open order 13 (Testa uxvf9, `2125550154`), whose full number is rightly sent. This is not a masking leak: both picked-up orders carried `mobile_last4` only. The fault predates the uncommitted changes. | `e2e/support/data.ts:18-27`; `e2e/tests/statuses.spec.ts:61-80` | A check fails; a demo or CI run can go red at random | Test Author | The US-10.2 number cannot be shared by another order in the run (for example a reserved suffix left out of the random pool). The assertion is not loosened. |
| 2 | Major | A second tab works from stale memory. The cart and kept orders are read once, and nothing listens for storage changes. Case: tabs A and B hold the same cart; A pays; B still shows the cart, and Pay there places a second order. B then writes `le.orders` from its old list, so A's order ID and token are lost from the phone. While A is unresolved, B can also still add, change and remove lines (only `pay()` looks at storage). | `apps/customer/src/controller.ts:151`, `:207`, `:331-333`, `:439-447`, `:537-573`; no `storage` listener in `main.tsx` | ADR 0005 Decision 8 ("no edit and no other order, also in another tab"); R-ATT-2 | Frontend Build | Cart, orders and attempt are re-read before every change and write (and the screen follows a `storage` event). Orders are merged, not overwritten. A unit test with two controllers on one store fails before the fix. |
| 3 | Major | Changed behaviour with failure paths is untested. Phone: `price_changed`, `store_closed`, `invalid_field` (field and cart), `attempt_expired`, retry still unknown, an attempt open in another tab. Tablet: a 401 on a command, session expiry, `setAvailable` success, failure and no reply. The end-to-end suite does not cover these either, apart from what its sold-out tests do on success. | `apps/customer/src/controller.ts:353-389`, `:442`; `apps/crew/src/controller.ts:308-315`, `:487`, `:503-528`; the two `test/controller.test.tsx` files | Tests rule: new behaviour has tests, including failure paths | Frontend Build | A controller unit test for each path listed. |
| 4 | Minor | Card fields stay in memory after `price_changed`, `store_closed`, `sold_out` and `invalid_field`, and on Back from payment. The contract allows this only while an attempt is in flight or unresolved; the phone flow ("Back from payment") says keep them. The documents disagree and the build notes already say so. Nothing is stored or logged. | `apps/customer/src/controller.ts:360-389` | R-CARDMEM against `flow/02-phone-flow.md:47` | Chief of Staff (UX to reconcile) | One rule in both documents; code follows it. |
| 5 | Minor | Every return to the tab or unlock runs `resync()`, which passes through "reconnecting": the banner can flash, and "Reconnecting..." and "Connected again." are announced although nothing was lost. Found by reading the code, not seen in a browser. | `apps/customer/src/main.tsx:46-48`, `controller.ts:216`; same in `apps/crew` | R-CON-1 ("live: nothing shown") | Frontend Build | A deliberate resync shows and announces nothing unless it takes longer than a short delay. |
| 6 | Minor | 4 moderate advisories in build-time dependencies of `vite-plugin-pwa`. They do not ship to the apps. | `pnpm-lock.yaml` | Dependency hygiene | Frontend Build | Recorded as accepted, or updated when a fixed release allows it. |

## The end-to-end changes do not weaken a test

- No test was removed, skipped or given a longer timeout, and no expected wording changed.
- `shown()` only excludes the hidden live region, so visible checks are stricter. `toHaveCount(0)` checks still search the whole page. The three `toBeHidden` banner checks now mean "the visible banner is gone", which is what they intend.
- `chooseRequired` skips radio groups. Bread is chosen first, and a second required radio group would not have been filled by the old helper either.

## Other checks

- **Copy:** I compared both `strings.ts` files with the phone and tablet decks, and `wording.ts` with contract section 3. No differences found.
- **Shared package and tokens:** rules, wording, schemas and the sync client come from `@level-eat/shared`. The CSS uses tokens; the only raw colours are in the two `icon.svg` files. No local copy of the contract found.
- **Security:** no `dangerouslySetInnerHTML` and no console logging in the frontend. The attempt stored on the phone holds no card data (tested). The tablet stores what ADR 0004 lists and drops it on sign-out, 401 and expiry. The service worker caches the app shell only.
- **Fonts:** the two `@fontsource-variable` packages are owner approved (tracker, 18 Dec). ADR 0001 still calls a font package pending.
- **`@types/react`, `@types/react-dom`:** added without the owner's approval yet (open in the tracker). Not a code defect.

## 5. Not checked

- A real phone or tablet, PWA install and update, the new-order sound by ear.
- Screen readers, keyboard and focus beyond what the end-to-end suite touches, 200% text, contrast in either theme.
- Layout against the `docs/ui/` screens (QA's job).
- Please try in Chrome: open a confirm dialog on the tablet and press Escape twice. The browser may close it although the app prevents that, leaving the app thinking it is open.
- Please try two phone tabs after finding 2 is fixed.

## 6. Notes (optional)

- `styles.css:306` uses `9rem`; it matches the UI preview CSS but is not a token.
- On the payment screen, Pay is off with no reason for up to 4 seconds while first connecting.
- After a reload, a pending order with a removed item shows a blank name (already listed as open in the build notes).
- Font approval could be noted in ADR 0001 (Architect).

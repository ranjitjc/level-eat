# Test Author: Phase 1 demo path, acceptance tests

18 Dec 2026. Written from the requirements, contract, flows, copy decks, ADRs and UI previews. No app code was read (none exists yet).

## Result

**0 passed, 34 failed, 0 skipped, 0 flaky.** Run `e2e/runs/2026-12-18_0807_6ee6cd0/`. Every test stops at the same point: nothing is running at `http://localhost:5173`. **No test has run a single step against a real screen**, so selectors and helpers are unproven. Expect some fixes to the harness on the first run against the app. `pnpm typecheck` and `pnpm lint` pass. An earlier run the same morning (`2026-12-18_0805_6ee6cd0`) gave the same counts.

CI runs the suite once a spec exists, so a pull request from this branch will be red until the app and the scripts below exist.

## Specs and stories

All in `e2e/tests/`. Phone is 390 x 844 with touch; tablet is 1280 x 800 landscape.

| Spec | Covers |
| --- | --- |
| `menu-and-item.spec.ts` | US-01.1, 01.2; US-02.1 to 02.4; US-03.4 (tax formula on whatever prices are seeded) |
| `order-and-queue.spec.ts` | US-05.1; US-09.1 (2 s), 09.2, 09.3 (New mark, not the sound); US-07.5; US-08.1; US-17.5 (order only, not the stored source or cents) |
| `statuses.spec.ts` | US-07.1 (2 s); US-10.1, 10.2, 10.3, 10.6 |
| `cancel.spec.ts` | US-11.1, 11.2, 11.5; US-07.2; US-08.2 (reload only, not the 24 h) |
| `sold-out.spec.ts` | US-12.1, 12.2, 12.3, 12.5; US-02.5; US-03.6, 03.7 (flag clears on put back); US-05.5 |
| `payment-and-retry.spec.ts` | US-05.2, 05.3; US-06.1, 06.2, 06.3, 06.4, 06.6, 06.8 (lost reply, not the edit lock), 06.10 (decline and retry), 06.11 |
| `staff-access.spec.ts` | US-14.1, 14.2; US-13.1, 13.2, 13.3 (and manager reset), 13.4 (sign out) |
| `resync.spec.ts` | US-07.3, 07.4; US-09.5; NFR-REL-01, 02 |

## Not covered end to end

| Criteria | Check instead |
| --- | --- |
| US-02.6, US-03.1 to 03.3, 03.5 | Not on the demo path; not written yet |
| US-04, US-15 (hours, holidays) | Build unit and API tests with a controlled clock |
| US-05.4 (price change), US-06.5, 06.7, 06.9 | Build API tests (needs price change or clock control) |
| US-05.6, US-01.3, 01.4, US-09.6 | UI review and a real phone and tablet |
| US-07.6, US-13.5, US-10.4, 10.5, US-11.3, 11.4 | Build API and database tests |
| US-08.3 to 08.5, US-09.4, US-12.4 | Not written; unit tests or QA |
| US-13.4 (12 hours), US-14.3 to 14.6 | Unit tests for expiry. See question 1 for crew PINs |
| US-16, US-17 other criteria | Build tests and review |
| NFR-SYNC-01 to 03 as p95 of 20 trials | Tests check one trial each against 2 s |
| NFR-SYNC-05 (60 s outage, 5 trials), 06, 07 | Manual, or Build: the tests use a short outage, and do not cover background or server restart |
| NFR-SYNC-03 on the item screen and menu | Menu and cart are timed at 2 s; the open item screen is not separately timed |

No `traceability.md` change is proposed until the tests have run against the app; the table above is the mapping to send to Requirements then.

## Needs from Backend Build

1. Root script `pnpm e2e:serve`: make a fresh test database (never the developer's), migrate, seed, then start the API on `127.0.0.1:3000` and the apps on 5173 and 5174. Apps should answer only once the API does. It must work from a clean checkout and in CI (PostgreSQL service).
2. Root script `pnpm e2e:setup-code`: print a manager setup code (10 characters) for that database; exit non-zero if the manager already has a PIN.
3. Root script `pnpm e2e:reset-manager`: the documented reset (FR-AUTH-10) on that database, printing a new code. Neither command should print any other 10-character upper-case word.
4. In the test database, the store is open whenever the suite runs (00:00 to 23:59). Even then, last orders end at 23:44 New York time.
5. Keep the ADR 0004 rate limits or raise them for tests: a run makes about 15 failed sign-in or setup tries from one IP (limit 20 per 15 minutes).
6. WebSocket path `/ws` and HTTP under `/api/` (ADR 0007). The tests intercept both.
7. Seed: at least one build-your-own item with an optional ("Optional, up to n") group, a priced option, and a group with a maximum below its option count; a second build-your-own item.

## Needs from Frontend Build

Accessible structure the tests select by (from the UI previews and copy):

- Screen titles are headings: `Menu`, `Your order`, `Payment`, `Order {n}`, `Set up this store`, `Who's signing in?`, `Orders ({n})`, `Sold out`, `Your order isn't confirmed yet`. Menu categories are level 2 headings; the item name is the level 1 heading.
- Each option group is a group named by its legend (`Bread`), with its hint inside; bread uses radios, others checkboxes; each input's label holds the option name and price.
- Menu rows are links or buttons showing the price. Form fields have the copy-deck labels.
- Each queue order is an `article` containing an `Order {n}` heading; lines read `1 x {item}`.
- Confirms are `dialog`s named by their title.
- Sold-out buttons' accessible names start with `Mark sold out` or `Put back on menu` and end with the row name.
- The PIN keypad has buttons `0` to `9` and `Back`.

No test IDs or dev hooks are needed.

## Assumptions

- Typed-name sign-in (variant B), approved at gate 2. The contract and tablet copy still say "PENDING" (owner: UX).
- Seed names and prices are unknown, so tests read them from the screen. The manager's sign-in name is read from the notice after setup.
- The first bread group is labelled `Bread`.
- Customers are made up; numbers are in the 555-0100 to 0199 range.
- Network loss is simulated by proxying the WebSocket, because Chromium's offline mode leaves open sockets running.
- One worker, because tests share one store.

## Questions

1. **Where does the manager set crew PINs?** FR-AUTH-08 and 09 (and US-14.3 to 14.5) say on the tablet, but no flow or screen has it. It decides whether those criteria get tests. Owner: UX, with Requirements. Recommendation: confirm it is after the demo and record that in the flows.

# End-to-end run 2026-12-18_1310_610c410

- **Result:** passed
- **Passed 34, failed 0, skipped 0, flaky 0**
- **Duration:** 72.2 s (tests only, not the build)
- **Started:** 2026-12-18 13:10 (local time of the machine that ran it)
- **Git commit:** 610c410, working tree not clean (35 changed files)
- **Node:** v22.24.0
- **Playwright:** 1.65.2; **browser:** Chromium 159.0.8154.6
- **Command:** `pnpm test:e2e`; exit code 0
- **HTML report:** `report/index.html` (683 KB without `data/`).
- **Failed-test traces, videos and screenshots:** `artifacts/` and `report/data/` (local only, ignored by git).

<details><summary>Changed files at the start of the run</summary>

- `M apps/api/test/purge-and-setup.test.ts`
- ` M apps/api/test/sync.test.ts`
- ` M docs/guides/agent-dashboard.md`
- ` M docs/qa/phase-1-ordering/runs/index.md`
- ` M packages/design-system/package.json`
- ` M packages/design-system/src/styles.css`
- ` M scripts/agent-dashboard.test.ts`
- ` M scripts/agent-dashboard/public/app.js`
- ` M scripts/agent-dashboard/public/model.js`
- ` M scripts/agent-dashboard/public/styles.css`
- ` M tests/qa/phase-1-ordering/app.ts`
- ` M tests/qa/phase-1-ordering/p-app.spec.ts`
- ` M tests/qa/phase-1-ordering/t-app.spec.ts`
- `?? CHANGELOG.md`
- `?? apps/api/test/zz-dump.test.ts.tmp`
- `?? docs/qa/phase-1-ordering/progress/02.md`
- `?? docs/qa/phase-1-ordering/reviews/2026-12-18-recheck-phase-1.md`
- `?? docs/qa/phase-1-ordering/runs/2026-12-18_005507/`
- `?? docs/qa/phase-1-ordering/runs/2026-12-18_094057/`
- `?? docs/qa/phase-1-ordering/runs/2026-12-18_094123/`
- `?? docs/qa/phase-1-ordering/runs/2026-12-18_094206/`
- `?? docs/qa/phase-1-ordering/runs/2026-12-18_123143/`
- `?? docs/qa/phase-1-ordering/runs/2026-12-18_123614/`
- `?? docs/qa/phase-1-ordering/runs/2026-12-18_123712/`
- `?? docs/qa/phase-1-ordering/runs/2026-12-18_123946/`
- `?? docs/qa/phase-1-ordering/runs/2026-12-18_124015/`
- `?? docs/qa/phase-1-ordering/runs/2026-12-18_124555/`
- `?? docs/qa/phase-1-ordering/runs/2026-12-18_125415/`
- `?? docs/qa/phase-1-ordering/runs/2026-12-18_125441/`
- `?? docs/qa/phase-1-ordering/runs/2026-12-18_125808/`
- `?? docs/releases/`
- `?? docs/reviews/develop/12-backend-pin-test.md`
- `?? docs/reviews/develop/13-code-reviewer-release-fixes.md`
- `?? docs/reviews/release/`
- `?? tests/qa/phase-1-ordering/fixes.app.spec.ts`

</details>

## Tests

| Contract rows | Test | File | Result | Time |
| --- | --- | --- | --- | --- |
| US-11.1 US-11.2 US-07.2 | cancel needs a reason and a confirm, and the phone shows it | cancel.spec.ts | passed | 2.6 s |
| US-11.1 | a ready order can be cancelled | cancel.spec.ts | passed | 1.5 s |
| US-01.1 | the menu lists categories with named, priced items | menu-and-item.spec.ts | passed | 0.3 s |
| US-01.2 | the seeded menu is big enough | menu-and-item.spec.ts | passed | 1.8 s |
| US-02.1 | an item with no bread is not added | menu-and-item.spec.ts | passed | 0.4 s |
| US-02.2 | only one bread stays selected | menu-and-item.spec.ts | passed | 0.4 s |
| US-02.3 | a priced option raises the price by its price | menu-and-item.spec.ts | passed | 0.5 s |
| US-02.4 | a full group takes no more selections | menu-and-item.spec.ts | passed | 0.4 s |
| US-03.4 | the cart adds up several items with 8.875% tax and no tip | menu-and-item.spec.ts | passed | 0.7 s |
| US-05.1 US-09.1 NFR-SYNC-01 | a phone order reaches the tablet within 2 seconds | order-and-queue.spec.ts | passed | 1.3 s |
| US-09.2 US-09.3 | the queue is oldest first and marks new orders | order-and-queue.spec.ts | passed | 1.7 s |
| US-07.5 US-08.1 | no cancel or notifications, and the order survives a reload | order-and-queue.spec.ts | passed | 1.0 s |
| US-05.3 | card 4000 0000 0000 0002 is declined, keeping the cart, name and number | payment-and-retry.spec.ts | passed | 1.4 s |
| US-05.3 | card 1234 5678 9012 3456 is declined, keeping the cart, name and number | payment-and-retry.spec.ts | passed | 1.4 s |
| US-05.2 US-06.11 | invalid fields send no order | payment-and-retry.spec.ts | passed | 0.6 s |
| US-06.1 | a lost reply and a retry make exactly one order | payment-and-retry.spec.ts | passed | 1.4 s |
| US-06.2 US-06.6 | a retry after reload asks only for card | payment-and-retry.spec.ts | passed | 1.6 s |
| US-06.4 | after 10 seconds with no reply the outcome is unknown | payment-and-retry.spec.ts | passed | 11.0 s |
| US-06.3 | a double tap on Pay makes one order | payment-and-retry.spec.ts | passed | 1.3 s |
| US-06.11 NFR-REL-02 | offline nothing is sent or queued | payment-and-retry.spec.ts | passed | 0.8 s |
| US-07.3 US-07.4 | an offline phone says so, then shows the current status | resync.spec.ts | passed | 1.5 s |
| US-09.5 NFR-REL-01 | tablet goOffline: banner, buttons off, then orders within 5 seconds | resync.spec.ts | passed | 1.9 s |
| US-09.5 NFR-REL-01 | tablet loseServer: banner, buttons off, then orders within 5 seconds | resync.spec.ts | passed | 2.2 s |
| US-12.2 US-12.3 | a sold out item shows on menu and cart within 2 seconds, and comes back | sold-out.spec.ts | passed | 6.9 s |
| US-12.1 US-03.6 | a sold out ingredient flags the cart line and unselects on the open item | sold-out.spec.ts | passed | 1.9 s |
| US-05.5 | an order with something just sold out is rejected and named | sold-out.spec.ts | passed | 1.6 s |
| US-12.5 | an accepted order is not changed by a sell out | sold-out.spec.ts | passed | 1.6 s |
| US-14.1 US-14.2 | first-run setup needs the code, which works once | staff-access.spec.ts | passed | 2.9 s |
| US-13.2 | four wrong PINs, a right one, four more: not locked | staff-access.spec.ts | passed | 4.1 s |
| US-13.3 | five wrong PINs in a row lock the account | staff-access.spec.ts | passed | 4.3 s |
| US-13.4 | signed out, the tablet shows no orders | staff-access.spec.ts | passed | 1.5 s |
| US-07.1 US-10.1 US-10.6 | the phone follows each step, pickup is confirmed | statuses.spec.ts | passed | 1.6 s |
| US-10.2 | a picked up order reaches the tablet with only the last 4 digits | statuses.spec.ts | passed | 1.8 s |
| US-10.3 | a change from an out-of-date status is rejected | statuses.spec.ts | passed | 2.1 s |

# QA run 2026-12-18_123614: phase-1-ordering

- **Overall:** failed
- **Passed:** 20, **failed:** 4, **skipped:** 0
- **Target:** HTML designs in docs/ui/ (opened from disk)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › cart with a flagged line and quantity at 10 | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › empty cart | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › menu, with a cart and open orders | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › unconfirmed order after a reload | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › item, with every missing choice flagged | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › order received | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › payment: field errors, then declined | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › order ready | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › a whole order by keyboard, with focus on each new screen and every status announced | failed | Error: "Placing your order" announced while the button is locked (WCAG 4.1.3) | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-20f30--and-every-status-announced-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-20f30--and-every-status-announced-chromium/error-context.md) |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › order cancelled | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › order picked_up | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › an attempt older than 24 hours is given up and said | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › payment refused: closed store | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › sold out while building and in the cart is announced | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › cart: focus after Remove, and after the last line | failed | Error: focus is not dropped to the page top after Remove (WCAG 2.4.3)<br>Error: focus is not dropped after the last line is removed | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-e24c7-ove-and-after-the-last-line-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-e24c7-ove-and-after-the-last-line-chromium/error-context.md) |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › payment refused: price changed | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › each screen has its own page title (WCAG 2.4.2) | failed | Error: titles: LEVEL eat / LEVEL eat / LEVEL eat / LEVEL eat<br>Received: 1 | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-1744b--own-page-title-WCAG-2-4-2--chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-1744b--own-page-title-WCAG-2-4-2--chromium/error-context.md) |
| p-app.spec.ts › phone: two tabs (app) › paying in one tab empties the other, which cannot order again | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › no request leaves the machine (NFR-PRIV-04) | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › losing and regaining the connection is shown and announced | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › unconfirmed: checking and still-unknown are announced | failed | Error: "Checking your order" announced (WCAG 4.1.3) | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-3f4db-still-unknown-are-announced-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-3f4db-still-unknown-are-announced-chromium/error-context.md) |
| p-app.spec.ts › phone: two tabs (app) › while one tab is sending, the other cannot change or start an order | passed |  |  |
| p-app.spec.ts › phone: two tabs (app) › lines added in both tabs are both kept | passed |  |  |
| p-app.spec.ts › phone against the running API, read only (app) › the menu loads, the live connection holds and no banner shows | passed |  |  |

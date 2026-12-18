# QA run 2026-12-18_124555: phase-1-ordering

- **Overall:** failed
- **Passed:** 50, **failed:** 2, **skipped:** 0
- **Target:** HTML designs in docs/ui/ (opened from disk)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › empty cart | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › order received | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › unconfirmed order after a reload | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › menu, with a cart and open orders | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › cart with a flagged line and quantity at 10 | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › item, with every missing choice flagged | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › cart: focus after Remove, and after the last line | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › sold out while building and in the cart is announced | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › a whole order by keyboard, with focus on each new screen and every status announced | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › unconfirmed while reconnecting: the unavailable "Try again" has a linked reason | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › order ready | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › order cancelled | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › order picked_up | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › an attempt older than 24 hours is given up and said | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › payment: field errors, then declined | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › payment refused: closed store | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › payment refused: price changed | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › losing and regaining the connection is shown and announced | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › unconfirmed: checking and still-unknown are announced | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › each screen has its own page title (WCAG 2.4.2) | passed |  |  |
| probe.app.spec.ts › stack probe (app) › reachable: http://localhost:5173/ | passed |  |  |
| probe.app.spec.ts › stack probe (app) › reachable: http://localhost:5174/ | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › no request leaves the machine (NFR-PRIV-04) | passed |  |  |
| p-app.spec.ts › phone: two tabs (app) › while one tab is sending, the other cannot change or start an order | passed |  |  |
| p-app.spec.ts › phone: two tabs (app) › paying in one tab empties the other, which cannot order again | passed |  |  |
| p-app.spec.ts › phone: two tabs (app) › lines added in both tabs are both kept | passed |  |  |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › setup, with errors | failed | Error: expect(locator).toBeVisible() failed<br>Locator: getByText('Enter the setup code.')<br>Error: strict mode violation: getByText('Enter the setup code.') resolved to 2 elements: | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-bdb49-board-app-setup-with-errors-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-bdb49-board-app-setup-with-errors-chromium/error-context.md) |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › pick-up confirm | passed |  |  |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › queue | passed |  |  |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › sold out, with things switched off | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › Tab stays inside the open dialog | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › a whole order by keyboard, with arrivals and results announced | passed |  |  |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › queue while reconnecting | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › a problem inside the confirm dialog reaches a screen reader: no reply (WCAG 4.1.3) | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › a problem inside the confirm dialog reaches a screen reader: a failed save (WCAG 4.1.3) | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › setup: a problem for the whole form is announced (WCAG 4.1.3) | passed |  |  |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › sign-in name step and PIN step | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › setup: "PINs don't match" reaches a screen reader (WCAG 3.3.1, 4.1.3) | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › sold out switching is announced and keeps focus | passed |  |  |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › cancel dialog with no reason chosen, and a failed save | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › a change on another tablet closes the confirm and says so | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › sign out leaves no order data | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › portrait shows the turn message over the screen, and over an open dialog | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › the new-order notice can be reached when the arrival is off screen | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › each screen has its own page title (WCAG 2.4.2) | passed |  |  |
| t-app.spec.ts › tablet: double Escape on a confirm (app) › two quick Escapes while nothing is saving just close it | passed |  |  |
| t-app.spec.ts › tablet against the running API, read only (app) › a signed-out tablet reaches setup or sign-in | passed |  |  |
| t-app.spec.ts › tablet: double Escape on a confirm (app) › two Escapes while saving and the save then fails: the dialog, its message and the button still work | passed |  |  |
| t-app.spec.ts › tablet: double Escape on a confirm (app) › two Escapes while saving and no reply comes: the dialog, its message and the button still work | passed |  |  |
| p-app.spec.ts › phone against the running API, read only (app) › the menu loads, the live connection holds and no banner shows | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › a new order that arrives while a confirm is open reaches a screen reader (WCAG 4.1.3) | failed | Error: announced in the live region: New order 29. | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-ab161-a-screen-reader-WCAG-4-1-3--chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-ab161-a-screen-reader-WCAG-4-1-3--chromium/error-context.md) |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › saving is announced (WCAG 4.1.3) | passed |  |  |

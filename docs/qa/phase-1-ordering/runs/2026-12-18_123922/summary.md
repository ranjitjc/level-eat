# QA run 2026-12-18_123922: phase-1-ordering

- **Overall:** failed
- **Passed:** 133, **failed:** 52, **skipped:** 0
- **Target:** HTML designs in docs/ui/ (opened from disk)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| index.fixes.spec.ts › design minor fixes (design) › dialog maximum height and preview scrim use --space-4 | passed |  |  |
| index.fixes.spec.ts › design minor fixes (design) › t-setup: no pending or A / B labels | passed |  |  |
| index.fixes.spec.ts › design minor fixes (design) › t-signin: no pending or A / B labels | passed |  |  |
| index.fixes.spec.ts › design minor fixes (design) › index: no pending or A / B labels | passed |  |  |
| index.spec.ts › all pages (design) › design-system contrast table, computed from tokens.css | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › menu, with a cart and open orders | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-86634-with-a-cart-and-open-orders-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-86634-with-a-cart-and-open-orders-chromium/error-context.md) |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › item, with every missing choice flagged | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-b265a-very-missing-choice-flagged-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-b265a-very-missing-choice-flagged-chromium/error-context.md) |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › cart with a flagged line and quantity at 10 | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-9883c-ged-line-and-quantity-at-10-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-9883c-ged-line-and-quantity-at-10-chromium/error-context.md) |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › empty cart | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-40deb-ets-keyboard-app-empty-cart-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-40deb-ets-keyboard-app-empty-cart-chromium/error-context.md) |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › payment: field errors, then declined | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-4f06e--field-errors-then-declined-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-4f06e--field-errors-then-declined-chromium/error-context.md) |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › unconfirmed order after a reload | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-43cf7-firmed-order-after-a-reload-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-43cf7-firmed-order-after-a-reload-chromium/error-context.md) |
| index.spec.ts › all pages (design) › every index link leads to a page and state that exist | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › order ready | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-d972e-ts-keyboard-app-order-ready-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-d972e-ts-keyboard-app-order-ready-chromium/error-context.md) |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › order received | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-821bd-keyboard-app-order-received-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-821bd-keyboard-app-order-received-chromium/error-context.md) |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › order cancelled | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-13cb1-eyboard-app-order-cancelled-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-13cb1-eyboard-app-order-cancelled-chromium/error-context.md) |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › order picked_up | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-75ddd-eyboard-app-order-picked-up-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-75ddd-eyboard-app-order-picked-up-chromium/error-context.md) |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › a whole order by keyboard, with focus on each new screen and every status announced | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-20f30--and-every-status-announced-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-20f30--and-every-status-announced-chromium/error-context.md) |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › cart: focus after Remove, and after the last line | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-e24c7-ove-and-after-the-last-line-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-e24c7-ove-and-after-the-last-line-chromium/error-context.md) |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › sold out while building and in the cart is announced | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-b78d6-nd-in-the-cart-is-announced-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-b78d6-nd-in-the-cart-is-announced-chromium/error-context.md) |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › losing and regaining the connection is shown and announced | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-28d28-tion-is-shown-and-announced-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-28d28-tion-is-shown-and-announced-chromium/error-context.md) |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › unconfirmed while reconnecting: the unavailable "Try again" has a linked reason | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-2843a-y-again-has-a-linked-reason-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-2843a-y-again-has-a-linked-reason-chromium/error-context.md) |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › unconfirmed: checking and still-unknown are announced | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-3f4db-still-unknown-are-announced-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-3f4db-still-unknown-are-announced-chromium/error-context.md) |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › an attempt older than 24 hours is given up and said | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-b4730--hours-is-given-up-and-said-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-b4730--hours-is-given-up-and-said-chromium/error-context.md) |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › payment refused: closed store | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-2303c-ayment-refused-closed-store-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-2303c-ayment-refused-closed-store-chromium/error-context.md) |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › payment refused: price changed | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-afcae-yment-refused-price-changed-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-afcae-yment-refused-price-changed-chromium/error-context.md) |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › each screen has its own page title (WCAG 2.4.2) | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-1744b--own-page-title-WCAG-2-4-2--chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-1744b--own-page-title-WCAG-2-4-2--chromium/error-context.md) |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › no request leaves the machine (NFR-PRIV-04) | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-b1eab-es-the-machine-NFR-PRIV-04--chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-b1eab-es-the-machine-NFR-PRIV-04--chromium/error-context.md) |
| p-app.spec.ts › phone: two tabs (app) › paying in one tab empties the other, which cannot order again | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-3305b-er-which-cannot-order-again-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-3305b-er-which-cannot-order-again-chromium/error-context.md) |
| p-app.spec.ts › phone: two tabs (app) › lines added in both tabs are both kept | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-f5192--in-both-tabs-are-both-kept-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-f5192--in-both-tabs-are-both-kept-chromium/error-context.md) |
| p-app.spec.ts › phone: two tabs (app) › while one tab is sending, the other cannot change or start an order | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-cd81a-ot-change-or-start-an-order-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-cd81a-ot-change-or-start-an-order-chromium/error-context.md) |
| p-app.spec.ts › phone against the running API, read only (app) › the menu loads, the live connection holds and no banner shows | failed | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:5173/ | [test-failed-1.png](artifacts/phase-1-ordering-p-app-pho-9d6f9-n-holds-and-no-banner-shows-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-p-app-pho-9d6f9-n-holds-and-no-banner-shows-chromium/error-context.md) |
| shared.ts › p-cart (design) › copy: each state frame has the deck text, and no placeholders | passed |  |  |
| index.spec.ts › all pages (design) › requests, theme and preview width, dark 375 | passed |  |  |
| index.spec.ts › all pages (design) › requests, theme and preview width, light 375 | passed |  |  |
| index.spec.ts › all pages (design) › requests, theme and preview width, light 1024 | passed |  |  |
| index.spec.ts › all pages (design) › requests, theme and preview width, dark 1024 | passed |  |  |
| shared.ts › p-cart (design) › layout, targets and contrast, dark 1024x768 | passed |  |  |
| shared.ts › p-cart (design) › text at 200% (375 wide) | passed |  |  |
| shared.ts › p-cart (design) › layout, targets and contrast, light 1024x768 | passed |  |  |
| shared.ts › p-cart (design) › reflow at 320 px | passed |  |  |
| shared.ts › p-cart (design) › layout, targets and contrast, dark 375x812 | passed |  |  |
| p-cart.spec.ts › p-cart line buttons (design) › "Change" and "Remove" on a line are quiet | passed |  |  |
| shared.ts › p-item (design) › copy: each state frame has the deck text, and no placeholders | passed |  |  |
| shared.ts › p-cart (design) › keyboard: every control takes focus and shows it, both themes | passed |  |  |
| shared.ts › p-cart (design) › axe WCAG 2.2 AA, light | passed |  |  |
| shared.ts › p-cart (design) › layout, targets and contrast, light 375x812 | passed |  |  |
| shared.ts › p-cart (design) › axe WCAG 2.2 AA, dark | passed |  |  |
| shared.ts › p-item (design) › layout, targets and contrast, dark 1024x768 | passed |  |  |
| shared.ts › p-item (design) › text at 200% (375 wide) | passed |  |  |
| shared.ts › p-item (design) › reflow at 320 px | passed |  |  |
| shared.ts › p-item (design) › layout, targets and contrast, light 375x812 | passed |  |  |
| shared.ts › p-item (design) › layout, targets and contrast, light 1024x768 | passed |  |  |
| p-item.spec.ts › p-item price (design) › the only item price is the one on the add or save button | passed |  |  |
| shared.ts › p-menu (design) › copy: each state frame has the deck text, and no placeholders | passed |  |  |
| shared.ts › p-item (design) › layout, targets and contrast, dark 375x812 | passed |  |  |
| shared.ts › p-item (design) › axe WCAG 2.2 AA, light | passed |  |  |
| shared.ts › p-item (design) › axe WCAG 2.2 AA, dark | passed |  |  |
| shared.ts › p-item (design) › keyboard: every control takes focus and shows it, both themes | passed |  |  |
| shared.ts › p-menu (design) › layout, targets and contrast, dark 1024x768 | passed |  |  |
| shared.ts › p-menu (design) › layout, targets and contrast, light 375x812 | passed |  |  |
| shared.ts › p-menu (design) › layout, targets and contrast, light 1024x768 | passed |  |  |
| shared.ts › p-menu (design) › layout, targets and contrast, dark 375x812 | passed |  |  |
| shared.ts › p-menu (design) › reflow at 320 px | passed |  |  |
| shared.ts › p-order (design) › copy: each state frame has the deck text, and no placeholders | passed |  |  |
| shared.ts › p-menu (design) › keyboard: every control takes focus and shows it, both themes | passed |  |  |
| shared.ts › p-menu (design) › axe WCAG 2.2 AA, light | passed |  |  |
| shared.ts › p-menu (design) › axe WCAG 2.2 AA, dark | passed |  |  |
| shared.ts › p-menu (design) › text at 200% (375 wide) | passed |  |  |
| shared.ts › p-order (design) › layout, targets and contrast, light 375x812 | passed |  |  |
| shared.ts › p-order (design) › layout, targets and contrast, dark 1024x768 | passed |  |  |
| shared.ts › p-order (design) › layout, targets and contrast, light 1024x768 | passed |  |  |
| shared.ts › p-order (design) › layout, targets and contrast, dark 375x812 | passed |  |  |
| shared.ts › p-order (design) › text at 200% (375 wide) | passed |  |  |
| shared.ts › p-order (design) › reflow at 320 px | passed |  |  |
| shared.ts › p-pay (design) › copy: each state frame has the deck text, and no placeholders | passed |  |  |
| shared.ts › p-order (design) › keyboard: every control takes focus and shows it, both themes | passed |  |  |
| shared.ts › p-order (design) › axe WCAG 2.2 AA, light | passed |  |  |
| shared.ts › p-pay (design) › layout, targets and contrast, dark 1024x768 | passed |  |  |
| shared.ts › p-order (design) › axe WCAG 2.2 AA, dark | passed |  |  |
| shared.ts › p-pay (design) › text at 200% (375 wide) | passed |  |  |
| shared.ts › p-pay (design) › layout, targets and contrast, light 375x812 | passed |  |  |
| shared.ts › p-pay (design) › layout, targets and contrast, light 1024x768 | passed |  |  |
| shared.ts › p-pay (design) › layout, targets and contrast, dark 375x812 | passed |  |  |
| shared.ts › p-pay (design) › reflow at 320 px | passed |  |  |
| shared.ts › p-unsure (design) › copy: each state frame has the deck text, and no placeholders | passed |  |  |
| shared.ts › p-pay (design) › axe WCAG 2.2 AA, light | passed |  |  |
| shared.ts › p-pay (design) › keyboard: every control takes focus and shows it, both themes | passed |  |  |
| shared.ts › p-unsure (design) › layout, targets and contrast, dark 1024x768 | passed |  |  |
| shared.ts › p-pay (design) › axe WCAG 2.2 AA, dark | passed |  |  |
| shared.ts › p-unsure (design) › layout, targets and contrast, light 375x812 | passed |  |  |
| shared.ts › p-unsure (design) › text at 200% (375 wide) | passed |  |  |
| shared.ts › p-unsure (design) › layout, targets and contrast, light 1024x768 | passed |  |  |
| probe.app.spec.ts › stack probe (app) › reachable: http://localhost:5173/ | failed | Error: expect(received).toContain(expected) // indexOf | [error-context.md](artifacts/phase-1-ordering-probe.app-37ad6-chable-http-localhost-5173--chromium/error-context.md) |
| shared.ts › p-unsure (design) › reflow at 320 px | passed |  |  |
| shared.ts › p-unsure (design) › layout, targets and contrast, dark 375x812 | passed |  |  |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › setup, with errors | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-bdb49-board-app-setup-with-errors-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-bdb49-board-app-setup-with-errors-chromium/error-context.md) |
| shared.ts › p-unsure (design) › keyboard: every control takes focus and shows it, both themes | passed |  |  |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › sign-in name step and PIN step | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-72365-n-in-name-step-and-PIN-step-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-72365-n-in-name-step-and-PIN-step-chromium/error-context.md) |
| shared.ts › p-unsure (design) › axe WCAG 2.2 AA, light | passed |  |  |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › pick-up confirm | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-b7ff0-eyboard-app-pick-up-confirm-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-b7ff0-eyboard-app-pick-up-confirm-chromium/error-context.md) |
| probe.app.spec.ts › stack probe (app) › reachable: http://localhost:5174/ | failed | Error: expect(received).toContain(expected) // indexOf | [error-context.md](artifacts/phase-1-ordering-probe.app-19b1a-chable-http-localhost-5174--chromium/error-context.md) |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › sold out, with things switched off | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-ca253-ut-with-things-switched-off-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-ca253-ut-with-things-switched-off-chromium/error-context.md) |
| shared.ts › p-unsure (design) › axe WCAG 2.2 AA, dark | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › a problem inside the confirm dialog reaches a screen reader: a failed save (WCAG 4.1.3) | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-515e6-r-a-failed-save-WCAG-4-1-3--chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-515e6-r-a-failed-save-WCAG-4-1-3--chromium/error-context.md) |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › queue | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-978d3--targets-keyboard-app-queue-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-978d3--targets-keyboard-app-queue-chromium/error-context.md) |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › cancel dialog with no reason chosen, and a failed save | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-bce20-on-chosen-and-a-failed-save-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-bce20-on-chosen-and-a-failed-save-chromium/error-context.md) |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › Tab stays inside the open dialog | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-d09a7-tays-inside-the-open-dialog-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-d09a7-tays-inside-the-open-dialog-chromium/error-context.md) |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › queue while reconnecting | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-190ee-pp-queue-while-reconnecting-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-190ee-pp-queue-while-reconnecting-chromium/error-context.md) |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › a whole order by keyboard, with arrivals and results announced | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-ac06c-ivals-and-results-announced-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-ac06c-ivals-and-results-announced-chromium/error-context.md) |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › a problem inside the confirm dialog reaches a screen reader: no reply (WCAG 4.1.3) | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-7e873-reader-no-reply-WCAG-4-1-3--chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-7e873-reader-no-reply-WCAG-4-1-3--chromium/error-context.md) |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › setup: a problem for the whole form is announced (WCAG 4.1.3) | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-66d01-rm-is-announced-WCAG-4-1-3--chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-66d01-rm-is-announced-WCAG-4-1-3--chromium/error-context.md) |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › setup: "PINs don't match" reaches a screen reader (WCAG 3.3.1, 4.1.3) | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-5d823-en-reader-WCAG-3-3-1-4-1-3--chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-5d823-en-reader-WCAG-3-3-1-4-1-3--chromium/error-context.md) |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › saving is announced (WCAG 4.1.3) | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-f27ee-ng-is-announced-WCAG-4-1-3--chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-f27ee-ng-is-announced-WCAG-4-1-3--chromium/error-context.md) |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › a new order that arrives while a confirm is open reaches a screen reader (WCAG 4.1.3) | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-ab161-a-screen-reader-WCAG-4-1-3--chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-ab161-a-screen-reader-WCAG-4-1-3--chromium/error-context.md) |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › sold out switching is announced and keeps focus | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-57d58-s-announced-and-keeps-focus-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-57d58-s-announced-and-keeps-focus-chromium/error-context.md) |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › a change on another tablet closes the confirm and says so | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-27228-ses-the-confirm-and-says-so-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-27228-ses-the-confirm-and-says-so-chromium/error-context.md) |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › portrait shows the turn message over the screen, and over an open dialog | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-e62d1-een-and-over-an-open-dialog-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-e62d1-een-and-over-an-open-dialog-chromium/error-context.md) |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › the new-order notice can be reached when the arrival is off screen | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-c9892-n-the-arrival-is-off-screen-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-c9892-n-the-arrival-is-off-screen-chromium/error-context.md) |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › sign out leaves no order data | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-b95b8-gn-out-leaves-no-order-data-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-b95b8-gn-out-leaves-no-order-data-chromium/error-context.md) |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › each screen has its own page title (WCAG 2.4.2) | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-e160d--own-page-title-WCAG-2-4-2--chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-e160d--own-page-title-WCAG-2-4-2--chromium/error-context.md) |
| t-app.spec.ts › tablet: double Escape on a confirm (app) › two quick Escapes while nothing is saving just close it | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-783db-ing-is-saving-just-close-it-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-783db-ing-is-saving-just-close-it-chromium/error-context.md) |
| t-app.spec.ts › tablet: double Escape on a confirm (app) › two Escapes while saving and the save then fails: the dialog, its message and the button still work | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-62372-e-and-the-button-still-work-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-62372-e-and-the-button-still-work-chromium/error-context.md) |
| shared.ts › t-cancel (design) › copy: each state frame has the deck text, and no placeholders | passed |  |  |
| t-app.spec.ts › tablet: double Escape on a confirm (app) › two Escapes while saving and no reply comes: the dialog, its message and the button still work | failed |  | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-b62ed-e-and-the-button-still-work-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-b62ed-e-and-the-button-still-work-chromium/error-context.md) |
| t-app.spec.ts › tablet against the running API, read only (app) › a signed-out tablet reaches setup or sign-in | failed | Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:5174/ | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-777e6-et-reaches-setup-or-sign-in-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-777e6-et-reaches-setup-or-sign-in-chromium/error-context.md) |
| shared.ts › t-cancel (design) › layout, targets and contrast, light 1024x768 | passed |  |  |
| shared.ts › t-cancel (design) › layout, targets and contrast, light 1280x800 | passed |  |  |
| shared.ts › t-cancel (design) › layout, targets and contrast, dark 1024x768 | passed |  |  |
| shared.ts › t-cancel (design) › text at 200% (1024 wide) | passed |  |  |
| shared.ts › t-cancel (design) › reflow at browser zoom 200% of 1280 (640 wide) | passed |  |  |
| shared.ts › t-pickup (design) › copy: each state frame has the deck text, and no placeholders | passed |  |  |
| shared.ts › t-cancel (design) › layout, targets and contrast, dark 1280x800 | passed |  |  |
| shared.ts › t-cancel (design) › keyboard: every control takes focus and shows it, both themes | passed |  |  |
| shared.ts › t-pickup (design) › layout, targets and contrast, light 1024x768 | passed |  |  |
| shared.ts › t-cancel (design) › axe WCAG 2.2 AA, light | passed |  |  |
| shared.ts › t-pickup (design) › layout, targets and contrast, dark 1024x768 | passed |  |  |
| shared.ts › t-pickup (design) › layout, targets and contrast, dark 1280x800 | passed |  |  |
| shared.ts › t-pickup (design) › layout, targets and contrast, light 1280x800 | passed |  |  |
| shared.ts › t-pickup (design) › reflow at browser zoom 200% of 1280 (640 wide) | passed |  |  |
| shared.ts › t-pickup (design) › text at 200% (1024 wide) | passed |  |  |
| shared.ts › t-cancel (design) › axe WCAG 2.2 AA, dark | passed |  |  |
| shared.ts › t-pickup (design) › keyboard: every control takes focus and shows it, both themes | passed |  |  |
| shared.ts › t-queue (design) › copy: each state frame has the deck text, and no placeholders | passed |  |  |
| shared.ts › t-pickup (design) › axe WCAG 2.2 AA, light | passed |  |  |
| shared.ts › t-queue (design) › layout, targets and contrast, dark 1280x800 | passed |  |  |
| shared.ts › t-pickup (design) › axe WCAG 2.2 AA, dark | passed |  |  |
| shared.ts › t-queue (design) › layout, targets and contrast, light 1024x768 | passed |  |  |
| shared.ts › t-queue (design) › layout, targets and contrast, light 1280x800 | passed |  |  |
| shared.ts › t-queue (design) › text at 200% (1024 wide) | passed |  |  |
| shared.ts › t-queue (design) › reflow at browser zoom 200% of 1280 (640 wide) | passed |  |  |
| shared.ts › t-setup (design) › copy: each state frame has the deck text, and no placeholders | passed |  |  |
| shared.ts › t-queue (design) › layout, targets and contrast, dark 1024x768 | passed |  |  |
| shared.ts › t-queue (design) › axe WCAG 2.2 AA, light | passed |  |  |
| shared.ts › t-queue (design) › keyboard: every control takes focus and shows it, both themes | passed |  |  |
| shared.ts › t-queue (design) › axe WCAG 2.2 AA, dark | passed |  |  |
| shared.ts › t-setup (design) › layout, targets and contrast, dark 1280x800 | passed |  |  |
| shared.ts › t-setup (design) › layout, targets and contrast, light 1024x768 | passed |  |  |
| shared.ts › t-setup (design) › layout, targets and contrast, light 1280x800 | passed |  |  |
| shared.ts › t-setup (design) › text at 200% (1024 wide) | passed |  |  |
| shared.ts › t-setup (design) › layout, targets and contrast, dark 1024x768 | passed |  |  |
| shared.ts › t-setup (design) › reflow at browser zoom 200% of 1280 (640 wide) | passed |  |  |
| shared.ts › t-signin (design) › copy: each state frame has the deck text, and no placeholders | passed |  |  |
| shared.ts › t-setup (design) › axe WCAG 2.2 AA, light | passed |  |  |
| shared.ts › t-setup (design) › keyboard: every control takes focus and shows it, both themes | passed |  |  |
| shared.ts › t-setup (design) › axe WCAG 2.2 AA, dark | passed |  |  |
| shared.ts › t-signin (design) › layout, targets and contrast, light 1024x768 | passed |  |  |
| shared.ts › t-signin (design) › layout, targets and contrast, dark 1280x800 | passed |  |  |
| shared.ts › t-signin (design) › layout, targets and contrast, light 1280x800 | passed |  |  |
| shared.ts › t-signin (design) › reflow at browser zoom 200% of 1280 (640 wide) | passed |  |  |
| shared.ts › t-signin (design) › layout, targets and contrast, dark 1024x768 | passed |  |  |
| t-signin.spec.ts › t-signin PinPad (design) › field and key states match pin-pad.md | passed |  |  |
| shared.ts › t-soldout (design) › copy: each state frame has the deck text, and no placeholders | passed |  |  |
| shared.ts › t-signin (design) › axe WCAG 2.2 AA, light | passed |  |  |
| shared.ts › t-signin (design) › keyboard: every control takes focus and shows it, both themes | passed |  |  |
| shared.ts › t-signin (design) › text at 200% (1024 wide) | passed |  |  |
| shared.ts › t-soldout (design) › layout, targets and contrast, light 1280x800 | passed |  |  |
| shared.ts › t-signin (design) › axe WCAG 2.2 AA, dark | passed |  |  |
| shared.ts › t-soldout (design) › layout, targets and contrast, dark 1280x800 | passed |  |  |
| shared.ts › t-soldout (design) › layout, targets and contrast, light 1024x768 | passed |  |  |
| shared.ts › t-soldout (design) › text at 200% (1024 wide) | passed |  |  |
| shared.ts › t-soldout (design) › reflow at browser zoom 200% of 1280 (640 wide) | passed |  |  |
| shared.ts › t-soldout (design) › keyboard: every control takes focus and shows it, both themes | passed |  |  |
| shared.ts › t-soldout (design) › layout, targets and contrast, dark 1024x768 | passed |  |  |
| shared.ts › t-soldout (design) › axe WCAG 2.2 AA, light | passed |  |  |
| shared.ts › t-soldout (design) › axe WCAG 2.2 AA, dark | passed |  |  |

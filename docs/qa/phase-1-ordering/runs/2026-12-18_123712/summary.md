# QA run 2026-12-18_123712: phase-1-ordering

- **Overall:** failed
- **Passed:** 16, **failed:** 7, **skipped:** 0
- **Target:** HTML designs in docs/ui/ (opened from disk)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › pick-up confirm | passed |  |  |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › queue | passed |  |  |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › setup, with errors | passed |  |  |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › sold out, with things switched off | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › Tab stays inside the open dialog | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › a whole order by keyboard, with arrivals and results announced | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › a problem inside the confirm dialog reaches a screen reader: a failed save (WCAG 4.1.3) | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › a problem inside the confirm dialog reaches a screen reader: no reply (WCAG 4.1.3) | failed | Error: a live region or alert is exposed while the modal dialog is open | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-7e873-reader-no-reply-WCAG-4-1-3--chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-7e873-reader-no-reply-WCAG-4-1-3--chromium/error-context.md) |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › setup: a problem for the whole form is announced (WCAG 4.1.3) | failed | Error: announced, an alert, or focused<br>Received: false | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-66d01-rm-is-announced-WCAG-4-1-3--chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-66d01-rm-is-announced-WCAG-4-1-3--chromium/error-context.md) |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › sign-in name step and PIN step | failed | Error: signin-pin: layout, contrast and targets<br>- light-1180: target under 44px: input.le-vh "" is 1x1<br>- dark-1180: target under 44px: input.le-vh "" is 1x1<br>- light-1024: target under 44px: input.le-vh "" is 1x1<br>- text200-1180: target under 44px: input.le-vh "" is 1x1<br>- zoom200-640: target under 44px: input.le-vh "" is 1x1 | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-72365-n-in-name-step-and-PIN-step-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-72365-n-in-name-step-and-PIN-step-chromium/error-context.md) |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › cancel dialog with no reason chosen, and a failed save | passed |  |  |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › queue while reconnecting | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › sold out switching is announced and keeps focus | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › portrait shows the turn message over the screen, and over an open dialog | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › each screen has its own page title (WCAG 2.4.2) | failed | Error: title differs between Orders and Sold out | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-e160d--own-page-title-WCAG-2-4-2--chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-e160d--own-page-title-WCAG-2-4-2--chromium/error-context.md) |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › the new-order notice can be reached when the arrival is off screen | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › a change on another tablet closes the confirm and says so | passed |  |  |
| t-app.spec.ts › tablet: double Escape on a confirm (app) › two quick Escapes while nothing is saving just close it | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › sign out leaves no order data | passed |  |  |
| t-app.spec.ts › tablet against the running API, read only (app) › a signed-out tablet reaches setup or sign-in | passed |  |  |
| t-app.spec.ts › tablet: double Escape on a confirm (app) › two Escapes while saving and no reply comes: the dialog, its message and the button still work | failed | Error: the dialog stays open while saving (dialog.md "saving")<br>Received: false<br>Error: the failed save is shown in an open dialog<br>Received: false<br>Error: "Mark picked up" opens the confirm again<br>Received: false | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-b62ed-e-and-the-button-still-work-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-b62ed-e-and-the-button-still-work-chromium/error-context.md) |
| t-app.spec.ts › tablet: double Escape on a confirm (app) › two Escapes while saving and the save then fails: the dialog, its message and the button still work | failed | Error: the dialog stays open while saving (dialog.md "saving")<br>Received: false<br>Error: the failed save is shown in an open dialog<br>Received: false<br>Error: "Mark picked up" opens the confirm again<br>Received: false | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-62372-e-and-the-button-still-work-chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-62372-e-and-the-button-still-work-chromium/error-context.md) |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › saving is announced (WCAG 4.1.3) | failed | Error: expect(received).toContain(expected) // indexOf<br>Error: expect(locator).toBeVisible() failed<br>Locator: getByText('We couldn\'t confirm that. Check what\'s on screen, then try again if needed.')<br>Error: strict mode violation: getByText('We couldn\'t confirm that. Check what\'s on screen, then try again if needed.') resolved to 2 elements: | [test-failed-1.png](artifacts/phase-1-ordering-t-app-tab-f27ee-ng-is-announced-WCAG-4-1-3--chromium/test-failed-1.png), [error-context.md](artifacts/phase-1-ordering-t-app-tab-f27ee-ng-is-announced-WCAG-4-1-3--chromium/error-context.md) |

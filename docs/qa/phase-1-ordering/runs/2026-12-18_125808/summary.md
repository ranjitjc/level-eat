# QA run 2026-12-18_125808: phase-1-ordering

- **Overall:** failed
- **Passed:** 78, **failed:** 2, **skipped:** 0
- **Target:** HTML designs in docs/ui/ (opened from disk)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| fixes.app.spec.ts › issue 1: a confirm while saving (app) › pick-up: closed by the browser while not saving, the button still opens it | passed |  |  |
| fixes.app.spec.ts › issue 1: a confirm while saving (app) › cancel: closed by the browser while not saving, the button still opens it | passed |  |  |
| fixes.app.spec.ts › issue 1: a confirm while saving (app) › pick-up: Escape, scrim and forced closes while saving, then 200 | passed |  |  |
| fixes.app.spec.ts › issue 1: a confirm while saving (app) › cancel: Escape, scrim and forced closes while saving, then 200 | passed |  |  |
| fixes.app.spec.ts › issue 1: a confirm while saving (app) › pick-up: Escape, scrim and forced closes while saving, then 500 | passed |  |  |
| fixes.app.spec.ts › issue 2: messages while a modal is open (app) › "not confirmed" inside the dialog is exposed | passed |  |  |
| fixes.app.spec.ts › issue 1: a confirm while saving (app) › pick-up: Escape, scrim and forced closes while saving, then no reply | passed |  |  |
| fixes.app.spec.ts › issue 1: a confirm while saving (app) › cancel: Escape, scrim and forced closes while saving, then no reply | passed |  |  |
| fixes.app.spec.ts › issue 2: messages while a modal is open (app) › new order and connection changes are written to the dialog region and exposed | passed |  |  |
| fixes.app.spec.ts › issue 1: a confirm while saving (app) › cancel: Escape, scrim and forced closes while saving, then 500 | passed |  |  |
| fixes.app.spec.ts › issue 3: busy states are announced once (app) › Signing in | passed |  |  |
| fixes.app.spec.ts › issue 4: setup messages are announced, with focus as flow/05 says (app) › short PIN | passed |  |  |
| fixes.app.spec.ts › issue 4: setup messages are announced, with focus as flow/05 says (app) › empty code | passed |  |  |
| fixes.app.spec.ts › issue 3: busy states are announced once (app) › Saving: in the confirm dialog, and on a sold-out button | passed |  |  |
| fixes.app.spec.ts › issue 4: setup messages are announced, with focus as flow/05 says (app) › PINs differ | passed |  |  |
| fixes.app.spec.ts › issue 4: setup messages are announced, with focus as flow/05 says (app) › wrong code | passed |  |  |
| fixes.app.spec.ts › issue 5: page titles (app) › tablet: setup | passed |  |  |
| fixes.app.spec.ts › issue 3: busy states are announced once (app) › Saving your PIN | passed |  |  |
| fixes.app.spec.ts › issue 4: setup messages are announced, with focus as flow/05 says (app) › already set up | passed |  |  |
| fixes.app.spec.ts › issue 5: page titles (app) › tablet: every screen, as flow/07 "Page titles" | passed |  |  |
| fixes.app.spec.ts › issue 4: setup messages are announced, with focus as flow/05 says (app) › expired code | passed |  |  |
| fixes.app.spec.ts › issue 4: setup messages are announced, with focus as flow/05 says (app) › too many tries | passed |  |  |
| fixes.app.spec.ts › issue 4: setup messages are announced, with focus as flow/05 says (app) › no reply | passed |  |  |
| fixes.app.spec.ts › issue 5: page titles (app) › phone: every screen, as flow/06 "Page titles" | passed |  |  |
| fixes.app.spec.ts › issue 8: too many tries on the PIN pad (app) › with no time in the reply, after 60 seconds | passed |  |  |
| fixes.app.spec.ts › issue 7: "Try again" has its reason linked (app) › reconnecting, then offline | passed |  |  |
| fixes.app.spec.ts › issue 6: focus after "Remove" (app) › next line, line above, then "Browse the menu", by keyboard and visibly | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › menu, with a cart and open orders | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › item, with every missing choice flagged | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › empty cart | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › cart with a flagged line and quantity at 10 | passed |  |  |
| fixes.app.spec.ts › issue 8: too many tries on the PIN pad (app) › offline when the time passes: keys return with the connection | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › unconfirmed order after a reload | passed |  |  |
| fixes.app.spec.ts › issue 8: too many tries on the PIN pad (app) › keys return after the time in the reply | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › order received | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › order ready | passed |  |  |
| fixes.app.spec.ts › issue 8: too many tries on the PIN pad (app) › Back leaves the message and the timer behind | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › sold out while building and in the cart is announced | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › cart: focus after Remove, and after the last line | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › unconfirmed while reconnecting: the unavailable "Try again" has a linked reason | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › an attempt older than 24 hours is given up and said | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › order cancelled | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › payment: field errors, then declined | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › losing and regaining the connection is shown and announced | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › a whole order by keyboard, with focus on each new screen and every status announced | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › payment refused: closed store | passed |  |  |
| p-app.spec.ts › phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app) › order picked_up | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › payment refused: price changed | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › unconfirmed: checking and still-unknown are announced | passed |  |  |
| probe.app.spec.ts › stack probe (app) › reachable: http://localhost:5173/ | failed | Error: expect(received).toContain(expected) // indexOf | [error-context.md](artifacts/phase-1-ordering-probe.app-37ad6-chable-http-localhost-5173--chromium/error-context.md) |
| probe.app.spec.ts › stack probe (app) › reachable: http://localhost:5174/ | failed | Error: expect(received).toContain(expected) // indexOf | [error-context.md](artifacts/phase-1-ordering-probe.app-19b1a-chable-http-localhost-5174--chromium/error-context.md) |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › each screen has its own page title (WCAG 2.4.2) | passed |  |  |
| p-app.spec.ts › phone: two tabs (app) › while one tab is sending, the other cannot change or start an order | passed |  |  |
| p-app.spec.ts › phone: two tabs (app) › paying in one tab empties the other, which cannot order again | passed |  |  |
| p-app.spec.ts › phone: two tabs (app) › lines added in both tabs are both kept | passed |  |  |
| p-app.spec.ts › phone: keyboard only order, focus and announcements (app) › no request leaves the machine (NFR-PRIV-04) | passed |  |  |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › queue | passed |  |  |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › pick-up confirm | passed |  |  |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › queue while reconnecting | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › Tab stays inside the open dialog | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › a whole order by keyboard, with arrivals and results announced | passed |  |  |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › sold out, with things switched off | passed |  |  |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › setup, with errors | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › a problem inside the confirm dialog reaches a screen reader: no reply (WCAG 4.1.3) | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › a problem inside the confirm dialog reaches a screen reader: a failed save (WCAG 4.1.3) | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › sold out switching is announced and keeps focus | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › setup: a problem for the whole form is announced (WCAG 4.1.3) | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › a new order that arrives while a confirm is open reaches a screen reader (WCAG 4.1.3) | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › setup: "PINs don't match" reaches a screen reader (WCAG 3.3.1, 4.1.3) | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › sign out leaves no order data | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › portrait shows the turn message over the screen, and over an open dialog | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › a change on another tablet closes the confirm and says so | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › each screen has its own page title (WCAG 2.4.2) | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › the new-order notice can be reached when the arrival is off screen | passed |  |  |
| t-app.spec.ts › tablet: double Escape on a confirm (app) › two quick Escapes while nothing is saving just close it | passed |  |  |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › cancel dialog with no reason chosen, and a failed save | passed |  |  |
| t-app.spec.ts › tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app) › sign-in name step and PIN step | passed |  |  |
| t-app.spec.ts › tablet: double Escape on a confirm (app) › two Escapes while saving and the save then fails: the dialog, its message and the button still work | passed |  |  |
| t-app.spec.ts › tablet: double Escape on a confirm (app) › two Escapes while saving and no reply comes: the dialog, its message and the button still work | passed |  |  |
| t-app.spec.ts › tablet: keyboard, focus and announcements (app) › saving is announced (WCAG 4.1.3) | passed |  |  |

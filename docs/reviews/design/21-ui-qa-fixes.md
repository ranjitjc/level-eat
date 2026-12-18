# 21. UI: fixes from the demo-path design QA

Date: 18 Dec 2026. Design system 0.1.1. Status: done, not self-approved. Nothing was rendered or tested (no command tool in this run); checked by reading the files only. Nothing deleted. Open `docs/ui/phase-1-ordering/index.html` first.

"Earlier" = already on disk from the cut-off run, confirmed by reading. "Now" = done in this run.

## QA issues (`docs/qa/phase-1-ordering/reviews/2026-12-17-demo-path-designs.md`)

| Issue | Result |
| --- | --- |
| 1, Alert text cut off at 200% | Now: no minimum width on the Alert text column (`preview.css`) |
| 2a, order doesn't match the menu | Earlier: `p-cart.html#invalid` |
| 2b, gone cart line | Earlier: `#line-gone`; now: "Remove" made quiet |
| 2c, expired setup code | Earlier |
| 2d, "Go to sign in" on T-SETUP | Earlier; now: secondary instead of quiet |
| 2e, "Show it" | Earlier |
| 2f, "Back to your order" on P-ITEM edit; stale notes | Earlier |
| 3, T-SIGNIN claims about ADR 0004; note inside a frame | Earlier; now: frames labelled A, B or both |
| 4, T-SETUP second success view | Earlier: removed; setup signs the manager in |
| 5, missing strings | Earlier: typed (B) strings, marked pending; "Check your order" |
| 6, button to P-UNSURE and browse control | Earlier |
| 8, cut-down frames | Earlier for T-SETUP, T-CANCEL, T-QUEUE, P-UNSURE; now: keypad on the T-SIGNIN locked, no-PIN and rate frames, captions on two P-CART frames |
| 9, dialog height | Earlier: maximum height with internal scroll |
| 10, two prices on P-ITEM | Now: price under the name removed from the last four frames; button only |
| 11, P-ORDER addition mark (UI part) | Now: removed, as both additions are accepted |
| 13, sideways scroll on preview pages | Earlier |
| 7, 12 | Not UI's (Design Systems, UX) |

## UX changes (reports 19 and 20)

| Change | Result |
| --- | --- |
| `p.cart.invalid`, `p.item.gone` on a cart line | Earlier |
| `t.setup.err.code.expired`, `t.act.goSignin`, `t.queue.showNew` | Earlier |
| Back labels, including P-UNSURE "Back to menu" | Earlier |
| `p.menu.unsureButton`; no "View order" button in that state | Earlier |
| `{group}` lower case | Earlier |
| `t.signin.*` B strings, `t.setup.success.name` | Earlier, marked pending |
| One price on P-ITEM | Now |
| A name-grid frame (report 20, item 5) | Not drawn: the brief keeps the typed version |

## Design Systems changes (report 22)

| Item | Result |
| --- | --- |
| 1, PinPad password field | Now: every keypad frame; locked and no-PIN keep only Back on; no-reply keeps the keypad on |
| 2, `preview.css` | Now: Alert reflow, PIN field style; dialog scroll earlier |
| 3, `p.unsure.body` as regular body text | Now: all frames |
| 4, Alert body lines, no "Proposed addition" mark | Now: marks removed from P-ORDER, T-SETUP, T-SIGNIN |
| 5, P-CART notice and gone line | Earlier; quiet "Remove" now |
| 6, "Go to sign in" secondary `lg block` | Now |
| 7, no price under the name | Now |
| 8, "Show it" | Earlier |
| 9, "Check your order" on the unresolved Alert | P-MENU earlier; now P-ITEM moves it from the action bar into a `warning` Alert |

## Assumption

- T-SIGNIN "Too many tries": the design system gives no PinPad state for it, so it is drawn like locked (only Back on) with the warning. Design Systems to confirm.

## For others

- **QA:** two expectations in `tests/qa/phase-1-ordering/` look out of date against the current decks and will likely fail: `t-signin.spec.ts` (`wrong` expects the A string "Wrong PIN. Try again." in the frame; also an `obsolete` frame) and `p-item.spec.ts` ("from Toppings", now lower case). Please also re-run the 200% and dialog checks.
- **Frontend Build:** do not copy `inert` or the zero size on the hidden account-name input in `t-signin.html`. They keep it out of the preview's Tab order and target checks; the app needs the visually hidden, read-only `autocomplete="username"` input in `components/pin-pad.md`.

## Still pending with the owner

- Crew sign-in: tap a name or type it.

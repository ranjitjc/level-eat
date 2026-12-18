# UI: minor design fixes before Frontend Build (18 Dec 2026)

Source: `docs/qa/phase-1-ordering/reviews/2026-12-18-demo-path-designs-recheck.md`. Design system 0.1.1. All files are in `docs/ui/phase-1-ordering/`; open `index.html` first. No proposed additions.

**Not run:** this UI run had no command tool, so neither the QA design checks nor a rendered preview was run. QA should run `npm --prefix tests/qa run qa -- phase-1-ordering`.

## Done

| Item | Change | Files |
| --- | --- | --- |
| Issue 1, cart button style | "Change" and "Remove" on flagged and rejected lines are now `rs-btn--quiet` (five buttons) | `p-cart.html` |
| Issue 2, P-ORDER cut down | Offline and reconnecting frames now show progress, items, total and the "keep" line, copied from "In progress" | `p-order.html` |
| Issue 3, dialog spacing | Maximum height uses `--space-4`; the preview scrim padding is also `--space-4`, otherwise its `100%` limit would still apply `--space-5` | `preview.css` |
| Typed-name sign-in decided | Pending notices and "A / B" labels removed | `t-signin.html`, `t-setup.html`, `index.html` |
| Gate 2 choices | One primary button per tablet card, device theme and self-hosted fonts now read as decided; index says approved 18 Dec | `index.html`, `t-queue.html`, `p-menu.html`, `theme.js` |

## For others

- **Build:** the `#empty` frame on T-SIGNIN ("No staff accounts") belonged to tap-a-name. It is kept (nothing deleted, and QA's spec reads its text) and captioned "Not used, do not build".
- **UX:** if the state table and copy deck still list the tap version or mark typed strings as pending, they need the same update. `p-pay.html` (UXQ2, UXQ3) and `p-order.html` (UXQ4) still carry "Open" notes: those were not in the list of approved choices, so they are unchanged.
- **QA:** comments in `t-signin.spec.ts` and `t-setup.spec.ts` still say typed sign-in is pending.
- **Design Systems:** issue 4 (PinPad "Too many tries") is still theirs.

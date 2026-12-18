# 19. UX fixes (demo path)

Date: 2026-12-17. Answers U1 to U3 (report 18), "UX changes needed" (report 16) and UX questions 4 and 5 (report 14). Documents only, so no commands or tests were run. Not self-approved.

## For UI to apply

All paths are under `docs/ux/phase-1-ordering/`.

### Copy keys

| Key | Change | Text | File |
| --- | --- | --- | --- |
| `p.cart.invalid` | New | We couldn't place your order because something in it doesn't match our menu. You haven't been charged. Remove your items and add them again. | `flow/06-phone-copy.md` |
| `t.setup.err.code.expired` | New | That setup code has expired. Ask the person who installed the system for a new one. | `flow/07-tablet-copy.md` |
| `t.queue.showNew` | New | Show it | `flow/07-tablet-copy.md` |
| `p.act.backToMenu` | New use | Back control on P-ITEM and P-CART | `flow/04-phone-states.md` |
| `p.act.backToOrder` | New use | Back control on P-PAY, and on P-ITEM in edit mode | `flow/04-phone-states.md` |
| `p.item.gone` | New use | A cart line that is no longer on the menu | `flow/04-phone-states.md` |
| `t.act.goSignin` | New use | Action on T-SETUP | `flow/05-tablet-states.md` |

No existing text changed.

### Screens and sections

| File | Section | Change |
| --- | --- | --- |
| `flow/04-phone-states.md` | Intro | Back control labels |
| | P-CART | New rows "Order doesn't match the menu" and "Line no longer on the menu" |
| | P-PAY | New row for `cart`; "Server rejects a field" now excludes it |
| | P-UNSURE | "Resolved" covers `cart`; "Discarded" also triggered by `attempt_expired` |
| `flow/05-tablet-states.md` | T-SETUP | "Go to sign in" (note under the table); new "Expired code" state; triggers for Default, Wrong code, Already set up |
| | T-SIGNIN | Triggers for "No PIN yet" and "Locked" name the replies. Account picking unchanged |
| | T-QUEUE | "New orders off screen" has a "Show it" button |
| `flow/03-tablet-flow.md` | Diagram | T-SETUP to T-SIGNIN, and back for a manager with no PIN |
| | First run | Note on manager reset |
| `contract/02-rules.md` | Checkout attempt | New rows for `invalid_field` with `cart` and for `attempt_expired`; R-ATT-5 covers the reply |

## Decisions and assumptions

- Back from P-ITEM in edit mode says "Back to your order" because it returns to the cart. This refines Design Systems' recommendation.
- `cart` is rare (menu data changed, or an app fault), so it gets one notice and the existing Remove action, with no new screen. Assumption: a stored cart line can still be shown and removed when its item has left the menu. Check in frontend Build by removing an item from seed data with it in a cart.

## For others

- **Frontend Build:** handle `cart` and `attempt_expired`, the gone line, `setup_code_expired`, and "Go to sign in" without a bounce back to setup.
- **Still with the owner:** tap or type a name at sign-in.

No open UX questions from this batch.

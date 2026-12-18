# 20. UX: fixes from the demo-path design QA

Date: 17 Dec 2026. Source: `docs/qa/phase-1-ordering/reviews/2026-12-17-demo-path-designs.md`, report 17. Status: done, not self-approved. Nothing deleted. `docs/ui/` was not edited.

All paths below are in `docs/ux/phase-1-ordering/` unless stated.

## QA issues owned by UX

| Issue | Fix |
| --- | --- |
| 5, missing strings 1 to 5 | Pending variants for both choices: `flow/07`, "Sign-in strings" |
| 5 and 6, string 6 | `p.menu.unsureButton` = "Check your order" |
| 6, browse from P-UNSURE | "Back to menu" (`p.act.backToMenu`), as UI had assumed |
| 10 (UX if the top price is a base price) | It is not: one current price, on the button |
| 12, casing | `{group}` is lower case mid-sentence |

String 7 ("Show it", `t.queue.showNew`) was already written. All other issues belong to UI or Design Systems.

## Changed keys

| Key | Change | Text |
| --- | --- | --- |
| `p.menu.unsureButton` | new | Check your order |
| `p.act.backToMenu` | now also on P-UNSURE | Back to menu |
| `p.item.err.min` | casing note | `{group}` lower case |
| `t.sold.implied` | casing note | `{group}` lower case |
| `t.signin.name.label` | new, pending, B only | Sign-in name |
| `t.signin.next` | new, pending, B only | Next |
| `t.signin.name.empty` | new, pending, B only | Enter your sign-in name. |
| `t.signin.name.hint` | new, pending, B only | Don't know it? Ask your manager or the person who installed the system. |
| `t.signin.wrong` | now pending, A only | Wrong PIN. Try again. |
| `t.signin.wrong.type` | new, pending, B only | That name or PIN isn't right. Try again. |
| `t.setup.success.name` | new, pending, B only | Your sign-in name is {signInName}. |
| `t.signin.empty` | now pending, A only | unchanged |
| `t.signin.pin` | note: `{name}` is the tapped name (A) or the typed name (B) | unchanged |

A = tap a name. B = type a sign-in name.

## Changed files and sections

| File | Section |
| --- | --- |
| `flow/02-phone-flow.md` | diagram: P-UNSURE to menu and back |
| `flow/03-tablet-flow.md` | Sign in |
| `flow/04-phone-states.md` | intro (back labels, casing); P-MENU "Unresolved attempt"; P-ITEM "Default" and "Attempt unresolved"; P-UNSURE "Browse control" |
| `flow/05-tablet-states.md` | T-SETUP "Success"; T-SIGNIN (whole table) |
| `flow/06-phone-copy.md` | `p.menu.unsureButton`, `p.item.err.min` |
| `flow/07-tablet-copy.md` | three `t.signin.*` notes, `t.sold.implied`, new "Sign-in strings" table |
| `flow/09-assumptions.md` | UA8 |

## For UI

1. `p-menu.html` `#unresolved` and `p-item.html` `#unsure`: replace the placeholder with "Check your order". On P-MENU show no "View order" button in this state.
2. `p-unsure.html`: keep "Back to menu" in every state except discarded.
3. `p-item.html`: remove the price under the title (`p.lead`) in all frames.
4. "toppings" in the `p.item.err.min` sample; "bread" in `t-soldout.html` (`t.sold.implied`).
5. `t-signin.html`: until the owner chooses, label frames A or B. B strings can replace the placeholders now; A needs the name-grid frame. In B, "No PIN yet" and "Locked" offer "Back"; there is no "Empty" (no accounts) state.
6. `t-setup.html` `#success`: in B, add "Your sign-in name is {signInName}." to the notice.
7. QA issues 2 to 4 (report 19 not applied, ADR claims, version B setup) still stand.

## ADR 0004 check

The UX matches. "First run" returns the same reply as sign-in, so the manager lands on the queue signed in: T-SETUP "Success" and tablet flow step 3 already said so, and the row now states it. Setup refusals (`setup_done`, `setup_code_expired`, `setup_code_invalid`, rate limit, bad PIN) each have a state. A lost reply leads to "Save PIN" again, then "Already set up", then sign in. The ADR is still "Proposed".

## For other specialists

- Design Systems: `features/phase-1-ordering.md` should cover the "Check your order" button, and the sign-in name field and hint if B is chosen.
- Build: build only the sign-in set the owner picks. A also needs a staff list endpoint, which ADR 0004 does not build until then.

## Open question

1. Tap or type at sign-in (owner, pending). It decides which strings and states are built. Recommended: B (type), since ADR 0004's request works without listing staff names to a signed-out tablet. Tap is faster for crew if the owner accepts that names are visible.

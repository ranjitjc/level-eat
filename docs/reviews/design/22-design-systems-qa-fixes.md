# 22. Design Systems: fixes from the demo-path design QA

Date: 17 Dec 2026. Design system 0.1.1. Edited only `docs/design-system/` and this report. Nothing deleted. Not self-approved. Nothing was rendered or device-tested.

Paths below are under `docs/design-system/`.

## QA issues owned by Design Systems

| Issue | Result |
| --- | --- |
| 7, PinPad paste and autofill | Fixed in `components/pin-pad.md`: a real, focusable password field under the four dots, `inputmode="none"`, `autocomplete="current-password"`; typed, pasted or autofilled digits, the fourth submits |
| 11, "see report Q4" | Fixed: `features/phase-1-ordering.md` gives the back labels |
| 11, "label is a UX question" | Fixed: `patterns/lists-and-orders.md` uses `t.queue.showNew` |
| 11, "Go to sign in" not listed | Fixed: feature map, secondary `lg block`, off only while saving |
| 11, gone cart line not covered | Fixed: `components/list.md` "gone" state, pattern and feature map |
| 11, two additions undecided | Decided below. The P-ORDER mark is no longer needed |

Related spec gaps closed for others' issues: Alert reflow rule (issue 1, `components/alert.md`), Dialog max height and scroll (issue 9, `components/dialog.md`), one price on P-ITEM (issue 10, feature map), "Check your order", P-UNSURE back control, sign-in A and B, and setup success (report 20, feature map). The PinPad also gained locked and no-PIN states.

## Proposed additions (report 17)

| Addition | Decision |
| --- | --- |
| 1. Input "Sign-in name": `autocomplete="username"`, `autocapitalize="off"`, `spellcheck="false"` | **Accepted** as proposed (ladder step 2: the existing Input with attributes). Used only if the owner picks typing |
| 2. Alert body lines on P-ORDER | **Accepted, changed** (step 1: anatomy already had optional text). Only for a string with its own key; `--text-body` regular `--ink` (12.7:1 or more on Oat, 11.4:1 on Espresso) |
| Report 17 gap 5, long `p.unsure.body` | **Accepted:** body line with no title, because the `h1` names the situation |

## UI must change (`docs/ui/phase-1-ordering/`)

1. `t-signin.html`: replace the static dots with the PinPad field (four dots unchanged, inside a `--control-height-xl` box); locked and no-PIN frames keep only Back on; no-reply frame keeps the keypad on.
2. `preview.css`: remove `min-width:12rem` on `.rs-alert>div` (issue 1); give `.le-dialog` a max height with scroll (issue 9); style the PIN field.
3. `p-unsure.html`: `p.unsure.body` as regular `--ink` body text, not a bold title, in all frames.
4. Alerts with body lines (`p-order.html` cancelled; `t-setup.html` success, B): title then body lines. No "Proposed addition" mark needed.
5. `p-cart.html`: draw `p.cart.invalid` (`warning` Alert) and the gone line (no price, stepper or "Change"; "Remove" only; "Go to payment" off with reason).
6. `t-setup.html`: "Go to sign in" as secondary `lg block` below Save PIN in every state.
7. `p-item.html`: no price under the name (issue 10).
8. `t-queue.html`: "Show it" on the new-order notice; drop the "Pending UX" note.
9. `p-menu.html`, `p-item.html`: "Check your order" on the unresolved-attempt Alert.

## For Frontend Build

Carry into code: the PinPad field, Alert body lines and reflow, Dialog max height, List gone state. Don't port the preview's static dots.

## Open question (does not block UI)

1. **Saved PINs on a shared tablet** (owner, Architect). With `current-password`, the browser may offer to save a PIN, and anyone at the tablet could then autofill it. It matters because the PIN identifies the staff member. Recommended: keep the spec (paste and autofill meet WCAG 3.3.8) and turn off password saving in the store tablet's settings at setup. Whether iPad Safari offers paste and AutoFill on a field with `inputmode="none"` also needs a device test (Build, QA).

# QA re-check: Phase 1 demo-path designs, before owner design approval

Date: 2026-12-18. Follows [2026-12-17-demo-path-designs.md](2026-12-17-demo-path-designs.md).

## 1. Verdict

**Pass with fixes.** No blockers and no major issues: all 13 issues from 17 Dec are fixed, and 4 minor issues remain (some found on this pass). The designs can go to the owner for approval now.

## 2. What was reviewed

- `docs/ui/phase-1-ordering/`, `docs/ux/phase-1-ordering/` (flow 04 to 07), `docs/design-system/` (PinPad, Alert, Dialog, List, Input, Button, two patterns, feature map, changelog).
- Fix reports `docs/reviews/design/19`, `20`, `21`, `22`; ADR 0004; WCAG 2.2 AA.
- Rendered sheets opened: P-MENU (200% text), P-ITEM, P-CART, P-UNSURE, P-ORDER, T-SETUP, T-SIGNIN (normal and 200%), T-QUEUE, T-CANCEL, T-SOLDOUT. All Oat; Espresso was checked by the tool only. P-PAY and T-PICKUP were checked by the tool only.

## 3. Checks run

`npm --prefix tests/qa run qa -- phase-1-ordering`

- Run of record: [`runs/2026-12-18_005641`](../runs/2026-12-18_005641/summary.md): **128 passed, 1 failed** (the new P-CART button check, issue 1).
- [`runs/2026-12-18_005507`](../runs/2026-12-18_005507/summary.md): 128 passed, 0 failed, before that check was added. The sheets I opened are from this run; no design changed between the two.
- Passed: copy per state frame, axe (both themes), contrast (both themes), 44 px targets and spacing, visible focus with Tab, 320 px and 640 wide reflow, 200% text, dialog height, no network requests, index links.

Specs changed in `tests/qa/phase-1-ordering/`. No assertion was skipped, removed or loosened.

| Spec | Change | Why |
| --- | --- | --- |
| `t-signin` | `wrong` now expects "That name or PIN isn't right. Try again." | Typed version is drawn (report 20) |
| `t-signin` | The two strings of the old `obsolete` frame are now asserted in `empty` and `no-pin` | UI split the frame |
| `t-signin` | Added `name`, `name-empty` strings and a PinPad field and key-state check | Reports 20, 22 |
| `p-item` | "from Toppings" is now "from toppings"; added "Check your order" and a one-price check | Reports 19, 20, 22 |
| `t-soldout` | "no Bread left" is now "no bread left" (report 21 did not name this one) | Report 20 |
| `p-menu` | Added "Check your order" | Report 20 |
| `p-unsure` | "Back to menu", total and order line in every state but discarded; added `reconnecting` | UX `flow/04` "Browse control"; 17 Dec issue 8 |
| `p-cart` | Added `invalid`, `line-gone` frames; new quiet-button check | Report 19; `patterns/lists-and-orders.md` |
| `t-setup` | Added `expired-code`, "Go to sign in" while saving, the sign-in name line | Reports 19, 20 |

## 4. Requirements check

| Criterion | Result |
| --- | --- |
| Demo rows each map to a designed screen or state | Met (typed sign-in only; tap is not drawn) |
| Every row of the UX state tables is designed | Met; two P-ORDER frames are cut down (issue 2) |
| Copy word for word, no placeholders | Met (sample data aside; typed sign-in strings are pending the owner) |
| WCAG 2.2 AA (NFR-A11Y-01) | Met for what could be checked (see section 6) |
| 44 px targets (NFR-A11Y-03) | Met |
| No third-party requests (NFR-PRIV-04) | Met |
| Oat and Espresso, follows device (FR-APP-03 to 05) | Met |
| FR-MENU-05, one current price | Met |

### 17 Dec issues

| # | Status |
| --- | --- |
| 1 Alert text cut at 200% | Fixed |
| 2 Report 19 not applied | Fixed, all six |
| 3 T-SIGNIN claims about ADR 0004 | Fixed |
| 4 Second setup success view | Fixed |
| 5 Missing strings | Fixed; typed-version strings pending the owner |
| 6 P-UNSURE button and browse control | Fixed |
| 7 PinPad paste and autofill | Fixed in spec and design; needs a device test |
| 8 Cut-down frames | Fixed for the screens listed; I missed P-ORDER (issue 2) |
| 9 Dialog height | Fixed (spacing differs, issue 3) |
| 10 Two prices on P-ITEM | Fixed |
| 11 Design system behind | Fixed |
| 12 `{group}` casing | Fixed |
| 13 Preview sideways scroll | Fixed |

## 5. Issues

| # | Severity | What's wrong | Where | Breaks | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Minor | On flagged lines, "Change" (and one "Remove") is a bordered secondary button; everywhere else in the cart they are quiet. | `docs/ui/phase-1-ordering/p-cart.html`, `#flagged` lines 39 and 41, `#rejected` line 50 | `patterns/lists-and-orders.md` "Cart"; `components/button.md` "quiet" | UI (Design Systems first if the emphasis is wanted) | All three are `rs-btn--quiet`, or the pattern says flagged lines differ; the `p-cart` check passes |
| 2 | Minor | Offline and reconnecting order frames show number, badge and headline only: no progress, items, total or "keep" line, and the captions don't say they stay. Missed in the first review. | `p-order.html`, `#offline`, `#reconnecting` | UX `flow/04` "P-ORDER" ("Always shows") | UI | Frames show the full content, or captions say what is kept |
| 3 | Minor | The dialog's maximum height uses `--space-5` top and bottom; the spec says `--space-4`. No button is cut off. | `preview.css` line 127, `.le-dialog` | `components/dialog.md` "Accessibility" | UI (Build follows `dialog.md`) | Preview and spec use the same token |
| 4 | Minor | PinPad has no "Too many tries" state. UI drew it like locked (only Back on). The drawing is reasonable, but the design system does not confirm it, and nothing says when the keys (or setup's "Save PIN") come back on. | `components/pin-pad.md` "States"; `t-signin.html` `#rate` | UX `flow/05` "Too many tries"; report 21 assumption | Design Systems (UX for the timing) | The state is written: keys except Back off, field read-only, and on again after the retry time ADR 0004 returns |

On report 21's assumption: `pin-pad.md` lists Entry, Checking, Wrong PIN or no reply, Locked or no PIN, and Offline. It has no rate-limit state. Recommended: adopt what UI drew.

## 6. Not checked (needs a person or the built app)

- Screen reader (VoiceOver), announcements, focus moves, dialog focus trap and Escape.
- Paste and AutoFill on the PIN field with `inputmode="none"` on the real iPad.
- Real iPhone, tablet and Safari (only Chromium was run), real browser zoom, self-hosted fonts.
- Sticky bars hiding focused items (WCAG 2.4.11): frames are static.
- No running app; no code was reviewed.

## 7. Questions

Neither blocks design approval.

1. **Tap or type at sign-in** (owner, pending). Typed is drawn. If the owner picks tap, UI must draw the name grid and redo the step 1, wrong-PIN, expired and reconnecting frames. Recommended: type.
2. **Saved PINs on the shared tablet** (owner, Architect; report 22). The PIN field allows the browser to save and autofill a PIN, so anyone at the tablet could sign in as that person. Recommended: keep the field and turn password saving off on the store tablet.

## 8. Notes (optional, not issues)

- For Frontend Build: previews use `type="button"` in forms; `button.md` asks for `type="submit"`. Only the `#default` frame of T-SETUP carries the PIN fields' `inputmode` and `maxlength`; follow `input.md`.
- T-SIGNIN reconnecting turns "Next" off although it sends nothing.
- T-SETUP "Load error" has no "Go to sign in". I read the store check as not finished there.
- The 17 Dec note on `tests/qa/lib/checks.ts` (`expectVisibleFocus` stops early on repeated markup) still stands.

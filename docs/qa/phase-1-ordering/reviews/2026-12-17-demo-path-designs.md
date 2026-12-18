# QA: Phase 1 demo-path designs (before gate 2)

Date: 2026-12-17.

## 1. Verdict

**Pass with fixes.** No blockers: all 12 screens exist, render cleanly in Oat and Espresso, and pass axe, contrast, target-size and focus checks. But the UI has not applied UX's later changes (report 19), text is cut off at 200% on the phone, and T-SIGNIN and T-SETUP show claims about ADR 0004 that are no longer true.

The owner can decide the look now. Fix issues 2 to 4 first if possible, so the owner isn't misled.

## 2. What was reviewed

- `docs/ui/phase-1-ordering/` (index, 12 screens, `preview.css`, `theme.js`), `docs/ux/phase-1-ordering/`, `docs/design-system/`
- Against: demo rows of `docs/requirements/phase-1-ordering/`, ADR 0004 (status: Proposed), WCAG 2.2 AA, reports `docs/reviews/design/13`, `14`, `17`, `19`
- Of the ADRs, only 0004 was read.
- Not counted as defects (owner pending): tap or type at sign-in, one primary button per tablet card, theme follows device, self-hosted fonts.

## 3. Checks run

`npm --prefix tests/qa run qa -- phase-1-ordering`

- Run of record: [`runs/2026-12-17_235236`](../runs/2026-12-17_235236/summary.md): **108 passed, 18 failed** (8 copy/state, 9 text at 200%, 1 dialog height at browser zoom).
- `2026-12-17_235153`: same result. `2026-12-17_235107`: nothing ran (QA dependencies not installed yet).
- Screenshot sheets of every frame: `runs/2026-12-17_235236/artifacts/sheets/`.
- New specs (first for this feature): `tests/qa/phase-1-ordering/`, one per screen, plus `index.spec.ts` and `shared.ts`. None removed.
- Each state frame was rendered alone: phone screens at 375, 320 and 1024x768; tablet screens at 1024x768, 1280x800 and 640x400; both themes (320, 640 and 200% text in Oat only). Whole preview pages at 375 and 1024.
- One check of mine was wrong and was fixed before the runs finished: it reported a radio or checkbox as 20 px although its whole 44 px row is the label.

Passed:

- **Copy:** no wording differs from the decks apart from sample data and the marked placeholders (wrong key in one place, issue 2).
- **Contrast:** no rendered text below 4.5:1, no measured control edge or icon below 3:1, both themes. Design Systems' hand table is confirmed by computation: no value off by more than 0.1, no pair below its minimum.
- **axe WCAG 2.2 AA** (both themes), **targets** 44 px with 8 px spacing, **visible focus** with Tab (both themes), **320 px reflow** on the phone.
- **No third-party requests** (local files only, none failed); theme follows the device with the matching wordmark; every index link works.
- **Layout:** no breakage at normal text size. Queue shows 2 columns at 1024 and 3 at 1280.

## 4. Requirements check

| Criterion | Result |
| --- | --- |
| Demo rows each map to a designed screen or state | Met, with sign-in wording missing (issue 5) and FR-MENU-05 partly (issue 10) |
| Every row of the UX state tables is designed | Partly (issue 2) |
| Copy word for word, no placeholders | Partly (issues 2, 5) |
| WCAG 2.2 AA (NFR-A11Y-01) | Partly (issues 1, 7) |
| 44 px targets (NFR-A11Y-03) | Met |
| No third-party requests (NFR-PRIV-04) | Met |
| Oat and Espresso, follows device (FR-APP-03 to 05) | Met |

**Report 19 (UX's later changes):** only the back labels on P-ITEM, P-CART and P-PAY are applied. Everything in issue 2 is not.

## 5. Issues

| # | Severity | What's wrong | Where | Breaks | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Major | At 200% text, Alert messages are **cut off** on the phone (all six phone screens) and spill out of their box on T-SETUP and T-SIGNIN. Cause: `min-width:12rem` grows to 384 px. | `docs/ui/phase-1-ordering/preview.css` line 39, `.rs-alert>div`; see `sheets/p-menu-light-375x812-text200.jpg` | WCAG 1.4.4 | UI (Build must not copy it) | Text wraps inside the Alert at 200% at 375 and 1024 wide |
| 2 | Major | Report 19 not applied: (a) P-CART "Order doesn't match the menu" (`p.cart.invalid`) not drawn; (b) "Line no longer on the menu" not drawn; (c) T-SETUP "Expired code" not drawn; (d) "Go to sign in" missing from T-SETUP default, fields, mismatch, wrong-code, rate, unsure, offline, reconnecting (and, disabled, saving); (e) "Show it" is still a placeholder; (f) P-ITEM edit says "Back to menu", should be "Back to your order". Stale "Pending UX" notes remain. | `p-cart.html`; `t-setup.html`; `t-queue.html` `#below`; `p-item.html` `#edit` | UX `flow/04`, `flow/05`, `06`, `07` | UI | All six drawn with deck text; stale notes removed |
| 3 | Major | T-SIGNIN tells the owner things ADR 0004 no longer says: that it requires a typed name; that unknown name, wrong PIN and no PIN get one reply; that "locked" carries no role; that "No PIN yet" can't happen. The ADR leaves tap or type open and returns `no_pin` and `account_locked` with a role. A yellow reviewer note also sits inside the product frame. | `t-signin.html` lines 10, 37, 39, 48, 62 | ADR 0004 "Accounts and sign-in"; UX `flow/05` T-SIGNIN | UI | Notes match the ADR; "No PIN yet" is an ordinary state with its action; no notes inside frames |
| 4 | Major | T-SETUP shows two success views for a conflict that is **settled**: ADR 0004 "First run" now says the manager lands signed in, as UX says. | `t-setup.html` line 10 note, line 67 `#success-b` | ADR 0004; UX `flow/05` T-SETUP | UI (no change needed by UX or Architect for the conflict) | Version B, its placeholder and the note removed; `#success` kept |
| 5 | Major | Missing strings (table below). | `t-signin.html`; `p-menu.html` `#unresolved`; `p-item.html` `#unsure` | UX copy deck; `flow/04` rows "Unresolved attempt", "Attempt unresolved" | UX, then UI | Keys in the decks and on the pages |
| 6 | Major | State tables give no action label or control for two things: the button that opens P-UNSURE (string 6 below), and how to "browse" from P-UNSURE (UI assumed "Back to menu"). | UX `flow/04-phone-states.md` P-MENU, P-ITEM, P-UNSURE | R-ATT-2; flow has no dead ends | UX | Both controls named with copy keys |
| 7 | Major | The PinPad allows no paste or autofill, so sign-in depends on recalling a PIN with no assisting mechanism. This is my reading of the criterion. | `docs/design-system/components/pin-pad.md`, "Accessibility" | WCAG 3.3.8 | Design Systems | The spec says the pad accepts pasted or autofilled digits |
| 8 | Minor | Several frames are cut down and could be built that way: T-SIGNIN "No reply" has no keypad to "enter again"; T-SETUP rate, unsure, offline, reconnecting have no fields; T-CANCEL saving, failed, unsure, offline, reconnecting drop reasons or body; T-QUEUE cards in four frames drop the mobile number; P-UNSURE frames after `#unknown` drop the order lines. | `t-signin.html` `#unsure`; `t-setup.html`; `t-cancel.html`; `t-queue.html`; `p-unsure.html` | UX `flow/04`, `05` state tables; FR-QUEUE-08 | UI | Each frame shows the full content, or its caption says what is kept |
| 9 | Minor | The dialog does not scroll inside, though the page says it does; T-CANCEL is taller than the screen at 200% text and at 200% zoom. | `preview.css` line 124, `.le-dialog`; `t-cancel.html` | `components/dialog.md` "Scrolls inside" | UI | Max height with internal scroll |
| 10 | Minor | P-ITEM keeps showing $9.00 under the title while the button says $12.00, so two item prices show at once. | `p-item.html` `#chosen`, `#edit`, `p.lead` | FR-MENU-05 (demo) | UI (UX if the top price is meant as a base price) | One current price, or the top one is clearly the base price |
| 11 | Minor | The design system has fallen behind: "see report Q4" and "label is a UX question" are settled; T-SETUP lists no "Go to sign in" button; nothing covers the gone cart line. The two additions from report 17 (sign-in name input, Alert body lines) are still undecided although the feature spec says none are pending; P-ORDER uses the second without a "Proposed addition" mark. | `features/phase-1-ordering.md`; `patterns/lists-and-orders.md`; `components/alert.md` "Content"; `p-order.html` `#cancelled` | DS consistency; `alert.md` "don't invent a second line" | Design Systems (UI for the mark) | Specs updated; both additions decided |
| 12 | Minor | `t.sold.implied` renders "no Bread left" with a capital mid-sentence. | UX `flow/07-tablet-copy.md`, last line | Copy voice: sentence case | UX | Casing stated |
| 13 | Minor | Phone preview pages scroll 16 px sideways when opened on a phone (preview page only, not the product). | `preview.css`, `.frames figure` | Reflow | UI | No sideways scroll at 375 |

### Missing strings

Report 17 listed seven. Current state:

| # | String | State | Owner |
| --- | --- | --- | --- |
| 1 | Sign-in name field label | Missing; needed only if the owner picks typing | UX |
| 2 | Continue button | Same | UX |
| 3 | Empty name error | Same | UX |
| 4 | Wrong name or PIN (`t.signin.wrong` names only the PIN) | Same | UX |
| 5 | "Your sign-in name is {name}" | Not needed for setup success (issue 4). If typing is chosen, UX must still say how staff learn their name | UX |
| 6 | Button that opens P-UNSURE | Missing, whatever the owner decides | UX |
| 7 | "Show it" | **Written** (`t.queue.showNew`); not yet on the page | UI |

If the owner picks **tap a name**, UI still has to draw the name-grid state: only the typed version exists.

## 6. Not checked (needs a person or the built app)

- Screen reader (VoiceOver), live-region announcements, focus moves, dialog focus trap and Escape, PIN dots (no spoken value today).
- Sticky action bar and sticky "New order below" hiding focused items (WCAG 2.4.11): frames are static.
- Real zoom in a browser; real iPhone and tablet; Safari (only Chromium was run).
- Self-hosted fonts: previews use fallbacks, so line breaks may change.
- Outlines of native radio and checkbox controls (drawn by the browser).

## 7. Questions

None block the review. The four pending owner decisions stand as reported.

## 8. Notes (optional, not issues)

- Empty states jump from `h1` to `h3` for visual size; Build could use `h2` with the `h3` style.
- On a 375 phone, cart "Remove" wraps to its own row, making each line tall.
- The pages link shared local files, so they are not standalone (declared in report 17).
- For the Chief of Staff: `tests/qa/lib/checks.ts` `expectVisibleFocus` stops early on repeated markup (it compares a four-level path), so these specs use their own Tab walk; a setup change would help. The screenshots under `docs/qa/**/artifacts/` are not gitignored: decide before committing. The requirements README still says "proposed" (Requirements).

# 17. UI: demo-path screens (phone and tablet)

Status: done for owner approval, not self-approved. Date: 17 Dec 2026. Design system 0.1.0.

Open first: `docs/ui/phase-1-ordering/index.html`.

**Not checked in a browser.** This run could write files but not render them. Layout at 375 and 1280, 1024 x 768, contrast and focus need a visual pass (owner review or QA).

## Screens

All in `docs/ui/phase-1-ordering/`, with shared `preview.css` and `theme.js`.

| Phone | Tablet |
| --- | --- |
| `p-menu.html` | `t-setup.html` |
| `p-item.html` | `t-signin.html` |
| `p-cart.html` | `t-queue.html` (includes portrait overlay) |
| `p-pay.html` | `t-pickup.html` |
| `p-unsure.html` | `t-cancel.html` |
| `p-order.html` | `t-soldout.html` |

## Key visual decisions

- Roast as the design system describes it: one bottom action on phone, a card grid on tablet (3 columns at 1280, 2 at 1024), words with every status colour.
- Action errors sit inside the order card or row they belong to; finished-order notices sit at the top of the queue.
- Themes: pages follow the device, with Follow device / Oat / Espresso buttons. Some frames are fixed to Espresso, so it shows without JavaScript.

## Done means

- All 12 demo screens, every row of the UX state tables, indexed per screen. Two states are drawn as outcomes on another page (pickup and cancel success and stale, on the queue). "Changed elsewhere" is an in-place update with no visual of its own.
- Copy is from the decks; gaps are red `[COPY NEEDED]` placeholders.
- No third-party requests: no `@import`, fonts or remote files.
- Deviation: files are not fully standalone. Each links `../../design-system/tokens.css` (as the design-system README step 4 says), `preview.css`, `theme.js` and the wordmark PNGs in `docs/briefs/brand/roast/assets/logo/`. They open by double-click inside the repo; a copy of the folder alone would lose styling.
- Icons are inline SVG masks in `preview.css`, drawn to the foundations' rules, not copied from Roast's `bundle.js`.

## Pending owner decisions (marked on the pages)

1. One primary button per order card. Recommended: yes.
2. Typed sign-in name, then PIN. Recommended: yes (ADR 0004 decision already requires it).
3. Themes follow the device. Recommended: yes.
4. Self-hosted fonts. Recommended: yes; previews show fallbacks until then.

## Proposed additions to the design system

1. Input variant "Sign-in name": `autocomplete="username"`, `autocapitalize="off"`, `spellcheck="false"`. Used on T-SIGNIN. No new component.
2. Alert content rule: allow body lines that are themselves copy keys under the title (cancel reason and payment line on P-ORDER). The anatomy already allows "optional text"; the content line says the sentence goes in the title and not to invent a second line.

## Where the typed sign-in name changes UX wording and states

- `t.signin.title` "Who's signing in?" still fits and is kept.
- `t.signin.pin` "Enter your PIN, {name}" can only use the typed sign-in name ("priya"), not a display name.
- `t.signin.wrong` "Wrong PIN. Try again." is wrong when the name is unknown; ADR 0004 gives the same reply for unknown name, no PIN and wrong PIN.
- `t.signin.noPin` and `t.signin.empty` can no longer happen. Drawn and labelled; UX to remove.
- `t.signin.locked.crew` / `.manager`: the reply is `account_locked` with no role, as far as ADR 0004 says. Architect: add the role, or UX: write one string.
- Actions "tap name" and "pick another" become typing and Back.

## Copy needed from UX

| # | Where | Need | Suggestion (not on the pages) |
| --- | --- | --- | --- |
| 1 | T-SIGNIN | name field label | "Sign-in name" |
| 2 | T-SIGNIN | continue button | "Next" |
| 3 | T-SIGNIN | empty name error (new state) | "Enter your sign-in name." |
| 4 | T-SIGNIN | wrong name or PIN (replaces `t.signin.wrong`) | "That name or PIN isn't right. Try again." |
| 5 | T-SETUP | tell the manager their sign-in name | "Your sign-in name is {name}." |
| 6 | P-MENU, P-ITEM | button that opens P-UNSURE (no key) | "Check your order" |
| 7 | T-QUEUE | button on "New order below." | "Show it" |

Also to confirm: back labels (`p.act.backToMenu`; `p.act.backToOrder` on P-PAY), used as recommended in report 14.

## Gaps and questions

1. **Setup success conflicts** (UX and Architect). UX: queue, signed in. ADR 0004: returns the sign-in name, then the manager signs in. Both drawn. Recommended: the ADR's (version B).
2. **P-UNSURE navigation** (UX): no control is specified for "can still browse". I added "Back to menu" in the top bar.
3. **No seed data:** menu names, options and prices are invented; group names ("Bread", "Protein", "Toppings") appear in error and tablet strings.
4. `t.sold.implied` reads "no Bread left" with a capitalised group name. UX: confirm casing.
5. `p.unsure.body` is long for a bold Alert title on a phone. UX or Design Systems: allow it as regular body text.

## For Frontend Build

- Use native `<dialog>` with `showModal()`; the previews are static panels.
- Live-region announcements, focus moves, the sticky action bar and sticky "New order below" notice are not shown by static frames. Follow the patterns.
- Don't port `preview.css` as it stands: its preview chrome is not product.

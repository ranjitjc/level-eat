# 5. Tablet states

Text is in [7](07-tablet-copy.md) (`t.`) and the contract (`w.`). Every screen has **reconnecting** and **offline** banners (R-CON): data stays; anything that sends is off. Touch targets at least 44 px. Held in portrait: show `t.rotate` over the screen, keeping state.

**Busy states are announced** once, when they start, with the copy already on screen: `t.saving` ("Saving": order buttons, T-PICKUP, T-CANCEL, sold-out buttons), `t.signin.checking` ("Signing in") and `t.setup.saving` ("Saving your PIN"). A button label or line of text changing is not enough: write the string to the live region, including while a dialog is open.

## T-SETUP (first run)

| State | Trigger | User sees | Copy | Action |
| --- | --- | --- | --- | --- |
| Default | the setup-needed check replies `setup_required` true, or sign-in replies `no_pin` with role manager | setup code, PIN, PIN again, and a way to sign in | `t.setup.*`, `t.act.goSignin` | Save PIN; Go to sign in |
| Loading | checking the store | loading | `t.loading` | wait |
| Load error | server unreachable | message | `t.error.load` | `t.act.retry` |
| Empty fields / PIN not 4 digits | Save | field message | `t.setup.err.code.empty`, `t.setup.err.pin` | fix |
| PINs differ | Save | message, PIN fields emptied | `t.setup.err.match` | re-enter |
| Wrong code | server `setup_code_invalid` | message; code kept | `t.setup.err.code` | fix |
| Expired code | server `setup_code_expired` | message at the code field; entries kept | `t.setup.err.code.expired` | enter a new code and Save PIN; or Go to sign in |
| Already set up | `setup_done`: code used, or set up elsewhere | message | `t.setup.done` | `t.act.goSignin` |
| Too many tries | rate limit | message | `t.signin.wait` | wait |
| Saving | Save tapped | button locked | `t.setup.saving` | wait |
| No reply | 10 s | message | `t.setup.unsure` | Save again |
| Offline | no connection | Save off | `w.con.offline` | wait |
| Success | saved (the reply signs the manager in, ADR 0004) | queue, signed in, with a notice; no separate success screen and no second sign-in | `t.setup.success`; PENDING variant B adds `t.setup.success.name` | carry on in the queue |

**Setup messages are announced** every time they appear, including the same one again, with the copy shown:

| Message | Focus |
| --- | --- |
| `t.setup.err.code.empty`, `t.setup.err.code`, `t.setup.err.code.expired` | setup code field |
| `t.setup.err.pin` | the PIN field it belongs to |
| `t.setup.err.match` | first PIN field (both emptied) |
| `t.signin.wait`, `t.setup.unsure` | stays on "Save PIN" |
| `t.setup.done` | "Go to sign in" (`t.act.goSignin`) in that message, as the form is gone |

In variant B the notice stays until the manager leaves the queue, because they need the sign-in name next time.

"Go to sign in" (`t.act.goSignin`) is on T-SETUP in every state once the store check has finished, and is off only while saving. It opens T-SIGNIN, which stays open (it does not jump back to setup unless sign-in replies `no_pin` with role manager). After a manager reset, this is how crew with PINs sign in on a signed-out tablet.

## T-SIGNIN

**PENDING the owner's tap-or-type choice.** Rows marked A (tap a name) or B (type a sign-in name) apply only to that choice; unmarked rows apply to both. Strings are in the sign-in table in [7](07-tablet-copy.md). "Back" returns to the first step: the names (A), or the name field with the typed name kept (B).

| State | Trigger | User sees | Copy | Action |
| --- | --- | --- | --- | --- |
| Loading | first load | loading | `t.loading` | wait |
| A: Empty | no accounts seeded | message | `t.signin.empty` | `t.act.retry` |
| Load error | server unreachable | message | `t.error.load` | `t.act.retry` |
| A: Choose name | default | staff names | `t.signin.title` | tap name |
| B: Enter name | default | empty name field, hint, button | `t.signin.title`, `t.signin.name.label`, `t.signin.name.hint`, `t.signin.next` | type, Next |
| B: Empty name | Next with nothing typed | message at the field, focus stays there | `t.signin.name.empty` | type the name |
| Enter PIN | name tapped (A) or Next (B) | name, digits entered (hidden) | `t.signin.pin` | digits, Delete, Back |
| No PIN yet | sign-in replies `no_pin` with role crew, after the 4th digit | message | `t.signin.noPin` | Back |
| No PIN yet, manager | sign-in replies `no_pin` with role manager | T-SETUP | see T-SETUP | set up |
| Checking | 4th digit | keypad locked | `t.signin.checking` | wait |
| A: Wrong PIN | `invalid_credentials` | message, digits cleared | `t.signin.wrong` | retry or Back |
| B: Wrong name or PIN | `invalid_credentials` (the reply does not say which) | message on the PIN step, digits cleared | `t.signin.wrong.type` | retry PIN, or Back to fix the name |
| Locked | sign-in replies `account_locked` (5th wrong or already locked); its `role` picks the wording | message | `t.signin.locked.crew` / `.manager` | Back |
| Too many tries | rate limit | message (announced), digits cleared, keys except Back off; see below | `t.signin.wait` | wait, or Back |
| No reply | 10 s | message, digits cleared, keypad on | `t.signin.unsure` | enter again |
| Offline | no connection | keypad off | `w.con.offline` | wait |
| Expired | 12 h or ended by server | notice on the first step | `t.signin.expired` | sign in |
| Signed out | Sign out | first step, name field empty in B, no order data | none | sign in |

**Too many tries: when the keys come back.**

- They come back by themselves when the reply's retry time (`retry_after_seconds`) has passed; if a reply has none, after 60 seconds. No countdown.
- Then: the message goes, the keys are on, the PIN field is empty and takes focus, and the prompt `t.signin.pin` ("Enter your PIN, {name}") is announced. That announcement is how a screen reader user learns they can try again.
- If the tablet slept or the app was in the background and the time has passed, the keys are on when it returns.
- Offline at that moment: the offline state applies; the keys come on when the connection is back.
- "Back" works throughout. It leaves the message and the timer behind; if the limit still applies, the next try shows this state again.

## T-QUEUE

Each order shows: number, time placed, status, first name, full mobile number, every line with quantity and options, one next-step button, "Cancel order". A header holds "Orders" and "Sold out", the staff name and "Sign out".

| State | Trigger | User sees | Copy | Action |
| --- | --- | --- | --- | --- |
| First load | after sign-in | loading | `t.queue.loading` | wait |
| Load error | server failure | message | `t.error.load` | `t.act.retry` |
| Empty | no open orders (first use or all done) | message | `t.queue.empty` | wait |
| Filled | orders | oldest first, open count | `t.queue.title` | act |
| New order | arrives | "New" mark until it moves, sound, announcement, list does not jump | `t.queue.new`, `t.queue.announce` | Start order |
| New orders off screen | arrives below view | notice | `t.queue.below`, `t.queue.showNew` | Show it (scrolls to the new order) |
| Sound blocked | browser | notice | `t.queue.sound` | Turn on sound |
| Received / In progress / Ready | status | matching button | `t.btn.start` / `.ready` / `.pickup` | tap |
| Saving | action tapped | that order's buttons locked | `t.saving` | wait |
| Moved | success | new status; picked up or cancelled order leaves with a short notice | `t.queue.done.*` | |
| Stale action | rejected (FR-QUEUE-11) | current status shown | `t.queue.stale` | act again if needed |
| Not confirmed | 10 s | message, buttons on | `t.action.unsure` | check, tap again |
| Server failure | action fails | status unchanged | `t.action.error` | tap again |
| Changed elsewhere | other tablet | updates in place | none | |
| Offline or reconnecting | R-CON | orders stay, buttons off | `w.con.*` | wait |
| Session ended | 12 h | T-SIGNIN | `t.signin.expired` | |

## T-PICKUP (confirm)

| State | Trigger | User sees | Copy | Action |
| --- | --- | --- | --- | --- |
| Open | Mark picked up | number, first name, warning | `t.pickup.*` | confirm or keep |
| Saving | confirm | buttons locked; Escape and Back do nothing, however often pressed | `t.saving` | wait |
| Success | accepted | closes, order leaves | `t.queue.done.picked` | |
| Stale | order changed | closes | `t.queue.stale` | |
| Failure or not confirmed | | stays open | `t.action.error` / `t.action.unsure` | retry or keep |
| Offline | R-CON | confirm off | `w.con.*` | keep ready |

## T-CANCEL (reason and confirm)

| State | Trigger | User sees | Copy | Action |
| --- | --- | --- | --- | --- |
| Open | Cancel order | number, name, five reasons, none chosen | `t.cancel.*` | choose, confirm or keep |
| No reason | confirm without one | message | `t.cancel.err` | choose |
| Saving | confirm | locked; Escape and Back do nothing, however often pressed | `t.saving` | wait |
| Success | accepted | closes, order leaves | `t.queue.done.cancelled` | |
| Stale | order moved or ended | closes | `t.queue.stale` | reopen if still open |
| Failure or not confirmed | | stays open, reason kept | `t.action.error` / `t.action.unsure` | retry or keep |
| Offline | R-CON | confirm off | `w.con.*` | keep order |

**If the browser or device closes a confirm while it is saving anyway** (T-PICKUP or T-CANCEL), it reopens, with focus on the confirm button, and the save carries on. The result then shows as in that confirm's table above: on a failure or no reply it stays open (`t.action.error` / `t.action.unsure`), and Escape, Back and the dismiss button work as usual again.

## T-SOLDOUT

Two lists: "Items" (by category) and "Ingredients" (by option group, with how many items use each). Each row: name, state, one button.

| State | Trigger | User sees | Copy | Action |
| --- | --- | --- | --- | --- |
| First load | tab opened | loading | `t.sold.loading` | wait |
| Load error | server failure | message | `t.error.load` | `t.act.retry` |
| Empty | no menu data | message | `t.sold.empty` | `t.act.retry` |
| Nothing sold out | default | all on the menu | `t.sold.none` | Mark sold out |
| Some sold out | | count; rows marked | `t.sold.count`, `w.soldout` | Put back on menu |
| Saving | tap | that button locked | `t.saving` | wait |
| Success | accepted | row changes, announcement | `t.sold.done.off` / `.on` | tap again to reverse |
| Changed elsewhere | other tablet | row updates | none | |
| Failure or not confirmed | | row unchanged | `t.action.error` / `t.action.unsure` | tap again |
| Offline or reconnecting | R-CON | buttons off | `w.con.*` | wait |
| New order arrives | while on this tab | sound, count on "Orders" tab | `t.nav.orders` | go to Orders |

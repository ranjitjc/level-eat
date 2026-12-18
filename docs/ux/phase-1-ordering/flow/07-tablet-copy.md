# 7. Tablet copy deck

Status, reason, sold-out and connection wording is shared (`../contract/`).

| Key | Text | Notes |
| --- | --- | --- |
| `t.rotate` | Turn the tablet sideways. | |
| `t.loading` | Loading | |
| `t.saving` | Saving | |
| `t.act.retry` | Try again | |
| `t.act.goSignin` | Go to sign in | |
| `t.error.load` | We couldn't load this. Check the connection and try again. | |
| `t.action.error` | That didn't save. Try again. | |
| `t.action.unsure` | We couldn't confirm that. Check what's on screen, then try again if needed. | |
| `t.setup.title` | Set up this store | |
| `t.setup.code` | Setup code | hint `t.setup.code.hint` |
| `t.setup.code.hint` | The one-time code from the person who installed the system. | |
| `t.setup.pin` | Choose a 4-digit PIN | |
| `t.setup.pin2` | Enter the PIN again | |
| `t.setup.button` | Save PIN | |
| `t.setup.saving` | Saving your PIN | |
| `t.setup.err.code.empty` | Enter the setup code. | |
| `t.setup.err.code` | That setup code isn't right. Check it and try again. | |
| `t.setup.err.code.expired` | That setup code has expired. Ask the person who installed the system for a new one. | |
| `t.setup.err.pin` | Enter 4 digits. | |
| `t.setup.err.match` | The PINs don't match. Enter them again. | |
| `t.setup.done` | This store is already set up. Sign in with your PIN. | |
| `t.setup.unsure` | We couldn't confirm that. Tap Save PIN again. | if it then says already set up, sign in |
| `t.setup.success` | Your PIN is saved. | |
| `t.signin.title` | Who's signing in? | |
| `t.signin.empty` | There are no staff accounts yet. Ask the person who installed the system. | PENDING: variant A only |
| `t.signin.pin` | Enter your PIN, {name} | A: the name tapped. B: the sign-in name as typed |
| `t.signin.delete` | Delete | |
| `t.signin.back` | Back | |
| `t.signin.checking` | Signing in | |
| `t.signin.wrong` | Wrong PIN. Try again. | PENDING: variant A only; see the sign-in table below |
| `t.signin.noPin` | You don't have a PIN yet. Ask your manager to set one. | |
| `t.signin.locked.crew` | This account is locked. Ask your manager to set a new PIN. | |
| `t.signin.locked.manager` | This account is locked. Ask the person who installed the system to reset it. | |
| `t.signin.wait` | Too many tries. Wait a moment, then try again. | |
| `t.signin.unsure` | We couldn't sign you in. Enter your PIN again. | |
| `t.signin.expired` | You've been signed out. Sign in again to continue. | |
| `t.nav.orders` | Orders ({count}) | |
| `t.nav.soldout` | Sold out ({count}) | |
| `t.nav.signout` | Sign out | |
| `t.queue.title` | Orders ({count}) | |
| `t.queue.loading` | Loading orders | |
| `t.queue.empty` | No open orders. New orders show up here. | |
| `t.queue.new` | New | |
| `t.queue.announce` | New order {number}. | |
| `t.queue.below` | New order below. | |
| `t.queue.showNew` | Show it | button on the `t.queue.below` notice |
| `t.queue.sound` | Sound is off. | |
| `t.queue.soundButton` | Turn on sound | |
| `t.queue.placed` | Placed {time} | New York time, like 2:14 PM |
| `t.btn.start` | Start order | |
| `t.btn.ready` | Mark ready | |
| `t.btn.pickup` | Mark picked up | |
| `t.btn.cancel` | Cancel order | |
| `t.queue.done.picked` | Order {number} picked up. | |
| `t.queue.done.cancelled` | Order {number} cancelled. | |
| `t.queue.stale` | Order {number} is already {status}. Nothing was changed. | status from `w.status.*`, lower case |
| `t.pickup.title` | Mark order {number} picked up? | |
| `t.pickup.body` | Check the customer is {name}. You can't undo this. | |
| `t.pickup.confirm` | Yes, picked up | |
| `t.pickup.keep` | Keep as ready | |
| `t.cancel.title` | Cancel order {number}? | |
| `t.cancel.body` | {name} will see the reason you choose. You can't undo this. | |
| `t.cancel.reason` | Reason | |
| `t.cancel.err` | Choose a reason. | |
| `t.cancel.confirm` | Cancel this order | |
| `t.cancel.keep` | Keep order | |
| `t.sold.title` | Sold out | |
| `t.sold.items` | Items | |
| `t.sold.ingredients` | Ingredients | |
| `t.sold.usedIn` | In {count} items | "In 1 item" for one (`t.sold.usedIn.one`) |
| `t.sold.usedIn.one` | In 1 item | |
| `t.sold.loading` | Loading the menu | |
| `t.sold.empty` | There's no menu yet. | |
| `t.sold.none` | Everything is on the menu. | |
| `t.sold.count` | {count} sold out | |
| `t.sold.off` | Mark sold out | label includes the name |
| `t.sold.on` | Put back on menu | label includes the name |
| `t.sold.done.off` | {name} is now sold out. | announced |
| `t.sold.done.on` | {name} is back on the menu. | announced |

An item that shows as sold out on phones only because a required choice has run out also reads, on its row: `t.sold.implied` = "Phones show this as sold out: no {group} left." `{group}` is the group name in lower case: "no bread left".

## Page titles (`document.title`)

**NEW string (format only):** `t.doc.title` = "{screen} · LEVEL eat". `{screen}` is the text below; no new screen names. Set it on every screen change and when its values change. A live change to a title is not announced.

| Screen | `{screen}` | Full title, example |
| --- | --- | --- |
| T-SETUP, every state | `t.setup.title` | Set up this store · LEVEL eat |
| T-SIGNIN, first step | `t.signin.title` | Who's signing in? · LEVEL eat |
| T-SIGNIN, PIN step | `t.signin.pin` (same as its heading) | Enter your PIN, {name} · LEVEL eat |
| T-QUEUE, every state | `t.queue.title`; while there is no count (first load, load error), `t.nav.orders` without " ({count})", that is "Orders" | Orders (3) · LEVEL eat |
| T-SOLDOUT, every state | `t.sold.title` | Sold out · LEVEL eat |
| Store check, loading or load error (no screen yet) | none: the title is "LEVEL eat" alone | LEVEL eat |

T-PICKUP, T-CANCEL and the `t.rotate` cover are not screens: the title stays as it was.

## Sign-in strings: PENDING the owner's tap-or-type choice

Both sets are final wording; only the choice is open. Build one set, never both. **A** = crew tap their name. **B** = crew type a sign-in name. `{signInName}` is `sign_in_name` from the sign-in or setup reply (ADR 0004).

| # | Purpose | Key | A: tap a name | B: type a name |
| --- | --- | --- | --- | --- |
| 1 | Name field label | `t.signin.name.label` | not used | Sign-in name |
| 2 | Continue button | `t.signin.next` | not used | Next |
| 3 | Empty name error | `t.signin.name.empty` | not used | Enter your sign-in name. |
| 4 | Wrong PIN, or wrong name or PIN | `t.signin.wrong` (A), `t.signin.wrong.type` (B) | Wrong PIN. Try again. | That name or PIN isn't right. Try again. |
| 5 | Telling the manager their sign-in name, after setup | `t.setup.success.name` | not used | Your sign-in name is {signInName}. |

B also needs one hint under the name field, so crew can find out their name: `t.signin.name.hint` = "Don't know it? Ask your manager or the person who installed the system." A does not use it.

Term (B only): **sign-in name**, the short name typed to sign in. Do not call it "username" or "login".

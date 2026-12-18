# UX: demo-path flows, states and wording (17 Dec 2026)

Status: done, not self-approved.

## Files (all new)

- `docs/ux/phase-1-ordering/contract.md` and `contract/01-statuses.md`, `02-rules.md`, `03-wording.md`
- `docs/ux/phase-1-ordering/flow.md` and `flow/01-users.md` to `09-assumptions.md`
- `docs/reviews/design/progress/13-ux.md`, this report

## Key decisions

- One UI term, "Sold out", on both apps, for "unavailable".
- A lost reply gets its own screen with one action, "Try again"; the customer can still browse.
- An ingredient that sells out is unselected on the open item screen, but only flagged in the cart.
- Status changes are one tap; only Picked up and Cancel confirm. Cancel is one dialog (reason, then confirm).
- A tablet action with no reply in 10 seconds is reported as not confirmed.
- Decline, lost reply, cancel and ingredient sold-out are designed although not marked (demo), because the brief asks for them.

## Done means

- Every demo-path requirement maps to a screen or state: `flow/08-traceability.md` (rows with nothing to see are marked so).
- Every screen has its states and word-for-word copy: `flow/04` and `05` (by key), `flow/06`, `07` and `contract/03` (text). Menu names and prices come from seed data.

## Open questions (recommended answer is what is written)

| # | Question | Why it matters | Recommended | Changes if not |
| --- | --- | --- | --- | --- |
| UXQ1 | May the signed-out tablet show staff names to tap? | Fast sign-in, but the staff list is readable before sign-in; needs the staff-auth ADR to allow it | Yes, names only | A typed username field and new errors |
| UXQ2 | Show "Test checkout. No money is taken. Don't enter a real card." on the phone? | The mock looks real; someone may type a real card | Yes | Drop `p.pay.test` |
| UXQ3 | Is the reason for the number "the store uses it for this order only"? | NFR-PRIV-02 wording; a promise to customers | Yes | Rewrite `p.pay.privacy` |
| UXQ4 | On a cancelled order, say "You won't be charged for this order"? | True for the mock; Phase 2 needs refund wording | Yes | Change `p.order.noCharge` |
| UXQ5 | Does adding an identical item raise the line quantity? | Cart lines and the limit of 10 | Yes | Separate lines |
| UXQ6 | After a lost reply is dropped at 24 hours, empty the cart? | Keeping it invites a duplicate order | Yes | Keep the cart |
| UXQ7 | Is 10 seconds also the limit for tablet actions? | When "not confirmed" shows | Yes, same as checkout | Another value in the rules |

Assumptions UA1 to UA7: `flow/09-assumptions.md`.

## For others

- **Architect (staff-auth ADR):** UXQ1 needs a signed-out list of staff names; states for locked, rate-limited and expired; fourth digit submits. Order numbers should be short (UA5). Setup code format is not set here.
- **Architect and Build:** reply outcomes and reason codes are in `contract/02-rules.md`; status and cancel codes in `contract/01-statuses.md`. Store-closed is the only hours behaviour until round 2.
- **Demo:** only the manager account can sign in until crew PIN setting is built (FR-AUTH-08 is not on the demo path). Use made-up names and numbers (NFR-DATA-10).
- **Design Systems:** needs banners, a keypad, confirm dialogs, a disabled-with-reason pattern and a "New" mark.
- **Chief of Staff:** the requirements README still says "proposed", awaiting Gate 1, although the brief says they were approved on 17 Dec (Requirements' file).

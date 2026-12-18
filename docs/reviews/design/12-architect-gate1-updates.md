# Architect: Gate 1 updates to the ADRs

Date: 2026-12-17. Status: done. All ADRs stay **Proposed** until the Code Reviewer approves them. No code. Nothing deleted.

## ADRs

| ADR | Change | Status |
| --- | --- | --- |
| 0001 Stack | Items 6 to 11: retention, no column encryption, redaction, order token, NFR-EXT seams, folder name; self-hosted fonts; IDs | Proposed |
| 0002 Hosting | Items 12, 13: backups 7 days at most, purge while the API is stopped, test servers included; IDs | Proposed |
| 0003 Sync | Items 1 to 5: purge age setting, stopped API, attempt key (Decision 15), phone storage, IDs; staff gate points to 0004 | Proposed |
| 0004 Staff sign-in (new) | scrypt and pepper, 12-hour tokens, lockout, unlock, setup code, rate limits | Proposed |
| 0005 Lost place-order reply (new, tracker P1-26) | Attempt key, checks order, a new token per accepted reply | Proposed |
| 0006 Order creation (new) | One operation, integer cents and tax, order numbers, menu shape, fixed seed IDs | Proposed |
| 0007 Commands and wiring (new) | Conditional status change, availability set, dev proxy and ports, errors | Proposed |

Requirement IDs are listed in each ADR's "Requirements" section. Architecture pages (overview, sync, data model, deploy checklist, index) and `docs/adr/README.md` are updated.

## What Build must do differently

- Store order tokens in a new `order_tokens` table, not `orders.order_token_hash`.
- `PURGE_AGE_DAYS` 1 to 83, default 83; refuse other values; purge before listening; cut off 2 hours early.
- New secret `PIN_PEPPER`; there is no token signing key. Set scrypt's `maxmem` (ADR 0004).
- Make the attempt key with `crypto.getRandomValues` (16 bytes), not `randomUUID`. Look it up before validating anything beyond the envelope.
- Money and tax in integers; `orders.source`; one `createOrder`; fixed IDs in seed files.
- Status commands send `from` and `to`; availability commands send the target state.
- Apps use relative `/api` and `/ws` through the Vite proxy (API 3000, customer 5173, crew 5174).
- No new library is needed for the demo path.

## Start order for the demo

After Code Reviewer approval: 0006 and 0003 (menu, order, sync), 0004 (sign-in, gates the queue), 0007 (status, unavailable), then 0005 (retry; its rows are "must" but not marked demo, and place-order should be built with it from the start, per P1-26).

## Pending owner approval (neither blocks the demo)

1. Render Cron Job for the hourly purge (ADR 0002). Render states a minimum of $1 a month per cron job. Recommended: yes. Without it, a hosted server does not meet NFR-DATA-09.
2. `@fastify/cors`, hosted builds only (ADR 0007). Recommended: a small hand-written hook instead, so no new dependency.

A font package, if Design Systems proposes one, would also need approval.

## Open questions

| # | Question | Why it matters | Owner | Recommended answer |
| --- | --- | --- | --- | --- |
| 1 | How does a crew member pick their account at sign-in? | Blocks the sign-in screen (demo path). A tap-to-pick list needs a public list of staff names. | UX | Type a short sign-in name; the tablet may remember names used on it |
| 2 | Wording and states for: locked, too many tries (and store pause), expired or used setup code, order attempt expired | New replies users will see | UX | Add to the copy deck and contract |
| 3 | How is the daily order number shown? | FR-CHK-10 says unique per day only | UX | Plain number from 1; UX may format it |
| 4 | Add requirements for the sign-in rate limits (10 per device, 20 per IP, 40 per store in 15 minutes) and the setup code's 24-hour life? | Technical values with visible effect, no ID yet | Requirements | Yes, with these values |
| 5 | May NFR-DATA-08 keep allowing a purge age of 1 day? | Under 2 days, a retry near 24 hours could charge twice (ADR 0005) | Requirements | Keep it for tests only; hosted minimum 2 |
| 6 | Before hosting: guard against someone locking staff accounts from outside? | FR-AUTH-03 lockout has no timed unlock | User, Requirements | Tablet enrolment, in a new ADR before hosting |
| 7 | Before hosting: limit on mock orders per caller? | Nothing limits it | Requirements | Yes, add one |

## Notes for others

- **Chief of Staff:** report `docs/reviews/define/03-requirements-fixes.md`, item 2 of the Gate 1 list, says "test servers are outside that rule". The approval wording in my brief says the opposite for any hosted server, and the ADRs follow the brief. Please make sure the decisions log and requirements (NFR-DATA-10, Q27) say the same.
- **Requirements:** `traceability.md` has an ADR column to fill from the ADRs' Requirements sections. It still shows the old state.
- **Not verified:** nothing was run (no code exists). Render backup windows were read on 2026-12-17 from render.com/docs/postgresql-backups; the cron price from a search summary of Render's cron documentation. The scrypt settings are from my knowledge of OWASP's guidance, not re-checked today.
- **Still open:** `docs/architecture/playbook.md` (P1-24).

## Code Reviewer

New ADRs 0004 to 0007 and changed ADRs 0001 to 0003 need review before Build starts on them.

# Requirements: Phase 1 ordering pilot

A customer phone app and a crew counter tablet for one New York store, kept in step in real time. Customers build a bread-based order, pay by a mock card step and collect it; the crew works the queue and switches off what has run out.

Status: **proposed** (except rows marked decided). QA passed them with fixes, now made; waiting for the owner's approval (Gate 1).

## Sources

- Brief: `docs/briefs/phase-1-pilot.md`; brand: `docs/briefs/brand/roast/`.
- Owner's answers of 17 Dec 2026, as given in the Requirements brief and the decisions log in `docs/plan/phase-1-tasks.md`.
- Owner's decisions of 17 Dec 2026 on Q5, Q9, Q11 and the demo priority, given in the brief for this round of fixes.
- QA review: `docs/qa/phase-1-ordering/reviews/2026-12-17-requirements.md`.
- Found in docs, not decided by the owner: ADR 0001, ADR 0003, `docs/reviews/design/08-architect-recheck-fixes.md`.

## Contents

- [Functional requirements](functional.md)
- [Non-functional requirements](non-functional.md), with the sync timing definitions
- [User stories](user-stories.md)
- [Traceability](traceability.md)

## Demo path

Owner decision (17 Dec 2026), for the demo of 23 Dec: build this first.

1. Place an order.
2. See it in the crew queue.
3. Follow its status.
4. Mark an item unavailable.

Requirements on the path have **(demo)** in the Priority column; stories have a "Demo path" line. Which rows belong to the path is Requirements' reading of those four steps. Notes:

- The crew queue needs staff sign-in and first-run PIN setup (FR-AUTH-01, 02, 05 to 07), so the staff-auth ADR is on the path.
- Store hours are not on the path. If hours are built before the demo, the demo must run while the store is open.
- Security and privacy rules apply to any code built for the path, whether or not their row is marked.

## Out of scope

Real payments, Apple Pay, Google Pay, POS, delivery apps, customer accounts, scheduled pickup, tips, SMS and push, languages other than English, currencies other than USD, a menu, hours or staff-account editing screen, and hosted deployment (ADR 0002 records the host for later). Also out, but **to confirm at Gate 1**: free-text notes on food (Q21) and ready-time estimates (Q13).

## Changelog

- 2026-12-17: first version, all IDs, from the brief and the owner's answers.
- 2026-12-17: FR-CHK-08, 09, 14, 16 to 23, FR-CART-08, FR-PAY-03, FR-STORE-04, NFR-SEC-12, 13, NFR-PRIV-05: lost-reply rules (QA 1, 2).
- 2026-12-17: NFR-DATA-01, 04, 05, 07, 08, NFR-PRIV-02: owner decided Q5, 90 days absolute (QA 3).
- 2026-12-17: NFR-EXT-01 to 04: seams for later phases (QA 4).
- 2026-12-17: assumption tags, Q17 to Q25, FR-APP-04, FR-QUEUE-08: unmade choices marked (QA 5).
- 2026-12-17: FR-PAY-02, 10 to 14: payment fields (QA 6).
- 2026-12-17: FR-CHK-03, 10, FR-STORE-04, 07, FR-QUEUE-07, NFR-SYNC-05 to 07: stated values (QA 7).
- 2026-12-17: NFR-DATA-06, FR-AUTH-05, NFR-SEC-04, FR-CHK-14, FR-ORDER-11, 14: conflicts removed (QA 8).
- 2026-12-17: US-09: tablet theme and wordmark criterion (QA 9).
- 2026-12-17: NFR-SEC-11: no column-level encryption (QA 10).
- 2026-12-17: FR-STORE-06, FR-ORDER-03, FR-QUEUE-12, 13: owner decided Q9 and Q11; demo path marked.
- 2026-12-17: FR-CHK-16, 21, 23 (now "must"), FR-PAY-04, US-05, US-06: attempt starts only on a sent request; retry exception (QA re-check 1, 4, 5).
- 2026-12-17: NFR-DATA-01, 07, 08, new NFR-DATA-09, 10, US-16: purge age capped at 83; hosted limit holds with the API off; local sample data exempt (QA re-check 2, 3).
- 2026-12-17: US-16, US-17 demo lines, Q28; tags on NFR-PERF-02, NFR-DATA-01, NFR-PLAT-01, 02; US-08 renumbered (QA re-check 6 to 8).

## Decided questions (17 Dec 2026)

| # | Decision | IDs |
| --- | --- | --- |
| Q5 | 90 days is the absolute limit for any copy of order data, backups included. Live data is purged at 83 days (a setting), with 7-day backups. | NFR-DATA-01, 04, 07, 08 |
| Q9 | Hours and holidays are changed with a documented command; no screen in Phase 1. | FR-STORE-06 |
| Q11 | Statuses move forward only, no undo; the tablet asks for confirmation before Picked up and Cancel. | FR-ORDER-03, FR-QUEUE-12, 13 |

## Open questions: Proposed, confirm at Gate 1

None blocks QA. The recommended answer is what the requirements say now.

| # | Question | Why it matters | Recommended answer | IDs |
| --- | --- | --- | --- | --- |
| Q1 | How are the 2-second and 5-second targets measured? | Decides pass or fail | Tap to screen, both apps foreground and connected, 95th percentile of 20 trials; 5 seconds runs from network back, app visible or server up, every one of 5 trials; developer machine and CI | NFR-SYNC-01 to 07 |
| Q2 | How is tax rounded? | Changes totals by a cent | Once on the subtotal, half up | FR-CHK-06 |
| Q3 | What if the reply to placing an order is lost? | Risk of a lost or duplicate order | One order and one payment per attempt; a retry returns it; unknown after 10 seconds; the attempt survives reload and blocks other orders until a retry gets a reply; dropped after 24 hours | FR-CHK-12 to 23, NFR-SEC-12, 13, NFR-PRIV-05 |
| Q4 | Is losing the phone's stored data acceptable with no recovery? | A customer may lose live status | Yes for the pilot; the crew still has name and number. UX words it | FR-ORDER-12 |
| Q6 | How is a PIN lockout cleared? | A locked crew stops the queue | Manager sets a new PIN on the tablet; a locked manager is reset by a command on the server | FR-AUTH-09, 10 |
| Q7 | How are crew accounts made and first-run protected? | Otherwise anyone could claim the manager account | Crew accounts from seed data, manager sets their PINs; first run needs a one-time setup code | FR-AUTH-07, 08 |
| Q8 | When is the last order? | Orders just before closing | Before 15 minutes to closing | FR-STORE-04 |
| Q10 | Does "no guac" apply to every item, and until when? | Availability rules | Every item that offers it; until turned back on | FR-AVAIL-02, 06 |
| Q11 (rest) | Which orders can be cancelled, and what reason does the customer see? Not covered by the Q11 decision. | Cancel rules | Any order before Picked up; fixed reason list, shown to the customer | FR-ORDER-07 to 09 |
| Q12 | Is the number also masked on cancelled orders? | Privacy | Yes; full number shown only before pickup or cancellation | FR-QUEUE-08, 10 |
| Q13 | Should the phone estimate a ready time? | The brand voice example shows one | No in Phase 1 | none (out of scope) |
| Q14 | Should the tablet play a sound for a new order? | Orders can be missed | Yes | FR-QUEUE-05 |
| Q15 | May the apps load anything from third parties? The Roast bundle loads Google Fonts. | Customer IP addresses go to Google | No; the apps serve their own fonts | NFR-PRIV-04 |
| Q16 | How long does a staff sign-in last? | Shared tablet security | 12 hours, or until sign-out | FR-AUTH-12 |
| Q17 | US mobile numbers only? | Visitors with foreign numbers cannot order | Yes for the pilot | FR-CHK-03 |
| Q18 | Are all cards other than the two test cards declined? | Demo behaviour | Yes | FR-PAY-04 |
| Q19 | Does the theme only follow the device, with no switch? | A visible choice | Yes | FR-APP-04 |
| Q20 | Does the tablet have a view of the day's finished orders? | Extra screen work | Yes, "should" | FR-QUEUE-07 |
| Q21 | Can customers add free-text notes on food? | Never asked; changes cart and queue | No in Phase 1 | none (out of scope) |
| Q22 | What does the payment step ask for? | Screen and test cards | Card number, expiry and 3-digit code, format-checked; a past expiry is refused even on the success card | FR-PAY-10 to 14 |
| Q23 | Encrypt the stored mobile number at column level? | Security; asked by ADR 0001 | No; host encryption at rest is enough for the pilot | NFR-SEC-11 |
| Q24 | Can the store close after midnight? | Hours and last-order rules | No in Phase 1 | FR-STORE-07 |
| Q25 | How long does a cancelled order stay on the phone? | Customer must see the reason | 24 hours after cancellation | FR-ORDER-14 |
| Q26 | May order data be older than 90 days while a hosted API is switched off? | The purge runs inside the API (ADR 0003) | No; the limit holds however long it is off | NFR-DATA-09 |
| Q27 | Are developer and CI databases outside the 90-day rule? | A laptop or CI database may sit unused | Yes, only because they hold made-up names and numbers, the demo and phone tests included | NFR-DATA-10 |
| Q28 | Are the rows marked (demo) the right reading of the four demo steps? | Decides what is built first | Yes; rows marked (demo) and the "Demo path" story lines | rows marked (demo), US-16, US-17 |

## Assumptions

Small details, to be checked by the owner at Gate 1.

| # | Assumption | How to check | IDs |
| --- | --- | --- | --- |
| A1 | Sample menu names are our own; Panera Bread is a model for the kind of menu only, and its names and text are not copied. Real menu data replaces the samples later. | Owner reads the seed data | FR-MENU-06 |
| A2 | Every build-your-own item has one bread. Simple items with no options (drinks, sides) are allowed but not required. | Owner | FR-MENU-04 |
| A3 | Quantity 1 to 10 per line; no other order size limit. | Owner | FR-CART-03 |
| A4 | Every item is taxable at 8.875%. | Owner or accountant before real payments | FR-CHK-05 |
| A5 | The test card numbers are the two in FR-PAY-02 and 03. | Owner | FR-PAY-02, 03 |
| A6 | Order numbers are unique per store per day. | Owner | FR-CHK-10 |
| A7 | Seeded weekly hours are sample values until the owner gives real ones. | Owner | FR-STORE-01 |
| A8 | Load of 50 phones and 100 orders an hour covers the pilot store. | Owner | NFR-PERF-02 |
| A9 | Staff account data is kept while the account exists; the 90-day rule is for orders. | Owner | NFR-DATA-01 |
| A10 | "Current and previous major version" is enough browser support. | Owner | NFR-PLAT-01, 02 |

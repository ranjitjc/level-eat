# Requirements fixes after QA's re-check (17 Dec 2026)

Answers `docs/qa/phase-1-ordering/reviews/2026-12-17-requirements-recheck.md`. Files are in `docs/requirements/phase-1-ordering/`. Not self-approved; QA has not checked these edits.

## Issues

| # | Fix |
| --- | --- |
| 1 | An attempt starts only when a place-order request is sent; a submit blocked on the phone starts none (FR-CHK-16; US-06 criterion 11). |
| 2 | New NFR-DATA-09: a hosted deployment keeps the 90-day limit even while the API is off. New NFR-DATA-10: developer and CI databases hold only made-up names and numbers and are exempt. Both "Proposed, confirm at Gate 1"; NFR-DATA-01 and 07 now point to them. |
| 3 | Purge age accepts 1 to 83 days only; the API refuses to start otherwise (NFR-DATA-08; US-16 criterion 5). |
| 4 | FR-CHK-23 is "must"; discard is listed as an end in FR-CHK-16 and as a way out in FR-CHK-21 (US-06 criterion 8). |
| 5 | FR-PAY-04 excepts a retry under FR-CHK-17 (US-06 criterion 6). |
| 6 | Demo path lines added to US-16 (criterion 4) and US-17 (criteria 1, 3, 5, 6, 7); row selection is Q28. |
| 7 | [A8], [A9], [A10] tags added to NFR-PERF-02, NFR-DATA-01, NFR-PLAT-01 and 02. |
| 8 | US-08 criteria numbered 1 to 5 in order. |
| 9 | Not Requirements' (Chief of Staff: decisions log). |

Counts: 110 FRs (unchanged), 55 NFRs (2 added), 17 stories. Nothing retired.

## The owner confirms at Gate 1

Approving also approves every row marked proposed. Each line is the recommended default.

Data and privacy:

1. (Q26) No order data is older than 90 days on a hosted system, even if it is switched off.
2. (Q27) Laptops and test servers are outside that rule because only made-up names and numbers go into them, including in the demo and phone tests.
3. (Q12, Q23) The mobile number stays masked after cancellation too; the host's encryption is enough, with no extra encryption of the number.
4. (Q15, A9) Apps load nothing from third parties, fonts included; staff account data is kept while the account exists.

Ordering and payment:

5. (Q2, A4) 8.875% tax on every item, worked out once on the subtotal, rounded half up (accountant to confirm before real payments).
6. (Q3) If the reply is lost: after 10 seconds the phone says the outcome is unknown; retry is the only action until a reply; it gives up after 24 hours. A retry never charges twice, but places the order if the server never got it.
7. (Q4, Q25) If the phone's data is cleared, the order cannot be recovered on the phone; a cancelled order stays visible 24 hours.
8. (Q17, A3) US mobile numbers only; up to 10 of each line, no other order limit.
9. (Q18, Q22, A5) Card number, expiry and 3-digit code; only the success test card (4242 4242 4242 4242) is accepted.
10. (Q21, Q13) No free-text food notes and no ready-time estimate.

Store and crew:

11. (Q8, Q24, A7) Last order 15 minutes before closing; no hours past midnight; sample hours until you give real ones.
12. (Q6, Q7, Q16) A manager resets a locked PIN (a server command for the manager's own); one-time setup code on first run; sign-in lasts 12 hours.
13. (Q10, Q11 rest) "Unavailable" covers every item offering the ingredient until turned back on; cancel any time before Picked up, with a fixed reason the customer sees.
14. (Q14, Q20) The tablet plays a sound for new orders and has a view of the day's finished orders.

Apps, scope and demo:

15. (Q1, A8) Speed targets: 2 seconds in 95 of 100 tries, reconnect within 5 seconds every time, measured on the developer's machine and CI, with 50 phones and 100 orders an hour.
16. (Q19, A10) Light or dark follows the device; current and previous browser versions.
17. (A1, A2, A6) Our own sample menu names; one bread per build-your-own item; order numbers unique per store per day.
18. (Q28) Demo first: order, crew queue, status, mark unavailable, using the rows marked (demo). This includes sign-in and first-run PIN, and not store hours.

Already decided, not re-asked: Q5 (90 days, purge at 83, 7-day backups), Q9 (hours by command), Q11 (forward only, confirm before Picked up and Cancel). "Forward only" is written as one step at a time, with no skipping.

Worth knowing (QA notes, no requirement written): nothing limits how many mock orders one phone can place (recommend a limit before hosting); double-tap protection is not on the demo path (recommend building it early).

## ADR changes needed (Architect; not edited)

ADR 0003:

1. Decision 13: purge age is a setting, 1 to 83 days, default 83 (now 90), for orders and the log trim; the API refuses other values; delete before an order passes the purge age. Update the purge test, Consequences and the retention wording.
2. Say how a hosted deployment meets NFR-DATA-09 while the API is stopped.
3. New decision for the attempt key: a retry of an accepted attempt is answered before the price, availability, hours and payment checks, gives the phone access to the order although the token is returned once, and concurrent retries give one order.
4. Decision 12: the phone stores the unresolved attempt (key, cart, name, number) until it ends or 24 hours; remove Cancelled entries after 24 hours.
5. Link requirement IDs.

ADR 0001:

6. "Retention": 83-day purge, 7-day backups, 90 days absolute.
7. "Masking": no column-level encryption (NFR-SEC-11, pending Gate 1).
8. "Log redaction": add the attempt key and setup codes.
9. Order token: allow for item 3.
10. Cover NFR-EXT-01 to 04.
11. Fix the folder name `phase-1-pilot/` to `phase-1-ordering/`.

ADR 0002:

12. Backups of every kind, point-in-time recovery included, kept 7 days at most (confirm Render can be set so).
13. Cover NFR-DATA-09 in the hosting design and deploy checklist.

Also: the staff-auth ADR is on the demo path and gates sign-in and the crew queue (ADR 0003, Decision 14).

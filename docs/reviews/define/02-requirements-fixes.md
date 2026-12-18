# Requirements fixes after QA review (17 Dec 2026)

Files are in `docs/requirements/phase-1-ordering/`. Not self-approved: QA to re-check.

## QA issues

| # | What changed | Where |
| --- | --- | --- |
| 1 | A retry of an accepted attempt returns that order with no new payment, whatever price, availability, hours or card; a never-accepted attempt is checked as new | FR-CHK-17, 18; exceptions in FR-CHK-08, 09, FR-CART-08, FR-PAY-03, FR-STORE-04; US-06 criteria 5 to 7 |
| 2 | Attempt defined; 10-second timeout; survives reload; blocks other orders and edits; card details re-entered; 128-bit key, not logged; stored name and number deleted when it ends; dropped after 24 hours | FR-CHK-16, 19 to 23; NFR-SEC-12, 13; NFR-PRIV-05; US-06 |
| 3 | 90 days absolute; purge at 83 (a setting); 7-day backups; privacy line says "no longer than 90 days" | NFR-DATA-01, 04, 05, 07, 08; NFR-PRIV-02; US-16 |
| 4 | Order source, stable menu IDs, integer cents, one order-creation path | NFR-EXT-01 to 04; US-17 |
| 5 | Header says Gate 1 covers every proposed row; assumptions tagged; choices listed; ready time and food notes marked pending; FR-QUEUE-08 tagged Q12 | `README.md`, both requirement files |
| 6 | Payment fields and validation | FR-PAY-02, 10 to 14; US-05 |
| 7 | New York calendar day; 20:45:00 refused; no hours past midnight; 5 trials per app; phone formats | FR-CHK-03, 10; FR-STORE-04, 07; FR-QUEUE-07; NFR-SYNC-05 to 07; US-04, 09, 15 |
| 8 | Business data tables only; test adds the second store; status follows the token rules; cancelled order leaves the phone after 24 hours | NFR-DATA-06; FR-AUTH-05; NFR-SEC-04; FR-CHK-14; FR-ORDER-11, 14; US-08 |
| 9 | Tablet theme and wordmark criterion | US-09 criterion 6 |
| 10 | No column-level encryption; host encryption at rest (for Gate 1) | NFR-SEC-11 |
| 11 | Already handled, no change | - |

## Owner decisions

| Decision | What changed |
| --- | --- |
| Q5, retention | NFR-DATA-01, 04, 07, 08 marked decided |
| Q9, hours by command | FR-STORE-06 marked decided |
| Q11, forward only with confirm | FR-ORDER-03 and new FR-QUEUE-12, 13 marked decided; US-10, 11 |
| Demo path | "(demo)" in the Priority column, "Demo path" lines in stories, `README.md` "Demo path" |

"decided" is a new status value, used only for these decisions. Which rows are on the demo path is my reading of the owner's four steps.

## Counts

- FRs added: 17 (FR-CHK-16 to 23, FR-PAY-10 to 14, FR-STORE-07, FR-ORDER-14, FR-QUEUE-12, 13).
- NFRs added: 10 (NFR-SEC-11 to 13, NFR-PRIV-05, NFR-DATA-07, 08, NFR-EXT-01 to 04).
- Totals: 110 FRs, 53 NFRs, 17 stories. No stories added, nothing retired.

## To confirm at Gate 1

- Kept recommended defaults: Q1 to Q4, Q6 to Q8, Q10, Q12 to Q16.
- Rest of Q11 (the decision did not cover it): cancel any time before Picked up; fixed reason list shown to the customer.
- Q17 US numbers only. Q18 other cards declined. Q19 theme follows the device, no switch. Q20 view of finished orders. Q21 no food notes.
- Q22 card number, expiry and code; past expiry refused. Q23 no column encryption. Q24 no hours past midnight. Q25 cancelled order stays 24 hours.
- Inside Q3: 10-second timeout, retry is the only way out of an unknown outcome (a retry of a never-accepted attempt places the order), discarded after 24 hours.
- Assumptions A1 to A10.

## ADR changes needed (Architect; not edited)

ADR 0003:

1. Decision 13: purge age is a setting, default 83 days, not 90, for orders and for the log trim (a log row trimmed at 90 days would live 97 in backups). The job must delete before an order passes the purge age (for example, take orders due before the next hourly run). Update the purge test, Consequences and "Retention (owner decision: 90 days maximum)".
2. If the API is stopped for more than 7 days, data can pass 90 days (the purge runs inside the API). Decide how to prevent it for a hosted deployment, or add it to the deploy checklist.
3. New decision (P1-26): the attempt key. A retry of an accepted attempt must be answered before the price, availability, hours and payment checks (Decision 11), and must give the phone access to the order although the token is "returned once" and only its hash is stored. Concurrent retries must give one order.
4. Decision 12: the phone also stores the unresolved attempt (key, cart, name, number) until it ends or 24 hours; this changes "No name, phone number, order contents ... is stored". Add removal of Cancelled entries after 24 hours. The 90-day token removal may stay (within the limit).
5. Link requirement IDs.

ADR 0001:

6. "Retention": 83-day purge, 7-day backups, 90 days absolute.
7. "Masking": answer the column-encryption question (NFR-SEC-11, pending Gate 1).
8. "Log redaction": add the attempt key and setup codes.
9. Order token: allow for item 3.
10. Cover NFR-EXT-01 to 04 (in the ADR or the data model).
11. "Requirements" points to `docs/requirements/phase-1-pilot/`; the folder is `phase-1-ordering/`.

ADR 0002:

12. "Personal data": backups of every kind, point-in-time recovery included, kept 7 days at most; this answers the open confirmation. Confirm Render's plan can be set so.

The staff-auth ADR is on the demo path and gates sign-in and the crew queue (ADR 0003, Decision 14).

## Not done

- QA's note that nothing limits how many mock orders one phone can place was not an issue in the table; no requirement added. Recommended before any hosted deployment.
- A phone that never reopens the app keeps its order token; the server copy is purged, so the token reads nothing.
- `docs/requirements/README.md` not changed.

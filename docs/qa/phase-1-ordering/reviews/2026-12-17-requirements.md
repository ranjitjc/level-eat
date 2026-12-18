# QA review: Phase 1 requirements (before Gate 1)

Date: 2026-12-17.

## 1. Verdict

**Pass with fixes.** Every listed owner decision has a requirement and traceability is complete, but there are 4 major and 7 minor issues, mostly in the lost-reply (Q3) rules and retention (Q5). No blockers.

## 2. What was reviewed

- `docs/requirements/phase-1-ordering/`: README, functional, non-functional, user-stories, traceability.
- Against: `docs/briefs/phase-1-pilot.md`, the decisions log in `docs/plan/phase-1-tasks.md`, the owner decisions in the QA brief, `docs/reviews/define/01-requirements.md`.
- For contradictions only: ADR 0001, 0002, 0003 and the Roast `README.md`.

## 3. Checks run

None. These are documents, so no Playwright run and no specs added or changed. ID and story-link checks were done by reading.

## 4. Requirements check

### Owner decisions

| Decision | Result | IDs / issue |
| --- | --- | --- |
| Phone PWA (iOS Safari, Android Chrome), landscape tablet | Met | FR-APP-01, 02; NFR-PLAT-01, 02 |
| Oat and Espresso, PNG wordmark | Met (no tablet criterion, #9) | FR-APP-03, 05 |
| Bread-based build-your-own, menu and ingredient tables, sample data | Met | FR-MENU-02, 04, 06 |
| Guest checkout, first name and mobile | Met | FR-CHK-01 to 03 |
| ASAP pickup only | Met | FR-CHK-04 |
| Configurable hours, holiday table | Met (how to edit is Q9) | FR-STORE-01, 02, 06 |
| Tax 8.875%, no tips | Met | FR-CHK-05 to 07 |
| Received, In progress, Ready, Picked up | Met (Cancelled added for cancel) | FR-ORDER-01 |
| Crew cancel with reason, no customer cancel | Met | FR-ORDER-06 to 08 |
| Items or single options unavailable, flagged before checkout | Met | FR-AVAIL-01, 02; FR-CART-07, 08 |
| Mock card (succeed, decline) behind PaymentProvider | Met (#6) | FR-PAY-02, 03, 07 |
| On-screen status only | Met | FR-ORDER-05 |
| Staff account, 4-digit PIN, lock at 5, store, seeded manager, PIN on first run | Met | FR-AUTH-01 to 06 |
| Seen on the other app in 2 s; resync in 5 s | Met (measure is Q1) | NFR-SYNC-01 to 07 |
| WCAG 2.2 AA; English and USD | Met | NFR-A11Y-01; NFR-L10N-01, 02 |
| 90-day retention | **Partly met** (#3) | NFR-DATA-01 to 05 |
| Phone masked after pickup | Met | FR-QUEUE-09 |
| Store ID on every record | Met (#8) | NFR-DATA-06 |
| Local and CI only | Met | NFR-OPS-01, 02 |

### Brief and QA criteria

| Criterion | Result |
| --- | --- |
| Menu, order flow, live sync, mocked payment, Roast branding, sync tests in CI | Met |
| Out-of-scope phases not built | Met (NFR-OPS-04) |
| Phases 2 to 4 addable without a rewrite | **Partly met** (#4) |
| One ID each, testable, unambiguous | Partly met (#1, #2, #7) |
| No contradictions | Partly met (#1, #3, #8) |
| NFR areas covered | Met |
| Stories have acceptance criteria and FR links | Met (17 of 17) |
| Traceability complete | Met (93 FRs, 43 NFRs; story links match) |
| Unmade product choices marked as needing approval | Partly met (#5) |

## 5. Issues

Files are in `docs/requirements/phase-1-ordering/` unless a path is given.

| # | Severity | What's wrong | Where | Breaks | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Major | Q3 contradiction. A retry of an accepted order must return that order, but the server must also refuse if the price differs, something is unavailable or the store has stopped taking orders. Nothing says which wins. Example: accepted at 20:44, reply lost, retry at 20:46. The same applies to a retry entered with the decline card. | `functional.md` FR-CHK-08, 09 (lines 43, 44), FR-CHK-14 (49), FR-STORE-04 (73); `user-stories.md` US-06 | No contradictions; testable | Requirements | A retry for an already accepted attempt returns that order and takes no new payment, whatever the price, availability, hours or card entered. A retry for an attempt never accepted is checked as a new order. US-06 has a criterion for each. |
| 2 | Major | Q3 is not testable and can still duplicate an order. "Checkout attempt" is never defined, so after a lost reply the customer could edit the cart or reload and place a second order. FR-CHK-15 does not say the unknown state survives a reload, or after how long a reply counts as lost. Nothing says the attempt key, which would return an order and its status, is unguessable and kept out of logs (NFR-SEC-02 and 08 do not cover it). Card data is not stored, so what the customer re-enters after a reload is not said. | `functional.md` FR-CHK-12 to 15 (lines 47 to 50); `non-functional.md` NFR-SEC-02, 08 | Testable and unambiguous; NFR security | Requirements (mechanism: Architect, P1-26) | Define when an attempt starts and ends (accepted, declined, rejected). An unresolved attempt survives reload and must be resolved before another order can be placed. A timeout in seconds. The key has at least 128 random bits and is redacted. The retry after reload says what is re-entered. |
| 3 | Major | Q5 lets order data live 97 days against the 90-day decision. ADR 0003 records that decision as "90 days maximum" and ADR 0002 says backups must not keep data longer. The privacy line telling customers "kept for 90 days" would then be untrue. | `non-functional.md` NFR-DATA-04 (line 50), NFR-PRIV-02 (44); `README.md` Q5; `docs/adr/0002-phase-1-hosting.md` line 69; `docs/adr/0003-real-time-sync-protocol.md` line 195 | 90-day retention; no contradictions | Requirements, after the owner answers | Recommended: 90 days is the maximum everywhere. Purge age is a setting, 83 days with 7-day backups, and NFR-DATA-01, 04 say so. If the owner accepts 97 instead, that is recorded in the decisions log, and the privacy line and both ADRs are corrected. |
| 4 | Major | The brief asks that Phase 1 be designed so real payments, POS and delivery apps can be added without a rewrite. Only payments has a requirement (FR-PAY-07). Nothing testable covers POS or delivery, although US-17 says "add later phases without a rewrite". ADR 0001 does not set those seams either. | `user-stories.md` US-17 (lines 194 to 203); `non-functional.md` | Brief, "Out of scope" | Requirements (then Architect) | An NFR with checkable seams, for example: each order records its source; menu items and options have stable IDs that an outside system can map to; money is held in integer cents; orders are created through one server path not tied to the phone app. US-17 and traceability updated. |
| 5 | Minor | Some choices the owner has not made read as settled. "Out of scope" includes free-text food notes (never asked) and ready-time estimates (still open, Q13). The `functional.md` header flags only [Qn] rows for approval, and assumption rows are not tagged. Visible choices with no Q or A: US numbers only (FR-CHK-03, which excludes visitors with foreign numbers), other cards declined (FR-PAY-04), theme follows the device with no switch (FR-APP-04), a view of the day's finished orders (FR-QUEUE-07). FR-QUEUE-08 assumes the Q12 answer without saying so. | `README.md` lines 20 to 22 and Assumptions; `functional.md` line 3 and the IDs named | Unmade choices marked as needing approval | Requirements | The header says Gate 1 approval covers every "Proposed" row; the four choices and free-text notes are listed for the owner; ready-time is marked pending Q13; FR-QUEUE-08 carries [Q12]. |
| 6 | Minor | The payment step's fields are not stated (number only, or expiry, security code, name), nor whether an expired date can fail the success card that "always" succeeds. | `functional.md` FR-PAY-01 to 04 (lines 56 to 59) | Testable | Requirements | Fields and their validation are listed, and how they affect the two test cards. |
| 7 | Minor | Gaps in testability: which time zone defines the order number's "day" and the "current day" view; whether 20:45 exactly is accepted; whether closing can be after midnight; no trial count for "every trial" or for NFR-SYNC-06, 07; which phone formats (spaces, +1) are accepted. | FR-CHK-03, 10; FR-STORE-01, 04; FR-QUEUE-07; NFR-SYNC-05 to 07; US-04 criterion 1 | Testable and unambiguous | Requirements | Each has a stated value. |
| 8 | Minor | Small conflicts: NFR-DATA-06 says "every business record" but is measured on "every table"; FR-AUTH-05 says exactly one manager while NFR-SEC-04 tests need a second seeded store; FR-CHK-14 promises status for 24 hours while FR-ORDER-13 deletes the token at Picked up; a cancelled order has no rule for when it leaves the phone (FR-ORDER-11 keeps everything not Picked up). | `non-functional.md` lines 36, 52; `functional.md` lines 49, 91, 93, 131 | No contradictions | Requirements | Each pair is worded to agree. |
| 9 | Minor | Themes and wordmark are required of both apps, but the only criterion is on the phone. | `user-stories.md` US-01 criterion 4; US-09 | Stories cover FRs | Requirements | A tablet criterion for FR-APP-03 and 05. |
| 10 | Minor | ADR 0001 hands Requirements an open question: should the stored mobile number be encrypted at column level? It is neither answered nor listed. | `docs/adr/0001-phase-1-tech-stack.md` line 111; `README.md` open questions | NFR security | Requirements | An NFR or a stated "no, host encryption at rest is enough for the pilot". |
| 11 | Minor | Many rows cite "Owner" (tax, guest checkout, themes, statuses, sync targets, masking and more), but the decisions log does not record those answers, so a later reader cannot check them. | `docs/plan/phase-1-tasks.md`, Decisions log | Sources written down | Chief of Staff | The owner's answers are in the log. |

## The 16 questions

**Need the owner before design starts (3):**

| Q | Why the default is not enough | Recommended answer |
| --- | --- | --- |
| Q5 | It loosens the owner's own 90-day rule, and changes what customers are told. | Keep 90 as the maximum: purge at 83 days, 7-day backups. This differs from the README's recommendation. |
| Q9 | "Configurable hours, maintained holiday table" may mean an editing screen to the owner. A screen is new design and build work. | A documented command, no screen. |
| Q11 | No undo. One wrong tap on Picked up removes the order, masks the number and ends the customer's status. Customers also see the cancel reason. | Forward only for the pilot; UX adds a confirm step for Picked up and Cancel. |

**Can safely take the recommended default, to be confirmed at Gate 1 (13):** Q1, Q2 (accountant before real payments), Q3 (after #1 and #2), Q4, Q6, Q7, Q8 (one number, easy to change), Q10, Q12, Q13 (adding an estimate later is additive), Q14, Q15, Q16.

## 6. Not checked

- Owner sources beyond the QA brief's list and the decisions log (#11).
- Whether 8.875% applies to every item (A4): needs an accountant.
- Real backup settings on Render.
- The architecture overview, the data model, the Code Reviewer's ADR reports, the Roast token files and PNG wordmarks, and the `docs/requirements/README.md` row.
- That the sync targets can be met: needs the built apps.

## 7. Questions

1. Is 90 days the most that any copy of order data may exist? It decides #3. Recommended: yes, purge at 83 days.
2. Is a documented command enough for hours and holidays (Q9)? A screen would add design and build scope. Recommended: yes.
3. Is forward-only status with no undo acceptable (Q11)? It changes the tablet flow. Recommended: yes, with a confirm step.

## 8. Notes (optional)

- Nearly every requirement is "must" and the demo is 23 Dec. Consider agreeing a demo path (order, queue, status, mark unavailable) before Build starts.
- No requirement limits how many mock orders one phone can place. Worth adding before any hosted deployment.

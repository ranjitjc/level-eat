# QA re-check: Phase 1 requirements (before Gate 1)

Date: 2026-12-17. Follows `2026-12-17-requirements.md`.

## 1. Verdict

**Pass with fixes.** The ten earlier issues are addressed, the owner's four decisions are in, and traceability is complete, but the new rules leave 2 major and 7 minor issues. No blockers.

## 2. What was reviewed

- `docs/requirements/phase-1-ordering/`: README, functional, non-functional, user-stories, traceability.
- Against: the earlier review, `docs/reviews/define/02-requirements-fixes.md`, the owner's four decisions as given in the QA brief, and the decisions log in `docs/plan/phase-1-tasks.md`.

## 3. Checks run

None. These are documents, so there was no Playwright run and no spec was added or changed. IDs, counts and story links were checked by reading.

## 4. Requirements check

### Earlier issues

| Earlier # | Result | Remaining |
| --- | --- | --- |
| 1 Retry against price, availability, hours, card | Fixed | #5 (one row lacks the exception) |
| 2 Attempt rules | Fixed | #1, #4 |
| 3 90-day retention | Partly fixed | #2, #3 |
| 4 Later-phase seams | Fixed | - |
| 5 Unmade choices | Fixed | #7 (three assumption tags) |
| 6 Payment fields | Fixed | - |
| 7 Testability gaps | Fixed | - |
| 8 Small conflicts | Fixed | - |
| 9 Tablet theme criterion | Fixed (US-09 criterion 6) | - |
| 10 Column encryption | Fixed (NFR-SEC-11, Q23) | - |

### Owner decisions

| Decision | Result | IDs / issue |
| --- | --- | --- |
| 90 days absolute, live purge at 83, 7-day backups | Marked decided; **partly met** | NFR-DATA-01, 04, 07, 08; #2, #3 |
| Hours and holidays by documented command, no screen | Met, marked decided | FR-STORE-06 |
| Forward only, confirm before Picked up and Cancel | Met, marked decided | FR-ORDER-03, FR-QUEUE-12, 13; US-10, US-11 |
| Demo path: order, queue, status, mark unavailable | Met on requirements; stories inconsistent | #6 |

### New rows

| Check | Result |
| --- | --- |
| 17 new FRs and 10 new NFRs present (totals 110 FRs, 53 NFRs) | Met |
| Testable | Met, except FR-CHK-16 (#1) |
| Traced, story links matching | Met |
| No contradictions | Partly met (#1, #2, #4, #5) |
| Gate 1 choices listed | Met: Q1 to Q25 (decided ones apart) and A1 to A10. The demo-path row selection is not in the list (#6) |

## 5. Issues

Files are in `docs/requirements/phase-1-ordering/` unless a path is given.

| # | Severity | What's wrong | Where | Breaks | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Major | An attempt "starts when the customer submits payment" and ends only on a server reply. A submit that sends nothing (invalid field, FR-PAY-14; offline, NFR-REL-02) therefore leaves an unresolved attempt, and FR-CHK-21 then blocks changes to the cart, name and number. | `functional.md` FR-CHK-16 (line 55), FR-CHK-21 (line 60), FR-PAY-14 (line 81) | No contradictions; testable | Requirements | An attempt starts when a place-order request is sent. A submit blocked on the phone starts none. US-05 or US-06 has a criterion for it. |
| 2 | Major | NFR-DATA-01 lets the purge wait for "the API's next start". If the API is off for more than 7 days, data passes 90 days, which NFR-DATA-07 and the owner's absolute limit forbid. Both rows are "decided". The fixes note hands this to Architect, but the rows still disagree. | `non-functional.md` NFR-DATA-01 (line 51), NFR-DATA-07 (line 57) | Owner decision (90 days absolute); no contradictions | Requirements (mechanism: Architect) | The two rows agree: either a stated rule keeps data inside 90 days while the API is off (for a hosted deployment at least), or the owner accepts an exception and it is in the decisions log. See question 1. |
| 3 | Minor | The purge age is a setting with no upper limit. Any value above 83, with 7-day backups, breaks the 90-day limit. | `non-functional.md` NFR-DATA-08 (line 58) | Owner decision (90 days absolute) | Requirements | Values above 83 (or above 90 minus backup retention) are refused, and the purge test covers it. |
| 4 | Minor | Discarding after 24 hours is "should", but it is the only way out besides a reply, and the block is "must". FR-CHK-16 also says an attempt ends only on a reply. | `functional.md` FR-CHK-23 (line 62), FR-CHK-16, FR-CHK-21 | No contradictions | Requirements | FR-CHK-23 is "must", and FR-CHK-16 lists discard as an end. |
| 5 | Minor | "Any other card number is declined" has no retry exception, though FR-CHK-17 returns the order whatever card is sent. FR-PAY-03 got the exception. | `functional.md` FR-PAY-04 (line 71) | No contradictions | Requirements | FR-PAY-04 excepts a retry under FR-CHK-17. |
| 6 | Minor | US-16 and US-17 have no "Demo path" line, yet they hold demo rows (NFR-DATA-06, FR-PAY-07, NFR-EXT-01 to 04, NFR-OPS-01), and README and the story header say stories without a line come after. Which rows are on the path is Requirements' reading, but that is not in the Gate 1 list. | `user-stories.md` US-16, US-17; `README.md` "Demo path" and "Open questions" | Demo priority marked on requirements and stories | Requirements | US-16 and US-17 say which criteria are on the path, and the owner is asked to confirm the row selection at Gate 1. |
| 7 | Minor | A8, A9 and A10 are listed in README but their rows carry no tag. | `non-functional.md` NFR-PERF-02 (line 32), NFR-DATA-01 (line 51), NFR-PLAT-01, 02 (lines 68, 69) | The file's own rule that [An] marks an assumption | Requirements | The rows carry [A8], [A9], [A10]. |
| 8 | Minor | US-08 criteria are numbered 1, 5, 2, 3, 4. Rendered Markdown renumbers them, so "criterion 5" points to different text in source and preview. | `user-stories.md` US-08 (lines 112 to 116) | Testable and unambiguous | Requirements | Numbered in order. |
| 9 | Minor | The four decisions (Q5, Q9, Q11, demo path) are not in the decisions log, so "decided" cannot be checked against a written source. The log still says the event log is kept 90 days, while the purge is now 83. | `docs/plan/phase-1-tasks.md`, Decisions log (lines 52 to 79) | Sources written down | Chief of Staff | All four are logged, and the event-log line matches the 83-day purge. |

## 6. Not checked

- ADR 0001 to 0003 were not re-read. The fixes note lists changes Architect still has to make (for example the 83-day purge in ADR 0003 and backup wording in ADR 0002). Until then the ADRs may disagree with the requirements (owner: Architect).
- `docs/requirements/README.md` (modified on the branch, outside this brief).
- Whether 8.875% applies to every item (A4): needs an accountant.
- Real backup settings on Render, and whether the sync targets can be met.

## 7. Questions

1. If the API is switched off for more than 7 days, may order data be older than 90 days until it starts again? It decides #2. Recommended: no for any hosted deployment (the purge must be able to run without the API, or the data is deleted before a long shutdown); record that local developer databases with sample data are outside the rule.

## 8. Notes (optional)

- Nothing limits how many mock orders one phone can place, and this is not in the Gate 1 list. Worth adding before any hosted deployment.
- FR-ORDER-03 is marked decided and includes "one step" (no skipping). This fits "forward only", but the owner may want to see it at Gate 1.
- Double-tap protection (FR-CHK-12, 13) is not on the demo path. A second tap during the demo could create two orders, so consider building it early.

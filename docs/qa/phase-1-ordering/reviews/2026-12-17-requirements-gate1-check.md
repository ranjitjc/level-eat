# QA final check: Phase 1 requirements (before Gate 1)

Date: 2026-12-17. Follows `2026-12-17-requirements-recheck.md`.

## 1. Verdict

**Pass with fixes.** Re-check issues 1 to 8 are fixed and no requirement contradicts another, but the Gate 1 list has one misleading line and two incomplete ones, and the tracker has stale lines. 0 blockers, 0 major, 3 minor.

## 2. What was reviewed

- The changed rows named in `docs/reviews/define/03-requirements-fixes.md`, in `docs/requirements/phase-1-ordering/` (functional, non-functional, user-stories, README, traceability).
- The Gate 1 list in that note, against the README's Q1 to Q28 and A1 to A10.
- The decisions log in `docs/plan/phase-1-tasks.md`.

## 3. Checks run

None. These are documents; no Playwright run, no spec added or changed.

## 4. Requirements check

| Re-check # | Result |
| --- | --- |
| 1 Attempt starts only on a sent request | Fixed (FR-CHK-16, US-06 criterion 11) |
| 2 90 days while the API is off | Fixed (NFR-DATA-01, 07, 09, 10; Q26, Q27, proposed) |
| 3 Purge age limit | Fixed (NFR-DATA-08, US-16 criterion 5) |
| 4 Discard is "must" and ends an attempt | Fixed (FR-CHK-16, 21, 23) |
| 5 Retry exception for other cards | Fixed (FR-PAY-04, US-06 criterion 6) |
| 6 Demo lines on US-16, US-17 | Fixed (they match the (demo) rows; Q28) |
| 7 Assumption tags | Fixed |
| 8 US-08 numbering | Fixed |
| 9 Decisions log | Partly fixed: all four decisions are logged; the event-log line is unchanged (#3) |

Counts hold: 110 FRs, 55 NFRs, 165 traceability rows, with NFR-DATA-09 and 10 traced to US-16.

Gate 1 list: every open Q and every assumption has a line. See #1 and #2 for wording.

## 5. Issues

| # | Severity | What's wrong | Where | Breaks | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Minor | The list says "Laptops and test servers are outside that rule". The requirement exempts only developer and CI databases; a hosted test server is a hosted deployment and is bound by the 90-day limit. | `docs/reviews/define/03-requirements-fixes.md`, "The owner confirms at Gate 1", item 2 | NFR-DATA-09, 10 | Requirements (Chief of Staff: use the right words when asking) | "Developer machines and CI are outside that rule ...; any hosted server, test ones included, is not." |
| 2 | Minor | Parts of three choices are missing from the list: the decline card 4000 0000 0000 0002 (A5), a past expiry refused even on the success card (Q22), and crew accounts coming from seed data with PINs set by the manager (Q7). | Same list, items 9 and 12 | Brief for this check: list complete and plain; README Q7, Q22, A5 | Requirements (Chief of Staff: add them when asking) | All three are stated. |
| 3 | Minor | The log still says "The event log is kept for 90 days" though live data is now purged at 83, and "Backup retention: requirements agent needs an answer" is still listed as open though it is decided (7 days). | `docs/plan/phase-1-tasks.md`, Decisions log (line 65); Open questions (line 49) | Re-check issue 9; no contradictions | Chief of Staff | The event-log row is marked superseded by the 83-day decision, and the open question is closed. |

## 6. Not checked

- Unchanged requirement rows. The changed set was taken from the fixes note and the README changelog; no diff was available.
- ADRs 0001 to 0003. The fixes note lists changes the Architect still owes.
- The 8.875% tax on every item (needs an accountant) and Render's backup settings.

## 7. Questions

None.

## 8. Notes (optional)

- US-06 criterion 11 would be clearer with "and no unresolved attempt" in its precondition, so it cannot be read against criterion 8 for an offline retry.
- No row says what the phone does on a server-error reply (neither accepted, declined nor rejected, and not one of FR-CHK-19's unknown cases). Treating it as unknown would be worth adding before build.

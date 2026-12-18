# Brief 22: requirements, Apply QA fixes and owner answers

Goal: fix the Phase 1 requirements after QA's review and record the owner's answers, so they can be approved at gate 1. A demo is on 23 Dec 2026 (today is 17 Dec).

Read: docs/qa/phase-1-ordering/reviews/2026-12-17-requirements.md (issues table, "fixed means"), then only the affected sections of docs/requirements/phase-1-ordering/.

Fix QA issues 1 to 10 as "fixed means" says (issue 11 is already handled). For issue 2, state the behaviour; the mechanism stays with the Architect (tracker P1-26). For issue 10, give your recommended answer as an NFR and mark it for gate 1 approval.

Owner decisions, made 17 Dec 2026 (mark these decided, not proposed):
1. Q5: 90 days is the absolute limit for any copy of order data, backups included. Live data is purged at 83 days (a setting), with 7-day backups.
2. Q9: store hours and holidays are changed with a documented command; no screen in Phase 1.
3. Q11: order statuses move forward only, no undo; the tablet asks for confirmation before "Picked up" and "Cancel".
4. Demo priority: build first the path place an order, see it in the crew queue, follow its status, mark an item unavailable. Mark which requirements and stories are on this path, so Build can order its work.

The other 13 questions keep your recommended defaults, shown as "Proposed, confirm at gate 1". Where QA's fixes add a product choice (issues 5, 6, 7), use a recommended default and list it for gate 1.

Also: note in your report anything the Architect must change in the ADRs as a result (for example purge at 83 days). Don't edit the ADRs.

Create: the updated requirements, and docs/reviews/define/02-requirements-fixes.md with one line per QA issue and owner decision (what changed, where), the list of choices to confirm at gate 1 (short), and the ADR changes needed.

Constraints: write only under docs/requirements/ and docs/reviews/define/. Do not delete anything.

If anything blocks you, stop and return the question. Reply in five lines or fewer.

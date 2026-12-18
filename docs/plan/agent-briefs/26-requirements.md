# Brief 26: requirements, Fix re-check findings

Goal: close QA's re-check findings on the Phase 1 requirements so they can go to the owner for gate 1. Demo 23 Dec 2026.

Read: docs/qa/phase-1-ordering/reviews/2026-12-17-requirements-recheck.md, then only the affected sections of docs/requirements/phase-1-ordering/.

Fix issues 1 to 8 (all yours) as the report says. Issue 9 is not yours. For QA's question (may data exceed 90 days while the API is off more than 7 days?), use the recommended answer: no for any hosted deployment, with local sample data exempted in writing; state how the hosted case is met as a requirement (not a mechanism), and mark it "Proposed, confirm at gate 1".

Create: docs/reviews/define/03-requirements-fixes.md: one line per issue, plus the final short list of choices the owner confirms at gate 1, each with its recommended default in plain words, and the ADR changes needed.

Constraints: write only under docs/requirements/ and docs/reviews/define/. Don't delete anything. If blocked, return the question. Reply in five lines or fewer.

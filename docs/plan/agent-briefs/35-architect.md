# Brief 35: architect, Fix ADR 0004, 0005, 0007 findings

Goal: fix the Code Reviewer's findings so Build can start on the demo path (23 Dec 2026). The first demo step is placing an order, so fix M3 first.

Read: docs/reviews/design/15-code-reviewer-adrs-gate1.md (findings table), then only the cited lines in docs/adr/ and docs/ux/phase-1-ordering/.

Fix M1 to M4 and m1 to m7 that are yours, as "fixed means" says. For M3, use the contract's reason codes (the contract is the source of truth) and define attempt_expired. For M2 and m2, decide the ADR side and list exactly what UX must change or add, by file and line or key; don't edit UX files. For m4, make a hosted deployment refuse a purge age of 1 and note what Requirements must record. Mark ADRs 0001, 0002, 0003 and 0006 Accepted (the reviewer cleared them), after applying m5 to m7 only where they are wording that doesn't change a decision; if any of them would change a decision, leave that ADR Proposed and say so.

The sign-in account choice (tap a name or type a name) and the Render Cron Job are still waiting for the owner: don't decide them.

Report: docs/reviews/design/16-architect-review-fixes.md, with a "UX changes needed" list and a "Requirements changes needed" list. Edit only docs/adr/, docs/architecture/, docs/reviews/design/. Delete nothing. The Design Systems agent is working in docs/design-system/. If blocked, return the question. Reply in five lines or fewer.

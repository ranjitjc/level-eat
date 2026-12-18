# Brief 07: architect, Apply owner decisions

Goal: apply the owner's decisions to ADRs 0001 to 0003 and close the findings that were waiting on them. Then the Code Reviewer re-reviews.

Read first: docs/reviews/design/03-architect-fixes.md (your last report, with the findings marked pending), docs/reviews/design/02-code-reviewer-adrs.md (the reviewer's findings), and docs/reviews/design/04-roast-brand-check.md.

Owner decisions (final):
1. Finding 5, event-log retention: keep the sync event log for 90 days, the same as orders. Set this as the maximum, and the minimum as "pruned after 90 days". Update ADR 0003 (Consequences and Security), docs/architecture/real-time-sync.md and docs/architecture/data-model.md to match. Remove the "Pending owner decision" mark.
2. Finding 7, PostgreSQL version: PostgreSQL 17. Remove the "Pending" mark from ADR 0001 and say it is decided by the owner.
3. Finding 8, validation library: zod for the shared contract and the sync messages, as the reviewer suggested. Remove the pending mark and record that the owner approved it.
4. Finding 17, unnamed libraries: approved by the owner: Vitest, a PWA plugin, zod, scrypt for PIN hashing, pg, and @fastify/websocket. Mark each one as "Owner approved" in the decision table of ADR 0001. Remove the pending marks.
5. Finding 10, phone testing: a time-limited tunnel with access control, not left running. The API and apps bind to 127.0.0.1 otherwise. Write the approved method and its rules (time-limited, access controlled, shut down after each test session) in ADR 0001, and in docs/architecture/deploy-checklist.md where the phone test is listed. Remove the pending mark.
6. React note (from the Roast brand check, docs/reviews/design/04-roast-brand-check.md): the Roast bundle needs React 18 and react-dom 18 supplied by the consumer app. Add this to ADR 0001 under Context or Consequences, and to the design-system notes in docs/architecture/system-overview.md.

Do not decide these; leave them marked "Pending owner decision" and say so in your report:
- The host (Render or Fly.io). ADR 0002 keeps Render as the recommendation, marked pending.
- The API folder name apps/api. Keep it marked pending.

Also do not change the findings deferred to other steps: finding 13 (Requirements), 20 (playbook, P1-24) and 21 (staff-auth ADR, later).

Create: docs/reviews/design/05-architect-owner-decisions.md. For each decision above, give the file and section changed.

Done means: every decision above is applied in the named files; the pending items are marked and not decided; the ADRs stay Proposed; the report exists.

Constraints:
- Do not write production code or config. Do not edit layout.json, docs/design-system/ or any file outside docs/adr/, docs/architecture/ and docs/reviews/design/.
- Do not approve your own ADRs. The Code Reviewer approves them.
- Do not delete anything.

Questions: if anything blocks you or is ambiguous, stop and return your questions instead of guessing.

Reply in five lines or fewer: decisions applied, items still pending, and the report path.

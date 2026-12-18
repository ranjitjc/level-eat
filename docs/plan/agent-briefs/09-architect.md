# Brief 09: architect, Record Render, apps/api

Goal: record the owner's decisions on hosting and the API folder, and name the remaining technical choices so the owner can approve them. Then the Code Reviewer re-reviews.

Read first: docs/reviews/design/05-architect-owner-decisions.md (your last report), docs/adr/0001-phase-1-tech-stack.md, docs/adr/0002-phase-1-hosting.md, and .claude/hooks/layout.json (now lists apps/api/, apps/customer/ and apps/crew/).

Owner decisions:
1. Host: Render. Remove the "Pending" mark from ADR 0002 and say the owner decided it. Update docs/architecture/deploy-checklist.md and docs/architecture/system-overview.md to match. Keep the region and free-tier checks from ADR 0002 as open checks for the decision day.
2. API folder: apps/api. Remove the "Pending" mark from ADR 0001. The folder is now set in .claude/hooks/layout.json.
3. Tunnel time limit: 2 hours, as you recommended. Write it into ADR 0001 and deploy-checklist.md.

Name these choices so the owner can approve or change them. Mark each "Pending owner approval" with your recommendation:
- The PWA plugin package name (you didn't name one in the previous report). Name the one you recommend, and say which of the approved PWA plugins it is.
- The tunnel tool. Name the one you recommend, with its access-control method.

Do not change anything else. The ADRs stay Proposed.

Create: docs/reviews/design/06-architect-host-and-folders.md. For each item, give the file and section changed, and the recommended names you marked pending.

Done means: Render and apps/api are recorded as decided; the PWA plugin and tunnel tool are named and marked pending; the 2-hour limit is in the ADR and checklist; the report exists.

Constraints:
- Do not write production code or config. Do not edit layout.json, docs/design-system/, or any file outside docs/adr/, docs/architecture/ and docs/reviews/design/.
- Do not approve your own ADRs.
- Do not delete anything.

Questions: if anything blocks you or is ambiguous, stop and return your questions instead of guessing.

Reply in five lines or fewer: decisions recorded, items pending, and the report path.

# Brief 10: code-reviewer, Re-review ADRs

Goal: re-review the Phase 1 architecture decisions after the Architect applied the earlier review's fixes and the owner's decisions. Decide whether Build can rely on them. You did the first review and found changes needed; you are the reviewer again, and the Architect cannot approve its own work.

Read first:
- Your previous report: docs/reviews/design/02-code-reviewer-adrs.md (findings 1 to 21).
- The Architect's fix report: docs/reviews/design/03-architect-fixes.md.
- The owner-decision report: docs/reviews/design/05-architect-owner-decisions.md.
- The host and folder report: docs/reviews/design/06-architect-host-and-folders.md.
- The Roast brand check: docs/reviews/design/04-roast-brand-check.md.
- ADRs: docs/adr/0001-phase-1-tech-stack.md, docs/adr/0002-phase-1-hosting.md, docs/adr/0003-real-time-sync-protocol.md, and the index docs/adr/README.md.
- Architecture: docs/architecture/README.md and the section files (system-overview, real-time-sync, data-model, deploy-checklist).
- .claude/hooks/layout.json (now lists apps/api, apps/customer and apps/crew).

Check:
1. For each of the 21 findings from your last review, confirm it is fixed, or pending owner approval as marked, or deferred with a named owner. Mark each one.
2. Owner decisions are in place: 90-day event log; PostgreSQL 17; libraries approved (Vitest, zod, scrypt for PIN hashing, pg, @fastify/websocket); Render as host; apps/api; the 2-hour tunnel limit. Each is recorded as decided, not pending.
3. Still pending owner approval, and not decided by the Architect: the PWA plugin (vite-plugin-pwa) and the tunnel tool (Cloudflare Tunnel with Cloudflare Access). These must stay marked pending.
4. The React 18 requirement for the Roast bundle is in ADR 0001 and the design-system notes, as the Roast brand check found.
5. No ADR contradicts another or the brief.

Create: docs/reviews/design/07-code-reviewer-recheck.md with a verdict of APPROVED or CHANGES NEEDED. For each remaining issue, give the file, section, severity and owner. Keep a progress file at docs/reviews/design/progress/07-code-reviewer.md.

Done means: each of the 21 findings has a status; the owner decisions and pending items are checked; the verdict is in the report.

Constraints:
- Do not edit any ADR, doc or code. A guard hook enforces this.
- Do not delete anything. Do not rerun anything; there is no build to run.

Questions: if anything blocks you or is ambiguous, stop and return your questions instead of guessing.

Reply in five lines or fewer: verdict, the count of open issues by severity, and the report path.

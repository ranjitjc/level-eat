# Brief 02: code-reviewer, Review ADRs

Goal: review the Phase 1 architecture decisions before any Build agent builds on them. The Architect wrote them and cannot approve its own work, so you are the reviewer.

Context (repo root /Users/ranjit/dev/git/level-eat, branch phase-1/kickoff):
- Product brief: docs/briefs/phase-1-pilot.md. The product owner's stack answers are summarised in the Architect's report, docs/reviews/design/01-architect-adr-0001.md. Read that report first.
- ADRs to review: docs/adr/0001-phase-1-tech-stack.md, docs/adr/0002-phase-1-hosting.md, docs/adr/0003-real-time-sync-protocol.md, and the index docs/adr/README.md.
- Architecture overview: docs/architecture/README.md and its section files (system-overview, real-time-sync, data-model, deploy-checklist).
- Standards: CLAUDE.md, and docs/adr/README.md for the ADR format.

Check, for each ADR:
- It follows the Nygard format and the README's format, and is marked Proposed.
- It records the decision, the alternatives considered and the consequences.
- It is consistent with the brief and the stack answers: React 18, TypeScript and Vite for both apps; apps/customer and apps/crew; Node 22, Fastify and TypeScript API; WebSockets with resync after reconnect; PostgreSQL through Drizzle in Docker with a store ID on every record; mock PaymentProvider behind an interface; Phase 1 runs only locally and in CI.
- Every technology named in an ADR is justified. Flag any technology the Architect chose without the owner naming it (the report lists Vitest, a PWA plugin, zod, scrypt, PostgreSQL 17 vs 18) and say whether the ADR makes clear it is pending owner approval.
- Each ADR names the requirements it serves, or says they will be linked later.
- Sync timing targets are achievable: a change shows on the other app within 2 seconds, and apps resync within 5 seconds of reconnecting.

Create: docs/reviews/design/02-code-reviewer-adrs.md with a verdict of APPROVED or CHANGES NEEDED. For each finding give the file, the line or section, severity, and the owner (Architect). Also keep a progress file at docs/reviews/design/progress/02-code-reviewer.md.

Done means: you have read all three ADRs and the overview, and the verdict is in the report file. Your reply to me is five lines or fewer: verdict, the count of findings by severity, and the report path.

Constraints:
- Do not edit any ADR, doc or code. You are a reviewer; a guard hook enforces this.
- Do not delete anything.
- Rerun nothing; there is no build to run for this review.

Questions: if anything blocks you or is ambiguous, stop and return your questions instead of guessing.

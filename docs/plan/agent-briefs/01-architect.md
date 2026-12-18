# Brief 01: architect, ADRs 0001-0003, architecture overview, deploy checklist

Goal: record the Phase 1 tech stack for the LEVEL eat ordering pilot as ADR 0001, so the Define and Design work and Build can rely on it. This is the first step of the life cycle (CLAUDE.md, README.md "The life cycle"). Requirements come next and will link back to your ADRs.

Context (repo root /Users/ranjit/dev/git/level-eat, branch phase-1/kickoff):
- Product brief: docs/briefs/phase-1-pilot.md. Brand: docs/briefs/brand/roast/. Read the brief first.
- Decided stack (from the product owner, Ranjit):
  1. Two web apps in React 18, TypeScript and Vite. The phone app installs as a PWA (iOS Safari and Android Chrome). The tablet runs full screen in a browser (landscape iPad or Android tablet). Chosen to match Roast's React bundle and for Playwright testing.
  2. Apps live in apps/customer (phone) and apps/crew (tablet). Shared code in packages/design-system (tokens and components) and packages/shared (types, rules, wording, API contract).
  3. API: Node 22, Fastify and TypeScript. Live updates over WebSockets. Each app catches up on missed changes after it reconnects (resync within 5 seconds).
  4. Storage: PostgreSQL through Drizzle, run in Docker. Every record carries a store ID so more stores fit later.
  5. Phase 1 runs only on the developer's machine and in CI. Name a hosting option (Fly.io or Render, your recommendation) and write a deploy checklist. The product owner does the deploy.
- Product facts that touch architecture: payment is mocked behind a PaymentProvider interface (Phase 2 replaces it); no Apple Pay or Google Pay; order status is live on screen only (no SMS or push); staff sign in on the tablet with a staff account and PIN (4-digit default, lock after 5 wrong tries), each staff assigned to a store; store hours and the holiday table are configurable; menu items and ingredients are stored in tables, seeded with sample data; orders kept 90 days; phone numbers masked on the tablet after pickup; English and USD only; WCAG 2.2 AA.
- Node 22 from .nvmrc, pnpm from packageManager.

Create:
- docs/adr/0001-phase-1-tech-stack.md in the Nygard format used in docs/adr/README.md. Include the decision, the alternatives considered, and consequences. Mark status "Proposed" (the Code Reviewer approves it, not you).
- A separate ADR for the hosting choice, docs/adr/0002-phase-1-hosting.md, since it is its own decision.
- docs/architecture/ overview: an index file (docs/architecture/README.md) plus one file per section (for example system-overview.md, real-time-sync.md, data-model.md, deploy-checklist.md). Keep sections short. Keep docs/architecture/playbook.md for later; do not write it yet.
- Each ADR names the brief sections it serves, and a note that requirement IDs will be linked once the Requirements agent has written them.
- Report file: docs/reviews/design/01-architect-adr-0001.md (a short summary: decisions, open questions, files written).
- Progress file: docs/reviews/design/progress/01-architect.md (update it as you go).

Done means:
- ADR 0001 and ADR 0002 exist in docs/adr/, follow the README format, and each records its decision, alternatives and consequences.
- Every technology named above appears in ADR 0001 with a reason. Any technology not named (for example the WebSocket library or the test runner) is either justified in an ADR or raised as an open question. Do not pick unnamed technologies silently.
- The architecture overview and deploy checklist exist as index plus section files.
- No production code, no edits to layout.json, package.json or any file outside docs/adr/, docs/architecture/ and the report and progress files.
- Your reply to me is five lines or fewer: files written, decisions, open questions.

Constraints:
- Do not write production code or config. Do not decide users, flows or copy (that is UX). Do not edit docs/design-system/.
- Do not delete anything. Ask me first if you think a file should go.
- Do not approve your own decisions.

Questions: if anything blocks you or is ambiguous, stop and return your questions instead of guessing.

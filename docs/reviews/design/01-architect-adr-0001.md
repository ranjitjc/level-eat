# Architect report: Phase 1 tech stack (ADR 0001)

Date: 2026-12-17 · Branch: phase-1/kickoff · Status: done, Proposed records awaiting Code Reviewer

## Records added (all Proposed, none approved by the Architect)

| ADR | Decision | Requirements served |
| --- | --- | --- |
| [0001](../../adr/0001-phase-1-tech-stack.md) | Phase 1 stack: React 18 + Vite apps (customer PWA, crew tablet), Fastify 5 API on Node 22, PostgreSQL 17 + Drizzle with `store_id` on every record, mock PaymentProvider, Playwright e2e, folder layout | None written yet. Brief: "Goal", "In scope", "Out of scope". NFR targets pending IDs. |
| [0002](../../adr/0002-phase-1-hosting.md) | Phase 1 is local and CI only. Recommended later host: Render, US East, with managed PostgreSQL. Fly.io is the alternative. | None written yet. Owner's deployment rule. |
| [0003](../../adr/0003-real-time-sync-protocol.md) | Real-time sync: server as sole writer, per-store counter under row lock, event per change in the same transaction, resume from cursor (replay or snapshot), server-side scoping of sockets | None written yet. 2-second and 5-second targets, 90-day retention, phone masking. |

Index updated: `docs/adr/README.md`.

ADR 0003 was added beyond the two requested. The sync model is a hard-to-undo decision that Build must follow, so the hard rule requires its own record.

## Architecture pages written

- `docs/architecture/README.md` (index). The brief asked for an index file, so I used it as the overview index. `system-overview.md` holds the parts, the Mermaid diagram and the repo layout. There is no separate `overview.md`. Confirm with the Chief of Staff if that filename is required.
- `docs/architecture/system-overview.md`
- `docs/architecture/real-time-sync.md`
- `docs/architecture/data-model.md` (sketch; Build owns the Drizzle schema)
- `docs/architecture/deploy-checklist.md`
- `docs/architecture/playbook.md` is not written (Phases 2 to 4, later).

Progress: `docs/reviews/design/progress/01-architect.md`.

## What Build must do because of these decisions

- Folders: `apps/customer` and `apps/crew` (frontend-build), `apps/api` (backend-build), `packages/design-system` (frontend-build), `packages/shared` (backend-build), `e2e/` (Test Author), `scripts/`, `.github/`, root config (backend-build). Set in `.claude/hooks/layout.json` by the owner or Chief of Staff; I did not edit it.
- Node 22 and pnpm workspaces. No extra monorepo tool.
- Every table has `store_id`; every query and socket subscription is filtered on the server.
- All state changes go through the API. Clients never write shared state. Each change writes an event in the same transaction under the store's counter lock.
- Payments only through `PaymentProvider`. The mock stores no card numbers.
- Tokens are never in URLs and never logged.
- Logs contain no phone numbers, PINs or tokens.
- Use `packages/shared` for the API contract and sync message types.

## Open questions

1. **Host (owner).** Render (recommended) or Fly.io for the later deploy? It costs money and needs an account, so ADR 0002 stays Proposed until the owner answers. Blocks only the deploy, not Build.
2. **API folder name (owner or Chief of Staff).** I used `apps/api`, which follows the `apps/` rule. Confirm, or name another.
3. **Unnamed libraries (owner).** Approve or replace:
   - Vitest for unit tests (recommended; Vite-native).
   - A PWA plugin for the manifest and service worker (recommended: `vite-plugin-pwa`).
   - A validation library for the shared API contract (recommended: zod).
   - PIN hashing via Node's built-in `crypto.scrypt`, to avoid native dependencies (recommended). To be settled in a staff-auth ADR.
   - PostgreSQL 17 (recommended) or 18.
4. **iPad full screen (UX and Build).** Safari on iPadOS may not offer the browser Fullscreen API the way Android Chrome does. Does the tablet need a home-screen install to run without browser chrome? Test on a real iPad before fixing the approach.
5. **Phone testing over HTTPS (Build and owner).** iOS PWA install needs HTTPS on a real phone. Choose a tunnel or a local certificate for device testing.
6. **Backup retention vs 90-day rule (owner and Requirements).** Host backups keep data after an order is purged. How long may backups keep personal data?
7. **Requirements (Requirements agent).** Needed as NFR IDs: 2-second change propagation, 5-second resync, 90-day retention, tablet phone masking. Also: does the stored mobile number need column-level encryption? And the event-log retention window (recommended at least one day, then pruned).
8. **Offline phone behaviour (UX or Requirements).** The architecture assumes the phone needs no offline ordering (recommended). Confirm.
9. **Staff-auth ADR (Architect, after Requirements).** Token storage on the phone and tablet, PIN lockout details and session lifetime. Not decided here.
10. **Device-level sync testing (Test Author).** The 5-second resync after Wi-Fi loss and background-tab resume must be tested on real devices, not only in Playwright.

## Files written

- `docs/adr/0001-phase-1-tech-stack.md`
- `docs/adr/0002-phase-1-hosting.md`
- `docs/adr/0003-real-time-sync-protocol.md`
- `docs/adr/README.md` (updated)
- `docs/architecture/README.md`
- `docs/architecture/system-overview.md`
- `docs/architecture/real-time-sync.md`
- `docs/architecture/data-model.md`
- `docs/architecture/deploy-checklist.md`
- `docs/reviews/design/01-architect-adr-0001.md` (this report)
- `docs/reviews/design/progress/01-architect.md`

No production code, no config, no `layout.json`, no `package.json`, no `docs/design-system/` edits, no deletions.

## Next steps

1. Code Reviewer reviews ADR 0001, 0002 and 0003 before Build depends on them.
2. Owner answers questions 1 to 3 (blocking for the ADRs to become Accepted).
3. Requirements writes the requirement IDs and links them into the ADRs.

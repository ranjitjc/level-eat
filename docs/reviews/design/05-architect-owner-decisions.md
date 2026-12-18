# Architect report: owner decisions applied to ADRs 0001 to 0003

Date: 2026-12-17 · Branch: phase-1/kickoff · Author: Architect agent · Responds to `docs/reviews/design/03-architect-fixes.md` (pending items) and `docs/reviews/design/02-code-reviewer-adrs.md`

## 1. Status

- ADR 0001 (Phase 1 tech stack): **Proposed**, revised 2026-12-17.
- ADR 0002 (Phase 1 hosting): **Proposed**, revised 2026-12-17. Host still pending.
- ADR 0003 (Real-time sync protocol): **Proposed**, revised 2026-12-17.
- No ADR is Accepted. The Architect did not approve any ADR. The Code Reviewer re-reviews all three before Build starts.
- Only `docs/adr/`, `docs/architecture/` and `docs/reviews/design/` were edited. `layout.json`, `docs/design-system/` and production code were not touched.

## 2. Owner decisions applied

| # | Decision (owner, final) | Where applied | Section changed |
| --- | --- | --- | --- |
| 1 | Event log kept 90 days; maximum 90 days, pruned after 90 days; same as orders. "Pending owner decision" mark removed. | `docs/adr/0003-real-time-sync-protocol.md` | Consequences ("The event log is kept for 90 days..."); Security and privacy, "Personal data in events" (owner decision bullet); Revisit line (now "kept longer than 90 days") |
| 1 | Same | `docs/architecture/real-time-sync.md` | Open points (retention now stated, pending mark removed) |
| 1 | Same | `docs/architecture/data-model.md` | Tables, Sync row (`store_events`); Personal data (new bullet on `store_events` following the 90-day rule) |
| 1 | Same | `docs/adr/0001-phase-1-tech-stack.md` | Security and privacy, "Retention" (points to ADR 0003 owner decision; pending text removed) |
| 2 | PostgreSQL 17, decided by the owner. "Pending" mark removed. | `docs/adr/0001-phase-1-tech-stack.md` | Decision table, Storage row ("PostgreSQL 17 (decided by the owner)") |
| 2 | Same | `docs/adr/0002-phase-1-hosting.md` | Context, bullet on PostgreSQL ("PostgreSQL 17 (version decided by the owner, ADR 0001)") |
| 2 | Same | `docs/architecture/system-overview.md` | "The parts" table, Database row |
| 3 | zod for the shared contract and sync messages, approved. "Pending" mark removed. | `docs/adr/0001-phase-1-tech-stack.md` | Decision table, Shared code row (zod, Owner approved); Supporting choices, "Validation with zod (Owner approved)"; Harder: nothing else needed |
| 3 | Same | `docs/adr/0003-real-time-sync-protocol.md` | Decision 9, new bullet "Message schemas (owner approved, zod)": every client message is checked against a zod schema from `packages/shared`; a failing message closes the socket. Security and privacy, "Input validation (owner approved, zod)" |
| 4 | Vitest, PWA plugin, zod, scrypt for PIN hashing, `pg`, `@fastify/websocket` approved; each marked "Owner approved" in the decision table. Pending marks removed. | `docs/adr/0001-phase-1-tech-stack.md` | Decision table: `@fastify/websocket` (API row), `pg` (Storage row), scrypt (Staff sign-in row), Vitest (new "Unit tests" row), PWA plugin (Customer phone app row), zod (Shared code row). Supporting choices: `@fastify/websocket`, Vitest, scrypt added, PWA plugin added. Risks, "Library approvals" (replaces "Unnamed libraries") |
| 5 | Phone testing: time-limited tunnel with access control, not left running. Otherwise bind to `127.0.0.1`. Method and rules written. Pending mark removed. | `docs/adr/0001-phase-1-tech-stack.md` | Security and privacy: "Local bind address" (127.0.0.1 for API, apps and database) and new "Phone testing (owner approved)" bullet with the rules (time-limited, access controlled, test data only, shut down after each session, no secrets in logs). Risks, "Local phone testing" (approved method, pending mark removed) |
| 5 | Same | `docs/architecture/deploy-checklist.md` | New section "Phone test on the developer's machine (Phase 1, before go-live)", placed before "Go-live and after". The existing "Smoke test" section is for live URLs, so the local phone test had no home there. |
| 5 | Same | `docs/architecture/system-overview.md` | "Running it locally" paragraph (127.0.0.1 binding and the approved tunnel method) |
| 6 | React note: the Roast bundle needs React 18 and react-dom 18 from the consumer app. | `docs/adr/0001-phase-1-tech-stack.md` | Context, Roast bullet (bundle ships no React runtime; tokens are plain CSS). Consequences, Harder: React supplied by the app; `window.React` wiring; React 19 needs the bundle checked first. Decision table, Design system row |
| 6 | Same | `docs/architecture/system-overview.md` | New "Design-system notes" subsection after the parts table |

Also updated for consistency with the decisions (no new decisions): the status lines of ADRs 0001 to 0003 now cite this report; the ADR 0003 "Requirements" text is unchanged.

## 3. Still pending (not decided here)

- **Host (ADR 0002).** Render is the recommendation, marked **Pending owner decision**. Fly.io stays the alternative. The deploy checklist says "Host pending owner decision".
- **API folder name `apps/api` (ADR 0001).** Marked **Pending owner decision** in the Folder layout section and in the API row.
- **Requirements, finding 13** (measurement points for the 2-second and 5-second targets), **finding 15** (tax rounding), **finding 9 UX question** (status link): unchanged, as instructed.
- **Finding 20** (playbook, P1-24) and **finding 21** (staff-auth ADR, lockout duration and unlock path): unchanged, as instructed.

## 4. Open questions

1. **Owner: PWA plugin package.** The owner approved "a PWA plugin" but did not name one. Recommended answer: the Vite PWA plugin (`vite-plugin-pwa`). Why it matters: Build adds it to `apps/customer/package.json`. Owner: the user.
2. **Owner: tunnel tool for phone testing.** A hosted tunnel needs an account, and that is the owner's call. Recommended answer: the owner names one that supports access control and a time limit. Owner: the user. The ADR and checklist say "pending owner decision" for the tool name only; the method and rules are approved.
3. **Owner: tunnel time limit.** The owner approved "time-limited" without a number. Recommended answer: 2 hours maximum per session. The ADR records this as the Architect's recommendation, to be confirmed. Owner: the user.
4. **Design Systems: how the Roast bundle gets React.** The bundle reads `window.React` on load (per the brand check). Recommended answer: `packages/design-system` sets `window.React` and `window.ReactDOM` from the app's React 18 copy before loading the bundle, or Design Systems adapts the loader. Owner: Design Systems (`docs/design-system/`), with Build for the wiring.
5. **Requirements: retention wording.** The owner's maximum and minimum are both written as 90 days (pruned after 90 days). Recommended answer: Requirements confirms that "pruned after 90 days" is the exact rule, with 90 days as the ceiling, so the NFR has one number. Owner: Requirements.

## 5. Notes for the Code Reviewer

- Retention reading: "maximum 90 days" and "pruned after 90 days" are written as one rule (90 days, then pruned). If the owner meant a shorter minimum, this needs a change before Accept.
- The `zod` choice in Decision 9 of ADR 0003 is a new rule text (a message that fails validation closes the socket). It follows the owner's approval and the reviewer's finding 8 fix.
- The scrypt approval is recorded in the table. Its parameters are for the staff-auth ADR, not this one.

## 6. What Build must do differently

- Use zod schemas from `packages/shared` for every API request body and every sync message. Close a socket on a failed sync message.
- Use `pg` and `@fastify/websocket` as named, with Vitest for unit tests.
- Store the event log for 90 days, then prune. Purge `store_events` with the order.
- Run PostgreSQL 17 in Docker Compose.
- Bind the API, dev servers and database to `127.0.0.1`. Use the tunnel only as the deploy checklist describes.
- Make React 18 and react-dom 18 available to the Roast bundle, once Design Systems confirms how.

## 7. Next step

The Code Reviewer re-reviews ADRs 0001 to 0003 (and this decision report). Build does not start on the sync code until they are Accepted. The Chief of Staff gets the answers to open questions 1 to 4 from the user.

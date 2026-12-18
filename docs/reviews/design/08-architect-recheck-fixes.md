# Architect: fixes from the re-check of ADRs 0001 to 0003

Date: 2026-12-17. Answers `07-code-reviewer-recheck.md`. All three ADRs stay **Proposed**.

## Findings

| # | What changed | File, section |
| --- | --- | --- |
| R1 | Heads name only live subscriptions; a subscription goes live when its baseline and buffered events are queued; the client uses a head only after the baseline. Worked example and Build test added. | ADR 0003, Decisions 5 and 7; `real-time-sync.md`, Flow |
| R2 | One purge rule: delete order rows at 90 days and clear (not delete) their event payloads; trim the log only from the oldest end. Catalog rows are trimmed only. `purged` replay marker and purge test. | ADR 0003, Decision 13; ADR 0001, Retention; `data-model.md`; `real-time-sync.md`, Purge; `deploy-checklist.md`, Database |
| R3 | Partial unique indexes for catalog and order rows; unique (`store_id`, `seq`) covers the store stream; duplicate-insert test. Not run on PostgreSQL (no code yet). | `data-model.md`, `store_events` constraints |
| R4 | Token in `localStorage`; removal, 90-day expiry, lost-token behaviour (wording is UX's), reload test. | ADR 0003, Decision 12 and Security; `real-time-sync.md` |
| R5 | Every business table lists `store_id` (`stores.id` is the store ID); store-scoped foreign keys. No global-table exceptions. | `data-model.md`, Rules and Tables |
| R6 | One redaction list: no bodies or socket payloads; `pin`, `mobile_number`, tokens; no values from errors. Build test. | ADR 0001, "Log redaction"; ADR 0003, Security; `deploy-checklist.md`, Configuration |
| R7 | Gate: no staff sign-in or `store` subscription code (nor any staff-token check) until the staff-auth ADR is Accepted. Note 8B listed as its input. | ADR 0003, Decision 14; ADR 0001, Staff sign-in row |
| R8 | Both references now name report 01 and the item number. | ADR 0001, Risks; ADR 0002, Security |
| R9 | `vite-plugin-pwa` recorded as owner approved. | ADR 0001, Decision table, Supporting choices, Risks |
| R10 | Access session length is an open check, with a manual stop as fallback. | ADR 0001, Phone testing; `deploy-checklist.md`, phone test |
| R11 | Not the Architect's; not touched. | `.claude/hooks/layout.json` |
| R12 | The sync helper in `packages/shared` is owned and unit-tested by backend-build; frontend-build tests its own wiring; `e2e/` covers both. No layout change. | ADR 0003, Consequences |
| 8A | Accepted only once reviewed and requirement IDs are linked. Status lines say so. | `docs/adr/README.md`; ADRs 0001 to 0003, Status |
| 8C | Lookup by stored hash; no raw-token comparison. | ADR 0003, Security; `data-model.md`, `orders` |

Owner approvals recorded as decided: `vite-plugin-pwa`; Cloudflare Tunnel with Cloudflare Access (needs a Cloudflare account and domain) in ADR 0001, `deploy-checklist.md` and `system-overview.md`. The 2-hour limit was already recorded.

## Also changed (outside the findings, please re-check)

- Order messages and heads are keyed by `order_id`, so a phone can follow more than one order (ADR 0003, Decisions 6 and 7).
- A further `hello` adds a subscription on an open socket; an unknown order token gets `unavailable` (Decisions 5 and 9).
- The phone's 3-second liveness rule counts messages, not pongs, which browser code cannot see (Decision 9).
- Phone numbers are masked when sent, so a replay after pickup is masked (ADR 0003, Risks).

## What Build must do differently

Follow Decisions 12 to 14 of ADR 0003, the `store_events` indexes and `store_id` columns in `data-model.md`, and the redaction list in ADR 0001.

## Requirement IDs

None exist yet (`docs/requirements/` holds only its README). Under note 8A this means no ADR can become Accepted, and so the staff-auth gate and Build cannot clear, until Requirements writes them.

## Open questions (none blocks these fixes)

1. **Lost place-order response** (owner: Architect, UX for wording). If the network drops after the order commits, the phone never gets the token, and a retry places a second order. Recommended: the phone sends a random request key with place-order, and a repeat returns the same order with a fresh token. It needs its own decision before checkout is built.
2. **Cancelled orders** (owner: UX). The phone keeps a cancelled order's token for up to 90 days so a reload still shows the cancellation. Recommended: keep it so unless UX wants it removed sooner.

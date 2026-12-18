# Brief 29: architect, Architect gate 1 updates

Goal: Phase 1 requirements were approved by the owner at gate 1 on 17 Dec 2026. Bring the ADRs in line and write the decisions Build needs, starting with the demo path (place order, crew queue, status, mark item unavailable). Demo 23 Dec 2026.

Read: docs/reviews/define/03-requirements-fixes.md (section "ADR changes needed", items 1 to 13, and the gate 1 choices, all approved), docs/requirements/phase-1-ordering/ (index, then only what you need), docs/reviews/define/01-requirements.md (which IDs each ADR serves), docs/reviews/design/07 and 09 (notes on staff sign-in and the lost place-order response).

Approval wording: only developer machines and CI are exempt from the 90-day limit; any hosted server, test ones included, must follow it.

Create:
1. ADR changes 1 to 13 applied to ADRs 0001 to 0003 and the matching docs/architecture/ sections. They are still Proposed, so edit in place. The lost place-order decision (tracker P1-26) may be its own ADR or part of 0003.
2. A new staff-auth ADR: PIN hashing parameters, staff token lifetime, storage and scope, lockout and unlock, setup code, per-store and per-device rate limits, sign-in lasts 12 hours. It gates staff sign-in and the store stream.
3. Requirement IDs linked in every ADR, and docs/adr/README.md updated. Status stays Proposed until the Code Reviewer approves.
4. Any other technical decision the demo path needs that no ADR records.
Report: docs/reviews/design/12-architect-gate1-updates.md. Progress file: docs/reviews/design/progress/12-architect.md.

Constraints: edit only docs/adr/, docs/architecture/, docs/reviews/design/. No code. Don't delete anything. New unnamed libraries or services: mark pending owner approval.

If blocked, return the question. Reply in five lines or fewer.

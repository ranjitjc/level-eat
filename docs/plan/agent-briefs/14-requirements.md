# Brief 14: requirements, Write Phase 1 requirements

Goal: the Define phase for the LEVEL eat ordering pilot (Phase 1). Turn the brief and the owner's answers into numbered, testable requirements. QA checks them next, then the owner approves them. A demo is on 23 Dec 2026 (today is 17 Dec), so keep them tight.

Read first: docs/briefs/phase-1-pilot.md, CLAUDE.md, docs/plan/phase-1-tasks.md (decisions log). For technical context only: docs/adr/0001 and 0003 and docs/reviews/design/08-architect-recheck-fixes.md.

Owner's answers:
- Two apps: customer phone app (PWA, iOS Safari and Android Chrome) and crew counter tablet (landscape iPad or Android tablet). Oat and Espresso themes, PNG wordmark for now (brand: docs/briefs/brand/roast/).
- Menu: build-your-own, bread-based (the owner said to use Panera Bread's menu as a starting point, then asked for menu item and ingredient tables filled with sample data for now).
- Guest checkout with first name and mobile number. No accounts.
- Pickup as soon as possible only. Store hours are configurable and there is a maintained holiday table. NYC sales tax 8.875%. No tips.
- Order statuses: Received, In progress, Ready, Picked up. Crew can cancel with a reason. The customer can't cancel after placing.
- Crew can mark items or single options (such as no guac) unavailable and turn them back on. A cart with an unavailable item is flagged before checkout.
- Mock card payment: one test card always succeeds, one always declines, behind a PaymentProvider interface. No Apple Pay or Google Pay.
- Order status is shown live on screen only. No SMS or push.
- Staff sign in on the tablet with a staff account and PIN; each staff member is assigned to a store. 4-digit PIN, locked after 5 wrong tries, one seeded manager account that sets its own PIN on first run.
- Targets: a change shows on the other app within 2 seconds; apps resync within 5 seconds of reconnecting; WCAG 2.2 AA; English and USD only; orders kept 90 days; phone numbers masked on the tablet after pickup.
- Phase 1 runs on the developer's machine and in CI. Every record has a store ID.
- Out of scope: real payments, POS, delivery apps.

Cover these open points from the architecture reviews:
- Define the start and end points and device state for the 2-second and 5-second targets.
- Set the tax rounding rule.
- A lost reply to placing an order must not lose the order or create a duplicate on retry.
- The phone keeps its order token; say what the customer can expect after a reload or cleared storage (wording belongs to UX).
- Backup retention against the 90-day rule.
- A staff PIN lockout needs an unlock path.
Where the answer is a product choice the owner hasn't made, give your recommended default, mark it clearly as needing the owner's approval, and list it as a question.

Create: docs/requirements/phase-1-ordering/ with functional requirements (FR), non-functional requirements (NFR), user stories (US) with acceptance criteria, and a traceability table (index plus section files if long). Report: docs/reviews/define/01-requirements.md, listing the open questions and which requirement IDs each of ADR 0001, 0002 and 0003 serves (the Architect will link them). Progress file: docs/reviews/define/progress/01-requirements.md.

Done means: every owner answer above is covered by at least one testable requirement; each story has acceptance criteria; traceability is complete; open choices are marked.

Constraints: write only under docs/requirements/ and docs/reviews/define/. No flows or copy (UX), no architecture choices, no code. Do not delete anything.

Questions: if anything blocks you, stop and return your questions instead of guessing.

Reply in five lines or fewer.

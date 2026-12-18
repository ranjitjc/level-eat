# Phase 1 task tracker: LEVEL eat ordering pilot

- **Phase:** 1 (one-store pilot, payment mocked)
- **Date:** 17 Dec 2026
- **Release target:** v0.1.0
- **Demo:** 23 Dec 2026 (a demo, not the release go/no-go)
- **Owner:** Chief of Staff. Updated when a task changes status.

## Tasks

| ID | Task | Owner (agent role) | Status | Depends on | Report or output |
| --- | --- | --- | --- | --- | --- |
| P1-01 | Stack decided, ADR 0001 (stack), ADR 0002 (hosting), ADR 0003 (real-time sync), architecture overview and deploy checklist | architect | Done | none | docs/reviews/design/01-architect-adr-0001.md, docs/reviews/design/03, 05, 06 |
| P1-02 | Review ADRs 0001 to 0003 and the architecture overview | code-reviewer | Done | P1-01 | docs/reviews/design/02-code-reviewer-adrs.md, docs/reviews/design/07-code-reviewer-recheck.md, docs/reviews/design/09-code-reviewer-third-check.md, docs/reviews/design/11-code-reviewer-final.md |
| P1-03 | Owner decisions: host (Render recommended, or Fly.io), confirm apps/api folder, approve libraries (Vitest, PWA plugin, zod, scrypt for PIN hashing), PostgreSQL 17 vs 18 | user | Done (Render; apps/api; vite-plugin-pwa, zod, Vitest, scrypt, pg, @fastify/websocket; PostgreSQL 17; 90-day event log; Cloudflare Tunnel with Access, 2-hour limit) | P1-01 | none |
| P1-04 | Save .claude/hooks/layout.json with the frontend and backend folders | user (saved by an agent on the user's instruction) | Done | P1-03 | none |
| P1-05 | Write FRs, NFRs and user stories, with the sync targets (2 s, 5 s), 90-day retention, phone masking, and the backup-retention question | requirements | Done | P1-02, P1-03 | docs/requirements/ |
| P1-06 | Check requirements | qa | Done | P1-05 | docs/qa/phase-1-ordering/reviews/2026-12-17-requirements.md |
| P1-07 | Approval gate 1: requirements | user | Done | P1-06 | none |
| P1-08 | UX flows, state inventories and copy decks | ux | Done (demo path only; other screens are a second round) | P1-07 | docs/ux/; docs/reviews/design/13-ux-demo-path.md, docs/reviews/design/19-ux-fixes.md, docs/reviews/design/20-ux-design-qa-fixes.md |
| P1-09 | Design system foundations and components for the Roast tokens | design-systems | Done (demo path only; other screens are a second round) | P1-07 | docs/design-system/; 0.1.1 (docs/reviews/design/14-design-systems.md, docs/reviews/design/22-design-systems-qa-fixes.md) |
| P1-10 | Feature ADRs for requirements not covered by ADR 0001 to 0003, including the staff-auth ADR | architect | Done (demo path only; other screens are a second round) | P1-07 | docs/adr/ (0001 to 0007, all Accepted; docs/reviews/design/12-architect-gate1-updates.md, docs/reviews/design/16-architect-review-fixes.md). 0008 and 0009 (from backend review) approved, still marked Proposed |
| P1-11 | Review feature ADRs | code-reviewer | Done (demo path only; other screens are a second round) | P1-10 | ADRs 0001 to 0007 approved: docs/reviews/design/15-code-reviewer-adrs-gate1.md, docs/reviews/design/18-code-reviewer-recheck.md |
| P1-12 | HTML screen designs for both apps | ui | Done (demo path only; other screens are a second round) | P1-08, P1-09 | docs/ui/; docs/reviews/design/17-ui-demo-path.md, docs/reviews/design/21-ui-qa-fixes.md |
| P1-13 | Check UX, design system and UI | qa | Done (demo path only; other screens are a second round) | P1-08, P1-09, P1-12 | docs/qa/phase-1-ordering/reviews/2026-12-17-demo-path-designs.md, docs/qa/phase-1-ordering/reviews/2026-12-18-demo-path-designs-recheck.md (pass with fixes, 4 minor) |
| P1-14 | Approval gate 2: designs and architecture | user | Done (demo path only; other screens are a second round) | P1-11, P1-13 | Approved 18 Dec 2026 (see the decisions log) |
| P1-15 | Backend Build: API, shared package, database and Docker, workspace rename to level-eat, CI | backend-build | Built and reviewed: APPROVED (B1 closed, API tests 93/93); uncommitted | P1-04, P1-14, staff-auth ADR Accepted before any staff sign-in or store subscription code, P1-26 done before checkout is built | docs/build/phase-1-ordering.md; docs/reviews/develop/05, 06 |
| P1-16 | Frontend Build: design system in code, both apps, PWA | frontend-build | Built (7bbefcd); review fixes in c2b8825; jsdom in 13145dc; review APPROVED (briefs 71, 75, 84); QA fixes: all 10 in cfd88c1 (brief 94) | P1-15 | docs/build/phase-1-ordering-frontend.md |
| P1-17 | End-to-end acceptance tests, side by side with P1-16 | test-author | Test faults fixed; 34/34 passed twice (briefs 70, 78); flaky phone test fixed in de1bad9 | P1-14 (runs alongside P1-16) | e2e/; docs/reviews/develop/02-test-author.md; e2e/runs/2026-12-18_0835_6ee6cd0/ |
| P1-18 | Code review of backend and frontend changes | code-reviewer | Done: backend APPROVED; frontend and test review CHANGES NEEDED (brief 71), fixed, re-check APPROVED (brief 84); QA-fix re-check APPROVED with 4 minors (brief 97) | P1-16, P1-17 | docs/reviews/develop/03, 06, 07-code-reviewer-b1.md; 09-code-reviewer-frontend.md; 10-code-reviewer-frontend-recheck.md; 11-code-reviewer-qa-fixes.md |
| P1-19 | QA of the built product | qa | Final PASS (brief 102, after PASS WITH FIXES in brief 89; fixes in cfd88c1) | P1-18 | docs/qa/phase-1-ordering/ |
| P1-20 | Changelog, release notes and version bumps to v0.1.0 | release | Prepared (brief 107); NO-GO fixed (brief 113) | P1-19 | docs/releases/ |
| P1-21 | Release gate: GO or NO-GO | release-reviewer | GO (brief 114; NO-GO first in brief 112) | P1-20 | docs/reviews/release/03-release-reviewer-recheck-0.1.0.md |
| P1-22 | Approval gate 3: release go/no-go, then user tags and merges | user | Go given by the Release Reviewer; the owner merges the release PR after green CI, then tags v0.1.0 on that merge commit (following docs/releases/0.1.0.md), then merges PR #2 | P1-21 | none |
| P1-23 | Open the phase PR from phase-1/kickoff to main | housekeeping | PR #1 merged at 6ee6cd0 (2026-12-18T13:23:38Z); PR #2 (dashboard, commit dae6fd2) open | P1-22 | https://github.com/ranjitjc/level-eat/pull/1 |
| P1-24 | Phase playbook, docs/architecture/playbook.md | architect | Not started | P1-22 | docs/architecture/playbook.md |
| P1-25 | Demo for 23 Dec 2026 | user | Not started | none | none |
| P1-26 | Decide how a lost place-order response is handled (request key, no duplicate order) | architect (UX wording, requirements) | Done | P1-05 | docs/adr/0005-place-order-attempts.md |

## Approval gates

- **Gate 1, after requirements (P1-07):** user approves the requirements once QA passes them.
- **Gate 2, after designs and architecture (P1-14):** user approves the designs and the feature ADRs once QA and the Code Reviewer pass them.
- **Gate 3, release go/no-go (P1-22):** user decides on the Release Reviewer's verdict, then tags and merges.

## Open questions

- Release go/no-go date for v0.1.0: user to confirm.
- Backup retention: closed, 7-day backups (see the decisions log).
- Cloudflare account and domain needed before the first real-phone test.
- Crew sign-in: closed, typed name (see the decisions log).
- Render Cron Job for the purge: closed, approved (from about $1/month).
- The two @fontsource-variable packages for self-hosted fonts: closed, approved.
- Approve `@types/react`, `@types/react-dom` and jsdom: closed, approved by the owner on 18 Dec 2026 (owner-messages.md, message 24).
- May backend Build start before gate 2: closed, gate 2 approved and backend Build started.
- Agent-dashboard work (`scripts/agent-dashboard*`, `docs/guides/agent-dashboard.md`): closed, the owner says it is theirs and it goes in PR #2, not PR #1 (owner-messages.md, message 25).
- Stray `.playwright-mcp/` folder breaks Prettier locally: open for the owner; removal needs their OK.

## Decisions log

| Date | Decision | Who decided |
| --- | --- | --- |
| 17 Dec 2026 | Stack answers (React 18, TypeScript, Vite, Fastify, PostgreSQL via Drizzle, WebSockets) recorded as ADR 0001 | User, through Chief of Staff |
| 17 Dec 2026 | ADR 0001 goes first, then requirements, then the other ADRs, UX and UI | Chief of Staff, taking the user's default |
| 17 Dec 2026 | 23 Dec 2026 is a demo, not the release go/no-go | User |
| 17 Dec 2026 | Store hours and holidays are configurable through a holiday table; the menu and ingredients are stored in tables with sample data | User |
| 17 Dec 2026 | Staff PIN is 4 digits, locked after 5 wrong tries, one seeded manager account | User, taking the default |
| 17 Dec 2026 | Host is Render | User |
| 17 Dec 2026 | The API lives in apps/api | User |
| 17 Dec 2026 | Libraries approved: vite-plugin-pwa, zod, Vitest, scrypt, pg, @fastify/websocket | User |
| 17 Dec 2026 | PostgreSQL 17 | User |
| 17 Dec 2026 | The event log is kept for 90 days (superseded: live data is purged at 83 days with 7-day backups, see below) | User |
| 17 Dec 2026 | Cloudflare Tunnel with Access, with a 2-hour limit | User |
| 17 Dec 2026 | Root config files in .claude/hooks/layout.json are given to backend | User |
| 17 Dec 2026 | Two web apps: phone PWA (iOS Safari, Android Chrome) and landscape tablet (iPad or Android); Oat and Espresso themes; PNG wordmark for now | User |
| 17 Dec 2026 | Menu starts from Panera Bread's menu as a model; menu item and ingredient tables with sample data for now | User |
| 17 Dec 2026 | Guest checkout with first name and mobile number; no accounts | User |
| 17 Dec 2026 | Pickup ASAP only; fixed store hours, later: configurable with a maintained holiday table; NYC sales tax 8.875%; no tips | User |
| 17 Dec 2026 | Statuses Received, In progress, Ready, Picked up; crew can cancel with a reason; customer can't cancel after placing | User |
| 17 Dec 2026 | Crew can mark items or single options unavailable and back; cart flagged before checkout | User |
| 17 Dec 2026 | Mock card: one always succeeds, one always declines, behind PaymentProvider; no Apple Pay or Google Pay | User |
| 17 Dec 2026 | Order status on screen only; no SMS or push | User |
| 17 Dec 2026 | Staff accounts with PIN, each assigned to a store | User |
| 17 Dec 2026 | Targets: seen on the other app within 2 s; resync within 5 s; WCAG 2.2 AA; English and USD; orders kept 90 days; phone masked on tablet after pickup | User |
| 17 Dec 2026 | Phase 1 runs locally and in CI; user deploys | User |
| 17 Dec 2026 | Approvals at requirements, designs/architecture, release; a commit per task; one PR per phase; at most two agents at once; release v0.1.0; Architect keeps playbook.md; root package renamed level-eat | User |
| 17 Dec 2026 | 90 days is the absolute limit for any copy of order data, backups included; live data purged at 83 days with 7-day backups | User |
| 17 Dec 2026 | Store hours and holidays changed by documented command; no screen in Phase 1 | User |
| 17 Dec 2026 | Order statuses forward only, no undo; confirm step before Picked up and Cancel | User |
| 17 Dec 2026 | Demo priority: place order, crew queue, status tracking, mark item unavailable, built first | User |
| 17 Dec 2026 | Gate 1: Phase 1 requirements approved, including the 18 proposed choices in docs/reviews/define/03-requirements-fixes.md. Corrections: only developer machines and CI are exempt from the 90-day limit; there is also a decline test card and past-expiry cards are refused; sample data includes crew accounts. | User |
| 18 Dec 2026 | Gate 2: demo-path designs and architecture approved, including typed sign-in name, one primary button per tablet order card, themes follow the device, the two @fontsource-variable packages, the Render Cron Job (from about $1/month), and turning off password saving in the store tablet's browser. Backend build starts. | User |
| 18 Dec 2026 | Phase PR opened before the backend build (PR #1), ahead of the release gate | User |
| 18 Dec 2026 | From Phase 2, three PRs per project phase, one per approval point: (1) requirements, (2) designs and architecture, (3) code, tests, review, QA and release. Each is merged by the owner when they approve that point. Phase 1 keeps the single PR #1, unmerged until the phase is done. | User |

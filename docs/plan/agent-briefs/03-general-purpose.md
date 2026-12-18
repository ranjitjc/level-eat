# Brief 03: general-purpose, Create task tracker

Goal: create a task tracker in the repo that records every agent task for Phase 1 of the LEVEL eat ordering pilot, so the team can see status, owners and dependencies in one place. The Chief of Staff keeps it current; agents don't edit it.

Repo: /Users/ranjit/dev/git/level-eat, branch phase-1/kickoff. Read CLAUDE.md and README.md "The life cycle" first so the phases and approval gates are right.

Create: docs/plan/phase-1-tasks.md (create docs/plan/ if needed). Do not create or edit any other file. Do not delete anything.

Structure:
1. A short header: phase, date (17 Dec 2026), the release target v0.1.0, the 23 Dec 2026 demo date, and "Owner: Chief of Staff. Updated when a task changes status."
2. A table of tasks with these columns: ID, Task, Owner (agent role), Status, Depends on, Report or output. Use ID numbers P1-01 onward.
3. An approval gates section listing the three user approvals: after requirements, after designs and architecture, and at the release go/no-go (the user tags and merges).
4. An open questions section for the user.
5. A decisions log: date, decision, who decided.

Fill the table with these rows, in this order and with these statuses:
- P1-01 | Stack decided, ADR 0001 (stack), ADR 0002 (hosting), ADR 0003 (real-time sync), architecture overview and deploy checklist | architect | Done, awaiting review | none | docs/reviews/design/01-architect-adr-0001.md
- P1-02 | Review ADRs 0001 to 0003 and the architecture overview | code-reviewer | In progress | P1-01 | docs/reviews/design/02-code-reviewer-adrs.md
- P1-03 | Owner decisions: host (Render recommended, or Fly.io), confirm apps/api folder, approve libraries (Vitest, PWA plugin, zod, scrypt for PIN hashing), PostgreSQL 17 vs 18 | user | Waiting on user | P1-01 | none
- P1-04 | Save .claude/hooks/layout.json with the frontend and backend folders | user | Waiting on user | P1-03 | none
- P1-05 | Write FRs, NFRs and user stories, with the sync targets (2 s, 5 s), 90-day retention, phone masking, and the backup-retention question | requirements | Not started | P1-02, P1-03 | docs/requirements/
- P1-06 | Check requirements | qa | Not started | P1-05 | docs/qa/
- P1-07 | Approval gate 1: requirements | user | Not started | P1-06 | none
- P1-08 | UX flows, state inventories and copy decks | ux | Not started | P1-07 | docs/ux/
- P1-09 | Design system foundations and components for the Roast tokens | design-systems | Not started | P1-07 | docs/design-system/
- P1-10 | Feature ADRs for requirements not covered by ADR 0001 to 0003 | architect | Not started | P1-07 | docs/adr/
- P1-11 | Review feature ADRs | code-reviewer | Not started | P1-10 | docs/reviews/design/
- P1-12 | HTML screen designs for both apps | ui | Not started | P1-08, P1-09 | docs/ui/
- P1-13 | Check UX, design system and UI | qa | Not started | P1-08, P1-09, P1-12 | docs/qa/
- P1-14 | Approval gate 2: designs and architecture | user | Not started | P1-11, P1-13 | none
- P1-15 | Backend Build: API, shared package, database and Docker, workspace rename to level-eat, CI | backend-build | Not started | P1-04, P1-14 | docs/build/
- P1-16 | Frontend Build: design system in code, both apps, PWA | frontend-build | Not started | P1-15 | docs/build/
- P1-17 | End-to-end acceptance tests, side by side with P1-16 | test-author | Not started | P1-14 (runs alongside P1-16) | e2e/
- P1-18 | Code review of backend and frontend changes | code-reviewer | Not started | P1-16, P1-17 | docs/reviews/develop/
- P1-19 | QA of the built product | qa | Not started | P1-18 | docs/qa/
- P1-20 | Changelog, release notes and version bumps to v0.1.0 | release | Not started | P1-19 | docs/releases/
- P1-21 | Release gate: GO or NO-GO | release-reviewer | Not started | P1-20 | docs/releases/
- P1-22 | Approval gate 3: release go/no-go, then user tags and merges | user | Not started | P1-21 | none
- P1-23 | Open the phase PR from phase-1/kickoff to main | housekeeping | Not started | P1-22 | none
- P1-24 | Phase playbook, docs/architecture/playbook.md | architect | Not started | P1-22 | docs/architecture/playbook.md
- P1-25 | Demo for 23 Dec 2026 | user | Not started | none | none

Open questions section: the release go/no-go date for v0.1.0 (user to confirm), the Panera menu item list and prices (user to provide, or sample data for now), and the backup-retention question for the requirements agent.

Decisions log, with the entries already made:
- 17 Dec 2026: stack answers from the user (React 18, TypeScript, Vite, Fastify, PostgreSQL via Drizzle, WebSockets) recorded as ADR 0001 (user, through Chief of Staff)
- 17 Dec 2026: ADR 0001 goes first, then requirements, then the other ADRs, UX and UI (Chief of Staff, taking the user's default)
- 17 Dec 2026: 23 Dec 2026 is a demo, not the release go/no-go (user)
- 17 Dec 2026: store hours and holidays are configurable through a holiday table; the menu and ingredients are stored in tables with sample data (user)
- 17 Dec 2026: staff PIN is 4 digits, locked after 5 wrong tries, one seeded manager account (user, taking the default)

Done means: the file exists; every row above appears with its ID, owner, status, dependencies and output path; the approval gates and decisions log are present; the file has no content beyond what is listed here.

Constraints:
- Do not change any other file. Do not delete anything.
- Keep the file short. Use plain tables and bullets.

Questions: if anything is unclear, stop and return your questions instead of guessing.

Reply to me in five lines or fewer: the file path and the count of rows written.

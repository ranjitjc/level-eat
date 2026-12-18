# Code Reviewer re-check: Phase 1 architecture decisions (ADRs 0001 to 0003)

Date: 2026-12-17 · Branch: phase-1/kickoff · Reviewer: Code Reviewer agent (second pass; first pass in `02-code-reviewer-adrs.md`)

## 1. Verdict

**CHANGES NEEDED.** The Architect fixed or recorded all 21 findings from report 02, and the owner decisions are recorded as decided. Build cannot yet rely on the sync rules, the data model and the security rules, because eight Major issues remain: a head message can trigger a false gap during subscribe (R1); purging a store's rows breaks replay contiguity (R2); the catalog uniqueness rule does not hold in PostgreSQL (R3); the phone has no defined place to keep its order token (R4); the `store_id` rule is broken in the table sketch (R5); the log redaction list misses PINs and phone numbers (R6); the staff token rules are unwritten and gate the `store` stream (R7); and layout.json leaves root config files without an owner (R11).

## 2. What was reviewed

- Previous review: `docs/reviews/design/02-code-reviewer-adrs.md` (findings 1 to 21).
- Architect reports: `03-architect-fixes.md`, `05-architect-owner-decisions.md`, `06-architect-host-and-folders.md`.
- Brand check: `docs/reviews/design/04-roast-brand-check.md`, read as a report (the brand files were not re-read).
- ADRs: `docs/adr/0001-phase-1-tech-stack.md`, `0002-phase-1-hosting.md`, `0003-real-time-sync-protocol.md`, and `docs/adr/README.md`.
- Architecture: `docs/architecture/README.md`, `system-overview.md`, `real-time-sync.md`, `data-model.md`, `deploy-checklist.md`.
- `.claude/hooks/layout.json`.
- Standards: `CLAUDE.md`, and the brief's items as given in the brief.

Checked against: the 21 findings; the owner decisions listed in the brief; the brief's product rules (items 4, 8, 9, 10, 11, 12, 14, 16); the security rules (input checks, logs, tokens, listeners, outbound requests); and the rule that every technical decision has an ADR.

Nothing was rerun. Bash was blocked for this role, so there were no git reads and no checks. Section 5 says so.

## 3. Status of the 21 findings from report 02

| # | Finding (short) | Status | Evidence in the current files |
| --- | --- | --- | --- |
| 1 | Customer gap check across a store-wide seq (blocker) | **Fixed** | ADR 0003 Decisions 2, 4 and 6: three streams, a per-stream gap check, and a worked example (order A at 1 then 2 is contiguous; checked). `real-time-sync.md` lines 19 to 34. Related new issues: R1 (head during subscribe), R3 (catalog uniqueness). |
| 2 | Phone gets no menu or availability changes | **Fixed** | ADR 0003 Decisions 4 and 11: public `catalog` stream, no token, no `changed_by`; checkout re-checks availability under the store lock. `data-model.md` line 17 (`catalog_seq`). |
| 3 | No bound on a lost push | **Fixed (option a)** | ADR 0003 Decision 7: head every second under the write mutex. The restart example is corrected in Risks. New issue R1: heads are not held back until a subscription has its baseline. |
| 4 | Subscribe-then-snapshot order | **Fixed** | ADR 0003 Decision 5 steps 1 to 4 (register, read under the mutex, send the baseline, then buffered events above S; ignore events at or below the last applied number). `real-time-sync.md` Flow step 3. |
| 5 | Event-log retention contradicted | **Fixed by owner decision** | ADR 0003 Consequences line 125 and Security line 150: 90 days maximum, pruned after 90 days. Same figure in `data-model.md` line 23 and `real-time-sync.md` line 59. New issue R2: how the purge removes rows. |
| 6 | Single API instance not stated | **Fixed** | ADR 0003 Decision 10; ADR 0002 Decision (instance count 1); `deploy-checklist.md` line 17. |
| 7 | PostgreSQL 17 shown as decided | **Resolved by owner decision** | ADR 0001 decision table, Storage row: "PostgreSQL 17 (decided by the owner)". ADR 0002 Context line 15. `system-overview.md` line 14. No "18" remains in the files I read. |
| 8 | No validation mechanism for the contract and sync messages | **Resolved by owner decision** | zod approved. ADR 0001 line 32 and Supporting choices (line 44): one schema library in `packages/shared`. ADR 0003 Decision 9 (line 76): every client message is checked; a failure closes the socket. |
| 9 | Order-token transport and strength not set | **Fixed** | ADR 0001 line 98 (128 bits; `hello` or header; never in the URL; SHA-256 hash; redacted); ADR 0003 line 147; `data-model.md` line 21 (`order_token_hash`). New issue R4: where the phone keeps the token. |
| 10 | Phone-testing method and bind address | **Resolved by owner decision (tool pending)** | ADR 0001 line 100 (127.0.0.1 bind); lines 101 to 107 (approved method and rules, 2-hour limit). The tunnel tool is **Pending owner approval** (lines 90 and 107). Checklist lines 57 to 68. |
| 11 | No hello deadline and no Origin check | **Fixed** | ADR 0003 Decision 9 (Origin check, 403; 5-second hello deadline). `real-time-sync.md` Flow steps 1 and 2. |
| 12 | No pong timeout | **Fixed** | ADR 0003 Decision 9 (20-second ping; 10-second pong timeout; client closes after 3 seconds with no frame). `real-time-sync.md` Flow step 6. |
| 13 | Measurement points for the 2-second and 5-second targets | **Deferred to Requirements** (owner: Requirements) | ADR 0003 Requirements section (line 157). Still open. |
| 14 | Duplicate and out-of-order events | **Fixed** | ADR 0003 Decision 5 (ignore at or below the last applied number). |
| 15 | Tax and rounding not in the data model | **Partly fixed; rounding rule deferred** | `data-model.md` line 21: `tax_rate` and `tax_cents` on the order. The rounding rule is "pending Requirements". Owner: Requirements. |
| 16 | Wrong CLAUDE.md citation for deploys | **Fixed** | ADR 0002 Decision (lines 27 to 28): the deploy trigger is this ADR's decision. No CLAUDE.md citation remains. |
| 17 | Libraries not flagged as pending | **Resolved by owner approval** | ADR 0001 decision table: `pg`, `@fastify/websocket`, Vitest and zod marked owner approved; scrypt in the staff row. The PWA package is still pending (see R9 for the wording). |
| 18 | Hosting rationale | **Fixed** | ADR 0002 Decision, Latency bullet (line 29). The region check is an open check for the decision day. |
| 19 | Purge scope (payments and events) | **Fixed** | ADR 0001 line 110; `data-model.md` line 27; `deploy-checklist.md` line 36. The purge mechanics are in R2. |
| 20 | Playbook has no date | **Deferred** (owner: Architect and Chief of Staff; tracker P1-24) | `docs/architecture/README.md` line 14: "not written yet". Tracker P1-24 was not verified (section 5). |
| 21 | Staff PIN lockout has no unlock path | **Deferred** (owner: Architect, in the staff-auth ADR, not yet written) | ADR 0001 line 36 and ADR 0003 line 148 defer the rules. Build cannot rely on them yet: see R7. |

Count: 17 fixed or resolved (findings 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 17, 18, 19); 2 deferred to Requirements (13, 15, the second being partly fixed); 2 deferred to other owners (20, 21). Every finding has a status and a named owner. Finding 10 is resolved, but its tunnel tool is still pending (section 4).

## 4. Owner decisions and pending items

**Owner decisions, checked as decided (not pending):**

| Decision | Where it is recorded as decided | Result |
| --- | --- | --- |
| 90-day event log | ADR 0003 Consequences line 125, Security line 150; `real-time-sync.md` line 59; `data-model.md` line 23 | Decided. |
| PostgreSQL 17 | ADR 0001 line 33; ADR 0002 line 15; `system-overview.md` line 14 | Decided. |
| zod | ADR 0001 lines 32 and 44; ADR 0003 Decision 9 | Decided. |
| Vitest | ADR 0001 line 37 (Unit tests row) and Supporting choices | Decided. |
| scrypt for PIN hashing | ADR 0001 line 36 and Supporting choices | Decided. The parameters are for the staff-auth ADR. |
| `pg` | ADR 0001 line 33 | Decided. |
| `@fastify/websocket` | ADR 0001 lines 31 and 46 | Decided. |
| Render as host | ADR 0002 Status, Decision and Options; checklist header | Decided. The region and free-tier checks stay open, as the owner asked. |
| `apps/api` | ADR 0001 line 31 and Folder layout line 56; `layout.json` line 4 | Decided. |
| 2-hour tunnel limit | ADR 0001 line 102; checklist line 63; `system-overview.md` line 72 | Decided. |

**Pending owner approval, correctly marked as pending:**

| Item | Where it is marked | Result |
| --- | --- | --- |
| PWA plugin package (`vite-plugin-pwa`, recommended) | ADR 0001 lines 28 and 47; Risks line 91 | Pending. The category wording is inconsistent: see R9. |
| Tunnel tool (Cloudflare Tunnel with Cloudflare Access) | ADR 0001 lines 90 and 107; checklist line 62; `system-overview.md` line 72 | Pending. Nothing in the docs starts a tunnel. |

**Open checks, not decisions:** Render region and latency; Render plan names and prices; Cloudflare Access 2-hour session length (R10); backup retention against the 90-day rule (ADR 0002 Security line 69; see R8 for the dangling reference).

## 5. Research and verification that was not possible

- **Brand bundle.** I relied on report 04 for the React 18 claim and did not re-read `docs/briefs/brand/roast/`. ADR 0001 (lines 14 and 81), the design-system notes in `system-overview.md` (lines 21 to 25) and the Decision row all say React 18 and react-dom 18 must come from the app. That matches report 04.
- **Tracker P1-24.** Not opened, so finding 20's task ID is unconfirmed.
- **PostgreSQL behaviour (R3).** The NULL point comes from PostgreSQL's documented default (NULLs are distinct in a unique constraint). A person should confirm it with a two-row insert on PostgreSQL 17 in the Docker Compose setup.
- **Cloudflare free plan (R10).** The 2-hour session length was not checked against current Cloudflare terms, as report 06 says.

## 6. Findings (new, from this re-check)

Blockers first. Owners are the Architect unless stated. Each finding cites the files and lines.

| # | severity | what's wrong | where (file:line) | breaks | owner | fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| R1 | Major | **A head can reach a subscription before it has a baseline, which causes a false gap.** Decision 7 sends a head every second to each socket for each stream it subscribes to, with no exception for a subscription still in Decision 5 steps 1 to 3. A client that has not yet applied its snapshot holds nothing for that stream, so a head with a committed number above zero reads as a gap, and the client reconnects. Case: a phone registers its `order` subscription at checkout; a commit lands between the snapshot read (under the mutex) and the snapshot send; the next head says `order: 1`; the phone reconnects. The timing can repeat on each attempt. | `docs/adr/0003-real-time-sync-protocol.md` lines 41 to 47 and 67; `docs/architecture/real-time-sync.md` lines 36 to 42 | The 5-second resync target and the no-false-gap rule of Decision 6. | Architect | ADR 0003 states that heads cover only subscriptions in the live state, or that a client applies a head only after the stream's baseline is applied. Add the case above as a worked example. Build test: a head sent during the handshake does not reconnect. |
| R2 | Major | **Purging an order's rows removes events from the middle of the store stream, and that breaks replay.** Three rules collide: (a) the event log is pruned by age (90 days); (b) `store_events` rows are purged with their order (90 days after the order is created); (c) replay assumes the rows after a cursor are contiguous. Rule (b) deletes rows in the middle of the retained log. A replay that crosses the hole yields `seq` 1001 then 1003, a false gap; the client reconnects with the same cursor and meets the same hole, which is a loop. Also, an event row can outlive its order's 90-day mark (an order created on day 0 with a state change on day 2 keeps that row to day 92, after the order is purged on day 90), so "same period as order data" is not exact. Catalog events have no `order_id`, so "purged with the order" cannot apply to them. | `docs/adr/0003-real-time-sync-protocol.md` lines 125 and 150; `docs/adr/0001-phase-1-tech-stack.md` line 110; `docs/architecture/data-model.md` lines 23 and 27; `docs/architecture/deploy-checklist.md` line 36 | Decision 5 replay and Decision 6 gap rule; the 90-day personal-data rule (owner decision); the purge test in the checklist. | Architect | ADR 0003 picks one purge rule and says what replaces a purged row. Option: on purge, keep the row with its `seq` and `stream_seq` and clear its `payload` (a tombstone with no personal data), so the log stays contiguous. Or prune personal data by event age only, and remove order rows on the same schedule. State which; cover catalog rows; add a purge test that replays across a purged row without a gap. |
| R3 | Major | **The `store_events` uniqueness rule does not enforce catalog contiguity.** The rule is unique on (`store_id`, `stream`, `order_id`, `stream_seq`) "for order and catalog events". Catalog rows have `order_id` null, and in PostgreSQL a unique constraint treats NULLs as distinct, so two catalog rows with the same `stream_seq` are both accepted. The contiguity guarantee in ADR 0003 Decision 2 then rests on code alone. | `docs/architecture/data-model.md` line 23; `docs/adr/0003-real-time-sync-protocol.md` line 30 | Decision 2 (contiguous `stream_seq`) and Decision 4 (catalog cursor). A duplicate catalog number would make a phone skip or re-apply a change. | Architect (Build copies the schema) | The data model names a partial unique index for catalog rows on (`store_id`, `stream_seq`) where `stream` = `catalog`, and the same for `store` on (`store_id`, `seq`). The Build test inserts a duplicate catalog row and expects it to fail. |
| R4 | Major | **The phone's place to keep the order token is not defined.** The token is returned once in the place-order response (ADR 0001 line 98; ADR 0003 line 147). Nothing says where the phone stores it (for example browser storage), how long it is kept, what happens when storage is cleared or the PWA is reinstalled, or how a phone that restarts recovers its order. Guest checkout has no account to fall back on (brief item 8). Without a rule, an app restart or a reload leaves the phone unable to subscribe to its order. | `docs/adr/0001-phase-1-tech-stack.md` line 98; `docs/adr/0003-real-time-sync-protocol.md` lines 74 and 147; `docs/architecture/real-time-sync.md` line 15 | Brief item 8 (guest checkout, no accounts); the reconnect and resync targets; the restart edge case in the review standard. | Architect (UX owns any on-screen wording) | ADR 0003 (or ADR 0001) states the client's storage (device storage, scope and expiry), what happens when the token is lost (the phone cannot see the order; UX wording), and that the token is removed when the order is Picked up or purged. Build test: a reload resubscribes to the order. |
| R5 | Major | **The `store_id` rule is broken in the table sketch.** ADR 0001 line 33 and `data-model.md` line 7 say every business table has a non-null `store_id`. The sketch gives it on `stores`, `staff`, `availability`, `orders` and `store_events`, but not on `payments`, `order_items`, `order_item_options`, `item_options`, `menu_categories`, `menu_items`, `ingredients`, `menu_item_ingredients`, `store_hours`, `store_holidays` or `staff_sessions`. The owner's answer 4 is "every record has a store ID". `payments` (data-model line 22) is the clearest gap: its row has no store at all. | `docs/architecture/data-model.md` lines 17 to 22; `docs/adr/0001-phase-1-tech-stack.md` line 33 | Brief item 4 (owner answer 4); ADR 0001 line 33; the server-side scoping rule (ADR 0001 line 113). | Architect | Every business table in the sketch lists `store_id` (not null, foreign key to `stores`). Any table deliberately global (for example a shared ingredient list) is named as an exception, with the reason, and the owner approves it. |
| R6 | Major | **The log redaction rule does not cover PINs or phone numbers.** ADR 0001 line 112 says logs must not contain phone numbers, PINs or tokens. ADR 0003 line 149 redacts only the `hello` body and the fields `token`, `order_token` and `authorization`. The staff sign-in body (PIN) and the place-order body (mobile number) are not covered, and a request-body logger would write both. | `docs/adr/0003-real-time-sync-protocol.md` line 149; `docs/adr/0001-phase-1-tech-stack.md` lines 109 and 112 | Security rule: secrets and personal data never reach logs. | Architect | The redaction rule names `pin`, the mobile number field, and the sign-in and order request bodies, in one list (ADR 0001), which ADR 0003 points to. The deploy checklist (line 27) points to it too. Build test: a failed PIN and a placed order write no PIN and no mobile number to the log. |
| R7 | Major | **Build depends on staff sign-in rules that are not written.** The store stream (ADR 0003 Decision 4) and the tablet sign-in use a staff token whose lifetime, storage and scope are "in the staff-auth ADR, to be written" (ADR 0003 line 148). ADR 0001 line 36 and finding 21 defer the PIN lockout. CLAUDE.md says a decision gets an ADR before code depends on it. The sync ADR can be accepted without the staff-auth ADR, but backend-build cannot write the staff sign-in or the `store` subscription until that ADR is Accepted. | `docs/adr/0003-real-time-sync-protocol.md` lines 35 and 148; `docs/adr/0001-phase-1-tech-stack.md` line 36; `docs/architecture/data-model.md` line 18 | CLAUDE.md ("Technical decisions get an ADR before code depends on them"); brief item 14 (staff PIN sign-in). | Architect (gate recorded by the Chief of Staff in the tracker) | ADR 0003 and the tracker name the staff-auth ADR as a gate: backend-build does not write the staff sign-in or the `store` subscription until that ADR is Accepted. |
| R8 | Minor | **Two references point to questions that do not exist in the ADRs.** ADR 0001 line 88 cites "open question 4" and ADR 0002 line 69 cites "open question 6". Those questions are in the Architect reports, not in the ADRs, and the ADRs have no open-question list. | `docs/adr/0001-phase-1-tech-stack.md` line 88; `docs/adr/0002-phase-1-hosting.md` line 69 | Traceability. A reader cannot find the question. | Architect | Each reference names the report and item, or the ADR gets an "Open questions" section with the numbers used. |
| R9 | Minor | **The PWA plugin is "owner approved" in the category wording but pending in the brief.** ADR 0001 line 28 and Supporting choices (line 47) say the PWA plugin category is owner approved, and report 05 (line 26) lists the PWA plugin as approved. The brief's list of pending items names the PWA plugin as pending. The package is marked pending, so nothing is added yet, but the approval wording is inconsistent. | `docs/adr/0001-phase-1-tech-stack.md` lines 28, 47 and 91; `docs/reviews/design/05-architect-owner-decisions.md` line 26 | The "decided, not pending" rule for libraries. | Architect | The customer-app row and Supporting choices say the PWA plugin is pending as a whole, until the owner names the package. Risks line 91 stays as it is. |
| R10 | Minor | **A Cloudflare Access fact is written as settled.** ADR 0001 line 107 says the Access session length "is set to match the 2-hour limit". Report 06 (section 3) says this was not verified on the free plan. | `docs/adr/0001-phase-1-tech-stack.md` line 107; `docs/architecture/deploy-checklist.md` line 63 | Accuracy of an approved method. | Architect | ADR 0001 and the checklist say "confirm on the day (open check); fall back to a manual stop if it cannot be set", as ADR 0002 does for Render. |
| R11 | Major | **Root config files have no owner in layout.json.** The owner's answer 1 gives backend "the root config files". `layout.json` lists only `package.json`, `pnpm-workspace.yaml`, `tsconfig.json` and `docker-compose.yml` under backend. Other root files that Build must create or edit (`.nvmrc`, `.env.example`, `.gitignore`, the ESLint and Prettier config, and the root Vitest config) are not listed, so backend-build cannot write them under the guard hook. | `.claude/hooks/layout.json` lines 3 and 4; owner's answer 1 (brief) | The first backend build (workspace setup, lint and test config) cannot start without writing these files. | Chief of Staff (the owner edits layout.json) | `layout.json` lists those root files under `backend`, or names a single root-config pattern that covers them. |
| R12 | Minor | **The client sync helper has no clear owner.** ADR 0003 consequences (line 126) say Build owns the client state machine in `packages/shared` helpers. `packages/shared` is backend's folder, and the state machine is used by the frontend apps. | `docs/adr/0003-real-time-sync-protocol.md` line 126; `.claude/hooks/layout.json` line 4 | Who may edit the helper, and which agent's tests cover it. | Architect | ADR 0003 names the owner of the client helper (backend with frontend tests, or a new folder), and the layout matches it. |

## 7. Not checked

- The brand bundle files (report 04 is relied on, see section 5).
- The tracker entry for P1-24 (finding 20).
- PostgreSQL NULL behaviour (R3) and the Cloudflare Access session length (R10): a person should run a two-row insert on PostgreSQL 17 and check the Cloudflare plan on the decision day.
- Render's region list, plan names and prices (ADR 0002 open checks).
- Any code, build or test: none exists yet, and nothing was rerun.

## 8. Notes

Optional, not findings.

- **A. Approval order (report 02, Note A).** The ADRs can be Accepted before the Requirements IDs exist ("Requirements: none written yet"). Nothing in the ADR index makes linking a condition of Accepted. Suggest the index says an ADR is Accepted only after the Requirements agent links its IDs, or that the link is a named follow-up. Still open.
- **B. Phone PIN attempts.** Five wrong PINs lock one account (ADR 0001 line 36). A 4-digit PIN has 10,000 values, so an attacker with many staff accounts can try a few PINs on each without a lock. The staff-auth ADR (R7) should also rate-limit sign-in per store and per device, not only per account, and say what a lock does to a whole store. Finding 21 covers the unlock path.
- **C. Order token comparison.** ADR 0003 line 147 says the server "compares hashes". Use a lookup on the stored hash, not a comparison of the raw token. Because the token is 128 random bits and only its hash is stored, a plain indexed lookup is acceptable; say so in the ADR so Build does not compare raw tokens in application code.
- **D. What is good.** The stream model is sound (R1 and R2 aside), and the worked example checks out. The 2-second and 5-second targets have concrete bounds (head at 1 second, client liveness at 3 seconds). The owner decisions are applied cleanly across the files I read.

## Counts

- Blocker: 0
- Major: 8 (R1, R2, R3, R4, R5, R6, R7, R11)
- Minor: 4 (R8, R9, R10, R12)
- Original findings still open: 13 and 15 (Requirements), 20 (Architect and Chief of Staff), 21 (Architect, staff-auth ADR). The two pending owner items (PWA package, tunnel tool) are correctly marked pending.

## Next step

The Architect fixes R1 to R7 and the Minor items; the Chief of Staff fixes R11 in layout.json; then the Code Reviewer re-checks. Build may start on the non-sync backend (workspace setup, shared schemas) once R5 and R11 are fixed. Build does not start on the sync code, the purge job or the staff sign-in until R1, R2, R4, R6 and R7 are fixed.

Blocking questions for the owner: none. The PWA package and the tunnel tool stay pending for the owner.

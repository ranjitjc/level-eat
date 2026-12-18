# Architect report: fixes to ADRs 0001 to 0003 after the Code Reviewer's review

Date: 2026-12-17 · Branch: phase-1/kickoff · Author: Architect agent · Responds to `docs/reviews/design/02-code-reviewer-adrs.md`

## 1. Status of the ADRs

- ADR 0001 (Phase 1 tech stack): **Proposed**, revised 2026-12-17.
- ADR 0002 (Phase 1 hosting): **Proposed**, revised 2026-12-17. Still needs the owner's host choice.
- ADR 0003 (Real-time sync protocol): **Proposed**, revised 2026-12-17. Rewritten in place because nothing in it is Accepted yet.
- No ADR was Accepted, and none was approved by the Architect. The Code Reviewer re-reviews all three before Build starts.

## 2. Findings, one line each

| # | Result | Where changed |
| --- | --- | --- |
| 1 | Fixed | ADR 0003 Decisions 2, 4, 6 (three streams with separate numbers, per-stream gap check, two-order worked example); `docs/architecture/real-time-sync.md` (streams table, worked example) |
| 2 | Fixed | ADR 0003 Decisions 4 and 11 (public `catalog` stream for any customer socket, no token, no `changed_by`; checkout re-checks availability on the server); `real-time-sync.md`; `data-model.md` (`catalog_seq`) |
| 3 | Fixed, option (a) | ADR 0003 Decision 7 (head message every 1 s, read under the write mutex, bounds lost-push detection to about 1 s); Risks rewritten, with the API restart example corrected; `real-time-sync.md` Flow step 5 |
| 4 | Fixed | ADR 0003 Decision 5 (register, then read snapshot or replay, then buffered events above the snapshot number; events at or below the last applied number are ignored); `real-time-sync.md` Flow step 3 |
| 5 | Pending owner decision | ADR 0003 Consequences and Security (text left as it was, marker added); `real-time-sync.md` Open points; `data-model.md` (`store_events` row) |
| 6 | Fixed | ADR 0003 Decision 10 and Consequences (one API instance as a constraint); ADR 0002 Decision (instance count 1); `deploy-checklist.md` Accounts section |
| 7 | Pending owner approval | ADR 0001 decision table (Storage row, 17 recommended or 18); ADR 0002 Context (PostgreSQL version); `system-overview.md` table and diagram label (version removed) |
| 8 | Pending owner approval | ADR 0001 Supporting choices (validation mechanism, options named, none chosen); ADR 0003 Security (message validation, closes the socket once the library is chosen) |
| 9 | Fixed | ADR 0001 Security ("Order token" bullet: 128 random bits, header or `hello` body, never in URL, SHA-256 hash, redacted); ADR 0003 Security (Tokens bullet, Redaction); `data-model.md` (`order_token_hash` column) |
| 10 | Pending owner decision | ADR 0001 Security ("Local bind address": `127.0.0.1` by default) and Risks ("Local phone testing" marked pending) |
| 11 | Fixed | ADR 0003 Decision 9 (Origin check on upgrade, 403 otherwise; 5-second hello deadline) and Security; `real-time-sync.md` Flow steps 1 and 2 |
| 12 | Fixed | ADR 0003 Decision 9 (20-second ping, 10-second pong timeout closes the socket; client closes after 3 seconds with no frame); `real-time-sync.md` Flow step 6 |
| 13 | Deferred to Requirements | Not changed. ADR 0003 Requirements section notes that the measurement points are for Requirements to define |
| 14 | Fixed (same as finding 4) | ADR 0003 Decision 5 |
| 15 | Fixed | `data-model.md` orders row (`tax_rate`, `tax_cents`, and a pending link to Requirements for the rounding rule) |
| 16 | Fixed | ADR 0002 Decision: "Deploy trigger" written as this ADR's decision (manual deploy from the `v0.1.0` tag after the Release Reviewer's go; automatic deploy off); `deploy-checklist.md` Accounts section |
| 17 | Pending owner approval | ADR 0001 decision table (`pg`, `@fastify/websocket`) and Supporting choices (`@fastify/websocket`, Vitest) |
| 18 | Fixed | ADR 0002 Decision: "Latency" bullet (US East, region list and latency to be checked on the decision day) |
| 19 | Fixed | ADR 0001 Security (Retention: the purge covers `payments`, `store_events` and `order_token_hash` with the order); `data-model.md` Personal data; `deploy-checklist.md` Database section |
| 20 | Deferred | Not changed, as instructed (tracker task P1-24) |
| 21 | Deferred | Not changed, as instructed (staff-auth ADR, planned later) |

## 3. Requirement IDs served

None linked yet. Each ADR still says "Requirements: none written yet", and the NFR IDs for the 2-second and 5-second targets, the 90-day rule and the masking rule are still missing. The Requirements agent links them.

## 4. What Build must do differently

- **Streams.** Keep three counters: `stores.event_seq` (the `store` stream, for crew), `stores.catalog_seq` (the `catalog` stream, for any customer) and `orders.event_seq` (the `order` stream, per order). Each `store_events` row carries `stream` and `stream_seq`. Gap checks are per stream, never across streams.
- **Write path.** Commit and push run inside one in-process mutex per store. Head and snapshot reads take the same mutex. Phase 1 runs one API instance.
- **Subscribe order.** Register for live events first, then read the snapshot or replay, then send buffered events above the snapshot number. Ignore events at or below the last applied number.
- **Head.** Send `head` to every socket every second, with each stream's committed number.
- **Socket rules.** Origin check on upgrade, a 5-second hello deadline, a 20-second ping with a 10-second pong timeout, and a 3-second client-side liveness check.
- **Tokens.** Order token of at least 128 random bits, returned once over HTTPS, sent only in `hello` or a header, stored only as a SHA-256 hash, redacted from logs.
- **Catalog payload.** Holds no personal data and no `changed_by`.
- **Checkout.** The place-order command re-checks availability under the store lock and rejects the whole order if an item is unavailable.
- **Purge.** Removes the order with its `payments` rows, `store_events` rows and `order_token_hash`.
- **Deploy.** The API runs as one instance; the deploy is manual from the `v0.1.0` tag.
- **Tax.** Store `tax_rate` and `tax_cents` on each order.

## 5. Open questions

1. **Owner: event log retention (finding 5).** How many days, as a maximum and a minimum? It blocks the purge job's design and the `store_events` pruning rule. Recommended answer: keep the log for at least one day and prune at 90 days or sooner. This is the only retention value still open.
2. **Owner: PostgreSQL 17 or 18 (finding 7).** Recommended answer: 17, which is the current pin in the docs. Blocks the Docker Compose file and the deploy checklist.
3. **Owner: validation library (finding 8).** Recommended answer: zod, shared by the apps and the API. Blocks the schema rule for sync messages in ADR 0003. I held the "a failed message closes the socket" rule until this is chosen, which is why the rule is marked pending rather than fixed. Please confirm this reading is right.
4. **Owner: `@fastify/websocket`, `pg` and Vitest (finding 17).** Recommended answer: accept all three, since each is the smallest layer for its job. Blocks the API and test setup.
5. **Owner: phone-testing method (finding 10).** The options are a LAN address with a local certificate, a tunnel with access control that is time-limited, or a test device on the same network with no tunnel. Recommended answer: a tunnel with access control, time-limited, and never left running. Blocks the real-phone test plan.
6. **Requirements: NFR wording for the 2-second and 5-second targets (finding 13).** Needs start and end points, and whether backgrounded tabs count. The design already assumes a lost push is found within about 1 second (head) and a dead socket within about 3 seconds (client liveness), so the NFR should accept those as the detection bound.
7. **Requirements: tax rounding rule (finding 15).** Needed so the orders table can state the rule. Recommended answer: round the tax once per order, to the nearest cent, half up.
8. **UX: shareable status link (finding 9).** Phase 1 has no status link, because a link would put the token in the URL. If UX wants one, that needs a new ADR. Recommended answer: no link in Phase 1; the phone shows status in the app.
9. **Chief of Staff: items held for later.** Finding 20 (playbook first draft, tracker task P1-24) and finding 21 (staff PIN lockout duration and unlock path, in the staff-auth ADR).

## 6. Next step

The Code Reviewer re-reviews ADRs 0001 to 0003. Build does not start on the sync code until the ADRs are Accepted.

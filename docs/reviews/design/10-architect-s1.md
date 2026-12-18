# Architect: third-check findings (S1, M1, M2, M3, section 9 notes)

Date: 2026-12-17. ADRs 0001 and 0003 stay Proposed and need the Code Reviewer's review before Build builds on them.

- S1: one subscription per stream (per `order_id`) per socket, repeats ignored, caps of 20 subscriptions and 20 `hello` messages, Build test. `docs/adr/0003-real-time-sync-protocol.md`, Decision 9 and Security; `docs/architecture/real-time-sync.md`, "Flow".
- M1: a replay over 64 KB is sent as a snapshot. ADR 0003, Decision 5 step 2 and Consequences; `real-time-sync.md`, "The rule in one paragraph".
- M2: a cursor above S gets a snapshot that resets the cursor, Build test. ADR 0003, Decision 5 and Consequences; `real-time-sync.md`, "The rule in one paragraph" and "Flow"; `docs/architecture/deploy-checklist.md`, "Go-live and after".
- M3: the stored number is unmasked and the server masks what it sends. `docs/adr/0001-phase-1-tech-stack.md`, "Security and privacy", Masking; `docs/architecture/data-model.md`, "Personal data".
- Note 1: `head` shape for the `store` stream added. ADR 0003, message sketch.
- Note 2: `store`-stream rows hold no personal data. ADR 0003, Decision 13; `data-model.md`, "`store_events` constraints".
- Note 3: "per-store sequence" replaced by three streams. `docs/adr/README.md`, index row 0003.

Serves the brief's live-sync goal and the owner's 2-second, 5-second and masking targets; requirement IDs are still to be linked.

For Build: the subscription limits (a phone subscribes to at most its 19 newest orders), snapshot on a high cursor or large replay, cursors kept in memory only, and the new tests. No open questions.

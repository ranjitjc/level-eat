# Brief 05: architect, Fix review findings

Goal: fix the findings from the Code Reviewer's review of ADRs 0001 to 0003 that do not need an owner decision. Then the Code Reviewer re-reviews. Batched as one brief, so you don't start a run per fix.

Read first: docs/reviews/design/02-code-reviewer-adrs.md (the full findings table, with file, line, what's wrong and "fixed means"). Your previous report: docs/reviews/design/01-architect-adr-0001.md. Brief: docs/briefs/phase-1-pilot.md. Progress file: update docs/reviews/design/progress/01-architect.md, or create docs/reviews/design/progress/03-architect-fixes.md.

Fix these findings now, exactly as the reviewer's "fixed means" column says, unless a note below changes it:
- Finding 1 (Blocker): the per-subscription sequence for customer sockets, so the phone never sees a false gap. Add a worked two-order example to ADR 0003 and the real-time-sync section.
- Finding 2: add a public store menu and availability stream for any customer socket, with its own seq rules, and state that checkout re-checks availability on the server.
- Finding 3: choose option (a) or (b) from the reviewer and write it down. Correct the "API restarts" example in ADR 0003 Risks.
- Finding 4: subscribe-then-snapshot order, and ignore events at or below the last applied seq.
- Finding 6: state "Phase 1 runs one API instance" as a constraint, and pin the instance count in the deploy checklist.
- Finding 9: order-status token rules: at least 128 random bits, sent in a header or the first socket message (never in the URL path or query), stored as a hash, redacted from logs. Name the hash column in the data model.
- Finding 11: hello deadline (5 s) and the Origin check on upgrade.
- Finding 12: pong timeout and the action on timeout.
- Finding 14: covered by the fix to finding 4.
- Finding 15: the orders table stores the tax rate used and the tax in cents. Leave the rounding rule for Requirements; link it when it exists.
- Finding 16: correct the CLAUDE.md citation in ADR 0002, or write the deploy trigger as a decision in that ADR.
- Finding 18: add one line on latency, or name the region choice as a trade-off.
- Finding 19: state that the purge covers the payments rows, events and the order token hash, along with the order.

Do NOT change these yet. The owner has to answer first:
- Finding 5 (event-log window): leave the text as it is and mark it "Pending owner decision".
- Findings 7, 8 and 17 (PostgreSQL 17 or 18, the validation library, the unnamed libraries): mark each one "Pending owner approval" in the decision table. Don't choose.
- Finding 10 (phone-testing method and bind address): mark it "Pending owner decision". You may state the default bind address 127.0.0.1.

Do NOT change these now; they belong to later steps:
- Finding 13 (timing measurement points): Requirements writes the NFR wording. Leave this to them.
- Finding 20 (playbook date): the tracker has it as the end of Phase 1 (task P1-24). Leave it.
- Finding 21 (staff PIN unlock): handled in the staff-auth ADR, which is planned later. Leave it.

Create: docs/reviews/design/03-architect-fixes.md. For each finding in the table above, give one line: fixed, marked pending, or deferred, with the file and section changed.

Done means: every finding in the "fix now" list is fixed as the reviewer says; every pending and deferred finding is marked as such; the ADRs stay Proposed; the report file exists.

Constraints:
- Do not write production code or config. Do not edit layout.json, docs/design-system/ or any file outside docs/adr/, docs/architecture/, docs/reviews/design/.
- Do not approve your own ADRs. The Code Reviewer does that.
- Do not delete anything.

Questions: if anything blocks you or is ambiguous, stop and return your questions instead of guessing.

Reply in five lines or fewer: findings fixed, findings marked pending, and the report path.

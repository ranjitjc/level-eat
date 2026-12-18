# Brief 11: architect, Fix re-check findings

Goal: fix the findings from the Code Reviewer's re-check of ADRs 0001 to 0003, and record two owner approvals. One batch. Then the Code Reviewer re-checks.

Read first: docs/reviews/design/07-code-reviewer-recheck.md (section 6 has each finding with files, lines and "fixed means"; section 8 has notes). Brief: docs/briefs/phase-1-pilot.md.

Fix R1, R2, R3, R4, R5, R6, R7, R8, R9, R10 and R12 as "fixed means" says, with these notes:
- R2: pick one purge rule that keeps the log contiguous and removes all personal data at 90 days. Cover catalog rows.
- R5: give every business table a store_id. Do not create global-table exceptions; if one is truly unavoidable, return it as a question.
- R7: name the staff-auth ADR as a gate in ADR 0003 (no staff sign-in or store subscription code until it is Accepted). Do not write the staff-auth ADR now. Note review note 8B (per-store and per-device rate limit) as an input to it.
- R9: the owner has now approved the PWA plugin package, vite-plugin-pwa. Record it as owner decided, not pending.
- R10: keep the open check for the Cloudflare Access session length, with the manual-stop fallback.
- R12: packages/shared stays owned by backend-build in layout.json. Name the helper's owner accordingly and say which tests cover it, or propose otherwise as a question.
- Also apply review note 8C (lookup on the stored token hash), and note 8A (an ADR is Accepted only once requirement IDs are linked) in docs/adr/README.md.

Owner approvals to record as decided: the PWA plugin vite-plugin-pwa; the tunnel tool Cloudflare Tunnel with Cloudflare Access (needs a Cloudflare account and domain); the 2-hour limit is already recorded.

R11 is not yours (layout.json is being changed separately).

Create: docs/reviews/design/08-architect-recheck-fixes.md with one line per finding: what changed, file and section. 

Done means: every finding above is fixed or returned as a question; both approvals recorded; ADRs stay Proposed; report exists.

Constraints: edit only docs/adr/, docs/architecture/ and docs/reviews/design/. No production code or config. Do not approve your own ADRs. Do not delete anything.

Questions: if anything blocks you or is ambiguous, stop and return your questions instead of guessing.

Reply in five lines or fewer.

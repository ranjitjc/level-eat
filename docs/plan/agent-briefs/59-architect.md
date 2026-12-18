# Brief 59: architect, Record backend deviations in ADRs

Goal: close the Architect findings from the backend code review. Demo 23 Dec. Read docs/reviews/develop/03-code-reviewer-backend.md (M1, the Architect part of m1, m5 and the Deviations table) and section 3 of docs/build/phase-1-ordering.md, then only the code lines cited.

For M1: amend ADR 0003 to match the code (under-lock baseline instead of buffering; `hello` field on `unavailable`), if you agree it keeps the guarantees; say what the Build test now is instead of "force a commit between read and send". If you don't agree, say why and what the code must do.
For m1: one line each in the right ADR for STORE_ALWAYS_OPEN (dev and test only) and the no-build TypeScript runtime (Node >=22.18, against ADR 0002's "Node 22 build").
For m5: say in ADR 0002 or the deploy checklist whether purge needs PIN_PEPPER, or that Backend Build will remove the need.

These amend Accepted ADRs: follow docs/adr/README.md for how (amendment note or superseding record), and keep it short. Report: docs/reviews/develop/04-architect-deviations.md. Edit only docs/adr/, docs/architecture/ and that report. Frontend Build is working in apps/ and packages/design-system/. Delete nothing. If blocked, return the question. Reply in three lines or fewer.

# Requirements report: Phase 1 ordering pilot

Date: 2026-12-17. Status: done, ready for QA. All requirements are **proposed**; none is approved.

## Files

- Created in `docs/requirements/phase-1-ordering/`: `README.md`, `functional.md`, `non-functional.md`, `user-stories.md`, `traceability.md`.
- Changed: `docs/requirements/README.md` (feature row).
- Created: this report and `docs/reviews/define/progress/01-requirements.md`.

## Counts

93 FRs, 43 NFRs and 17 user stories added. None changed or retired.

## Open questions

Q1 to Q16, each with a recommendation and the IDs it affects, are in `docs/requirements/phase-1-ordering/README.md`. All need the owner's approval at Gate 1; none blocks QA. The ones most likely to change work: Q1 (timing), Q3 (lost reply), Q5 (backups, 97 days), Q6 and Q7 (unlock and first run), Q11 (no undo). Assumptions A1 to A10 are in the same file.

## Requirement IDs each ADR serves (for the Architect to link)

- **ADR 0001 (stack):** FR-MENU-02; FR-CHK-01; FR-PAY-01, 02, 03, 07, 08; FR-QUEUE-09; FR-AUTH-01, 02, 03; FR-APP-01, 02, 03; NFR-SYNC-01, 02, 03, 05; NFR-SEC-01, 02, 03, 04, 06, 07, 08, 09, 10; NFR-PRIV-01; NFR-DATA-01, 06; NFR-A11Y-01; NFR-L10N-01, 02; NFR-PLAT-01, 02; NFR-OPS-01, 02, 03, 04.
- **ADR 0002 (hosting):** NFR-SYNC-01, 02, 03, 05; NFR-SEC-09, 10; NFR-DATA-04; NFR-OPS-01.
- **ADR 0003 (sync):** FR-CART-07, 08; FR-CHK-09; FR-ORDER-04, 11, 12, 13; FR-QUEUE-01, 09; FR-AVAIL-04; NFR-SYNC-01 to 07; NFR-REL-01, 03; NFR-SEC-01, 02, 03, 04, 10; NFR-PRIV-03; NFR-DATA-01, 02, 03; NFR-OPS-03.

## For other specialists

- **Architect:**
  - FR-CHK-12 to 15 are not covered by any ADR (report 08, open question 1). ADR 0003 stores only the token hash, so a retry needs its own decision.
  - FR-QUEUE-10 (mask on cancel) goes beyond ADR 0003.
  - NFR-DATA-04 and 05 answer ADR 0002's backup question only if the owner approves Q5.
  - The staff-auth ADR covers FR-AUTH-01 to 12 and NFR-SEC-05, 06.
  - Not covered yet: store hours and holidays (FR-STORE), menu and ingredient tables (FR-MENU-03 to 07), status transitions (FR-ORDER-03, FR-QUEUE-11), self-hosted fonts (NFR-PRIV-04).
  - ADR 0001 points to `docs/requirements/phase-1-pilot/`; the folder is `phase-1-ordering/`.
- **UX:** wording and states for lost token (FR-ORDER-12), unknown outcome (FR-CHK-15), closed store (FR-STORE-05), not connected (NFR-REL-01), lockout and first run (FR-AUTH), privacy line (NFR-PRIV-02), cancel reasons (FR-ORDER-08).
- **Design Systems:** NFR-PRIV-04 conflicts with the Google Fonts import in the Roast `bundle.css`.
- **Test Author:** timing definitions are at the top of `non-functional.md`; store-hours tests need a controllable server clock.

## Schedule note

The demo is 23 Dec. If scope must shrink, the "should" requirements are the first candidates.

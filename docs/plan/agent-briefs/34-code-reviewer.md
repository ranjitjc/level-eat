# Brief 34: code-reviewer, Review ADRs 0001-0007 after gate 1

Goal: decide whether Build can rely on the Phase 1 ADRs after the gate 1 updates. Demo 23 Dec 2026, so be precise about what Build may start on.

Read: docs/reviews/design/12-architect-gate1-updates.md, then docs/adr/ (0001 to 0003 changed; 0004 staff sign-in, 0005 lost place-order reply, 0006 order creation, 0007 crew commands are new; README) and the changed docs/architecture/ sections. Check against the approved docs/requirements/phase-1-ordering/ (approved by the owner 17 Dec; only developer machines and CI are exempt from the 90-day limit) and docs/reviews/design/07 and 09 (earlier notes). Also read docs/ux/phase-1-ordering/contract.md and its section files for contradictions with the ADRs (statuses, reason codes, reply outcomes).

Known open points, not to be decided by you: how crew pick their account at sign-in (UX recommends tapping a name, Architect recommends typing a short name); a Render Cron Job for the purge awaits owner approval.

Note ADRs may be Accepted only with requirement IDs linked: check the links.

Create: docs/reviews/design/15-code-reviewer-adrs-gate1.md with a verdict per ADR (APPROVED or CHANGES NEEDED), findings with file, line, severity and owner, and what Build may start on. Edit nothing you review; delete nothing. If blocked, return the question. Reply in five lines or fewer.

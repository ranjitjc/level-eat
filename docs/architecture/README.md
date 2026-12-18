# Architecture

The day-one picture of the LEVEL eat system. The decisions behind it are in [`docs/adr/`](../adr/README.md). Read this index, then only the section you need.

Status: Phase 1 design, written 2026-12-17 from ADR 0001 to 0007. ADRs 0001, 0002, 0003 and 0006 are Accepted; 0004, 0005 and 0007 are still Proposed.

## Contents

- [System overview](system-overview.md): the parts, how they talk, where each runs, and the diagram. Start here.
- [Real-time sync](real-time-sync.md): how the phone and tablet stay in step (summary of ADR 0003).
- [Data model](data-model.md): the tables and the rule that every record carries a store ID.
- [Deploy checklist](deploy-checklist.md): what to do when the owner deploys (Phase 1 does not deploy yet).

Not written yet: `playbook.md` (the reusable playbook for Phases 2 to 4, written later by the Architect).

## Rules for readers

- Decisions are in the ADRs. These pages describe the result and point back to the ADR.
- If a page and an ADR disagree, the accepted ADR wins. Raise it with the Architect.
- Build reads these pages and does not edit them.

# Architecture decision records

One file per technical decision, `NNNN-<short-title>.md`, numbered in order and never reused. The Architect agent writes them; the Code Reviewer reviews each one before Build depends on it.

A decision that changes is not rewritten: a new ADR supersedes it, and the old one's Status says `Superseded by NNNN`.

An ADR is **Accepted** only when the Code Reviewer has approved it **and** its requirement IDs (`FR-…`, `NFR-…`) are linked in it. Until then it stays Proposed.

On a new project, ADR 0001 records the stack the Chief of Staff agreed with you (languages, frameworks, package layout, where it runs). Then set the Build agents' folders to match in `.claude/hooks/layout.json` (see [Set the layout](../guides/agents.md#set-the-layout)).

| ADR | Decision | Status |
| --- | --- | --- |
| [0001](0001-phase-1-tech-stack.md) | Phase 1 tech stack (React 18 apps, Fastify API, PostgreSQL with Drizzle, folder layout) | Proposed, 2026-12-17 |
| [0002](0002-phase-1-hosting.md) | Phase 1 hosting (local and CI only now; Render, decided by the owner, for the later deploy) | Proposed, 2026-12-17 |
| [0003](0003-real-time-sync-protocol.md) | Real-time sync protocol (server as sole writer, three streams each with its own sequence, resume from cursor) | Proposed, 2026-12-17 |

## Template

```markdown
# NNNN. <Decision in a few words>

- Status: Proposed | Accepted | Superseded by NNNN
- Date: YYYY-MM-DD
- Requirements: FR-… / NFR-… this answers

## Context
## Decision
## Options considered
## Consequences
## Security and privacy
```

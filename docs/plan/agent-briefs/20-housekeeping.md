# Brief 20: housekeeping, Commit design, layout/tests, tracker

Commit reviewed work in /Users/ranjit/dev/git/level-eat on branch phase-1/kickoff (confirm the branch first; if it differs, stop and report). QA is writing under docs/qa/ right now, so stage only the paths listed, by name.

Commit 1, message "Add Phase 1 architecture decisions (ADRs 0001-0003) and reviews": docs/adr/, docs/architecture/, docs/reviews/design/
Commit 2, message "Set Phase 1 Build folders and update guard tests": .claude/hooks/layout.json, scripts/guards.test.ts
Commit 3, message "Update Phase 1 task tracker": docs/plan/phase-1-tasks.md

Do not stage docs/requirements/, docs/reviews/define/, docs/qa/ or anything else. Push to origin phase-1/kickoff only. Never push to main, force-push, amend, rebase, delete or open a PR.

If anything blocks you, stop and return the question. Reply in five lines or fewer: commit hashes, push result, and what is left uncommitted.

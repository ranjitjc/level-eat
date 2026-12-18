# Brief 54: housekeeping, Commit pending work and open phase PR

In /Users/ranjit/dev/git/level-eat on branch phase-1/kickoff (confirm; if it differs, stop). The owner asked for a pull request before the backend build starts. The Test Author is writing e2e/ and docs/reviews/develop/ right now: don't stage those.

1. Commit the pending work, staged by path: docs/adr/, docs/architecture/, docs/plan/, docs/ui/, docs/reviews/design/. Message: "Record gate 2 approval, accept ADRs, fix minor design issues". Don't stage e2e/, docs/reviews/develop/, anything under docs/qa/phase-1-ordering/runs/, or any results.json (don't open those).
2. Push to origin phase-1/kickoff only.
3. Open a pull request from phase-1/kickoff into main. If one already exists, report it instead.
Title: "Phase 1: ordering pilot (planning and design so far)"
Body:
"Phase 1 of the LEVEL eat ordering pilot. Please don't merge yet: the code will be added to this same PR (one PR per phase).

Included so far:
- Approved requirements (docs/requirements/phase-1-ordering/)
- Accepted ADRs 0001 to 0007 and architecture notes
- Demo-path UX, design system and screen designs (docs/ux/, docs/design-system/, docs/ui/)
- QA and review reports, task tracker and agent log (docs/plan/)
- Build folder layout (.claude/hooks/layout.json) and the matching guard-test update

Not yet included: backend, frontend and end-to-end tests. Store hours and other non-demo screens are a later round."

Never push to main, merge, force-push, amend, rebase or delete. If blocked, stop and return the question. Reply in five lines or fewer: commit hash, push result, PR URL.

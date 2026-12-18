# Brief 93: housekeeping, Commit QA and design system

The exact prompt sent to the agent (session log entry at 2026-12-18T17:42:41.248Z):

In /Users/ranjit/dev/git/level-eat on branch phase-1/kickoff (never main). Two commits, then push. Stage by explicit path only.
Commit 1, "QA review of Phase 1 as built: pass with fixes": changed and new files under tests/qa/; docs/qa/phase-1-ordering/reviews/2026-12-18-built-phase-1.md; docs/qa/phase-1-ordering/progress/01.md; already tracked files under docs/qa/ that are modified (such as a run index); and only summary.md from the run folders 2026-12-18_123955, _123742, _123814 and _123922 under docs/qa/phase-1-ordering/runs/. Never stage results.json, results.xml, reports or screenshots, and never open results.json.
Commit 2, "Design system 0.1.2: dialog while saving, live region in dialogs, PinPad too many tries": changed files under docs/design-system/.
A UX agent is editing docs/ux/ right now and e2e/runs/ stays uncommitted: leave both. Delete nothing, open no pull request. Reply in two lines.

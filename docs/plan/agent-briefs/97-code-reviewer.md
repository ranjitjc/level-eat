# Brief 97: code-reviewer, Re-review QA fix round

The exact prompt sent to the agent (session log entry at 2026-12-18T17:50:32.104Z):

Goal: review the fix round for QA's findings on LEVEL eat Phase 1 before QA re-checks. Demo 23 Dec, release v0.1.0.

Context: repo /Users/ranjit/dev/git/level-eat, branch phase-1/kickoff; the diff is the apps/ and packages/ changes since 0a0e97e (being committed now). Findings: docs/qa/phase-1-ordering/reviews/2026-12-18-built-phase-1.md (1 to 8) and N1, N2 in docs/reviews/develop/10-code-reviewer-frontend-recheck.md. Design answers: docs/design-system/components/dialog.md and pin-pad.md, patterns/states-and-messages.md, docs/ux/phase-1-ordering/flow/ 04 to 07. Two doc conflicts I decided: a dialog forced closed while saving reopens (dialog.md wins over flow/05); focus goes to the PIN field when keys return (flow/05 wins over pin-pad.md). UX and Design Systems will align the docs.
Known and not Phase 1: uncommitted agent-dashboard changes under scripts/ and a stray .playwright-mcp/ folder, which makes Prettier fail locally; report lint with that in mind, leave both alone.

Create: docs/reviews/develop/11-code-reviewer-qa-fixes.md, progress in docs/reviews/develop/progress/11-code-reviewer.md.
Done means: typecheck, lint, unit tests, build, e2e rerun by you with real results (read summary.md, never results.json); each item closed or open; new defects with file, line, severity, owner; APPROVED or CHANGES NEEDED.
Constraints: edit no code or other docs, delete nothing, no working round your guard. If blocked or unsure, return the question. Reply in five lines at most.

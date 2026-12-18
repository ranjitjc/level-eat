# Brief 92: design-systems, Design system answers for QA

The exact prompt sent to the agent (session log entry at 2026-12-18T17:41:27.888Z):

Goal: close the design-system gaps behind QA's findings on LEVEL eat Phase 1 so Frontend Build can fix them in one round. Demo 23 Dec.

Context: repo /Users/ranjit/dev/git/level-eat. Read docs/qa/phase-1-ordering/reviews/2026-12-18-built-phase-1.md, issues 1, 2 and 8, then only the sections you need of docs/design-system/ (components/dialog.md, components/pin-pad.md, patterns/states-and-messages.md). The code is in packages/design-system/src/ (dialog.tsx, announcer.tsx), for reading only.

Create, in docs/design-system/ only: (1) in dialog.md, that Escape or Back, however often, cannot close a saving dialog unless the app's state closes with it (note Chromium closes a modal on a second Escape despite a cancelled `cancel` event, so say what the component must do); (2) how live-region messages reach a screen reader while a modal dialog is open; (3) a PinPad "Too many tries" state. UX is writing when keys return in docs/ux/phase-1-ordering/ at the same time: refer to it, don't set timing yourself.
Done means: Frontend Build can implement each without a design choice of its own; existing components and tokens reused.
Constraints: edit only docs/design-system/; delete nothing; no git commands. If blocked or unsure, return the question. Reply in five lines: files and sections changed.

# Brief 15: general-purpose, Remove lockfile entry, add P1-26

Two small edits in /Users/ranjit/dev/git/level-eat (branch phase-1/kickoff). Edit only the two files named. Do not commit, push or delete any file.

Background: docs/reviews/design/09-code-reviewer-third-check.md, finding T1 and section 6.

1. .claude/hooks/layout.json: remove only the entry "pnpm-lock.yaml" from the "backend" array. role-guard.mjs already lets both Build agents write the lockfile, so listing it under backend contradicts that. Keep everything else. Check the file parses as JSON.
2. docs/plan/phase-1-tasks.md: add a task row P1-26: "Decide how a lost place-order response is handled (request key, no duplicate order) | architect (UX wording, requirements) | Not started | P1-05 | docs/adr/", and add it to P1-15's "Depends on" as required before checkout is built. Set P1-02 status to "In progress (third check: 0001 and 0002 approved on content; 0003 needs fix S1)" and add docs/reviews/design/09-code-reviewer-third-check.md to its outputs. Set P1-05 to "In progress".

Reply in three lines or fewer. If anything is unclear, stop and return your questions.

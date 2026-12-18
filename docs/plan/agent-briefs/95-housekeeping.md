# Brief 95: housekeeping, Commit UX edits, inspect scripts

The exact prompt sent to the agent (session log entry at 2026-12-18T17:46:44.546Z):

In /Users/ranjit/dev/git/level-eat on branch phase-1/kickoff (never main). (1) Commit the changed files under docs/ux/ only, "UX: page titles, focus after remove, too many tries, busy announcements", and push. Stage by explicit path. (2) Do NOT stage anything under scripts/: run `git status --short scripts/` and `git diff --stat -- scripts/` and report each path, whether it is modified or untracked, its modified time (`ls -l`), and in a few words what changed. Frontend Build is editing apps/ and packages/ right now: leave it. Change, restore and delete nothing. Reply in six lines at most.

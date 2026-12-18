# Brief 115: general-purpose, Final plan records before release

The exact prompt sent to the agent (session log entry at 2026-12-18T18:16:01.447Z):

You are only the records writer for LEVEL eat, in /Users/ranjit/dev/git/level-eat/docs/plan/. No git commands, delete nothing, spawn nothing, write no email address or secret.
1. Every coordinator Agent call not yet in agent-log.md gets agent-briefs/<NN>-<role>.md with its exact `prompt` and a log row, extracted as before with a small scratchpad script (/private/tmp/claude-501/s/326844790033/scratchpad) from /Users/ranjit/.claude/projects/-Users-ranjit-dev-git-level-eat/e725fbfe-c861-4351-8549-34ddf84450f7.jsonl, taking ONLY the `input` of tool_use blocks named "Agent". If access is denied, stop and say so.
2. Results: QA final PASS; PR #2 opened for the dashboard (base main, commit dae6fd2); found PR #1 already merged at 6ee6cd0 (2026-12-18T13:23:38Z); v0.1.0 prepared; PIN test fix and design-system 0.1.2 approved (review 13); release review NO-GO (5 text failures), fixed, then GO (docs/reviews/release/03-release-reviewer-recheck-0.1.0.md); this run; next: commit and open the new release PR.
3. owner-messages.md, word for word, in order (18 Dec): "yes, the dashboard work is mine, keep it out of PR #1"; "Create a seperate PR #2 followed by PR#1"; "yes, open the new PR after the release reviewer says GO".
4. phase-1-tasks.md and handoff.md: current state. For the owner: merge the release PR (after green CI) BEFORE PR #2, then tag v0.1.0; run `pnpm dev` and one order before 23 Dec; apps/api/test/zz-dump.test.ts.tmp (empty) and the scratchpad dashboard worktree await their OK to delete.
Reply in two lines.

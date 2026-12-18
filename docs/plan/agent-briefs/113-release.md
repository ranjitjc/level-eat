# Brief 113: release, Fix release NO-GO findings

The exact prompt sent to the agent (session log entry at 2026-12-18T18:13:03.565Z):

Goal: clear the NO-GO on LEVEL eat v0.1.0. Repo /Users/ranjit/dev/git/level-eat, branch phase-1/kickoff. Read docs/reviews/release/02-release-reviewer-0.1.0.md and fix all 5 failures in your files (CHANGELOG.md, docs/releases/0.1.0.md, docs/reviews/release/01-release-0.1.0.md).

Facts: PR #1 was merged to main at 6ee6cd0, before the code commits, so main has no Phase 1 code. The owner approved opening a NEW pull request from phase-1/kickoff to main after GO; the owner merges it, then tags v0.1.0 on that merge. Don't guess its number. The commit must also include the pin-test fix (apps/api/test/), design-system 0.1.2 (packages/design-system/), docs/reviews/develop/12, 13, docs/reviews/release/ and docs/plan/. It must exclude scripts/, docs/guides/agent-dashboard.md (the owner's, in PR #2), .playwright-mcp/, e2e/runs/, apps/api/test/zz-dump.test.ts.tmp.

Done means: each of the 5 answered in a short "Response to review 02" section of your report 01. Constraints: no commit, tag, push or deploy; delete nothing; edit only your own files. If blocked or unsure, return the question. Reply in four lines.

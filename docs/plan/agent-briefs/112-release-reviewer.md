# Brief 112: release-reviewer, Gate the v0.1.0 release

The exact prompt sent to the agent (session log entry at 2026-12-18T18:09:23.388Z):

Goal: GO or NO-GO on LEVEL eat v0.1.0 (Phase 1 pilot, payment mocked, demo 23 Dec). Repo /Users/ranjit/dev/git/level-eat, branch phase-1/kickoff.

Context: the release as prepared: CHANGELOG.md, docs/releases/0.1.0.md, docs/reviews/release/01-release-0.1.0.md (all uncommitted). Verdicts: docs/reviews/develop/07, 10, 11 and 13 (the last covers two fixes made after release prep: a chance-failing secret-in-log test, and design-system 0.1.2; also uncommitted); QA final PASS in docs/qa/phase-1-ordering/reviews/2026-12-18-recheck-phase-1.md. Facts found after the release was prepared: PR #1 was merged to main at 6ee6cd0, before the code commits, so main has no Phase 1 code; the owner approved opening a new pull request from phase-1/kickoff to main after your GO. Check that the notes, checklist and rollback are right given that. PR #2 (the owner's dashboard work) is not part of this release; the uncommitted scripts/ and docs/guides/ changes, .playwright-mcp/, e2e/runs/ and apps/api/test/zz-dump.test.ts.tmp are to stay out of the commit.

Create: your verdict in docs/reviews/release/02-release-reviewer-0.1.0.md.
Done means: changelog against git log, versions, review coverage, checks rerun by you, secrets, migrations, deploy and rollback; GO or NO-GO with each problem's owner and whether it blocks. Edit nothing else, delete nothing. If unsure, return the question. Reply in five lines at most.

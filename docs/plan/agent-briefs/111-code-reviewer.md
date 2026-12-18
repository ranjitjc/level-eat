# Brief 111: code-reviewer, Review last two release fixes

The exact prompt sent to the agent (session log entry at 2026-12-18T18:07:48.920Z):

Goal: review two small pre-release fixes on LEVEL eat v0.1.0, so the Release Reviewer can gate. Repo /Users/ranjit/dev/git/level-eat, branch phase-1/kickoff, uncommitted: (1) apps/api/test/purge-and-setup.test.ts and sync.test.ts, a secret-in-log scan that could fail by chance (report docs/reviews/develop/12-backend-pin-test.md): confirm it is no weaker, since secrets must still be caught wherever they could leak; (2) packages/design-system version 0.1.2 (package.json and styles.css header). The CHANGELOG.md, docs/releases/ and docs/reviews/release/ changes are the Release agent's (the Release Reviewer gates them); scripts/ and docs/guides/ changes are the owner's own work: neither is yours.
Create: docs/reviews/develop/13-code-reviewer-release-fixes.md.
Done means: `pnpm typecheck`, `pnpm lint` (a stray untracked .playwright-mcp file is known), `pnpm test` and `pnpm build` rerun by you with real results; APPROVED or CHANGES NEEDED with file, line, severity and owner. Edit no code, delete nothing. Reply in four lines.

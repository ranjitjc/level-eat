# Brief 12: general-purpose, Root configs in layout.json, update tracker

Goal: two small record-keeping edits in the repo /Users/ranjit/dev/git/level-eat (branch phase-1/kickoff). Edit only the two files named. Do not commit, push or delete anything.

Task 1: .claude/hooks/layout.json. The owner decided that backend owns the root config files, but some are missing (Code Reviewer finding R11). Append these entries to the "backend" array, keeping every existing entry, the "frontend" array and the "_about" text unchanged:
"tsconfig.base.json", "pnpm-lock.yaml", "eslint.config.js", ".prettierrc.json", ".prettierignore", ".nvmrc", ".gitignore", ".env.example", "vitest.config.ts"
Then check it parses with node -e "JSON.parse(require('fs').readFileSync('.claude/hooks/layout.json','utf8'))".

Task 2: docs/plan/phase-1-tasks.md. Bring it up to date as of 17 Dec 2026:
- P1-01: status Done; add to its outputs docs/reviews/design/03, 05, 06.
- P1-02: status "In progress (two review rounds: changes needed; fixes running)"; outputs docs/reviews/design/02-code-reviewer-adrs.md and 07-code-reviewer-recheck.md.
- P1-03: status Done (Render; apps/api; vite-plugin-pwa, zod, Vitest, scrypt, pg, @fastify/websocket; PostgreSQL 17; 90-day event log; Cloudflare Tunnel with Access, 2-hour limit).
- P1-04: status Done; owner "user (saved by an agent on the user's instruction)".
- P1-10: add to the task text "including the staff-auth ADR".
- P1-15: add to Depends on: "staff-auth ADR Accepted before any staff sign-in or store subscription code".
- Open questions: add "Cloudflare account and domain needed before the first real-phone test". Remove questions already answered, if any.
- Decisions log: add entries dated 17 Dec 2026, decided by the user: the decisions listed in P1-03 above, and layout.json root config files given to backend.

Done means: layout.json is valid JSON with the new entries; the tracker reflects the above; no other file changed.

Questions: if anything is unclear, stop and return your questions instead of guessing.

Reply in five lines or fewer.

# Brief 08: general-purpose, Save layout.json

Goal: update the folder ownership file for the Build agents, as the owner decided. The owner has approved the new folder layout for Phase 1 (apps/customer and apps/crew for the frontend, and the API, shared package, scripts, CI and root config for the backend).

Repo: /Users/ranjit/dev/git/level-eat, branch phase-1/kickoff. Do not switch branches. Do not commit or push.

Edit only .claude/hooks/layout.json. Replace its contents with exactly this, keeping the _about text as it is:

{
  "_about": "Which folders each Build agent owns. role-guard.mjs reads this file. Change it once the Chief of Staff has agreed the stack with you, before the first build. Each entry is a folder (ending in /) or a single file, relative to the repo root. The Build agents can't edit this file; you do.",
  "frontend": ["packages/design-system/", "apps/customer/", "apps/crew/"],
  "backend": ["apps/api/", "packages/shared/", "scripts/", ".github/workflows/", "package.json", "pnpm-workspace.yaml", "tsconfig.json", "docker-compose.yml"]
}

Check: the file is valid JSON (parse it with node -e "JSON.parse(require('fs').readFileSync('.claude/hooks/layout.json','utf8'))"). Run git diff on that file only, and report what changed.

Done means: the file contains exactly the content above, parses as valid JSON, and no other file is changed.

Constraints: do not edit any other file. Do not delete anything. Do not commit.

Reply in five lines or fewer: the file's valid-JSON result and the diff summary.

If anything is unclear, stop and return your questions instead of guessing.

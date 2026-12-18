# Progress: Backend Build, Phase 1 backend (brief of 18 Dec)

- [x] 1. Workspace setup (root package `level-eat`, `packages/shared`, `apps/api`, Compose, scripts, CI).
- [x] 2. `packages/shared`. **The API contract is ready: Frontend Build can start.** Import from `@level-eat/shared` (`packages/shared/src/index.ts`): `api.ts` (HTTP), `sync.ts` and `sync-client.ts` (WebSocket), `menu.ts`, `fields.ts`, `wording.ts`.
- [x] 3. Schema, migrations, seed.
- [x] 4. Place order, mock payment, order token.
- [x] 5. Streams.
- [x] 6. Staff setup, sign-in, lockout, commands.
- [x] 7. Purge, redaction, documented commands.

Done. Details in `docs/build/phase-1-ordering.md`.

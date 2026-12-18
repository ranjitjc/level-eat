# 3. Done and not done

## Done (backend)

Workspace, Compose, CI database step; shared contract and sync client; schema, migration, sample menu; place order with attempt key, mock payment and tokens; catalog, order and store streams; setup, sign-in, lockout, sessions, crew PINs; status, cancel and availability commands; purge (startup, hourly, command); log redaction; operator commands.

## Not done

- The apps (Frontend Build). Until they exist `pnpm test:e2e` fails, so CI's end-to-end step is red.
- Sync timing targets (NFR-SYNC) and load (NFR-PERF-02) are not measured.
- CORS for a hosted build (ADR 0007: `@fastify/cors` or a hook, not on the demo path).
- No limit on how many mock orders one caller can place (ADR 0006, open before hosting).

## Choices made while building (for the Code Reviewer and Architect)

- A baseline is read and sent while holding the store's lock, and `unavailable` carries a `hello` number (ADR 0008).
- `STORE_ALWAYS_OPEN` (development and test only) lets the demo and e2e run at any hour, and the API runs its TypeScript directly on Node 22.18 or later (ADR 0009).
- `pg` has no types of its own; `apps/api/src/db/pg.d.ts` declares the part used, so no type package was added.
- Setup codes are accepted in any case, with spaces or hyphens, and O, I, L read as 0, 1, 1.

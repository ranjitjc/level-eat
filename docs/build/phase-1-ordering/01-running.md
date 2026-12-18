# 1. Running it

Needs Node 22.18 or later (`.nvmrc`), pnpm from `packageManager`, and Docker. `dev`, `test`, `setup:env`, `db:up`, `e2e:*` and the API's own scripts stop at once on any other Node (`scripts/check-node.mjs`).

```sh
pnpm install --frozen-lockfile
pnpm dev            # writes .env if missing, starts PostgreSQL, migrates, seeds, starts API and apps
```

- API: `http://127.0.0.1:3000`. PostgreSQL 17: `127.0.0.1:5433` (Docker Compose project `level-eat`).
- Apps: `pnpm dev` runs the `dev` script of `apps/customer` and `apps/crew` once they exist.
- **Store hours are sample values, 10:00 to 22:00 New York, last order 21:45.** Outside them orders are refused. For a demo at another time, change the hours or set `STORE_ALWAYS_OPEN=true` in `.env` and restart.

## Checks

```sh
pnpm db:up          # the API tests need PostgreSQL; they recreate the database leveleat_test
pnpm typecheck && pnpm lint && pnpm test && pnpm build
```

## Operator commands

| Command | What it does |
| --- | --- |
| `pnpm setup-code` | Prints a one-time setup code (24 hours). Refused once the manager has a PIN |
| `pnpm reset-manager` | The PIN reset: clears the manager's PIN and lock, ends their sessions, prints a new code (FR-AUTH-10) |
| `pnpm store:hours show` | Weekly hours and holidays |
| `pnpm store:hours set fri 10:00 22:00` / `close fri` | Change or close a weekday |
| `pnpm store:hours holiday 2026-12-25 closed` (or two times) / `holiday-remove 2026-12-25` | Dated override |
| `pnpm purge` / `pnpm purge --all` | Run the purge now; `--all` removes every order, before shutting a deployment down |
| `pnpm db:migrate`, `pnpm db:seed` | Apply migrations; load sample data (keeps PINs, availability, hours, orders) |

The commands act on the database in `.env`. `purge` reads only `DATABASE_URL`, `PURGE_AGE_DAYS` and `APP_ENV`, so the hosted purge job needs no `PIN_PEPPER` (ADR 0009). Crew PINs are set by a manager session (`POST /api/staff/pin`).

Seeded sign-in names: `morgan` (manager), `riley` and `sam` (crew). None has a PIN until setup.

## For the end-to-end suite

`pnpm e2e:serve` recreates `leveleat_e2e`, seeds it, keeps the store open, and starts the API and the apps. `pnpm e2e:setup-code` and `pnpm e2e:reset-manager` act on that database.

## Settings (`.env.example`)

`POSTGRES_PASSWORD`, `DATABASE_URL`, `PIN_PEPPER` (at least 32 characters), `APP_ENV` (`development`, `test`; unset counts as `hosted`), `HOST`, `PORT`, `ALLOWED_ORIGINS`, `PURGE_AGE_DAYS` (1 to 83; at least 2 when hosted), `STORE_ALWAYS_OPEN` (ignored when hosted), `RATE_LIMIT_DEVICE`, `RATE_LIMIT_IP`, `RATE_LIMIT_STORE`, `TRUST_PROXY_HOPS`.

`pnpm setup:env` generates the two secrets. If `.env` is lost but the Docker volume remains, the old database password no longer matches.

## Dependency advisories

`pnpm-workspace.yaml` overrides the old `esbuild` under `drizzle-kit`'s config loader to 0.25 (GHSA-67mh-4wv8-2f99, dev only). `pnpm --filter @level-eat/api db:generate` still works with it. Remove the override when `drizzle-kit` drops `@esbuild-kit`.

## Data and rollback

Migration: `apps/api/drizzle/0000_*.sql` creates every table on an empty database. There is no earlier data, so rolling back means going back to the previous commit and discarding the local database. Later changes add new migrations (`pnpm --filter @level-eat/api db:generate`); never edit a shipped one.

Hosted (not in Phase 1): start with `node src/main.ts` in `apps/api` (Node runs the TypeScript directly; there is no emitted build), purge job `node src/cli.ts purge`, migrations `node src/cli.ts migrate`.

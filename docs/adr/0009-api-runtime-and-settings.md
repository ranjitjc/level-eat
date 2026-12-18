# 0009. API runtime, the always-open switch and the purge job's settings

- Status: Proposed (2026-12-18). Amends [ADR 0002](0002-phase-1-hosting.md) ("the Node 22 build"). The rest of ADR 0002 stands.
- Date: 2026-12-18
- Requirements: NFR-OPS-01; NFR-DATA-09; FR-STORE-04, 05

## Context

The Phase 1 code review (`docs/reviews/develop/03-code-reviewer-backend.md`, m1 and m5) found two choices in no ADR, and a purge job that needs a secret ADR 0002 does not give it.

## Decision

1. **No emitted build.** The API runs its TypeScript directly on **Node 22.18 or later** (`node src/main.ts`), using Node's type stripping. `tsc` only type-checks, with `erasableSyntaxOnly`. Where ADR 0002 says "Node 22 build", read this.
2. **`STORE_ALWAYS_OPEN=true`** ignores store hours (FR-STORE-04, 05) in **development and test only**, for the demo and end-to-end tests. It is off by default, and ignored when `APP_ENV` is `hosted` or unset.
3. **`purge` does not need `PIN_PEPPER`.** Backend Build removes the need before any hosting: the command loads only `DATABASE_URL`, `PURGE_AGE_DAYS` and `APP_ENV`. Until then the command still requires the pepper.

## Options considered

- **Compile to JavaScript.** Not chosen for Phase 1: it adds a build step and output to keep in step, for no gain yet.
- **Give the purge job the pepper.** Rejected: it spreads a secret to a service that never checks a PIN.

## Consequences

- The host, CI and developer machines must run Node 22.18 or later.
- TypeScript features that emit code (enums, parameter properties, namespaces) cannot be used in the API or `packages/shared`.
- A hosted server wrongly set to `development` or `test` would honour the switch; the deploy checklist forbids those values.

## Security and privacy

The purge job holds the database connection string only, not the PIN pepper. Nothing else changes in access, encryption or personal data.

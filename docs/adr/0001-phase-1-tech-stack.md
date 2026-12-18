# 0001. Phase 1 tech stack

- Status: Accepted (2026-12-17). Approved by the Code Reviewer (`docs/reviews/design/15-code-reviewer-adrs-gate1.md`). History: proposed 2026-12-17. Revised 2026-12-17 after the Code Reviewer's review (`docs/reviews/design/02-code-reviewer-adrs.md`) and the owner's decisions (`docs/reviews/design/05-architect-owner-decisions.md`), and the owner's decisions of 2026-12-17 on the API folder and the tunnel time limit (`docs/reviews/design/06-architect-host-and-folders.md`). Revised 2026-12-17 after the Code Reviewer's re-check (`docs/reviews/design/07-code-reviewer-recheck.md`) and the owner's approvals of `vite-plugin-pwa` and of Cloudflare Tunnel with Cloudflare Access. Revised 2026-12-17 after the Code Reviewer's third check (masking wording; `docs/reviews/design/10-architect-s1.md`).
- Date: 2026-12-17. Updated 2026-12-17 after Gate 1 approved the requirements (`docs/reviews/design/12-architect-gate1-updates.md`).
- Requirements: FR-MENU-02; FR-CHK-01; FR-PAY-01, 02, 03, 07, 08; FR-QUEUE-09; FR-AUTH-01, 02, 03; FR-APP-01, 02, 03; NFR-SYNC-01, 02, 03, 05; NFR-SEC-01 to 04, 06 to 11, 13; NFR-PRIV-01, 04; NFR-DATA-01, 04, 06, 07, 08; NFR-EXT-01 to 04; NFR-A11Y-01; NFR-L10N-01, 02; NFR-PLAT-01, 02; NFR-OPS-01 to 04. Brief: "Goal", "In scope for Phase 1", "Out of scope". Folder: `docs/requirements/phase-1-ordering/`.

## Context

LEVEL eat's Phase 1 is a working ordering pilot for one store in New York. Two apps run side by side and must stay in sync: a customer phone app (browse, build, pay by mock, follow status) and a crew counter tablet (see the order queue, move orders on, mark items unavailable). Both read the same menu rules and wording, so they share code.

Forces:

- The phone app must install from the browser on iOS Safari and Android Chrome. The tablet runs full screen in a browser on a landscape iPad or Android tablet.
- The Roast brand source (`docs/briefs/brand/roast/`) is a React 18 component bundle (`components/bundle.js`, typed in `components/index.d.ts`). Matching it keeps the design work portable. The bundle ships no React runtime: the consuming app must supply React 18 and react-dom 18 (`docs/briefs/brand/roast/README.md`, "Using this system"). The tokens (`tokens.css`) are plain CSS variables and do not depend on React.
- Playwright must be able to test both apps end to end (`e2e/`, owned by the Test Author).
- Payment is mocked now and replaced in Phase 2 behind a `PaymentProvider` interface. No Apple Pay or Google Pay.
- Live updates are required, and each app must catch up on changes it missed while disconnected (see ADR 0003).
- The store is one store now, but every record carries a store ID so more stores fit later.
- Phase 1 runs only on the developer's machine and in CI. Hosting is a separate, later decision (ADR 0002).
- Nothing in the repo runs yet. Only the brief and brand source exist, so no existing code constrains the choice.

## Decision

Everything is TypeScript. Node 22 (from `.nvmrc`) runs the API and the tooling. pnpm (from the `packageManager` field) manages the workspace.

| Part | Choice | Where it lives | Build owner |
| --- | --- | --- | --- |
| Customer phone app | React 18, TypeScript, Vite. Installable PWA (web app manifest and icons) using `vite-plugin-pwa` (**Owner approved**). Targets iOS Safari and Android Chrome. | `apps/customer` | frontend-build |
| Crew tablet app | React 18, TypeScript, Vite. Runs full screen in a landscape iPad or Android tablet browser. | `apps/crew` | frontend-build |
| Design system | Tokens (`docs/design-system/tokens.css` is the only place raw values live) and React components. Built on the Roast bundle or its tokens, as Design Systems decides; the bundle needs React 18 and react-dom 18 from the consuming app (see Context). | `packages/design-system` | frontend-build |
| API | Node 22, Fastify 5, TypeScript. JSON over HTTPS for commands and reads. Live updates over WebSocket at `/ws`, using `@fastify/websocket` (**Owner approved**). One API instance in Phase 1 (ADR 0003). The folder is `apps/api` (owner decided, 2026-12-17). | `apps/api` | backend-build |
| Shared code | Types, rules, wording and the API contract, imported by both apps and the API. Validation with zod (**Owner approved**): every API request and every sync message is checked against a zod schema from this package. | `packages/shared` | backend-build |
| Storage | PostgreSQL 17 (decided by the owner) in Docker Compose for local work. Drizzle ORM with the `pg` (node-postgres) driver (**Owner approved**). Schema and migrations are committed (drizzle-kit generates them). Every business table has a non-null `store_id`, and every query is scoped by it on the server. | `apps/api` (schema and migrations) | backend-build |
| Real-time sync | Server is the only writer. Commands are HTTP POSTs. The server writes the change and an event in one transaction, then pushes the event to subscribed sockets. Each client resumes from its last sequence number, one number per stream (store, catalog, order). Details in ADR 0003. | `apps/api`, `packages/shared` | backend-build, frontend-build |
| Payments | `PaymentProvider` interface in the API. A `MockPaymentProvider` implements it with one always-succeeds test card and one always-declines test card. No card data is stored. | `apps/api` | backend-build |
| Staff sign-in | Staff account plus 4-digit PIN on the tablet, each staff member assigned to one store. PIN hashed with scrypt (Node's built-in `crypto.scrypt`, **Owner approved**). Lockout after 5 wrong PINs. The rules are ADR 0004; no sign-in code until it is Accepted (ADR 0003, Decision 14). | `apps/api` | backend-build |
| Unit tests | Vitest (**Owner approved**), one config style across the apps and `packages/*`. | every workspace package | frontend-build, backend-build |
| End-to-end tests | Playwright, with the suite in `e2e/` at the repo root. | `e2e/` | Test Author |
| Hosting | Not in Phase 1. Recommended option in ADR 0002. | none | none |

### Supporting choices (named in the decision, reasons given here; the owner should confirm)

- **Fastify 5** is the owner's choice. It has schema-based validation and a plugin system, and it works well with TypeScript.
- **Validation with zod** (**Owner approved**). zod is the one schema library for `packages/shared`, imported by both apps and the API, so the API contract and the sync messages (ADR 0003, Decision 9) have one definition. Fastify's JSON Schema route validation is not used for the contract, so there is one schema source, not two.
- **Drizzle** is the owner's choice. It stays close to SQL, has a small runtime, and has migrations through drizzle-kit.
- **`@fastify/websocket`** (**Owner approved**) is the Fastify plugin over `ws`. It is the smallest layer that gives WebSockets in Fastify. The sequence-number resume logic is ours in any case (ADR 0003), so a heavier library adds nothing.
- **`vite-plugin-pwa`** (**Owner approved**). It generates the customer app's manifest and service worker within the Vite build.
- **Vite** builds both apps. It is the bundler the owner chose for React 18 and it runs Vitest without a second build setup.
- **Vitest** for unit tests (**Owner approved**). It is Vite-native, so the apps and `packages/*` share one config style.
- **scrypt** for PIN hashing (**Owner approved**). Node's built-in `crypto.scrypt` is used, so it adds no package. ADR 0004 sets its parameters.
- **ESLint and Prettier** are the lint and format tools `CLAUDE.md` already names.
- **pnpm workspaces** wire the packages together. No extra monorepo tool (such as Turborepo) is added in Phase 1.

### Folder layout

`apps/customer`, `apps/crew`, `apps/api`, `packages/design-system`, `packages/shared`, `e2e/` (Test Author), `scripts/`, `.github/`, root config. The owner named `apps/customer` and `apps/crew` and placed the API with the backend. The owner decided `apps/api` for the API (2026-12-17). `.claude/hooks/layout.json` lists it.

### Seams for later phases

Phases 2 to 4 (real payments, POS, delivery apps) are added behind these, without a rewrite. Detail is in ADR 0006.

- **Order source** (NFR-EXT-01): every order records where it came from; Phase 1 writes `phone_app`.
- **Stable IDs** (NFR-EXT-02): menu items and options keep their ID across renames, price changes and seed reloads.
- **Integer cents** (NFR-EXT-03): all money, stored and on the wire.
- **One order-creation operation** (NFR-EXT-04): on the server, independent of the phone app.
- **`PaymentProvider`** (FR-PAY-07), and no POS, delivery or real payment code in Phase 1 (NFR-OPS-04).

### Fonts and third parties

The apps make no requests to other origins (NFR-PRIV-04). Fonts are files served by the apps themselves; the Roast bundle's Google Fonts import is not used. How the files are added is Design Systems' work; a font package, if proposed, is **pending owner approval**.

## Options considered

- **Next.js for the customer app.** Rejected. Server rendering is not needed for an installable app behind a login-free order flow. The owner chose Vite, and Vite is simpler to host as static files.
- **React Native or Expo for the phone app.** Rejected. The owner chose a PWA on iOS Safari and Android Chrome. One web codebase serves both phone and tablet, and it avoids app store accounts in Phase 1.
- **Express or Hono instead of Fastify.** Rejected in favour of the owner's choice of Fastify. Fastify's schema validation and plugin model fit the API contract in `packages/shared`.
- **Prisma instead of Drizzle.** Rejected in favour of the owner's choice of Drizzle. Drizzle keeps the SQL visible, which helps with the per-store scoping rules.
- **SQLite.** Would work for one store, but the owner chose PostgreSQL. It also avoids a migration when a second store or a hosted database arrives.
- **Firebase or Supabase for real-time and storage.** Rejected. Both need a vendor account and bring their own data and auth model. That is a cost and privacy decision the owner has not made, and it would tie the sync rules to a vendor.
- **Socket.IO instead of `ws`.** Rejected. It adds its own protocol and reconnect rules, and our resume-from-sequence rule would still have to be built on top.
- **Server-Sent Events plus POST.** A real option, since commands already go over HTTP. Not chosen because the owner asked for WebSockets. Revisit if WebSockets prove unreliable on iOS Safari.
- **Shared SPA framework for both apps (one app with two routes).** Rejected. The phone and tablet have different targets, install rules and test matrices, so separate apps keep the builds and tests clean.

## Consequences

Easier:

- One language, one set of shared types and rules, and one test runner style across the stack.
- The phone and tablet can share components and tokens without a native build.
- Playwright can drive both apps and check the 2-second sync target in one test.
- Adding a store is a `store_id` filter, not a schema change.

Harder:

- The Roast bundle needs React 18 and react-dom 18 supplied by the consuming app. Both apps pin React 18 and react-dom 18. The bundle reads `window.React` when it loads (per the brand check, `docs/reviews/design/04-roast-brand-check.md`), so Build must make React available there before the bundle runs, or Design Systems adapts the bundle's loading. That choice is Design Systems' (`docs/design-system/` has one writer). A move to React 19 needs the bundle checked first.
- Two React apps mean two builds and two sets of PWA and full-screen behaviour to test.
- Per-store write serialisation (ADR 0003) limits write throughput per store. Fine for one store; revisit for many.
- Keeping `packages/shared` in step with both apps needs discipline. Changes to the API contract go through the shared package only.

Risks:

- **iPad full screen.** Safari on iPadOS may not offer the browser Fullscreen API for a page the way Android Chrome does. The tablet may need to be added to the home screen to run without browser chrome. Needs a UX and Build check on a real iPad (`docs/reviews/design/01-architect-adr-0001.md`, open question 4).
- **Background sockets on phones.** Mobile browsers suspend WebSockets when the page is in the background. The apps must reconnect and resync when they come back (ADR 0003).
- **Local phone testing.** iOS PWA install and service workers need HTTPS on a real phone. The owner approved a **time-limited tunnel with access control, not left running** as the only method for this (see Security and privacy, "Phone testing"). The tunnel tool is Cloudflare Tunnel (`cloudflared`) with Cloudflare Access (**Owner approved**). It needs a Cloudflare account and a domain on Cloudflare, which must exist before the first use.
- **Library approvals.** Owner approved: `@fastify/websocket`, `pg`, Vitest, zod, scrypt for PIN hashing, and `vite-plugin-pwa`.

Revisit this ADR if: a second store is added, a real payment provider replaces the mock (Phase 2), POS or delivery integrations arrive (Phases 3 and 4), offline ordering is required, or the owner picks a host that cannot run long-lived WebSocket connections.

## Security and privacy

- **Who can reach what.** The public internet reaches the customer app and the public endpoints: read the menu and availability (public, no token), place an order, and read one order's status and events by its order token. The crew tablet and every staff endpoint require a staff sign-in and a store assignment. The database is reachable only from the API. In local Docker it binds to `127.0.0.1` only.
- **Order token.** Generated by the server with at least 128 random bits. Sent to the phone in the place-order response over HTTPS, and never shown again: a retry of the same attempt gets a **new** token for the same order, and earlier ones stay valid (ADR 0005). Sent by the app in the WebSocket `hello` message, or in a request header where one is possible (browsers cannot set headers on a WebSocket). Never in a URL path or query, so it stays out of access logs. The server stores only SHA-256 hashes, in `order_tokens` (see `docs/architecture/data-model.md`). Logs redact it. Phase 1 has no shareable status link, because a link would carry the token in the URL; if UX wants one, that needs a new ADR.
- **Network.** All traffic outside a developer's machine uses HTTPS and WSS. Local development uses plain HTTP on `localhost` only.
- **Local bind address.** The API, the app dev servers and the database bind to `127.0.0.1` by default, so nothing listens on a network address during development.
- **Phone testing (owner approved).** A real phone reaches the dev machine only through a tunnel, and only under these rules:
  - **Time-limited.** The tunnel opens for one test session with a set time limit of **2 hours maximum per session** (owner decision, 2026-12-17).
  - **Access controlled.** The tunnel's access check admits only the tester's own accounts or devices. A public, open URL is not allowed. The API keeps its normal sign-in and token checks behind the tunnel.
  - **Test data only.** Sample menu, test cards and sample staff PINs only. No real customer data and no real staff PIN goes through the tunnel.
  - **Shut down after each session.** The tunnel is closed, its URL and access are revoked, and the dev servers are stopped when the session ends. Nothing is left running overnight or between sessions.
  - **No secrets in tunnel logs.** Tokens and PINs stay out of tunnel and dev logs (see Logs).
  - The tunnel tool is Cloudflare Tunnel (`cloudflared`) with Cloudflare Access, admitting only listed tester emails or devices (**Owner approved**; needs a Cloudflare account and a domain on Cloudflare). Set the Access session length to match the 2-hour limit. Open check (confirm on the day): whether the plan allows that length. If it cannot be set, stop the tunnel by hand at or before 2 hours and revoke access. The steps are in `docs/architecture/deploy-checklist.md`, "Phone test on the developer's machine".
- **Secrets.** `DATABASE_URL`, `PIN_PEPPER` (ADR 0004) and any provider keys live in `.env` (gitignored) locally, and in the host's secret store when deployed (ADR 0002). `.env.example` holds placeholders only. No secret is committed.
- **Personal data stored.** Customer first name and mobile number; order items and totals; staff names, store assignment and PIN hashes (never the PIN itself); the mock payment outcome and a reference, not card numbers.
- **Retention** (owner decision; NFR-DATA-01, 04, 07 to 10). **90 days is the absolute limit for any copy of order data.** Live data is purged at **83 days** (a setting, 1 to 83), and backups of every kind are kept **7 days** at most. Only developer machines and CI, which hold made-up names and numbers, are exempt. **Every hosted server, test ones included, follows the limit, also while its API is stopped.** The purge rule is ADR 0003, Decision 13; the hosted rules are ADR 0002.
- **Masking.** Phone numbers are masked on the tablet after pickup or cancellation. The stored value is unmasked, and the server masks what it sends: the number is masked in the payload, not only in the UI, including replays of events stored before pickup (ADR 0003). **No column-level encryption** (NFR-SEC-11, approved at Gate 1); a hosted database and its backups are encrypted at rest by the host.
- **Log redaction (the one list; ADR 0003 and the deploy checklist point here).** Logs never contain phone numbers, PINs, tokens, attempt keys, setup codes or card details.
  - Never logged at all: request and response bodies (including the staff sign-in and place-order requests and their responses) and WebSocket message payloads, in both directions (including `hello`, events and snapshots).
  - Redacted wherever a field appears: `pin`, `pin_hash`, `mobile_number` (the mobile number field's name in `packages/shared`), `token`, `order_token`, `order_token_hash`, `staff_token`, `token_hash`, `attempt_key`, `attempt_key_hash`, `setup_code`, `setup_code_hash`, `PIN_PEPPER`, `card_number`, `expiry`, `security_code`, `authorization`, `cookie`, `set-cookie`.
  - Errors: database and validation errors can carry the values that caused them (for example query parameters). Log the error code, constraint or field path, never the values.
  - Server commands print the setup code to the operator's terminal, not through the logger (ADR 0004).
  - Build test: a failed PIN, a first-run setup, a placed order, a retry and a failed database write of an order leave no PIN, setup code, mobile number, token, attempt key or card number in the log.
- **Scoping.** Store scoping is enforced on the server for every query and socket subscription. The client is never trusted to pick its store.

## Requirements

- Serves (brief): "Goal", "In scope for Phase 1", "Out of scope".
- FR-MENU-02; FR-CHK-01; FR-PAY-01, 02, 03, 07, 08; FR-QUEUE-09; FR-AUTH-01, 02, 03; FR-APP-01, 02, 03.
- NFR-SYNC-01, 02, 03, 05; NFR-SEC-01 to 04, 06 to 11, 13; NFR-PRIV-01, 04; NFR-DATA-01, 04, 06, 07, 08; NFR-EXT-01 to 04; NFR-A11Y-01; NFR-L10N-01, 02; NFR-PLAT-01, 02; NFR-OPS-01 to 04.

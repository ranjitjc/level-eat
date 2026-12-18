# System overview

Phase 1 is a one-store ordering pilot in New York. Two React apps share one API. The API owns all state, writes it to PostgreSQL, and pushes changes to both apps over WebSockets.

## The parts

| Part | What it is | Runs where (Phase 1) | Decided in |
| --- | --- | --- | --- |
| Customer app (`apps/customer`) | React 18 PWA for the phone (iOS Safari, Android Chrome) | Developer's machine (Vite dev server, or a static build) | ADR 0001 |
| Crew app (`apps/crew`) | React 18 full-screen tablet app (landscape iPad or Android tablet) | Developer's machine | ADR 0001 |
| API (`apps/api`) | Node 22.18+, Fastify 5, TypeScript run directly (no build). HTTP commands and reads, WebSocket `/ws` | Developer's machine, and CI for tests | ADR 0001, 0003, 0009 |
| Shared code (`packages/shared`) | Types, rules, wording, API contract | Built into each app and the API | ADR 0001 |
| Design system (`packages/design-system`) | Tokens and components | Built into both apps | ADR 0001 |
| Database | PostgreSQL 17 (owner decision) with Drizzle; every record has a `store_id` | Docker Compose on the developer's machine | ADR 0001 |
| Payment | `PaymentProvider` interface with a mock. No real charges. | Inside the API | ADR 0001, 0006 |
| Staff sign-in | Sign-in name and PIN, 12-hour token | Inside the API | ADR 0004 |
| Server commands | `purge`, setup code, manager reset, hours | Run by hand (and `purge` hourly on a hosted server) from the API build | ADR 0002, 0004 |
| End-to-end tests (`e2e/`) | Playwright against the running apps | Developer's machine and CI | ADR 0001 |
| Hosting | Render, decided by the owner. Not used in Phase 1 until go-live. | None now | ADR 0002 |

Outside services in Phase 1: none. No SMS, push, payment provider or analytics. Phase 2 adds a real payment provider behind the same interface.

### Design-system notes

- The Roast brand bundle (`docs/briefs/brand/roast/components/bundle.js`) is a React 18 component library. It ships no React runtime, so the consuming app must supply **React 18 and react-dom 18**. Both apps use React 18 and react-dom 18 (ADR 0001).
- The bundle reads `window.React` when it loads, so React must be available there before the bundle runs. How that is wired is a Design Systems and Build step in `packages/design-system`.
- The tokens (`tokens.css`) are plain CSS variables and do not depend on React.

## How they talk

- Phone and tablet send **commands** to the API over HTTPS (for example place order, move order on, mark item unavailable).
- The API sends **events** to subscribed apps over WebSocket (`/ws`). The phone gets the public menu and availability (`catalog`) and its own order's events (`order`). The tablet gets all events for its store (`store`). Each stream has its own sequence numbers (ADR 0003).
- Each app keeps a **sequence cursor** and resumes from it after a reconnect (see [real-time sync](real-time-sync.md) and ADR 0003).
- The API alone talks to the database. Apps never see the database.
- The API alone calls the payment provider.
- In development and CI the apps call `/api` and `/ws` on their own origin, and Vite proxies to the API (ADR 0007). Ports: API 3000, customer 5173, crew 5174.
- Place-order carries an attempt key, so a lost reply can be retried safely (ADR 0005).
- Every order goes through one server operation that records its source (ADR 0006).
- The apps load nothing from other origins, fonts included.

## Diagram

```mermaid
flowchart LR
  subgraph Phone["Customer app (phone PWA)"]
    C[apps/customer]
  end
  subgraph Tablet["Crew app (tablet)"]
    R[apps/crew]
  end
  subgraph API["API (apps/api, Node 22 + Fastify)"]
    H[HTTP commands and reads]
    W[WebSocket /ws]
    P[PaymentProvider - mock]
  end
  DB[(PostgreSQL + Drizzle<br/>store_id on every record)]

  C -- "HTTPS commands" --> H
  R -- "HTTPS commands" --> H
  H -- "one transaction:<br/>change + event" --> DB
  H --> P
  W -- "events after commit" --> C
  W -- "events after commit" --> R
  C -. "WSS, resume from cursor" .-> W
  R -. "WSS, resume from cursor" .-> W
```

## Repo layout

- `apps/customer`, `apps/crew`, `apps/api`: the product apps and the API (`apps/` rule in `CLAUDE.md`).
- `packages/design-system`: tokens and components (Build, frontend).
- `packages/shared`: types, rules, wording and the API contract (Build, backend).
- `e2e/`: Playwright suite (Test Author).
- `scripts/`, `.github/`, root config: backend-build.

## Running it locally (Phase 1)

Once the apps exist, the usual path is: start PostgreSQL with Docker Compose, run migrations and seed the sample menu, then start the API and the two apps. The exact commands go in `CLAUDE.md` when Build adds `pnpm dev`. The API, the apps and the database bind to `127.0.0.1`. A real phone reaches the dev machine only through a time-limited, access-controlled tunnel that is shut down after each test session. The limit is 2 hours per session (owner decision). The tool is Cloudflare Tunnel with Cloudflare Access (owner approved; needs a Cloudflare account and domain) (ADR 0001, "Phone testing"; steps in `deploy-checklist.md`).

## Where to look next

- Decisions: `docs/adr/README.md` (0001 to 0007).
- Sync details: `real-time-sync.md`.
- Tables: `data-model.md`.
- Going live: `deploy-checklist.md`.

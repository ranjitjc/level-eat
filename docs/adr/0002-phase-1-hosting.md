# 0002. Phase 1 hosting

- Status: Accepted (2026-12-17); the API build and the purge job's settings amended by [ADR 0009](0009-api-runtime-and-settings.md) (Proposed, 2026-12-18). Approved by the Code Reviewer (`docs/reviews/design/15-code-reviewer-adrs-gate1.md`). The paid Render Cron Job, not covered by that review, was approved by the owner at gate 2 (18 Dec 2026; decisions log in `docs/plan/phase-1-tasks.md`). History: proposed 2026-12-17. Revised 2026-12-17 after the Code Reviewer's review (`docs/reviews/design/02-code-reviewer-adrs.md`) and the owner's decisions (`docs/reviews/design/05-architect-owner-decisions.md`). The owner decided the host: **Render** (2026-12-17). The owner must create the Render account and accept the monthly cost before go-live. The region and free-tier checks below stay open until the decision day.
- Date: 2026-12-17. Updated 2026-12-17 after Gate 1 (`docs/reviews/design/12-architect-gate1-updates.md`): backup limit, and purging while the API is stopped.
- Requirements: NFR-SYNC-01, 02, 03, 05; NFR-SEC-09, 10, 11; NFR-DATA-01, 04, 05, 07, 09; NFR-OPS-01. Serves the brief's "Goal" and the owner's rule that Phase 1 runs only on the developer's machine and in CI.

## Context

Phase 1 runs only on the developer's machine and in CI (owner's answer). Nothing is deployed to the public internet during Phase 1. The owner still wants a named host and a deploy checklist ready, so the pilot can go live when the owner chooses.

What a host must do for this stack (ADR 0001):

- Run a Node 22 API that keeps long-lived WebSocket connections open (`/ws`). Serverless functions that time out or sleep do not fit.
- Serve two static React builds (customer and crew) over HTTPS.
- Run PostgreSQL 17 (version decided by the owner, ADR 0001) with backups, private networking to the API, and encryption at rest.
- Keep secrets out of the repo.
- Sit close to New York (the pilot store) to keep the sync target realistic.

## Decision

**Host: Render, decided by the owner (2026-12-17).** Region: US East (Virginia), as recommended. Fly.io was the alternative (Options considered). Nothing is set up on the host until the owner creates the account.

The decision is:

- The API is a Render web service running the Node 22 build from `apps/api`, with the health check and WebSocket support enabled. It runs **one instance** (ADR 0003, Decision 10), so the instance count is set to 1 and not raised without a new ADR.
- PostgreSQL is Render's managed PostgreSQL, in the same region, on a paid plan that keeps backups. The API connects over Render's private network.
- The customer app and the crew app are each a Render static site, each on its own domain. The API's allowed origins list (CORS and WebSocket origin check) names both.
- **Deploy trigger.** Deploys are started by hand, from a release tag on `main` (`v0.1.0` for Phase 1), after the Release Reviewer's go decision. Automatic deploy on every push is off. Only code merged to `main` through a pull request can be tagged. Secrets live in Render's environment settings, not in the repo.
- **Latency.** The pilot store and the API region are both on the US East coast, so the round trip from the store to the API is short. Open check: Render's region list and measured latency are not checked yet. They are checked on the decision day (see Risks).

### The 90-day limit on the host

These rules apply to **every hosted server, test ones included**. Only developer machines and CI are exempt.

- **Backups of every kind are kept 7 days at most** (NFR-DATA-04). Render's documentation, checked 2026-12-17 ([Recovery and backups](https://render.com/docs/postgresql-backups)): point-in-time recovery covers 3 days on a Hobby workspace and 7 days on Pro or higher, and logical exports are retained 7 days on every plan. Both fit. Check again on the deploy day. The page does not say the windows can be changed, so a longer window in future would break the rule.
- **No other copies.** No downloaded export, no `pg_dump` to other storage, no copy of hosted data to a laptop, CI or a test server. A database instance created by a restore is a copy: after switching over, remove the other one (with the owner's say).
- **Restore.** The API runs the purge before it starts listening (NFR-DATA-05).
- **While the API is stopped** (NFR-DATA-09): the purge is also a command in the API build (`purge`), run **hourly by a Render Cron Job**, a service separate from the API, so stopping or suspending the API does not stop it. **Approved by the owner at gate 2 (18 Dec 2026):** it is a paid service (Render states a minimum of $1 a month per cron job; check on the day). It uses the same `DATABASE_URL` and `PURGE_AGE_DAYS`. It is hourly because, with 7-day backups, a row purged a day late could sit in a backup past day 90.
- **Shutting a deployment down or suspending it** (database, cron job or account): first delete all order data (`purge --all`), then stop. The cron job cannot run if the whole account or the database is suspended, so a hosted database is never left suspended with order data in it.
- **Watching it.** A failed purge run must notify the owner (Render's failure notification).

Full steps are in `docs/architecture/deploy-checklist.md`. Phase 1 needs none of this to be set up until the owner says so.

## Options considered

- **Render (decided by the owner, 2026-12-17).** Supports Docker and Node web services, long-lived WebSocket connections, static sites, and managed PostgreSQL with backups. Simple to run for one store. The free tier is not suitable: its web services sleep after idle time, and its free PostgreSQL expires after a short trial period (check current terms before deciding). Cost: paid instances for the API and database, plus free static sites.
- **Fly.io.** Good option. Has a New York-area region, runs Docker containers, supports WebSockets, and offers managed PostgreSQL. Billing is usage-based and more involved to predict. It needs more hands-on operations (regions, machines, volumes) for a team new to it. Chosen only if the owner prefers its region and Docker-first model.
- **A single virtual server (VPS) with Docker Compose.** Cheapest on paper, but the team would run TLS certificates, backups, updates and monitoring. For a pilot with personal data, the risk is higher. Rejected.
- **Serverless (Vercel, Netlify, or Lambda-style functions) for the API.** Rejected. Long-lived WebSocket connections and the sync model in ADR 0003 do not fit short-lived functions.
- **Keep the pilot on the developer's machine.** Valid for demos only. Does not meet the goal of a working pilot for a store.

## Consequences

Easier:

- Managed PostgreSQL backups and TLS certificates come with the host.
- One dashboard for the API, database and two static sites.
- The deploy checklist can be written against one host.

Harder:

- Paid tiers have monthly costs. The owner must accept them before deploy.
- Host-specific settings (health check path, WebSocket proxy timeouts, environment variables) have to be verified on the host, not assumed.
- A second host would mean rewriting the checklist.

Risks:

- The host's WebSocket idle timeout or proxy could drop connections. ADR 0003 needs heartbeats and resync to recover.
- Host prices, plan names and free-tier terms change. Open check: check them on the day of the decision, and record the date checked in the checklist.
- A store-serving pilot has real customer data. A public deploy needs the security checks in the deploy checklist before go-live.

Revisit if: the owner changes the host to Fly.io (a new ADR would supersede this one), the pilot needs more than one region, or the host's WebSocket support does not meet the sync target in a load test.

## Security and privacy

- **Who can reach what.** Public internet: the two static sites and the API's public HTTPS endpoints. Staff endpoints need a staff sign-in. The database has no public address and accepts connections only from the API service.
- **Encryption.** HTTPS and WSS for all public traffic, with host-managed certificates. The database encrypts data at rest on the host. Backups are encrypted by the host.
- **Secrets.** Stored in the host's secret or environment settings. Never in the repo, never in logs. Rotated when a staff member with access leaves.
- **Account security.** The owner's host account uses two-factor sign-in. Team members do not share a login.
- **Personal data.** Customer first name and mobile number, and staff PIN hashes, are stored on the host. Retention and masking rules are in ADR 0001; the host rules are above, "The 90-day limit on the host". The database is encrypted at rest and the number is not encrypted at column level (NFR-SEC-11).
- **Region.** The pilot store is in New York. The chosen region (US East) keeps data in the United States. Confirm this matches the owner's data policy.

## Requirements

- Serves (brief): "Goal", and the owner's deployment rule for Phase 1.
- NFR-SYNC-01, 02, 03, 05; NFR-SEC-09, 10, 11; NFR-DATA-01, 04, 05, 07, 09; NFR-OPS-01.

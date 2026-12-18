# Deploy checklist

For the owner's go-live. Phase 1 does not deploy until the owner chooses to. Host: **Render**, decided by the owner (ADR 0002). If the owner changes the host, rewrite the host-specific steps and record a new ADR that supersedes ADR 0002.

## Before you start

- [ ] Owner has created the Render account, accepted the monthly cost, and ADR 0002 is Accepted.
- [ ] Host plan names, prices and free-tier terms checked on the day. Date checked: ____.
- [ ] Release is tagged `v0.1.0` after the Release Reviewer's go decision.
- [ ] Two-factor sign-in on the host account. No shared logins.

## Accounts and regions

- [ ] Open check (decision day, ADR 0002): confirm US East (Virginia) is still the right region from Render's region list and measured latency.
- [ ] Create the PostgreSQL instance in US East (Virginia), paid plan with backups.
- [ ] Create the API web service in the same region, on a paid plan (no sleep).
- [ ] Set the API web service to **one instance** (instance count 1, no autoscaling). Phase 1 runs one API instance (ADR 0003, Decision 10); more needs a new ADR first.
- [ ] Set the deploy trigger to manual, from the release tag (`v0.1.0`), with automatic deploy off (ADR 0002).
- [ ] Create two static sites: customer and crew, each with its own domain.
- [ ] Confirm backup retention on the host is no longer than the 90-day order rule allows (ADR 0002).

## Configuration

- [ ] Set `DATABASE_URL` (host's private connection string) in the host's secret settings.
- [ ] Set the session or token signing key (generated, at least 32 random bytes).
- [ ] Set the allowed origins to the two app domains only (CORS and WebSocket origin check).
- [ ] Confirm production logs follow the redaction list (ADR 0001, "Log redaction"): place a test order and fail a PIN once, then search the logs for the number, the PIN and the token.
- [ ] No default or test staff PIN exists in production. Staff PINs are set by the owner.
- [ ] `.env.example` has placeholders only. Nothing secret is in the repo.

## Database

- [ ] Run the migrations from the committed Drizzle files. Do not hand-edit tables in production.
- [ ] Load the sample menu and store hours (seed). Replace sample data with the real menu before go-live, through the owner's process.
- [ ] Set the store's time zone to America/New_York and confirm hours and holidays.
- [ ] Turn on the 90-day purge job and confirm it runs on a test order. Confirm it removes the order, its items, its `payments` rows and its `order_token_hash`, clears the payload of its `store_events` rows, and that a replay across them shows no gap (ADR 0003, Decision 13).

## Network and security

- [ ] HTTPS works on both app domains with valid certificates.
- [ ] WSS works through the host's proxy: open `/ws` from each app, send `hello`, get `replay` or `snapshot`.
- [ ] Check the WebSocket idle timeout against the heartbeat (ADR 0003).
- [ ] Database is not reachable from the public internet.
- [ ] Rate limits are on for the order endpoint and the staff sign-in (PIN lock after 5 wrong tries).

## Smoke test (on the live URLs, on a real phone and tablet)

- [ ] Phone: open the customer app, install it to the home screen (iOS Safari and Android Chrome).
- [ ] Place a test order with the test card that succeeds. Confirm it shows on the tablet within 2 seconds.
- [ ] Move the order through Received, In progress, Ready, Picked up on the tablet. Confirm the phone follows within 2 seconds.
- [ ] Place an order with the declining test card. Confirm the decline shows and no order is created.
- [ ] Turn the phone's Wi-Fi off, make a change on the tablet, turn Wi-Fi on. Confirm the phone catches up within 5 seconds.
- [ ] Mark an item unavailable. Confirm the phone flags it in the cart before checkout.
- [ ] Confirm a phone number shows masked on the tablet after pickup.
- [ ] Sign in on the tablet with a staff PIN. Confirm a wrong PIN five times locks the account.

## Phone test on the developer's machine (Phase 1, before go-live)

Owner approved (ADR 0001, "Phone testing"). Use this only to test the local apps on a real phone or tablet. Nothing else may be exposed.

- [ ] Only the local API and apps are started. Everything binds to `127.0.0.1`.
- [ ] The tunnel tool is Cloudflare Tunnel (`cloudflared`) with Cloudflare Access (owner approved). It needs a Cloudflare account and a domain on Cloudflare.
- [ ] Open the tunnel for this session only, with a time limit of 2 hours maximum per session (owner decision, ADR 0001). Set the Access session length to match. Open check (confirm on the day): if it cannot be set on the plan, stop the tunnel by hand at or before 2 hours and revoke access.
- [ ] Access control is on: only the tester's own accounts or devices can reach the tunnel. No open URL.
- [ ] Test data only: sample menu, test cards, sample staff PINs. No real customer data and no real staff PIN.
- [ ] Run the phone checks (install to the home screen, one order, status follows, sync within 2 seconds).
- [ ] Shut down after the session: close the tunnel, revoke its URL and access, stop the dev servers. Confirm nothing is still listening on a network address.
- [ ] Never leave the tunnel running between sessions or overnight.

## Go-live and after

- [ ] Note the rollback step: redeploy the previous build, and the migration plan (forward-only, tested on a copy).
- [ ] After any database restore or reseed, reload the tablet and any other open app (ADR 0003, Consequences).
- [ ] Owner has the monitoring and log access they need.
- [ ] Record the deploy date, the host plan and the version in `docs/releases/`.

# 0004. Staff sign-in: PIN, sessions, lockout, setup code

- Status: Proposed (2026-12-17). Becomes Accepted when the Code Reviewer approves it (`docs/adr/README.md`). **Until then no staff sign-in code, no staff token code, no staff command and no `store` subscription is written** (ADR 0003, Decision 14).
- Date: 2026-12-17. Revised 2026-12-17 after `docs/reviews/design/15-code-reviewer-adrs-gate1.md` (M1, M2, m1 to m3).
- Requirements: FR-AUTH-01 to 12; NFR-SEC-03, 04, 05, 06, 08, 09; NFR-DATA-06, 10.

## Context

Crew sign in on a shared tablet with a staff account and a 4-digit PIN (FR-AUTH-01). The crew queue is on the demo path, so sign-in and first-run setup are too. Forces:

- A 4-digit PIN has 10,000 values. No hashing cost makes it safe on its own, online or offline.
- Once hosted, the sign-in endpoint is reachable from the public internet.
- Lockout after 5 wrong PINs lasts until a manager or a server command clears it (FR-AUTH-03, 09, 10). That also lets a stranger who knows a sign-in name lock it on purpose.
- One API instance (ADR 0003, Decision 10). scrypt is owner approved (ADR 0001). No new library is wanted.

## Decision

### PIN hashing

- `scrypt` from `node:crypto`, the asynchronous form: **N = 32768, r = 8, p = 3**, 32-byte key, 16-byte random salt per PIN, and **`maxmem` set to 64 MiB** (these values need just over Node's 32 MiB default, which would throw).
- A **pepper**: the input to scrypt is `HMAC-SHA-256(PIN_PEPPER, pin)`. `PIN_PEPPER` is at least 32 random bytes, held in the environment, not in the database. A copy of the database alone then cannot be used to guess PINs.
- Stored as one string that carries its parameters (`scrypt$32768$8$3$<salt>$<key>`), so they can be raised later. Compared with `timingSafeEqual`. A PIN is exactly 4 digits and is never stored, logged or sent back.

### Accounts and sign-in

- Each account has a **sign-in name**, unique per store, case-insensitive, from seed data. The request is `{ store_id, sign_in_name, pin, device_id }`.
- **Not decided here:** whether the crew tap a name or type it, and so whether a signed-out tablet may list staff names. It waits for the owner. No list endpoint is built until then; the request above is the same either way.
- **A successful sign-in** replies `{ staff_token, expires_at, display_name, sign_in_name, role }`.
- **Refusals** use the shared error shape (ADR 0007), checked in this order:

| Case | `error.code` | Also in `error` | Counts toward the account lock |
| --- | --- | --- | --- |
| A rate limit is reached | `rate_limited` (429) | retry time | no |
| Unknown name (one scrypt against a dummy hash first) | `invalid_credentials` | | no account |
| The account has no PIN | `no_pin` | `role` | no |
| The account is already locked | `account_locked` | `role` | no (already locked) |
| Wrong PIN, attempts 1 to 4 | `invalid_credentials` | | yes |
| Wrong PIN, **the 5th** | `account_locked` | `role` | yes |

- `role` (`manager` or `crew`) lets the app choose the crew or manager wording. A `manager` with `no_pin` is sent to first-run setup.
- **What this reveals to a signed-out caller** who knows the store ID and guesses a sign-in name: that the account exists, and that it has no PIN or is locked, with its role. It reveals no PIN, staff ID or session. An account with no PIN cannot be signed in to by anyone. This is accepted so that staff are told what to do. `no_pin` and `account_locked` replies still count toward the device, IP and store rate limits, which slows guessing names.

### Lockout and unlock

- `staff.failed_attempts` is stored. **Locked means `failed_attempts >= 5`** (FR-AUTH-03); there is no timed unlock.
- The attempt is counted **before** the PIN is checked, in one conditional update (`set failed_attempts = failed_attempts + 1 where id = ? and failed_attempts < 5`). No row updated means locked. A correct PIN resets the count to 0 (FR-AUTH-04). Parallel guesses therefore cannot get more than 5 checks.
- A lock refuses new sign-ins for that account only. It does **not** end sessions already open, so nobody can push a working crew off the tablet by guessing.
- **Crew unlock:** a manager session sets a new PIN for a crew account of the same store (FR-AUTH-08, 09; NFR-SEC-05). This resets the count and revokes that account's sessions.
- **Manager unlock:** a documented server command clears the manager's PIN, **sets `failed_attempts` to 0**, revokes their sessions and issues a new setup code, in one transaction (FR-AUTH-10). Setup also sets `failed_attempts` to 0. There is no HTTP endpoint for the command.

### Rate limits

Counted on **failed** sign-ins and setup-code tries, over a sliding 15 minutes, in the API's memory. A limited request gets 429 `rate_limited` with a retry time, and does **not** count against the account.

| Scope | Limit | What "device" or "store" means |
| --- | --- | --- |
| Account | 5 consecutive wrong PINs, then locked (stored in the database) | |
| Device | 10 failures | A random 128-bit ID the crew app creates, keeps in `localStorage` and sends with each try. It is not proof of anything; the other limits hold if it is faked. |
| Client IP | 20 failures | Behind a host proxy, trust only the proxy's own forwarded address. |
| Store | 40 failures | All devices. When reached, **new sign-ins for the store pause** until the window clears. Open sessions keep working and no account is locked by this. |

The counter is taken before the PIN check and given back on success, so a parallel burst cannot slip past. The numbers are settings, so tests can lower them.

### Sessions and tokens

- On success the server creates a token of **32 random bytes** and stores only its SHA-256 hash in `staff_sessions` (`store_id`, `staff_id`, `token_hash`, `device_id`, `created_at`, `expires_at`, `revoked_at`). It is an opaque token: **no signing key exists**.
- **Lifetime: 12 hours from sign-in, not extended by use** (FR-AUTH-12). The server's clock decides.
- **Scope: one staff account in one store.** The server takes the store and role from the session and the `staff` row, never from the request (NFR-SEC-04). A request that names another store's data gets "not found".
- **Storage on the tablet:** `localStorage` on the crew app's origin: the token, `expires_at`, the display name and the role (for screens only; the server never trusts it). A reload during a shift stays signed in.
- **Use:** `Authorization: Bearer` on HTTP; `staff_token` inside `hello` on the WebSocket. Never in a URL or a cookie. Every staff endpoint goes through one shared guard (NFR-SEC-03).
- **End:** sign-out (FR-AUTH-11), expiry, a PIN reset or the manager reset command revoke the session. A `hello` with a bad token gets `{ type: "unavailable", stream: "store", reason: "unauthorized" }`. An open `store` socket is closed with code **4401** when its session expires or is revoked; the once-a-second head tick (ADR 0003, Decision 7) re-checks the sessions of subscribed sockets, so a change made by a server command is seen too. On 4401, sign-out or its own `expires_at`, the crew app deletes the token and clears the orders from memory and screen.

### First run and the setup code

- The seed creates the store and one manager account with no PIN (FR-AUTH-05).
- A server command creates the **setup code**: 10 characters of Crockford base32 (50 random bits). It is printed once to the terminal of the person who ran the command, not through the logger. The server stores only its SHA-256 hash, on the manager's row.
- It works **once** (FR-AUTH-07), **expires after 24 hours**, and running the command again replaces it. The command refuses when the manager already has a PIN (use the reset command).
- **Is setup needed?** A signed-out `GET` for a store returns only `{ setup_required }`: true when the store's manager has no PIN. The crew app uses it to choose between setup and sign-in.
- `POST` setup with `{ store_id, setup_code, pin, device_id }` sets the PIN (FR-AUTH-06) with **one conditional update** that also clears the code:

  ```sql
  update staff set pin_hash = :new, failed_attempts = 0,
         setup_code_hash = null, setup_code_expires_at = null
   where id = :manager and pin_hash is null
     and setup_code_hash = :code_hash and setup_code_expires_at > :now
  ```

  Only the request whose update changes the row succeeds. In the same transaction it creates a session, and the reply has the **same shape as a successful sign-in**, so the manager lands signed in. If the reply is lost, trying again gets `setup_done` and the manager signs in.
- **Refusals:**

| Case (checked in this order) | `error.code` |
| --- | --- |
| A rate limit is reached | `rate_limited` (429, with a retry time) |
| The PIN is not 4 digits | `invalid_field`, `field: "pin"` |
| The manager already has a PIN (the code was used, or setup was done elsewhere) | `setup_done` |
| The code matches but is more than 24 hours old | `setup_code_expired` |
| Any other code (wrong, replaced, or none issued) | `setup_code_invalid` |

  `setup_code_invalid` and `setup_code_expired` count toward the rate limits.

## Options considered

- **argon2 or bcrypt.** Rejected. Each adds a native package; scrypt is built in and approved.
- **A lower or higher scrypt cost.** These values are one of OWASP's listed equivalent scrypt settings (32 MiB). A larger memory cost slows every sign-in on a small instance and still cannot save a 4-digit PIN; the pepper and lockout do that.
- **Signed tokens (JWT).** Rejected. They cannot be revoked at once without a server list, and they need a signing key.
- **HttpOnly cookie.** Better against script theft. Rejected: on Render the apps and API sit on separate sites, Safari blocks such cross-site cookies, and it would need CSRF protection. Revisit if the apps and API share one domain.
- **`sessionStorage` or memory only.** Rejected: a reload or a closed tab would sign the crew out in mid-shift.
- **Tablet enrolment (only a registered tablet may try a PIN).** The real fix for remote lockout. Not in the requirements and adds a setup step. Recommended before hosting; a new ADR if taken.
- **A rate-limit library.** Not needed with one instance.

## Consequences

Easier: no new dependency, no signing key, revocation is a database update.

Harder and risks:

- Someone who knows the store ID and sign-in names can lock accounts, or trip the store pause, from outside. Acceptable on a developer machine; **decide on tablet enrolment (or an equivalent) before hosting**.
- Rate-limit counters are lost on restart. The account lock is not.
- A script injected into the crew app could read the token. The app loads no third-party code (NFR-PRIV-04), and the token lasts 12 hours at most.
- Losing or changing `PIN_PEPPER` invalidates every PIN: reset the manager by command, then the crew.
- After a database restore, revoke all sessions (deploy checklist).

Revisit if: a second API instance, more than a handful of stores, longer PINs, or any hosted deployment.

## Security and privacy

- **Who can reach what.** Anonymous: sign-in and setup, both rate limited, and the setup-needed check (one boolean). What sign-in replies reveal is set out in "Accounts and sign-in". Crew: their store's queue, status changes and availability. Manager: the same, plus crew PINs. Server commands: whoever has shell access to the host or machine.
- **Network.** PIN, setup code and token cross only over HTTPS or WSS, except on `localhost` (NFR-SEC-10).
- **Secrets.** `PIN_PEPPER` and `DATABASE_URL` in `.env` or the host's secret store; `.env.example` holds placeholders (NFR-SEC-09).
- **Logs.** No PIN, setup code, staff token or hash (ADR 0001, "Log redaction"). Log failed sign-ins with staff ID, device ID and IP, not the typed name.
- **Personal data.** Staff name, sign-in name, store, role, PIN hash, while the account exists. Session rows hold a device ID; they are deleted 7 days after they expire, by the hourly job (ADR 0003, Decision 13). Developer and CI data is made up.

## Build tests

Wrong PIN five times locks; 20 parallel wrong PINs check at most 5; a limited request does not raise the count; the 5th wrong PIN replies `account_locked`; **lock the manager, run the reset command, finish setup, sign in: it succeeds**; a no-PIN account replies `no_pin` and its count stays 0; the setup code works once and not after expiry; **two concurrent setup requests with the right code: exactly one succeeds, the other gets `setup_done`**; the setup reply's token works; a token is refused after 12 hours (controlled clock), after sign-out and after a PIN reset; the open `store` socket closes; a second store's data is not reachable; no PIN, code or token in logs or tables.

## Requirements

FR-AUTH-01 to 12; NFR-SEC-03, 04, 05, 06, 08, 09; NFR-DATA-06, 10. No requirement yet states the rate limits or the setup-code expiry; raised to Requirements in `docs/reviews/design/12-architect-gate1-updates.md`.

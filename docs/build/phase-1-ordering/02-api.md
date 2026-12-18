# 2. API contract as built

The source is `packages/shared/src` (`@level-eat/shared`): zod schemas, types, paths (`PATHS`), rules and wording. Apps import it and keep no copy.

## HTTP

JSON only. Errors: `{ error: { code, ... } }` (`ERROR_CODES`). Staff calls send `Authorization: Bearer <staff_token>`.

| Method and path | Body | Reply |
| --- | --- | --- |
| `GET /api/health` | | `{ ok: true }` |
| `GET /api/stores/:store/menu` | | `menuResponseSchema`: store, `catalog_seq`, menu, `unavailable`, `ordering { accepting, next_opens_at }` |
| `POST /api/stores/:store/orders` | `placeOrderRequestSchema` | 200 with `placeOrderResponseSchema` (`accepted`, `declined`, `rejected`). Anything else leaves the attempt unresolved |
| `GET /api/stores/:store/setup` | | `{ setup_required }` |
| `POST /api/staff/setup` | `{ store_id, setup_code, pin, device_id }` | session. Errors: `rate_limited`, `invalid_field` (pin), `setup_done`, `setup_code_expired`, `setup_code_invalid` |
| `POST /api/staff/sign-in` | `{ store_id, sign_in_name, pin, device_id }` | session. Errors: `rate_limited` (`retry_after_seconds`), `invalid_field`, `invalid_credentials`, `no_pin` and `account_locked` (with `role`) |
| `POST /api/staff/sign-out` | none (send no `Content-Type`) | 204 |
| `POST /api/staff/pin` (manager) | `{ sign_in_name, pin }` | 204; `forbidden`, `not_found` |
| `POST /api/staff/orders/:order/status` | `{ from, to, reason? }` (reason exactly when cancelling) | `{ order }`; 409 `status_conflict` with `error.order` |
| `POST /api/staff/availability` | `{ target_type, target_id, available }` | the same object |

Session reply: `{ staff_token, expires_at, display_name, sign_in_name, role }`.

Control characters are refused: `invalid_field` (`first_name`) on an order, and no match for a sign-in name. None of this changes `packages/shared`.

Limits: body 32 KB; `device_id` 16 to 64 of `A-Z a-z 0-9 _ -`; failed sign-ins and setup tries 10 per device, 20 per IP, 40 per store in 15 minutes.

## WebSocket `/ws`

Schemas in `sync.ts`. The `Origin` header must be in `ALLOWED_ORIGINS`. `hello` within 5 seconds; 20 subscriptions and 20 hellos per socket; a socket serves one store. One token may hold 20 subscriptions across sockets, and one IP 200 sockets. Past the token limit the server closes the socket with 1013 and past the IP limit with 1008; a limit is never answered with `unavailable`, which means purged. `createSyncClient` reconnects with its back-off. Server messages: `snapshot`, `replay`, `event`, `head` (every second), `unavailable`. A store socket is closed with 4401 when its session ends.

- Order and catalog streams carry no name, number or staff identity. Store events and snapshots carry `first_name`, and `mobile_number` until pickup or cancellation, then `mobile_last4`.
- `unavailable` carries `ref` (position in that hello) and `hello` (which hello on this socket, from 1).
- Events: `order_placed`, `status_changed` (each with the whole order), `availability_changed`, or `purged: true`.

## For the apps (Frontend Build)

- Use `createSyncClient` (`sync-client.ts`) rather than the raw socket:

  ```ts
  const sync = createSyncClient({
    createSocket: () => new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`),
    onChange: (state) => render(state), // connection, catalog, store, orders
    onUnauthorized: () => forgetStaffToken(), // crew app
  });
  sync.start();
  sync.subscribeCatalog(DEFAULT_STORE_ID);
  ```

  Call `sync.setOnline(false/true)` on the browser's offline and online events, and `sync.resync()` when the page becomes visible. `state.connection` drives the R-CON banner (`live` or `idle` means no banner). `state.orders[id]` is `null` while loading and `gone` once the server no longer has it.
- Folders `apps/customer` and `apps/crew`, each with a `dev` script. Ports 5173 and 5174 (`strictPort`), proxying `/api` and `/ws` (`ws: true`) to `http://127.0.0.1:3000` in dev and preview. Leave the `Origin` header as the browser sent it, and open the apps as `localhost`: other origins are refused.
- The menu comes from the catalog snapshot or `GET .../menu`. The stream pushes availability only; `ordering` is true as of the request. After `invalid_field` with `cart`, reload with the GET.
- Helpers: `createAttemptKey`, the field checks, `checkCartLine`, `addToCart`, `isItemOrderable`, `checkSelection`, `unitPrice`, `totals`, `formatCents`, `nextStatus`, `WORDING`, `CANCEL_REASON_LABELS`.
- The package exports TypeScript source with `.ts` import paths; keep `allowImportingTsExtensions` (in `tsconfig.base.json`).

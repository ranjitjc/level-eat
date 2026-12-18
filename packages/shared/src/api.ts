/** The HTTP contract: paths, request and reply shapes, error codes (ADR 0004, 0005, 0007). */
import { z } from 'zod';
import { cartSchema, targetSchema, targetTypeSchema, menuSchema } from './menu.ts';
import { CANCEL_REASONS, ORDER_STATUSES } from './statuses.ts';

/** The seeded store's fixed ID: the apps' default public store ID (ADR 0007). */
export const DEFAULT_STORE_ID = '10000000-0000-4000-8000-000000000001';

export const PATHS = {
  health: '/api/health',
  menu: (storeId: string) => `/api/stores/${storeId}/menu`,
  orders: (storeId: string) => `/api/stores/${storeId}/orders`,
  setupStatus: (storeId: string) => `/api/stores/${storeId}/setup`,
  staffSetup: '/api/staff/setup',
  signIn: '/api/staff/sign-in',
  signOut: '/api/staff/sign-out',
  staffPin: '/api/staff/pin',
  orderStatus: (orderId: string) => `/api/staff/orders/${orderId}/status`,
  availability: '/api/staff/availability',
  ws: '/ws',
} as const;

const id = z.string().min(1).max(64);
const cents = z.number().int().nonnegative();
const timestamp = z.string();

export const orderStatusSchema = z.enum(ORDER_STATUSES);
export const cancelReasonSchema = z.enum(CANCEL_REASONS);

export const orderLineSchema = z.object({
  name: z.string(),
  unit_price_cents: cents,
  quantity: z.number().int().positive(),
  options: z.array(z.object({ name: z.string(), price_cents: cents })),
});
export type OrderLine = z.infer<typeof orderLineSchema>;

/** What the customer's phone sees: no name, number or staff identity. */
export const customerOrderSchema = z.object({
  order_id: id,
  order_number: z.number().int().positive(),
  status: orderStatusSchema,
  cancel_reason: cancelReasonSchema.nullable(),
  cancelled_at: timestamp.nullable(),
  placed_at: timestamp,
  lines: z.array(orderLineSchema),
  currency: z.literal('USD'),
  subtotal_cents: cents,
  tax_cents: cents,
  total_cents: cents,
  /** `voided` once the order is cancelled (FR-PAY-09). */
  payment_status: z.enum(['paid', 'voided']),
});
export type CustomerOrder = z.infer<typeof customerOrderSchema>;

/** The tablet's view. After Picked up or Cancelled only `mobile_last4` is sent (R-MASK). */
export const staffOrderSchema = customerOrderSchema.extend({
  first_name: z.string(),
  mobile_number: z.string().optional(),
  mobile_last4: z.string().optional(),
  status_changed_at: timestamp,
});
export type StaffOrder = z.infer<typeof staffOrderSchema>;

export const unavailableSchema = z.array(targetSchema);

export const menuResponseSchema = z.object({
  store: z.object({ id, name: z.string(), time_zone: z.string() }),
  catalog_seq: z.number().int().nonnegative(),
  menu: menuSchema,
  unavailable: unavailableSchema,
  /** As at the time of the request (FR-STORE-05). Times are ISO 8601 in UTC. */
  ordering: z.object({ accepting: z.boolean(), next_opens_at: timestamp.nullable() }),
});
export type MenuResponse = z.infer<typeof menuResponseSchema>;

/** 128 random bits, base64url (ADR 0005). */
export const attemptKeySchema = z.string().regex(/^[A-Za-z0-9_-]{22}$/);

export function createAttemptKey(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '');
}

export const cardSchema = z.object({
  card_number: z.string(),
  expiry: z.string(),
  security_code: z.string(),
});

export const placeOrderRequestSchema = z.object({
  attempt_key: attemptKeySchema,
  cart: cartSchema,
  first_name: z.string(),
  mobile_number: z.string(),
  card: cardSchema,
  /** The total the customer was shown (FR-CHK-08). */
  expected_total_cents: cents,
});
export type PlaceOrderRequest = z.infer<typeof placeOrderRequestSchema>;

export const INVALID_ORDER_FIELDS = [
  'first_name',
  'mobile_number',
  'card_number',
  'expiry',
  'security_code',
  'cart',
] as const;
export type InvalidOrderField = (typeof INVALID_ORDER_FIELDS)[number];

const soldOutSchema = z.object({ target_type: targetTypeSchema, target_id: id, name: z.string() });

/** Only a body matching this ends a checkout attempt (ADR 0005, Decision 7). Always HTTP 200. */
export const placeOrderResponseSchema = z.union([
  z.object({
    outcome: z.literal('accepted'),
    order: customerOrderSchema,
    order_token: z.string().min(22),
  }),
  z.object({ outcome: z.literal('declined') }),
  z.object({
    outcome: z.literal('rejected'),
    reason: z.literal('price_changed'),
    total_cents: cents,
  }),
  z.object({
    outcome: z.literal('rejected'),
    reason: z.literal('sold_out'),
    sold_out: z.array(soldOutSchema),
  }),
  z.object({ outcome: z.literal('rejected'), reason: z.literal('store_closed') }),
  z.object({
    outcome: z.literal('rejected'),
    reason: z.literal('invalid_field'),
    field: z.enum(INVALID_ORDER_FIELDS),
  }),
  z.object({ outcome: z.literal('rejected'), reason: z.literal('attempt_expired') }),
]);
export type PlaceOrderResponse = z.infer<typeof placeOrderResponseSchema>;

export const staffRoleSchema = z.enum(['manager', 'crew']);
export type StaffRole = z.infer<typeof staffRoleSchema>;

export const PIN_PATTERN = /^\d{4}$/;
export const deviceIdSchema = z.string().regex(/^[A-Za-z0-9_-]{16,64}$/);

export const signInRequestSchema = z.object({
  store_id: id,
  sign_in_name: z.string().min(1).max(64),
  pin: z.string().max(16),
  device_id: deviceIdSchema,
});
export const setupRequestSchema = z.object({
  store_id: id,
  setup_code: z.string().min(1).max(32),
  pin: z.string().max(16),
  device_id: deviceIdSchema,
});
export type SignInRequest = z.infer<typeof signInRequestSchema>;
export type SetupRequest = z.infer<typeof setupRequestSchema>;

/** The reply to a successful sign-in and to first-run setup. */
export const sessionResponseSchema = z.object({
  staff_token: z.string(),
  expires_at: timestamp,
  display_name: z.string(),
  sign_in_name: z.string(),
  role: staffRoleSchema,
});
export type SessionResponse = z.infer<typeof sessionResponseSchema>;

export const setupStatusResponseSchema = z.object({ setup_required: z.boolean() });

/** A manager sets or resets a crew account's PIN (FR-AUTH-08, 09). */
export const setPinRequestSchema = z.object({
  sign_in_name: z.string().min(1).max(64),
  pin: z.string().max(16),
});

export const statusCommandSchema = z.object({
  from: orderStatusSchema,
  to: orderStatusSchema,
  /** Required exactly when `to` is `cancelled`. */
  reason: cancelReasonSchema.optional(),
});
export type StatusCommand = z.infer<typeof statusCommandSchema>;
export const statusResponseSchema = z.object({ order: staffOrderSchema });

/** Set, not toggled: repeating it changes nothing (ADR 0007). */
export const availabilityCommandSchema = targetSchema.extend({ available: z.boolean() });
export type AvailabilityCommand = z.infer<typeof availabilityCommandSchema>;

export const ERROR_CODES = [
  'invalid_request',
  'payload_too_large',
  'not_found',
  'unauthorized',
  'forbidden',
  'rate_limited',
  'invalid_credentials',
  'no_pin',
  'account_locked',
  'invalid_field',
  'setup_done',
  'setup_code_expired',
  'setup_code_invalid',
  'status_conflict',
  'internal',
] as const;
export type ErrorCode = (typeof ERROR_CODES)[number];

export const errorResponseSchema = z.object({
  error: z.object({
    code: z.enum(ERROR_CODES),
    retry_after_seconds: z.number().int().optional(),
    role: staffRoleSchema.optional(),
    field: z.string().optional(),
    order: staffOrderSchema.optional(),
  }),
});
export type ErrorResponse = z.infer<typeof errorResponseSchema>;

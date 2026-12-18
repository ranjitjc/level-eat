/**
 * Tables (docs/architecture/data-model.md). Every business table has a non-null store ID, and a
 * reference between business tables includes it, so a row cannot point into another store.
 */
import { sql } from 'drizzle-orm';
import {
  bigserial,
  boolean,
  check,
  foreignKey,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core';

const at = (name: string) => timestamp(name, { withTimezone: true, mode: 'date' });
const id = () => uuid('id').primaryKey().defaultRandom();

export const stores = pgTable('stores', {
  id: uuid('id').primaryKey(),
  name: text('name').notNull(),
  timeZone: text('time_zone').notNull(),
  eventSeq: integer('event_seq').notNull().default(0),
  catalogSeq: integer('catalog_seq').notNull().default(0),
});

const storeId = () =>
  uuid('store_id')
    .notNull()
    .references(() => stores.id);

/** (store_id, parent id) must exist on the parent. */
const inStore = (
  name: string,
  columns: [AnyPgColumn, AnyPgColumn],
  parent: [AnyPgColumn, AnyPgColumn],
) => foreignKey({ name, columns, foreignColumns: parent });

export const storeHours = pgTable(
  'store_hours',
  {
    storeId: storeId(),
    dayOfWeek: integer('day_of_week').notNull(),
    opens: text('opens').notNull(),
    closes: text('closes').notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.storeId, t.dayOfWeek] }),
    check('store_hours_day', sql`${t.dayOfWeek} between 0 and 6`),
    check('store_hours_order', sql`${t.closes} > ${t.opens}`),
  ],
);

export const storeHolidays = pgTable(
  'store_holidays',
  {
    storeId: storeId(),
    date: text('date').notNull(),
    closed: boolean('closed').notNull(),
    opens: text('opens'),
    closes: text('closes'),
  },
  (t) => [primaryKey({ columns: [t.storeId, t.date] })],
);

export const staff = pgTable(
  'staff',
  {
    id: id(),
    storeId: storeId(),
    name: text('name').notNull(),
    signInName: text('sign_in_name').notNull(),
    role: text('role', { enum: ['manager', 'crew'] }).notNull(),
    pinHash: text('pin_hash'),
    failedAttempts: integer('failed_attempts').notNull().default(0),
    setupCodeHash: text('setup_code_hash'),
    setupCodeExpiresAt: at('setup_code_expires_at'),
  },
  (t) => [
    unique('staff_store_id').on(t.storeId, t.id),
    uniqueIndex('staff_sign_in_name').on(t.storeId, sql`lower(${t.signInName})`),
  ],
);

export const staffSessions = pgTable(
  'staff_sessions',
  {
    id: id(),
    storeId: storeId(),
    staffId: uuid('staff_id').notNull(),
    tokenHash: text('token_hash').notNull().unique(),
    deviceId: text('device_id').notNull(),
    createdAt: at('created_at').notNull(),
    expiresAt: at('expires_at').notNull(),
    revokedAt: at('revoked_at'),
  },
  (t) => [inStore('staff_sessions_staff', [t.storeId, t.staffId], [staff.storeId, staff.id])],
);

export const menuCategories = pgTable(
  'menu_categories',
  {
    id: id(),
    storeId: storeId(),
    name: text('name').notNull(),
    position: integer('position').notNull(),
    removed: boolean('removed').notNull().default(false),
  },
  (t) => [unique('menu_categories_store_id').on(t.storeId, t.id)],
);

export const menuItems = pgTable(
  'menu_items',
  {
    id: id(),
    storeId: storeId(),
    categoryId: uuid('category_id').notNull(),
    name: text('name').notNull(),
    basePriceCents: integer('base_price_cents').notNull(),
    position: integer('position').notNull(),
    removed: boolean('removed').notNull().default(false),
  },
  (t) => [
    unique('menu_items_store_id').on(t.storeId, t.id),
    inStore(
      'menu_items_category',
      [t.storeId, t.categoryId],
      [menuCategories.storeId, menuCategories.id],
    ),
  ],
);

export const ingredients = pgTable(
  'ingredients',
  {
    id: id(),
    storeId: storeId(),
    name: text('name').notNull(),
    removed: boolean('removed').notNull().default(false),
  },
  (t) => [unique('ingredients_store_id').on(t.storeId, t.id)],
);

export const optionGroups = pgTable(
  'option_groups',
  {
    id: id(),
    storeId: storeId(),
    menuItemId: uuid('menu_item_id').notNull(),
    name: text('name').notNull(),
    min: integer('min').notNull(),
    max: integer('max').notNull(),
    position: integer('position').notNull(),
    removed: boolean('removed').notNull().default(false),
  },
  (t) => [
    unique('option_groups_store_id').on(t.storeId, t.id),
    inStore('option_groups_item', [t.storeId, t.menuItemId], [menuItems.storeId, menuItems.id]),
  ],
);

export const itemOptions = pgTable(
  'item_options',
  {
    id: id(),
    storeId: storeId(),
    groupId: uuid('group_id').notNull(),
    ingredientId: uuid('ingredient_id').notNull(),
    priceCents: integer('price_cents').notNull(),
    position: integer('position').notNull(),
    removed: boolean('removed').notNull().default(false),
  },
  (t) => [
    inStore('item_options_group', [t.storeId, t.groupId], [optionGroups.storeId, optionGroups.id]),
    inStore(
      'item_options_ingredient',
      [t.storeId, t.ingredientId],
      [ingredients.storeId, ingredients.id],
    ),
  ],
);

/** No row means available. */
export const availability = pgTable(
  'availability',
  {
    storeId: storeId(),
    targetType: text('target_type', { enum: ['item', 'ingredient'] }).notNull(),
    targetId: uuid('target_id').notNull(),
    available: boolean('available').notNull(),
    changedBy: uuid('changed_by'),
    changedAt: at('changed_at').notNull(),
  },
  (t) => [primaryKey({ columns: [t.storeId, t.targetType, t.targetId] })],
);

export const orderNumberCounters = pgTable(
  'order_number_counters',
  {
    storeId: storeId(),
    businessDate: text('business_date').notNull(),
    lastNumber: integer('last_number').notNull(),
  },
  (t) => [primaryKey({ columns: [t.storeId, t.businessDate] })],
);

export const orders = pgTable(
  'orders',
  {
    id: id(),
    storeId: storeId(),
    source: text('source').notNull(),
    businessDate: text('business_date').notNull(),
    orderNumber: integer('order_number').notNull(),
    firstName: text('first_name').notNull(),
    mobileNumber: text('mobile_number').notNull(),
    status: text('status', {
      enum: ['received', 'in_progress', 'ready', 'picked_up', 'cancelled'],
    }).notNull(),
    cancelReason: text('cancel_reason', {
      enum: ['out_of_ingredient', 'customer_asked', 'not_collected', 'store_closing', 'other'],
    }),
    eventSeq: integer('event_seq').notNull().default(0),
    attemptKeyHash: text('attempt_key_hash').notNull(),
    currency: text('currency', { enum: ['USD'] }).notNull(),
    subtotalCents: integer('subtotal_cents').notNull(),
    taxRatePer100000: integer('tax_rate_per_100000').notNull(),
    taxCents: integer('tax_cents').notNull(),
    totalCents: integer('total_cents').notNull(),
    createdAt: at('created_at').notNull(),
    statusChangedAt: at('status_changed_at').notNull(),
    /** New York date of pickup or cancellation: today's finished orders stay on the tablet. */
    finishedDate: text('finished_date'),
    pickedUpAt: at('picked_up_at'),
    cancelledAt: at('cancelled_at'),
  },
  (t) => [
    unique('orders_store_id').on(t.storeId, t.id),
    unique('orders_number').on(t.storeId, t.businessDate, t.orderNumber),
    unique('orders_attempt').on(t.storeId, t.attemptKeyHash),
    index('orders_created').on(t.storeId, t.createdAt),
  ],
);

const orderRef = (name: string, columns: [AnyPgColumn, AnyPgColumn]) =>
  inStore(name, columns, [orders.storeId, orders.id]);

export const orderTokens = pgTable(
  'order_tokens',
  {
    id: id(),
    storeId: storeId(),
    orderId: uuid('order_id').notNull(),
    tokenHash: text('token_hash').notNull().unique(),
    createdAt: at('created_at').notNull(),
    /** Issue order, so the oldest of 10 can be dropped. */
    issued: bigserial('issued', { mode: 'number' }).notNull(),
  },
  (t) => [
    orderRef('order_tokens_order', [t.storeId, t.orderId]),
    index('order_tokens_by_order').on(t.orderId),
  ],
);

export const orderStatusChanges = pgTable(
  'order_status_changes',
  {
    id: id(),
    storeId: storeId(),
    orderId: uuid('order_id').notNull(),
    fromStatus: text('from_status').notNull(),
    toStatus: text('to_status').notNull(),
    staffId: uuid('staff_id').notNull(),
    reason: text('reason'),
    createdAt: at('created_at').notNull(),
  },
  (t) => [
    orderRef('order_status_changes_order', [t.storeId, t.orderId]),
    inStore('order_status_changes_staff', [t.storeId, t.staffId], [staff.storeId, staff.id]),
  ],
);

export const orderItems = pgTable(
  'order_items',
  {
    id: id(),
    storeId: storeId(),
    orderId: uuid('order_id').notNull(),
    lineNo: integer('line_no').notNull(),
    menuItemId: uuid('menu_item_id').notNull(),
    name: text('name').notNull(),
    unitPriceCents: integer('unit_price_cents').notNull(),
    quantity: integer('quantity').notNull(),
  },
  (t) => [
    unique('order_items_store_id').on(t.storeId, t.id),
    orderRef('order_items_order', [t.storeId, t.orderId]),
    index('order_items_by_order').on(t.orderId),
  ],
);

export const orderItemOptions = pgTable(
  'order_item_options',
  {
    id: id(),
    storeId: storeId(),
    orderItemId: uuid('order_item_id').notNull(),
    position: integer('position').notNull(),
    name: text('name').notNull(),
    priceCents: integer('price_cents').notNull(),
  },
  (t) => [
    inStore(
      'order_item_options_item',
      [t.storeId, t.orderItemId],
      [orderItems.storeId, orderItems.id],
    ),
    index('order_item_options_by_item').on(t.orderItemId),
  ],
);

export const payments = pgTable(
  'payments',
  {
    id: id(),
    storeId: storeId(),
    orderId: uuid('order_id').notNull(),
    provider: text('provider').notNull(),
    providerReference: text('provider_reference').notNull(),
    outcome: text('outcome', { enum: ['paid', 'voided'] }).notNull(),
    amountCents: integer('amount_cents').notNull(),
  },
  (t) => [
    orderRef('payments_order', [t.storeId, t.orderId]),
    index('payments_by_order').on(t.orderId),
  ],
);

export const storeEvents = pgTable(
  'store_events',
  {
    storeId: storeId(),
    seq: integer('seq').notNull(),
    stream: text('stream', { enum: ['store', 'catalog', 'order'] }).notNull(),
    /** No foreign key: the row outlives its purged order (ADR 0003, Decision 13). */
    orderId: uuid('order_id'),
    streamSeq: integer('stream_seq').notNull(),
    type: text('type').notNull(),
    payload: jsonb('payload'),
    createdAt: at('created_at').notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.storeId, t.seq] }),
    uniqueIndex('store_events_catalog')
      .on(t.storeId, t.streamSeq)
      .where(sql`${t.stream} = 'catalog'`),
    uniqueIndex('store_events_order')
      .on(t.storeId, t.orderId, t.streamSeq)
      .where(sql`${t.stream} = 'order'`),
    check('store_events_order_id', sql`(${t.orderId} is not null) = (${t.stream} = 'order')`),
    check('store_events_store_seq', sql`${t.stream} <> 'store' or ${t.streamSeq} = ${t.seq}`),
  ],
);

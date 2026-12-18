/** The WebSocket messages at /ws (ADR 0003). */
import { z } from 'zod';
import { customerOrderSchema, staffOrderSchema, unavailableSchema } from './api.ts';
import { menuSchema, targetTypeSchema } from './menu.ts';

export const MAX_SUBSCRIPTIONS = 20;
export const MAX_HELLOS = 20;
export const MAX_ORDER_SUBSCRIPTIONS = 19;
export const STORE_SESSION_ENDED_CODE = 4401;

const id = z.string().min(1).max(64);
const token = z.string().min(1).max(128);
const seqNumber = z.number().int().nonnegative();
const cursor = seqNumber.optional();

export const subscriptionSchema = z.discriminatedUnion('stream', [
  z.object({ stream: z.literal('catalog'), store: id, cursor }),
  z.object({ stream: z.literal('order'), order_token: token, cursor }),
  z.object({ stream: z.literal('store'), staff_token: token, cursor }),
]);
export type Subscription = z.infer<typeof subscriptionSchema>;

export const clientMessageSchema = z.object({
  type: z.literal('hello'),
  subscriptions: z.array(subscriptionSchema).max(MAX_SUBSCRIPTIONS),
});
export type ClientMessage = z.infer<typeof clientMessageSchema>;

export const availabilityDataSchema = z.object({
  target_type: targetTypeSchema,
  target_id: id,
  available: z.boolean(),
});

const catalogPosition = { stream: z.literal('catalog'), stream_seq: seqNumber, seq: seqNumber };
const orderPosition = {
  stream: z.literal('order'),
  order_id: id,
  stream_seq: seqNumber,
  seq: seqNumber,
};
const storePosition = {
  stream: z.literal('store'),
  order_id: id.nullable(),
  stream_seq: seqNumber,
  seq: seqNumber,
};
const type = z.literal('event');

export const catalogEventSchema = z.union([
  z.object({
    type,
    ...catalogPosition,
    event: z.literal('availability_changed'),
    data: availabilityDataSchema,
  }),
  z.object({ type, ...catalogPosition, purged: z.literal(true) }),
]);
export const orderEventSchema = z.union([
  z.object({
    type,
    ...orderPosition,
    event: z.enum(['order_placed', 'status_changed']),
    data: z.object({ order: customerOrderSchema }),
  }),
  z.object({ type, ...orderPosition, purged: z.literal(true) }),
]);
export const storeEventSchema = z.union([
  z.object({
    type,
    ...storePosition,
    event: z.enum(['order_placed', 'status_changed']),
    data: z.object({ order: staffOrderSchema }),
  }),
  z.object({
    type,
    ...storePosition,
    event: z.literal('availability_changed'),
    data: availabilityDataSchema,
  }),
  z.object({ type, ...storePosition, purged: z.literal(true) }),
]);
export type CatalogEvent = z.infer<typeof catalogEventSchema>;
export type OrderEvent = z.infer<typeof orderEventSchema>;
export type StoreEvent = z.infer<typeof storeEventSchema>;
export type SyncEvent = CatalogEvent | OrderEvent | StoreEvent;

export const catalogStateSchema = z.object({ menu: menuSchema, unavailable: unavailableSchema });
export const storeStateSchema = z.object({
  /** Unfinished orders and today's finished ones, oldest first. */
  orders: z.array(staffOrderSchema),
  unavailable: unavailableSchema,
});
export const orderStateSchema = z.object({ order: customerOrderSchema });
export type CatalogState = z.infer<typeof catalogStateSchema>;
export type StoreState = z.infer<typeof storeStateSchema>;

export const serverMessageSchema = z.union([
  catalogEventSchema,
  orderEventSchema,
  storeEventSchema,
  z.object({
    type: z.literal('snapshot'),
    stream: z.literal('catalog'),
    stream_seq: seqNumber,
    state: catalogStateSchema,
  }),
  z.object({
    type: z.literal('snapshot'),
    stream: z.literal('order'),
    order_id: id,
    stream_seq: seqNumber,
    state: orderStateSchema,
  }),
  z.object({
    type: z.literal('snapshot'),
    stream: z.literal('store'),
    stream_seq: seqNumber,
    state: storeStateSchema,
  }),
  z.object({
    type: z.literal('replay'),
    stream: z.literal('catalog'),
    events: z.array(catalogEventSchema),
  }),
  z.object({
    type: z.literal('replay'),
    stream: z.literal('order'),
    order_id: id,
    events: z.array(orderEventSchema),
  }),
  z.object({
    type: z.literal('replay'),
    stream: z.literal('store'),
    events: z.array(storeEventSchema),
  }),
  z.object({
    type: z.literal('unavailable'),
    stream: z.enum(['catalog', 'order', 'store']),
    /** Position in the subscriptions of the hello numbered `hello` (from 1) on this socket. */
    ref: seqNumber,
    hello: seqNumber,
    reason: z.literal('unauthorized').optional(),
  }),
  z.object({
    type: z.literal('head'),
    streams: z.object({
      catalog: seqNumber.optional(),
      store: seqNumber.optional(),
      orders: z.record(z.string(), seqNumber).optional(),
    }),
  }),
]);
export type ServerMessage = z.infer<typeof serverMessageSchema>;

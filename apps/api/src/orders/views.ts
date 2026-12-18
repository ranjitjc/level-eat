/** Orders as the tablet and the phone see them (R-MASK, NFR-PRIV-03). */
import { isOpenStatus, type CustomerOrder, type StaffOrder } from '@level-eat/shared';
import { and, asc, eq, inArray, or, type SQL } from 'drizzle-orm';
import type { Queryable } from '../db/client.ts';
import * as t from '../db/schema.ts';

/** Removes the full number once the order has ended. */
export function maskForStaff(order: StaffOrder): StaffOrder {
  if (isOpenStatus(order.status) || order.mobile_number === undefined) return order;
  const { mobile_number, ...rest } = order;
  return { ...rest, mobile_last4: mobile_number.slice(-4) };
}

export function toCustomerOrder(order: StaffOrder): CustomerOrder {
  const {
    first_name: _name,
    mobile_number: _number,
    mobile_last4: _last4,
    status_changed_at: _changed,
    ...rest
  } = order;
  return rest;
}

/** Full, unmasked views, oldest first. `where` is added to the store filter. */
async function loadOrders(db: Queryable, storeId: string, where: SQL): Promise<StaffOrder[]> {
  const rows = await db
    .select()
    .from(t.orders)
    .where(and(eq(t.orders.storeId, storeId), where))
    .orderBy(asc(t.orders.createdAt), asc(t.orders.orderNumber));
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const lines = await db
    .select()
    .from(t.orderItems)
    .where(and(eq(t.orderItems.storeId, storeId), inArray(t.orderItems.orderId, ids)))
    .orderBy(asc(t.orderItems.lineNo));
  const options = lines.length
    ? await db
        .select()
        .from(t.orderItemOptions)
        .where(
          and(
            eq(t.orderItemOptions.storeId, storeId),
            inArray(
              t.orderItemOptions.orderItemId,
              lines.map((l) => l.id),
            ),
          ),
        )
        .orderBy(asc(t.orderItemOptions.position))
    : [];
  const payments = await db
    .select()
    .from(t.payments)
    .where(and(eq(t.payments.storeId, storeId), inArray(t.payments.orderId, ids)));

  return rows.map((o) => ({
    order_id: o.id,
    order_number: o.orderNumber,
    status: o.status,
    cancel_reason: o.cancelReason,
    cancelled_at: o.cancelledAt?.toISOString() ?? null,
    placed_at: o.createdAt.toISOString(),
    lines: lines
      .filter((l) => l.orderId === o.id)
      .map((l) => ({
        name: l.name,
        unit_price_cents: l.unitPriceCents,
        quantity: l.quantity,
        options: options
          .filter((x) => x.orderItemId === l.id)
          .map((x) => ({ name: x.name, price_cents: x.priceCents })),
      })),
    currency: o.currency,
    subtotal_cents: o.subtotalCents,
    tax_cents: o.taxCents,
    total_cents: o.totalCents,
    payment_status: payments.find((p) => p.orderId === o.id)?.outcome ?? 'paid',
    first_name: o.firstName,
    mobile_number: o.mobileNumber,
    status_changed_at: o.statusChangedAt.toISOString(),
  }));
}

export async function loadOrder(
  db: Queryable,
  storeId: string,
  orderId: string,
): Promise<StaffOrder | undefined> {
  return (await loadOrders(db, storeId, eq(t.orders.id, orderId)))[0];
}

/** The tablet's list: every unfinished order and the ones finished today (FR-QUEUE-02, 07). */
export async function loadQueue(db: Queryable, storeId: string, today: string) {
  const open = inArray(t.orders.status, ['received', 'in_progress', 'ready']);
  const orders = await loadOrders(db, storeId, or(open, eq(t.orders.finishedDate, today))!);
  return orders.map(maskForStaff);
}

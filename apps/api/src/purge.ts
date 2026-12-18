/** The one purge rule (ADR 0003, Decision 13; NFR-DATA-01, 02). */
import { and, eq, inArray, lt, lte, max } from 'drizzle-orm';
import type { Database } from './db/client.ts';
import * as t from './db/schema.ts';

const DAY_MS = 86_400_000;
const MARGIN_MS = 2 * 3_600_000;
const SESSION_KEEP_MS = 7 * DAY_MS;

export async function purgeStore(
  db: Database,
  storeId: string,
  now: Date,
  /** `'all'` removes every order and the whole log, before a deployment is shut down. */
  age: number | 'all',
): Promise<{ orders: number }> {
  const cutoff =
    age === 'all'
      ? new Date(8_640_000_000_000)
      : new Date(now.getTime() - (age * DAY_MS - MARGIN_MS));
  return db.transaction(async (tx) => {
    await tx.select().from(t.stores).where(eq(t.stores.id, storeId)).for('update');
    const due = await tx
      .select({ id: t.orders.id })
      .from(t.orders)
      .where(and(eq(t.orders.storeId, storeId), lte(t.orders.createdAt, cutoff)));
    const ids = due.map((o) => o.id);
    if (ids.length) {
      await tx
        .update(t.storeEvents)
        .set({ payload: null })
        .where(and(eq(t.storeEvents.storeId, storeId), inArray(t.storeEvents.orderId, ids)));
      const lines = await tx
        .select({ id: t.orderItems.id })
        .from(t.orderItems)
        .where(and(eq(t.orderItems.storeId, storeId), inArray(t.orderItems.orderId, ids)));
      if (lines.length) {
        await tx.delete(t.orderItemOptions).where(
          inArray(
            t.orderItemOptions.orderItemId,
            lines.map((l) => l.id),
          ),
        );
      }
      await tx
        .delete(t.orderItems)
        .where(and(eq(t.orderItems.storeId, storeId), inArray(t.orderItems.orderId, ids)));
      await tx
        .delete(t.payments)
        .where(and(eq(t.payments.storeId, storeId), inArray(t.payments.orderId, ids)));
      await tx
        .delete(t.orderTokens)
        .where(and(eq(t.orderTokens.storeId, storeId), inArray(t.orderTokens.orderId, ids)));
      await tx
        .delete(t.orderStatusChanges)
        .where(
          and(
            eq(t.orderStatusChanges.storeId, storeId),
            inArray(t.orderStatusChanges.orderId, ids),
          ),
        );
      await tx
        .delete(t.orders)
        .where(and(eq(t.orders.storeId, storeId), inArray(t.orders.id, ids)));
    }
    // Only ever from the oldest end, so no stream gets a hole.
    const [oldest] = await tx
      .select({ seq: max(t.storeEvents.seq) })
      .from(t.storeEvents)
      .where(and(eq(t.storeEvents.storeId, storeId), lte(t.storeEvents.createdAt, cutoff)));
    if (oldest?.seq != null) {
      await tx
        .delete(t.storeEvents)
        .where(and(eq(t.storeEvents.storeId, storeId), lte(t.storeEvents.seq, oldest.seq)));
    }
    await tx
      .delete(t.staffSessions)
      .where(
        and(
          eq(t.staffSessions.storeId, storeId),
          lt(t.staffSessions.expiresAt, new Date(now.getTime() - SESSION_KEEP_MS)),
        ),
      );
    return { orders: ids.length };
  });
}

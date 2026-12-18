/** Crew commands (ADR 0007): a conditional status change, and availability that is set. */
import {
  canChange,
  isOpenStatus,
  zonedParts,
  type AvailabilityCommand,
  type StaffOrder,
  type StatusCommand,
} from '@level-eat/shared';
import { and, eq } from 'drizzle-orm';
import { writeStore, type AppContext } from '../context.ts';
import * as t from '../db/schema.ts';
import { ApiError } from '../errors.ts';
import type { StaffSession } from '../staff/auth.ts';
import { loadOrder, maskForStaff } from './views.ts';

export function changeStatus(
  ctx: AppContext,
  staff: StaffSession,
  orderId: string,
  command: StatusCommand,
): Promise<StaffOrder> {
  const { storeId, staffId } = staff;
  const { from, to, reason } = command;
  if ((to === 'cancelled') !== (reason !== undefined)) {
    throw new ApiError('invalid_field', { field: 'reason' });
  }
  return writeStore(ctx, storeId, async (tx, events) => {
    const current = await loadOrder(tx, storeId, orderId);
    if (!current) throw new ApiError('not_found');
    if (current.status !== from || !canChange(from, to)) {
      throw new ApiError('status_conflict', { order: maskForStaff(current) });
    }
    const now = ctx.now();
    const [store] = await tx.select().from(t.stores).where(eq(t.stores.id, storeId));
    await tx
      .update(t.orders)
      .set({
        status: to,
        statusChangedAt: now,
        cancelReason: reason ?? null,
        finishedDate: isOpenStatus(to) ? null : zonedParts(now, store!.timeZone).date,
        pickedUpAt: to === 'picked_up' ? now : null,
        cancelledAt: to === 'cancelled' ? now : null,
      })
      .where(and(eq(t.orders.storeId, storeId), eq(t.orders.id, orderId)));
    if (to === 'cancelled') {
      await tx
        .update(t.payments)
        .set({ outcome: 'voided' })
        .where(and(eq(t.payments.storeId, storeId), eq(t.payments.orderId, orderId)));
    }
    await tx.insert(t.orderStatusChanges).values({
      storeId,
      orderId,
      fromStatus: from,
      toStatus: to,
      staffId,
      reason: reason ?? null,
      createdAt: now,
    });
    const view = (await loadOrder(tx, storeId, orderId))!;
    await events.order(orderId, 'status_changed', view);
    return maskForStaff(view);
  });
}

export function setAvailability(
  ctx: AppContext,
  staff: StaffSession,
  command: AvailabilityCommand,
): Promise<void> {
  const { storeId, staffId } = staff;
  const { target_type, target_id, available } = command;
  return writeStore(ctx, storeId, async (tx, events) => {
    const table = target_type === 'item' ? t.menuItems : t.ingredients;
    const [target] = await tx
      .select({ id: table.id })
      .from(table)
      .where(and(eq(table.storeId, storeId), eq(table.id, target_id)));
    if (!target) throw new ApiError('not_found');
    const [row] = await tx
      .select()
      .from(t.availability)
      .where(
        and(
          eq(t.availability.storeId, storeId),
          eq(t.availability.targetType, target_type),
          eq(t.availability.targetId, target_id),
        ),
      );
    if ((row?.available ?? true) === available) return;
    const change = { available, changedBy: staffId, changedAt: ctx.now() };
    await tx
      .insert(t.availability)
      .values({ storeId, targetType: target_type, targetId: target_id, ...change })
      .onConflictDoUpdate({
        target: [t.availability.storeId, t.availability.targetType, t.availability.targetId],
        set: change,
      });
    await events.catalog({ target_type, target_id, available });
  });
}

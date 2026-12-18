/**
 * Loads the sample data, upserting by ID. Never resets availability, PINs, order counters or
 * orders, and keeps hours that were changed with the command. A row no longer in the data is
 * marked removed, not deleted (ADR 0006).
 */
import { and, eq, getTableColumns, notInArray, sql } from 'drizzle-orm';
import type { PgTable } from 'drizzle-orm/pg-core';
import type { Database, Transaction } from '../db/client.ts';
import * as t from '../db/schema.ts';
import * as data from './data.ts';

/** `insert ... on conflict (id) do update` for the given columns. */
async function upsert<T extends PgTable>(
  tx: Transaction,
  table: T,
  rows: T['$inferInsert'][],
  columns: (keyof T['$inferInsert'] & string)[],
) {
  const all = getTableColumns(table) as Record<string, { name: string }>;
  const set = Object.fromEntries(columns.map((c) => [c, sql.raw(`excluded."${all[c]!.name}"`)]));
  await tx
    .insert(table)
    .values(rows)
    .onConflictDoUpdate({ target: (table as unknown as typeof t.staff).id, set: set as never });
}

export async function seed(db: Database, storeId = data.STORE.id): Promise<void> {
  await db.transaction(async (tx) => {
    await tx
      .insert(t.stores)
      .values({ ...data.STORE, id: storeId })
      .onConflictDoUpdate({
        target: t.stores.id,
        set: { name: data.STORE.name, timeZone: data.STORE.timeZone },
      });
    const inStore = <T extends object>(rows: T[]) => rows.map((r) => ({ ...r, storeId }));

    const hours = await tx.select().from(t.storeHours).where(eq(t.storeHours.storeId, storeId));
    if (hours.length === 0) {
      await tx
        .insert(t.storeHours)
        .values([0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({ storeId, dayOfWeek, ...data.HOURS })));
    }

    await upsert(tx, t.staff, inStore(data.STAFF), ['name', 'signInName', 'role']);
    const menu = [
      [t.menuCategories, data.CATEGORY_ROWS, ['name', 'position']],
      [t.ingredients, data.INGREDIENT_ROWS, ['name']],
      [t.menuItems, data.ITEM_ROWS, ['categoryId', 'name', 'basePriceCents', 'position']],
      [t.optionGroups, data.GROUP_ROWS, ['menuItemId', 'name', 'min', 'max', 'position']],
      [t.itemOptions, data.OPTION_ROWS, ['groupId', 'ingredientId', 'priceCents', 'position']],
    ] as const;
    for (const [table, rows, columns] of menu) {
      const target = table as typeof t.ingredients;
      await upsert(
        tx,
        target,
        inStore(rows as readonly { id: string; name: string }[] as { id: string; name: string }[]),
        [...columns, 'removed'] as never,
      );
      await tx
        .update(target)
        .set({ removed: true })
        .where(
          and(
            eq(target.storeId, storeId),
            notInArray(
              target.id,
              rows.map((r) => r.id),
            ),
          ),
        );
    }
  });
}

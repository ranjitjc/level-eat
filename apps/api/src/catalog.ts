/** The menu and what is switched off, as stored. */
import type { Menu, Target } from '@level-eat/shared';
import { and, asc, eq } from 'drizzle-orm';
import type { Queryable } from './db/client.ts';
import * as t from './db/schema.ts';

export async function loadUnavailable(db: Queryable, storeId: string): Promise<Target[]> {
  const rows = await db
    .select()
    .from(t.availability)
    .where(and(eq(t.availability.storeId, storeId), eq(t.availability.available, false)))
    .orderBy(asc(t.availability.targetId));
  return rows.map((r) => ({ target_type: r.targetType, target_id: r.targetId }));
}

/** Every row of the store's menu, removed ones included (they can still be named). */
export async function loadMenuRows(db: Queryable, storeId: string) {
  const categories = await db
    .select()
    .from(t.menuCategories)
    .where(eq(t.menuCategories.storeId, storeId))
    .orderBy(asc(t.menuCategories.position));
  const items = await db
    .select()
    .from(t.menuItems)
    .where(eq(t.menuItems.storeId, storeId))
    .orderBy(asc(t.menuItems.position));
  const groups = await db
    .select()
    .from(t.optionGroups)
    .where(eq(t.optionGroups.storeId, storeId))
    .orderBy(asc(t.optionGroups.position));
  const options = await db
    .select()
    .from(t.itemOptions)
    .where(eq(t.itemOptions.storeId, storeId))
    .orderBy(asc(t.itemOptions.position));
  const ingredients = await db
    .select()
    .from(t.ingredients)
    .where(eq(t.ingredients.storeId, storeId));
  return { categories, items, groups, options, ingredients };
}
export type MenuRows = Awaited<ReturnType<typeof loadMenuRows>>;

/** What customers can see: removed rows left out. */
export function toMenu(rows: MenuRows): Menu {
  const ingredients = new Map(rows.ingredients.filter((i) => !i.removed).map((i) => [i.id, i]));
  return {
    categories: rows.categories
      .filter((c) => !c.removed)
      .map((c) => ({
        id: c.id,
        name: c.name,
        items: rows.items
          .filter((i) => i.categoryId === c.id && !i.removed)
          .map((i) => ({
            id: i.id,
            name: i.name,
            base_price_cents: i.basePriceCents,
            groups: rows.groups
              .filter((g) => g.menuItemId === i.id && !g.removed)
              .map((g) => ({
                id: g.id,
                name: g.name,
                min: g.min,
                max: g.max,
                options: rows.options
                  .filter((o) => o.groupId === g.id && !o.removed)
                  .flatMap((o) => {
                    const ingredient = ingredients.get(o.ingredientId);
                    return ingredient
                      ? [
                          {
                            id: o.id,
                            ingredient_id: o.ingredientId,
                            name: ingredient.name,
                            price_cents: o.priceCents,
                          },
                        ]
                      : [];
                  }),
              })),
          })),
      })),
  };
}

export const loadMenu = async (db: Queryable, storeId: string): Promise<Menu> =>
  toMenu(await loadMenuRows(db, storeId));

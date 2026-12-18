/** Menu shape and the building, cart and availability rules (contract section 2). */
import { z } from 'zod';

export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 10;
export const MAX_CART_LINES = 50;

const id = z.string().min(1).max(64);
const cents = z.number().int().nonnegative();

export const menuOptionSchema = z.object({
  id,
  ingredient_id: id,
  name: z.string(),
  price_cents: cents,
});
export const optionGroupSchema = z.object({
  id,
  name: z.string(),
  min: z.number().int().nonnegative(),
  max: z.number().int().positive(),
  options: z.array(menuOptionSchema),
});
export const menuItemSchema = z.object({
  id,
  name: z.string(),
  base_price_cents: cents,
  groups: z.array(optionGroupSchema),
});
export const menuSchema = z.object({
  categories: z.array(z.object({ id, name: z.string(), items: z.array(menuItemSchema) })),
});
export type MenuOption = z.infer<typeof menuOptionSchema>;
export type OptionGroup = z.infer<typeof optionGroupSchema>;
export type MenuItem = z.infer<typeof menuItemSchema>;
export type Menu = z.infer<typeof menuSchema>;

export const targetTypeSchema = z.enum(['item', 'ingredient']);
export type TargetType = z.infer<typeof targetTypeSchema>;
export const targetSchema = z.object({ target_type: targetTypeSchema, target_id: id });
export type Target = z.infer<typeof targetSchema>;

export const cartLineSchema = z.object({
  item_id: id,
  option_ids: z.array(id).max(60),
  quantity: z.number().int().min(MIN_QUANTITY).max(MAX_QUANTITY),
});
export const cartSchema = z.array(cartLineSchema).min(1).max(MAX_CART_LINES);
export type CartLine = z.infer<typeof cartLineSchema>;

export function isUnavailable(
  list: readonly Target[],
  type: TargetType,
  targetId: string,
): boolean {
  return list.some((t) => t.target_type === type && t.target_id === targetId);
}

export function findItem(menu: Menu, itemId: string): MenuItem | undefined {
  for (const category of menu.categories) {
    const item = category.items.find((i) => i.id === itemId);
    if (item) return item;
  }
  return undefined;
}

/** The groups that can no longer reach their minimum from what is left. */
export function emptiedGroups(item: MenuItem, unavailable: readonly Target[]): OptionGroup[] {
  return item.groups.filter(
    (g) =>
      g.options.filter((o) => !isUnavailable(unavailable, 'ingredient', o.ingredient_id)).length <
      g.min,
  );
}

/** R-AVAIL-3: false means the item is shown as sold out and cannot be added. */
export function isItemOrderable(item: MenuItem, unavailable: readonly Target[]): boolean {
  return (
    !isUnavailable(unavailable, 'item', item.id) && emptiedGroups(item, unavailable).length === 0
  );
}

export type SelectionError = { group_id: string; error: 'below_min' | 'above_max' };

/** R-GROUP: each group's minimum and maximum. Unknown and repeated option IDs are invalid. */
export function checkSelection(item: MenuItem, optionIds: readonly string[]) {
  const chosen = new Set(optionIds);
  const known = new Set(item.groups.flatMap((g) => g.options.map((o) => o.id)));
  const invalidIds = chosen.size !== optionIds.length || optionIds.some((o) => !known.has(o));
  const errors: SelectionError[] = [];
  for (const group of item.groups) {
    const count = group.options.filter((o) => chosen.has(o.id)).length;
    if (count < group.min) errors.push({ group_id: group.id, error: 'below_min' });
    if (count > group.max) errors.push({ group_id: group.id, error: 'above_max' });
  }
  return { ok: !invalidIds && errors.length === 0, invalidIds, errors };
}

export const chosenOptions = (item: MenuItem, optionIds: readonly string[]): MenuOption[] =>
  item.groups.flatMap((g) => g.options).filter((o) => optionIds.includes(o.id));

/** R-PRICE: base price plus the selected options. */
export function unitPrice(item: MenuItem, optionIds: readonly string[]): number {
  return chosenOptions(item, optionIds).reduce(
    (sum, o) => sum + o.price_cents,
    item.base_price_cents,
  );
}

export interface SoldOutThing extends Target {
  name: string;
}

/** What in this line is switched off: the item itself, then each chosen ingredient. */
export function soldOutInLine(
  item: MenuItem,
  optionIds: readonly string[],
  unavailable: readonly Target[],
): SoldOutThing[] {
  const found: SoldOutThing[] = [];
  if (isUnavailable(unavailable, 'item', item.id)) {
    found.push({ target_type: 'item', target_id: item.id, name: item.name });
  }
  for (const option of chosenOptions(item, optionIds)) {
    if (isUnavailable(unavailable, 'ingredient', option.ingredient_id)) {
      found.push({ target_type: 'ingredient', target_id: option.ingredient_id, name: option.name });
    }
  }
  return found;
}

export type CartLineCheck =
  | { state: 'gone' }
  | { state: 'ok' | 'invalid'; unit_price_cents: number }
  | { state: 'sold_out'; unit_price_cents: number; sold_out: SoldOutThing[] };

/** A cart line against the current menu: `gone` has no price and is left out of totals. */
export function checkCartLine(
  menu: Menu,
  unavailable: readonly Target[],
  line: CartLine,
): CartLineCheck {
  const item = findItem(menu, line.item_id);
  if (!item) return { state: 'gone' };
  const selection = checkSelection(item, line.option_ids);
  if (selection.invalidIds) return { state: 'gone' };
  const unit_price_cents = unitPrice(item, line.option_ids);
  const sold_out = soldOutInLine(item, line.option_ids, unavailable);
  if (sold_out.length) return { state: 'sold_out', unit_price_cents, sold_out };
  return { state: selection.ok ? 'ok' : 'invalid', unit_price_cents };
}

/** R-QTY: lines with the same item and options are one line. */
export const cartLineKey = (line: Pick<CartLine, 'item_id' | 'option_ids'>): string =>
  [line.item_id, ...[...line.option_ids].sort()].join('|');

export function addToCart(cart: readonly CartLine[], line: CartLine): CartLine[] {
  const key = cartLineKey(line);
  if (!cart.some((l) => cartLineKey(l) === key)) return [...cart, line];
  return cart.map((l) =>
    cartLineKey(l) === key
      ? { ...l, quantity: Math.min(MAX_QUANTITY, l.quantity + line.quantity) }
      : l,
  );
}

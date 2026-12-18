/** Words and sums about the menu, built on the shared rules. */
import {
  checkCartLine,
  findItem,
  chosenOptions,
  totals,
  type CartLine,
  type CartLineCheck,
  type Menu,
  type OptionGroup,
  type Target,
} from '@level-eat/shared';
import { t } from './strings.ts';

export function groupHint(group: OptionGroup): string {
  const { min, max } = group;
  if (min === 0) return t('p.item.hint.upTo', { max });
  if (min === max) return min === 1 ? t('p.item.hint.one') : t('p.item.hint.exact', { min });
  return t('p.item.hint.range', { min, max });
}

/** The bread group has its own wording for a missing choice. */
export const isBread = (group: OptionGroup): boolean => group.name.toLowerCase() === 'bread';

export const missingText = (group: OptionGroup): string =>
  isBread(group)
    ? t('p.item.err.bread')
    : t('p.item.err.min', { min: group.min, group: group.name.toLowerCase() });

export interface PricedLine {
  line: CartLine;
  index: number;
  check: CartLineCheck;
  /** Item name; empty when the item has left the menu. */
  name: string;
  options: string[];
}

export function priceCart(menu: Menu, unavailable: readonly Target[], cart: readonly CartLine[]) {
  const lines: PricedLine[] = cart.map((line, index) => {
    const item = findItem(menu, line.item_id);
    return {
      line,
      index,
      check: checkCartLine(menu, unavailable, line),
      name: item?.name ?? '',
      options: item ? chosenOptions(item, line.option_ids).map((o) => o.name) : [],
    };
  });
  const sum = totals(
    lines.flatMap(({ check, line }) =>
      check.state === 'gone'
        ? []
        : [{ unit_price_cents: check.unit_price_cents, quantity: line.quantity }],
    ),
  );
  return {
    lines,
    ...sum,
    count: cart.reduce((n, l) => n + l.quantity, 0),
    soldOut: lines.some((l) => l.check.state === 'sold_out'),
    blocked: lines.some((l) => l.check.state !== 'ok'),
  };
}
export type PricedCart = ReturnType<typeof priceCart>;

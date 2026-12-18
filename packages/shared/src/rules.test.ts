import { describe, expect, it } from 'vitest';
import {
  ALLOWED_CHANGES,
  addToCart,
  attemptKeySchema,
  canChange,
  checkCartLine,
  checkCardNumber,
  checkExpiry,
  checkFirstName,
  checkSecurityCode,
  checkSelection,
  computeTax,
  createAttemptKey,
  formatCents,
  isItemOrderable,
  nextStatus,
  normalizeMobileNumber,
  ORDER_STATUSES,
  totals,
  WORDING,
  zonedParts,
  type Menu,
} from './index.ts';

describe('money (R-TAX, R-MONEY)', () => {
  it('rounds tax half up on the subtotal', () => {
    expect(computeTax(1200)).toBe(107);
    expect(totals([{ unit_price_cents: 600, quantity: 2 }])).toEqual({
      subtotal_cents: 1200,
      tax_cents: 107,
      total_cents: 1307,
    });
    expect(formatCents(1307)).toBe('$13.07');
    expect(formatCents(5)).toBe('$0.05');
  });
});

describe('statuses', () => {
  it('allows only the contract pairs', () => {
    const allowed = ORDER_STATUSES.flatMap((from) =>
      ORDER_STATUSES.filter((to) => canChange(from, to)).map((to) => `${from}>${to}`),
    );
    expect(allowed).toEqual([
      'received>in_progress',
      'received>cancelled',
      'in_progress>ready',
      'in_progress>cancelled',
      'ready>picked_up',
      'ready>cancelled',
    ]);
    expect(ALLOWED_CHANGES.picked_up).toEqual([]);
    expect(nextStatus('ready')).toBe('picked_up');
    expect(nextStatus('cancelled')).toBeNull();
    for (const s of ORDER_STATUSES) expect(WORDING[`w.status.${s}`]).toBeTruthy();
  });
});

describe('checkout fields', () => {
  it('checks the name', () => {
    expect(checkFirstName('  ')).toBe('w.err.name.empty');
    expect(checkFirstName(`  ${'a'.repeat(40)}  `)).toBeNull();
    expect(checkFirstName('a'.repeat(41))).toBe('w.err.name.long');
  });
  it('normalises a US mobile number', () => {
    for (const ok of ['(212) 555-0142', '+1 212.555.0142', '12125550142', '2125550142']) {
      expect(normalizeMobileNumber(ok)).toBe('2125550142');
    }
    for (const bad of ['212555014', '21255501420', '+44 20 7946 0000', 'abcdefghij']) {
      expect(normalizeMobileNumber(bad)).toBeNull();
    }
  });
  it('checks the card fields, with the month taken in New York', () => {
    expect(checkCardNumber('4242 4242 4242 4242')).toBeNull();
    expect(checkCardNumber('4242')).toBe('w.err.card');
    expect(checkSecurityCode('12')).toBe('w.err.cvc');
    // 03:00 UTC on 1 January is still December in New York.
    const now = new Date('2027-01-01T03:00:00Z');
    expect(checkExpiry('12/26', now)).toBeNull();
    expect(checkExpiry('11/26', now)).toBe('w.err.expiry.past');
    expect(checkExpiry('13/29', now)).toBe('w.err.expiry.format');
    expect(checkExpiry('1/29', now)).toBe('w.err.expiry.format');
    expect(zonedParts(now)).toMatchObject({ date: '2026-12-31', weekday: 4, secondsOfDay: 79_200 });
  });
  it('makes attempt keys of 128 bits', () => {
    const keys = new Set(Array.from({ length: 100 }, createAttemptKey));
    expect(keys.size).toBe(100);
    for (const key of keys) expect(attemptKeySchema.safeParse(key).success).toBe(true);
  });
});

const menu: Menu = {
  categories: [
    {
      id: 'c',
      name: 'C',
      items: [
        {
          id: 'i',
          name: 'Item',
          base_price_cents: 900,
          groups: [
            {
              id: 'bread',
              name: 'Bread',
              min: 1,
              max: 1,
              options: [
                { id: 'a', ingredient_id: 'ing-a', name: 'A', price_cents: 0 },
                { id: 'b', ingredient_id: 'ing-b', name: 'B', price_cents: 50 },
              ],
            },
          ],
        },
      ],
    },
  ],
};
const item = menu.categories[0]!.items[0]!;
const off = (target_type: 'item' | 'ingredient', target_id: string) => ({ target_type, target_id });

describe('building and availability', () => {
  it('enforces group minimum and maximum', () => {
    expect(checkSelection(item, ['a']).ok).toBe(true);
    expect(checkSelection(item, []).errors).toEqual([{ group_id: 'bread', error: 'below_min' }]);
    expect(checkSelection(item, ['a', 'b']).errors).toEqual([
      { group_id: 'bread', error: 'above_max' },
    ]);
    expect(checkSelection(item, ['a', 'a']).ok).toBe(false);
    expect(checkSelection(item, ['zzz']).invalidIds).toBe(true);
  });
  it('shows an item sold out when off or a group cannot reach its minimum (R-AVAIL-3)', () => {
    expect(isItemOrderable(item, [off('ingredient', 'ing-a')])).toBe(true);
    expect(isItemOrderable(item, [off('item', 'i')])).toBe(false);
    expect(isItemOrderable(item, [off('ingredient', 'ing-a'), off('ingredient', 'ing-b')])).toBe(
      false,
    );
  });
  it('flags a cart line', () => {
    const line = { item_id: 'i', option_ids: ['b'], quantity: 1 };
    expect(checkCartLine(menu, [], line)).toEqual({ state: 'ok', unit_price_cents: 950 });
    expect(checkCartLine(menu, [off('ingredient', 'ing-b')], line)).toMatchObject({
      state: 'sold_out',
      sold_out: [{ name: 'B' }],
    });
    expect(checkCartLine(menu, [], { ...line, item_id: 'x' })).toEqual({ state: 'gone' });
  });
  it('merges identical lines, up to 10', () => {
    const line = { item_id: 'i', option_ids: ['a'], quantity: 6 };
    expect(addToCart(addToCart([], line), line)).toEqual([{ ...line, quantity: 10 }]);
    expect(addToCart([line], { ...line, option_ids: ['b'] })).toHaveLength(2);
  });
});

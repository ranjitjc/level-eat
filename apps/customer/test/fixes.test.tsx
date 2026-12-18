// @vitest-environment jsdom
/** Page titles, focus after Remove, busy announcements and the reason on "Try again". */
import type { Menu, SyncClient, SyncState } from '@level-eat/shared';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/app.tsx';
import { createController } from '../src/controller.ts';
import { createStorage } from '../src/storage.ts';

vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);

const item = (id: string, name: string) => ({ id, name, base_price_cents: 900, groups: [] });
const menu: Menu = {
  categories: [
    { id: 'c', name: 'Sides', items: [item('a', 'Fries'), item('b', 'Slaw'), item('d', 'Soda')] },
  ],
};
const lines = ['a', 'b', 'd'].map((item_id) => ({ item_id, option_ids: [], quantity: 1 }));
const attempt = {
  attempt_key: 'key0000000000000000000',
  started_at: '2026-12-18T11:59:00.000Z',
  cart: [lines[0]],
  first_name: 'Maya',
  mobile_number: '2125550147',
  expected_total_cents: 980,
};

let root: Root;
beforeEach(() => vi.useFakeTimers({ now: new Date('2026-12-18T12:00:00Z') }));
afterEach(() => {
  act(() => root.unmount());
  vi.useRealTimers();
});

function open(path: string, stored: Record<string, unknown> = {}) {
  let push: (s: SyncState) => void = () => {};
  const map = new Map(Object.entries(stored).map(([k, v]) => [k, JSON.stringify(v)]));
  const said: string[] = [];
  const controller = createController({
    storage: createStorage({
      getItem: (k) => map.get(k) ?? null,
      setItem: (k, v) => void map.set(k, v),
      removeItem: (k) => void map.delete(k),
    }),
    // Nothing is answered: the menu arrives over the live connection, and orders stay in flight.
    fetch: (() => new Promise<Response>(() => {})) as typeof fetch,
    sync: (onChange) => {
      push = onChange;
      return new Proxy({}, { get: () => () => {} }) as SyncClient;
    },
    announce: (text) => said.push(text),
    navigate: (next) => controller.setPath(next),
  });
  const live = (connection: SyncState['connection'] = 'live') =>
    act(() => push({ connection, catalog: { menu, unavailable: [] }, store: null, orders: {} }));
  document.body.innerHTML = '<div id="root"></div>';
  root = createRoot(document.getElementById('root')!);
  act(() => {
    controller.start(path, true);
    root.render(<App controller={controller} />);
  });
  live();
  const go = (next: string) => act(() => controller.navigate(next));
  return { controller, live, go, said };
}

const button = (name: string) =>
  [...document.querySelectorAll('button')].find(
    (b) => (b.getAttribute('aria-label') ?? b.textContent) === name,
  )!;
const click = (name: string) => act(() => button(name).click());
const focused = () => document.activeElement?.textContent;

describe('page titles', () => {
  it('names each screen', () => {
    const t = open('/', { 'le.cart': lines });
    expect(document.title).toBe('Menu · LEVEL eat');
    t.go('/item/a');
    expect(document.title).toBe('Fries · LEVEL eat');
    t.go('/item/none');
    expect(document.title).toBe('Menu · LEVEL eat');
    t.go('/cart');
    expect(document.title).toBe('Your order · LEVEL eat');
    t.go('/pay');
    expect(document.title).toBe('Payment · LEVEL eat');
    t.go('/order/unknown');
    expect(document.title).toBe('Your order · LEVEL eat');
  });

  it('names the unconfirmed order', () => {
    open('/unsure', { 'le.cart': lines, 'le.attempt': attempt });
    expect(document.title).toBe("Your order isn't confirmed yet · LEVEL eat");
  });
});

describe('focus after Remove', () => {
  it('goes to the next line, then the line above, then "Browse the menu"', () => {
    open('/cart', { 'le.cart': lines });
    click('Remove Slaw');
    expect(focused()).toBe('Soda');
    expect(document.activeElement!.getAttribute('tabindex')).toBe('-1');
    click('Remove Soda');
    expect(focused()).toBe('Fries');
    click('Remove Fries');
    expect(focused()).toBe('Browse the menu');
  });
});

describe('unconfirmed order', () => {
  it('links "Try again" to the banner while reconnecting', () => {
    const t = open('/unsure', { 'le.cart': lines, 'le.attempt': attempt });
    expect(button('Try again').hasAttribute('aria-describedby')).toBe(false);
    t.live('reconnecting');
    const id = button('Try again').getAttribute('aria-describedby')!;
    expect(document.getElementById(id)!.textContent).toContain('Reconnecting.');
  });

  it('announces "Checking your order"', () => {
    const t = open('/unsure', { 'le.cart': lines, 'le.attempt': attempt });
    for (const [field, value] of [
      ['card_number', '4242 4242 4242 4242'],
      ['expiry', '12/34'],
      ['security_code', '123'],
    ] as const) {
      act(() => t.controller.edit(field, value));
    }
    act(() => void t.controller.retry());
    expect(t.said).toContain('Checking your order');
  });
});

describe('payment', () => {
  it('announces "Placing your order"', () => {
    const t = open('/pay', { 'le.cart': lines });
    for (const [field, value] of [
      ['first_name', 'Maya'],
      ['mobile_number', '212 555 0147'],
      ['card_number', '4242 4242 4242 4242'],
      ['expiry', '12/34'],
      ['security_code', '123'],
    ] as const) {
      act(() => t.controller.edit(field, value));
    }
    act(() => void t.controller.pay());
    expect(t.said).toContain('Placing your order');
  });
});

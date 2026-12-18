import type { Menu, SyncClient, SyncState } from '@level-eat/shared';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/app.tsx';
import { createController } from '../src/controller.ts';
import { createStorage, liveEntries, type KeyValue } from '../src/storage.ts';

const menu: Menu = {
  categories: [
    {
      id: 'c',
      name: 'Build your own',
      items: [
        {
          id: 'item',
          name: 'Sandwich',
          base_price_cents: 900,
          groups: [
            {
              id: 'g',
              name: 'Bread',
              min: 1,
              max: 1,
              options: [{ id: 'o', ingredient_id: 'i', name: 'Rye', price_cents: 0 }],
            },
          ],
        },
      ],
    },
  ],
};
const line = { item_id: 'item', option_ids: ['o'], quantity: 1 };
const order = {
  order_id: 'ord',
  order_number: 7,
  status: 'received',
  cancel_reason: null,
  cancelled_at: null,
  placed_at: '2026-12-18T12:00:00.000Z',
  lines: [{ name: 'Sandwich', unit_price_cents: 900, quantity: 1, options: [] }],
  currency: 'USD',
  subtotal_cents: 900,
  tax_cents: 80,
  total_cents: 980,
  payment_status: 'paid',
} as const;

function memory() {
  const map = new Map<string, string>();
  const store: KeyValue = {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
    removeItem: (k) => void map.delete(k),
  };
  return { map, store };
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

function setup(reply: () => Promise<Response>, backing = memory()) {
  let push: (s: SyncState) => void = () => {};
  const posts: unknown[] = [];
  const paths: string[] = [];
  const announced: string[] = [];
  const controller = createController({
    storage: createStorage(backing.store),
    fetch: (async (_url: string, init?: RequestInit) => {
      if (init?.method !== 'POST') return json({}, 500);
      posts.push(JSON.parse(String(init.body)));
      return reply();
    }) as typeof fetch,
    sync: (onChange) => {
      push = onChange;
      const none = () => {};
      return new Proxy({}, { get: () => none }) as SyncClient;
    },
    announce: (text) => announced.push(text),
    navigate: (path) => {
      paths.push(path);
      controller.setPath(path);
    },
  });
  const live = (patch: Partial<SyncState> = {}) =>
    push({
      connection: 'live',
      catalog: { menu, unavailable: [] },
      store: null,
      orders: {},
      ...patch,
    });
  const fill = () => {
    controller.edit('first_name', 'Maya');
    controller.edit('mobile_number', '212 555 0147');
    controller.edit('card_number', '4242 4242 4242 4242');
    controller.edit('expiry', '12/34');
    controller.edit('security_code', '123');
  };
  const ready = () => {
    controller.start('/pay', true);
    live();
    controller.addLine(line, 'Sandwich');
    fill();
  };
  return { controller, live, fill, ready, posts, paths, announced, map: backing.map, backing };
}

const accepted = () =>
  Promise.resolve(json({ outcome: 'accepted', order, order_token: 'x'.repeat(30) }));

beforeEach(() => vi.useFakeTimers({ now: new Date('2026-12-18T12:00:00Z') }));
afterEach(() => vi.useRealTimers());

describe('checkout', () => {
  it('sends nothing while a field is wrong or the phone is not connected', async () => {
    const t = setup(accepted);
    t.ready();
    t.controller.edit('security_code', '12');
    await t.controller.pay();
    expect(t.controller.getState().errors.security_code).toBe('Enter the 3-digit security code.');
    t.controller.edit('security_code', '123');
    t.live({ connection: 'reconnecting' });
    await t.controller.pay();
    expect(t.posts).toHaveLength(0);
  });

  it('keeps the order and forgets the name, number and cart once accepted', async () => {
    const t = setup(accepted);
    t.ready();
    await t.controller.pay();
    expect(t.paths.at(-1)).toBe('/order/ord');
    expect(t.map.has('le.attempt')).toBe(false);
    expect(t.map.has('le.cart')).toBe(false);
    expect(t.map.get('le.orders')).toContain('ord');
    expect([...t.map.values()].join()).not.toContain('Maya');
  });

  it('makes one request for two taps', async () => {
    const t = setup(accepted);
    t.ready();
    await Promise.all([t.controller.pay(), t.controller.pay()]);
    expect(t.posts).toHaveLength(1);
  });

  it('empties only the card after a decline', async () => {
    const t = setup(() => Promise.resolve(json({ outcome: 'declined' })));
    t.ready();
    await t.controller.pay();
    const { form, payNotice, cart } = t.controller.getState();
    expect(payNotice).toEqual({ kind: 'declined' });
    expect(form.card_number + form.expiry + form.security_code).toBe('');
    expect(form.first_name).toBe('Maya');
    expect(cart).toHaveLength(1);
  });

  it('opens the order with the names when something sold out', async () => {
    const t = setup(() =>
      Promise.resolve(
        json({
          outcome: 'rejected',
          reason: 'sold_out',
          sold_out: [{ target_type: 'ingredient', target_id: 'i', name: 'Rye' }],
        }),
      ),
    );
    t.ready();
    await t.controller.pay();
    expect(t.paths.at(-1)).toBe('/cart');
    expect(t.controller.getState().cartNotice).toEqual({ kind: 'rejected', names: ['Rye'] });
  });

  it('is unresolved after 10 seconds with no reply, and retries with the same key', async () => {
    let answer: () => Promise<Response> = () => new Promise(() => {});
    const t = setup(() => answer());
    t.ready();
    const first = t.controller.pay();
    await vi.advanceTimersByTimeAsync(10_000);
    await first;
    expect(t.controller.getState().phase).toBe('unresolved');
    expect(t.paths.at(-1)).toBe('/unsure');
    expect(t.map.get('le.attempt')).not.toContain('4242');
    t.controller.removeLine(0);
    expect(t.controller.getState().cart).toHaveLength(1);
    answer = accepted;
    await t.controller.retry();
    const [a, b] = t.posts as { attempt_key: string }[];
    expect(b!.attempt_key).toBe(a!.attempt_key);
    expect(t.paths.at(-1)).toBe('/order/ord');
  });

  it('treats a server error as unresolved, and asks for the card after a reload', async () => {
    const t = setup(() => Promise.resolve(json({ error: { code: 'internal' } }, 500)));
    t.ready();
    await t.controller.pay();
    const reloaded = setup(accepted, t.backing);
    reloaded.controller.start('/', true);
    expect(reloaded.paths).toContain('/unsure');
    expect(reloaded.controller.getState()).toMatchObject({ phase: 'unresolved', restored: true });
    await reloaded.controller.retry();
    expect(reloaded.posts).toHaveLength(0);
    expect(reloaded.controller.getState().errors.card_number).toBeDefined();
  });

  it('gives the attempt up after 24 hours', async () => {
    const t = setup(() => Promise.resolve(json({}, 500)));
    t.ready();
    await t.controller.pay();
    await vi.advanceTimersByTimeAsync(24 * 3_600_000);
    expect(t.controller.getState().discarded).not.toBeNull();
    expect(t.map.has('le.attempt')).toBe(false);
    expect(t.controller.getState().cart).toHaveLength(0);
  });
});

describe('kept orders', () => {
  it('announces a change and forgets a picked up order', () => {
    const t = setup(accepted);
    t.controller.start('/order/ord', true);
    t.live({ orders: { ord: order as never } });
    t.live({ orders: { ord: { ...order, status: 'ready' } as never } });
    expect(t.announced).toContain('Order 7 is ready.');
    t.live({ orders: { ord: { ...order, status: 'picked_up' } as never } });
    expect(t.controller.getState().orders).toHaveLength(0);
  });

  it('drops a cancelled order after 24 hours and any order after 90 days', () => {
    const entry = { order_id: 'a', order_token: 't', placed_at: '2026-12-01T00:00:00Z' };
    const now = Date.parse('2026-12-18T00:00:00Z');
    expect(liveEntries([{ ...entry, cancelled_at: '2026-12-17T01:00:00Z' }], now)).toHaveLength(1);
    expect(liveEntries([{ ...entry, cancelled_at: '2026-12-16T23:00:00Z' }], now)).toHaveLength(0);
    expect(liveEntries([{ ...entry, cancelled_at: null }], now + 90 * 86_400_000)).toHaveLength(0);
  });
});

describe('screens', () => {
  const html = (t: ReturnType<typeof setup>, path: string) => {
    t.controller.setPath(path);
    return renderToStaticMarkup(<App controller={t.controller} />);
  };
  it('render every route from the state', () => {
    const t = setup(accepted);
    t.controller.start('/', true);
    expect(html(t, '/')).toContain('Loading the menu');
    t.live();
    expect(html(t, '/')).toContain('Build your own');
    expect(html(t, '/item/item')).toContain('Add to order · $9.00');
    expect(html(t, '/item/none')).toContain('That item isn&#x27;t on the menu.');
    expect(html(t, '/cart')).toContain('Your order is empty.');
    t.controller.addLine(line, 'Sandwich');
    expect(html(t, '/cart')).toContain('Sales tax (8.875%)');
    expect(html(t, '/pay')).toContain('Pay $9.80');
    expect(html(t, '/order/nope')).toContain('We can&#x27;t show this order any more.');
    t.live({ catalog: { menu, unavailable: [{ target_type: 'ingredient', target_id: 'i' }] } });
    expect(html(t, '/cart')).toContain('Sold out: Rye. Change or remove this item.');
    expect(html(t, '/')).toContain('Sold out');
    expect(html(t, '/item/item')).toContain('We&#x27;re out of bread');
  });
});

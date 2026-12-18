import type { StaffOrder, SyncClient, SyncState } from '@level-eat/shared';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/app.tsx';
import { createController, openOrders, RESYNC_GRACE_MS } from '../src/controller.ts';
import { phoneText, placedTime } from '../src/format.ts';
import { ingredientGroups } from '../src/screens/soldout.tsx';

vi.stubGlobal('window', {
  matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
});

const order: StaffOrder = {
  order_id: 'a',
  order_number: 14,
  status: 'received',
  cancel_reason: null,
  cancelled_at: null,
  placed_at: '2026-12-18T19:14:00.000Z',
  status_changed_at: '2026-12-18T19:14:00.000Z',
  first_name: 'Maya',
  mobile_number: '2125550147',
  lines: [{ name: 'Sandwich', unit_price_cents: 900, quantity: 1, options: [] }],
  currency: 'USD',
  subtotal_cents: 900,
  tax_cents: 80,
  total_cents: 980,
  payment_status: 'paid',
};

const json = (body: unknown, status = 200) =>
  new Response(status === 204 ? null : JSON.stringify(body), { status });

const session = {
  staff_token: 'token',
  expires_at: '2999-01-01T00:00:00.000Z',
  display_name: 'Morgan',
  sign_in_name: 'morgan',
  role: 'manager',
};

function setup(routes: (url: string) => Response | Promise<Response>) {
  let push: (s: SyncState) => void = () => {};
  const map = new Map<string, string>();
  const announced: string[] = [];
  const play = vi.fn();
  const calls: string[] = [];
  const controller = createController({
    storage: {
      getItem: (k) => map.get(k) ?? null,
      setItem: (k, v) => void map.set(k, v),
      removeItem: (k) => void map.delete(k),
    },
    fetch: (async (url: string) => {
      calls.push(url);
      return routes(url);
    }) as typeof fetch,
    sync: (onChange) => {
      push = onChange;
      const none = () => {};
      // As the real client does, signing out of the store drops its orders.
      const unsubscribeStore = () =>
        onChange({ connection: 'reconnecting', catalog: null, store: null, orders: {} });
      return new Proxy(
        {},
        { get: (_, name) => (name === 'unsubscribeStore' ? unsubscribeStore : none) },
      ) as SyncClient;
    },
    announce: (text) => announced.push(text),
    sound: { play },
  });
  const live = (orders: StaffOrder[], connection: SyncState['connection'] = 'live') =>
    push({
      connection,
      catalog: null,
      store: { orders, unavailable: [] },
      orders: {},
    });
  const signIn = async () => {
    controller.start(true);
    await vi.waitFor(() => expect(controller.getState().view).toBe('signin'));
    controller.typeName('morgan');
    controller.next();
    await controller.signIn('1234');
  };
  return { controller, live, signIn, announced, play, map, calls };
}

const normal = (url: string) =>
  url.endsWith('/setup')
    ? json({ setup_required: false })
    : url.endsWith('/sign-in')
      ? json(session)
      : url.endsWith('/sign-out')
        ? json(null, 204)
        : json({
            order: {
              ...order,
              status: 'in_progress',
              status_changed_at: '2026-12-18T20:00:00.000Z',
            },
          });

afterEach(() => vi.useRealTimers());

describe('session', () => {
  it('keeps the token over a reload and drops it and the orders on sign-out', async () => {
    const t = setup(normal);
    await t.signIn();
    expect(t.map.get('le.crew.session')).toContain('token');
    t.live([order]);
    await t.controller.signOut();
    expect(t.map.has('le.crew.session')).toBe(false);
    expect(t.controller.getState()).toMatchObject({ view: 'signin', session: null });
    expect(t.calls.at(-1)).toBe('/api/staff/sign-out');
  });

  it('says what went wrong at sign-in', async () => {
    let error: Record<string, unknown> = { code: 'invalid_credentials' };
    const t = setup((url) => (url.endsWith('/sign-in') ? json({ error }, 401) : normal(url)));
    await t.signIn();
    expect(t.controller.getState().pinMessage).toMatchObject({
      text: "That name or PIN isn't right. Try again.",
      locks: false,
    });
    error = { code: 'account_locked', role: 'manager' };
    await t.controller.signIn('1234');
    expect(t.controller.getState().pinMessage?.locks).toBe(true);
    error = { code: 'no_pin', role: 'manager' };
    await t.controller.signIn('1234');
    expect(t.controller.getState().view).toBe('setup');
  });

  it('checks the setup fields before sending', async () => {
    const t = setup((url) =>
      url.endsWith('/api/staff/setup') ? json({ error: { code: 'setup_done' } }, 409) : normal(url),
    );
    await t.controller.savePin('', '1234', '1234');
    expect(t.controller.getState().setupError?.text).toBe('Enter the setup code.');
    expect(await t.controller.savePin('CODE', '1234', '9999')).toBe(true);
    await t.controller.savePin('CODE', '12', '12');
    expect(t.calls).toHaveLength(0);
    await t.controller.savePin('CODE', '1234', '1234');
    expect(t.controller.getState().setupDone).toBe(true);
  });
});

describe('queue', () => {
  it('keeps the sign-in name notice while the queue is worked', async () => {
    const t = setup((url) => (url.endsWith('/api/staff/setup') ? json(session) : normal(url)));
    await t.controller.savePin('CODE', '1234', '1234');
    t.live([order]);
    await t.controller.changeStatus(order, 'in_progress');
    expect(t.controller.getState().notices[0]!.lines).toEqual(['Your sign-in name is morgan.']);
    t.controller.navigate('/soldout');
    expect(t.controller.getState().notices).toHaveLength(0);
  });

  it('signals an order that arrives after the first load', async () => {
    const t = setup(normal);
    await t.signIn();
    t.live([order]);
    expect(t.play).not.toHaveBeenCalled();
    t.live([order, { ...order, order_id: 'b', order_number: 15 }]);
    expect(t.play).toHaveBeenCalledOnce();
    expect(t.announced).toContain('New order 15.');
  });

  it('shows the reply at once, and sends nothing while disconnected', async () => {
    const t = setup(normal);
    await t.signIn();
    t.live([order], 'reconnecting');
    await t.controller.changeStatus(order, 'in_progress');
    expect(openOrders(t.controller.getState())[0]!.status).toBe('received');
    t.live([order]);
    await t.controller.changeStatus(order, 'in_progress');
    expect(openOrders(t.controller.getState())[0]!.status).toBe('in_progress');
  });

  it('says so when another tablet moved the order first', async () => {
    const t = setup((url) =>
      url.includes('/orders/')
        ? json({ error: { code: 'status_conflict', order: { ...order, status: 'ready' } } }, 409)
        : normal(url),
    );
    await t.signIn();
    t.live([order]);
    await t.controller.changeStatus(order, 'in_progress');
    expect(t.controller.getState().notices[0]!.title).toBe(
      'Order 14 is already ready. Nothing was changed.',
    );
  });

  it('closes a confirm when its order changes elsewhere', async () => {
    const t = setup(normal);
    await t.signIn();
    t.live([order]);
    t.controller.openConfirm('cancel', order);
    t.live([{ ...order, status: 'in_progress' }]);
    expect(t.controller.getState().confirm).toBeNull();
  });

  it('reports no reply after 10 seconds as not confirmed', async () => {
    const t = setup((url) => (url.includes('/orders/') ? new Promise(() => {}) : normal(url)));
    await t.signIn();
    t.live([order]);
    vi.useFakeTimers();
    const sent = t.controller.changeStatus(order, 'in_progress');
    await vi.advanceTimersByTimeAsync(10_000);
    await sent;
    expect(t.controller.getState().orderProblems['a']).toBe('unsure');
    expect(t.controller.getState().savingOrders['a']).toBeUndefined();
  });

  it('renders the card with everything the crew needs', async () => {
    const t = setup(normal);
    await t.signIn();
    t.live([order]);
    const html = renderToStaticMarkup(<App controller={t.controller} />);
    for (const text of ['Orders (1)', 'Order 14', 'Placed 2:14 PM', '(212) 555-0147', 'New']) {
      expect(html).toContain(text);
    }
    expect(html).toContain('Start order');
  });
});

describe('failures and endings', () => {
  const refused = (status: number, code: string) => (url: string) =>
    url.includes('/orders/') || url.includes('availability')
      ? json({ error: { code } }, status)
      : normal(url);
  const signedOutByExpiry = (t: ReturnType<typeof setup>) => {
    expect(t.controller.getState()).toMatchObject({ view: 'signin', session: null, expired: true });
    expect(t.map.has('le.crew.session')).toBe(false);
    expect(openOrders(t.controller.getState())).toHaveLength(0);
    expect(t.announced.at(-1)).toBe("You've been signed out. Sign in again to continue.");
  };

  it('signs out when a command is answered with 401', async () => {
    const t = setup(refused(401, 'unauthorized'));
    await t.signIn();
    t.live([order]);
    await t.controller.changeStatus(order, 'in_progress');
    signedOutByExpiry(t);
  });

  it('signs out when availability is answered with 401', async () => {
    const t = setup(refused(401, 'unauthorized'));
    await t.signIn();
    t.live([order]);
    await t.controller.setAvailable('ingredient', 'i', false, 'Rye');
    signedOutByExpiry(t);
  });

  it('signs out when the session runs out', async () => {
    vi.useFakeTimers({ now: new Date('2026-12-18T20:00:00Z') });
    const t = setup((url) =>
      url.endsWith('/sign-in')
        ? json({ ...session, expires_at: '2026-12-18T21:00:00.000Z' })
        : normal(url),
    );
    t.controller.start(true);
    await vi.advanceTimersByTimeAsync(0);
    t.controller.typeName('morgan');
    t.controller.next();
    await t.controller.signIn('1234');
    t.live([order]);
    await vi.advanceTimersByTimeAsync(3_600_000 - 1);
    expect(t.controller.getState().view).toBe('app');
    await vi.advanceTimersByTimeAsync(1);
    signedOutByExpiry(t);
  });

  it('says the session ended when the kept token is past its time', async () => {
    const t = setup(normal);
    t.map.set(
      'le.crew.session',
      JSON.stringify({ ...session, expires_at: '2000-01-01T00:00:00.000Z' }),
    );
    t.controller.start(true);
    await vi.waitFor(() => expect(t.controller.getState().view).toBe('signin'));
    expect(t.controller.getState().expired).toBe(true);
    expect(t.map.has('le.crew.session')).toBe(false);
  });

  it('confirms a sold-out change', async () => {
    const t = setup((url) => (url.includes('availability') ? json({}) : normal(url)));
    await t.signIn();
    t.live([order]);
    await t.controller.setAvailable('ingredient', 'i', false, 'Rye');
    expect(t.calls.at(-1)).toContain('availability');
    expect(t.controller.getState().notices).toMatchObject([{ tone: 'success' }]);
    expect(t.controller.getState().notices[0]!.title).toContain('Rye');
    expect(t.controller.getState().savingTargets).toEqual({});
  });

  it('says a sold-out change failed', async () => {
    const t = setup(refused(500, 'internal'));
    await t.signIn();
    t.live([order]);
    await t.controller.setAvailable('item', 'x', false, 'Sandwich');
    expect(t.controller.getState().targetProblems).toEqual({ 'item:x': 'error' });
    expect(t.controller.getState().savingTargets).toEqual({});
    expect(t.controller.getState().notices).toHaveLength(0);
  });

  it('says a sold-out change with no reply is not confirmed', async () => {
    const t = setup((url) => (url.includes('availability') ? new Promise(() => {}) : normal(url)));
    await t.signIn();
    t.live([order]);
    vi.useFakeTimers();
    const sent = t.controller.setAvailable('item', 'x', false, 'Sandwich');
    expect(t.controller.getState().savingTargets).toEqual({ 'item:x': true });
    await vi.advanceTimersByTimeAsync(10_000);
    await sent;
    expect(t.controller.getState().targetProblems).toEqual({ 'item:x': 'unsure' });
    expect(t.controller.getState().savingTargets).toEqual({});
  });
});

describe('return to the tab', () => {
  it('shows and announces nothing unless the resync takes long', async () => {
    const t = setup(normal);
    await t.signIn();
    t.live([order]);
    vi.useFakeTimers();
    const said = t.announced.length;
    t.controller.resync();
    t.live([order], 'reconnecting');
    expect(t.controller.getState().sync.connection).toBe('live');
    t.live([order]);
    await vi.advanceTimersByTimeAsync(5000);
    expect(t.controller.getState().stalled).toBe(false);
    expect(t.announced).toHaveLength(said);
    t.controller.resync();
    t.live([order], 'reconnecting');
    await vi.advanceTimersByTimeAsync(RESYNC_GRACE_MS);
    expect(t.controller.getState().sync.connection).toBe('reconnecting');
    t.live([order]);
    expect(t.announced).toHaveLength(said + 1);
  });
});

describe('formats', () => {
  it('writes times in New York and masked numbers as they arrive', () => {
    expect(placedTime('2026-07-01T18:05:00Z')).toBe('2:05 PM');
    expect(phoneText('0147')).toBe('0147');
  });
  it('lists an ingredient once with its item count', () => {
    const group = (id: string) => ({
      id,
      name: 'Bread',
      min: 1,
      max: 1,
      options: [{ id, ingredient_id: 'i', name: 'Rye', price_cents: 0 }],
    });
    const item = (id: string) => ({ id, name: id, base_price_cents: 1, groups: [group(id)] });
    expect(
      ingredientGroups({ categories: [{ id: 'c', name: 'c', items: [item('a'), item('b')] }] }),
    ).toEqual([{ name: 'Bread', ingredients: [{ id: 'i', name: 'Rye', count: 2 }] }]);
  });
});

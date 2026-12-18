// @vitest-environment jsdom
/** Announcements, the rate limit on the PIN pad, setup focus and page titles (QA review, 18 Dec). */
import type { StaffOrder, SyncClient, SyncState } from '@level-eat/shared';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/app.tsx';
import { createController } from '../src/controller.ts';

vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
vi.stubGlobal('matchMedia', () => ({
  matches: false,
  addEventListener() {},
  removeEventListener() {},
}));
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  this.open = false;
};

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const session = {
  staff_token: 'token',
  expires_at: '2999-01-01T00:00:00.000Z',
  display_name: 'Morgan',
  sign_in_name: 'morgan',
  role: 'manager',
};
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

let root: Root | undefined;
beforeEach(() => vi.useFakeTimers({ now: new Date('2026-12-18T15:00:00Z') }));
afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
  vi.useRealTimers();
});

const run = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms));

function setup(routes: (url: string) => Response | Promise<Response>) {
  let push: (s: SyncState) => void = () => {};
  const map = new Map<string, string>();
  const said: string[] = [];
  const controller = createController({
    storage: {
      getItem: (k) => map.get(k) ?? null,
      setItem: (k, v) => void map.set(k, v),
      removeItem: (k) => void map.delete(k),
    },
    fetch: (async (url: string) => routes(url)) as typeof fetch,
    sync: (onChange) => {
      push = onChange;
      return new Proxy({}, { get: () => () => {} }) as SyncClient;
    },
    announce: (text) => said.push(text),
    sound: { play() {} },
  });
  const live = (orders: StaffOrder[]) =>
    act(() =>
      push({ connection: 'live', catalog: null, store: { orders, unavailable: [] }, orders: {} }),
    );
  const render = () => {
    document.body.innerHTML = '<div id="root"></div>';
    root = createRoot(document.getElementById('root')!);
    act(() => root!.render(<App controller={controller} />));
  };
  const pinStep = async () => {
    controller.start(true);
    await run();
    act(() => {
      controller.typeName('morgan');
      controller.next();
    });
  };
  const signIn = () => act(() => controller.signIn('1234'));
  return { controller, said, live, render, pinStep, signIn };
}

const normal = (url: string) =>
  url.endsWith('/setup')
    ? json({ setup_required: false })
    : url.endsWith('/sign-in')
      ? json(session)
      : json({ error: { code: 'internal' } }, 500);

const limited = (retry?: number) => (url: string) =>
  url.endsWith('/sign-in')
    ? json({ error: { code: 'rate_limited', retry_after_seconds: retry } }, 429)
    : normal(url);

const WAIT = 'Too many tries. Wait a moment, then try again.';
const PROMPT = 'Enter your PIN, morgan';
const field = () => document.querySelector<HTMLInputElement>('.le-pinfield input')!;

describe('PIN pad after too many tries', () => {
  it.each([
    [30, 30_000],
    [undefined, 60_000],
  ])('gives the keys back after %s seconds, or 60', async (given, ms) => {
    const t = setup(limited(given));
    t.render();
    await t.pinStep();
    await t.signIn();
    expect(t.said.filter((s) => s === WAIT)).toHaveLength(1);
    expect(field().readOnly).toBe(true);
    expect(document.querySelector('.le-pinpad')!.getAttribute('aria-describedby')).toBe(
      'pin-message',
    );
    act(() => field().blur());
    await run(ms - 1);
    expect(t.controller.getState().pinMessage?.locks).toBe(true);
    await run(1);
    expect(t.controller.getState().pinMessage).toBeNull();
    expect(field().readOnly).toBe(false);
    expect(field().value).toBe('');
    expect(document.activeElement).toBe(field());
    expect(t.said.at(-1)).toBe(PROMPT);
  });

  it('gives them back on return to a tablet that slept past the time', async () => {
    const t = setup(limited(30));
    await t.pinStep();
    await t.signIn();
    vi.setSystemTime(Date.now() + 31_000);
    t.controller.resync();
    expect(t.controller.getState().pinMessage).toBeNull();
    expect(t.said.at(-1)).toBe(PROMPT);
  });

  it('waits for the connection when offline at that moment', async () => {
    const t = setup(limited(30));
    await t.pinStep();
    await t.signIn();
    t.controller.setOnline(false);
    await run(30_000);
    expect(t.said).not.toContain(PROMPT);
    t.controller.setOnline(true);
    expect(t.controller.getState().pinMessage).toBeNull();
    expect(t.said.at(-1)).toBe(PROMPT);
  });

  it('leaves the message and the timer behind on Back', async () => {
    const t = setup(limited(30));
    await t.pinStep();
    await t.signIn();
    t.controller.back();
    await run(60_000);
    expect(t.said).not.toContain(PROMPT);
    expect(t.controller.getState()).toMatchObject({ pinMessage: null, signInName: null });
  });
});

describe('announcements', () => {
  it('says each busy state when it starts', async () => {
    const t = setup(normal);
    await t.pinStep();
    await t.signIn();
    expect(t.said).toContain('Signing in');
    t.live([order]);
    await act(() => t.controller.changeStatus(order, 'in_progress'));
    await act(() => t.controller.setAvailable('item', 'x', false, 'Sandwich'));
    expect(t.said.filter((s) => s === 'Saving')).toHaveLength(2);
    await act(async () => void (await t.controller.savePin('CODE', '1234', '1234')));
    expect(t.said).toContain('Saving your PIN');
  });

  it('leaves a danger failure to its alert, and says "not confirmed"', async () => {
    let silent = false;
    const t = setup((url) =>
      silent && !url.endsWith('/sign-in') ? Promise.reject(new Error('gone')) : normal(url),
    );
    await t.pinStep();
    await t.signIn();
    t.live([order]);
    await act(() => t.controller.changeStatus(order, 'in_progress'));
    await act(() => t.controller.setAvailable('item', 'x', false, 'Sandwich'));
    expect(t.said).not.toContain("That didn't save. Try again.");
    silent = true;
    await act(() => t.controller.changeStatus(order, 'in_progress'));
    await act(() => t.controller.setAvailable('item', 'x', false, 'Sandwich'));
    expect(t.said.filter((s) => s.startsWith("We couldn't confirm that."))).toHaveLength(2);
  });
});

describe('setup messages', () => {
  const save = () => document.querySelector<HTMLButtonElement>('button[type=submit]')!;

  it('says every one, the same one again too', async () => {
    const t = setup(normal);
    await t.controller.savePin('', '1234', '1234');
    await t.controller.savePin('', '1234', '1234');
    await t.controller.savePin('CODE', '12', '12');
    await t.controller.savePin('CODE', '1234', '9999');
    expect(t.said).toEqual([
      'Enter the setup code.',
      'Enter the setup code.',
      'Enter 4 digits.',
      "The PINs don't match. Enter them again.",
    ]);
  });

  it.each([
    ['rate_limited', WAIT],
    ['internal', "We couldn't confirm that. Tap Save PIN again."],
  ])('keeps focus on Save PIN after %s', async (code, text) => {
    const t = setup((url) =>
      url.endsWith('/api/staff/setup')
        ? json({ error: { code } }, 429)
        : json({ setup_required: true }),
    );
    t.render();
    act(() => void t.controller.start(true));
    await run();
    await act(async () => void (await t.controller.savePin('CODE', '1234', '1234')));
    expect(document.activeElement).toBe(save());
    expect(t.said.at(-1)).toBe(text);
  });

  it('moves to "Go to sign in" when the store is already set up', async () => {
    const t = setup((url) =>
      url.endsWith('/api/staff/setup')
        ? json({ error: { code: 'setup_done' } }, 409)
        : json({ setup_required: true }),
    );
    t.render();
    act(() => void t.controller.start(true));
    await run();
    await act(async () => void (await t.controller.savePin('CODE', '1234', '1234')));
    expect(document.activeElement?.textContent).toBe('Go to sign in');
    expect(t.said.at(-1)).toBe('This store is already set up. Sign in with your PIN.');
  });
});

describe('page titles', () => {
  it('names each screen', async () => {
    const t = setup(normal);
    t.render();
    expect(document.title).toBe('LEVEL eat');
    act(() => void t.controller.start(true));
    await run();
    expect(document.title).toBe("Who's signing in? · LEVEL eat");
    act(() => {
      t.controller.typeName('morgan');
      t.controller.next();
    });
    expect(document.title).toBe('Enter your PIN, morgan · LEVEL eat');
    await t.signIn();
    expect(document.title).toBe('Orders · LEVEL eat');
    t.live([order]);
    expect(document.title).toBe('Orders (1) · LEVEL eat');
    act(() => t.controller.navigate('/soldout'));
    expect(document.title).toBe('Sold out · LEVEL eat');
  });

  it('names setup', async () => {
    const t = setup(() => json({ setup_required: true }));
    t.render();
    act(() => void t.controller.start(true));
    await run();
    expect(document.title).toBe('Set up this store · LEVEL eat');
  });
});

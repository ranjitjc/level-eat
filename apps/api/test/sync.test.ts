import { PATHS } from '@level-eat/shared';
import { describe, expect, it } from 'vitest';
import { resetManager } from '../src/commands.ts';
import * as t from '../src/db/schema.ts';
import {
  ingredientId,
  placeOrder,
  post,
  setUpManager,
  signIn,
  socket,
  STORE,
  until,
  useApp,
  type Harness,
  PIN,
} from './helpers.ts';

/** Holds the next baseline read open until released (ADR 0008, Decision 5). */
let hold: { reached: () => void; release: Promise<void> } | undefined;
function holdNextBaseline() {
  let reached!: () => void;
  let release!: () => void;
  const paused = new Promise<void>((done) => (reached = done));
  hold = { reached, release: new Promise<void>((done) => (release = done)) };
  return { paused, release };
}
const h = useApp({
  timing: { helloMs: 300 },
  onBaselineRead: async () => {
    const held = hold;
    hold = undefined;
    held?.reached();
    await held?.release;
  },
});
const catalog = (cursor?: number) => ({ stream: 'catalog', store: STORE, cursor });
const orderSub = (order_token: string, cursor?: number) => ({
  stream: 'order',
  order_token,
  cursor,
});
const storeSub = (staff_token: string, cursor?: number) => ({
  stream: 'store',
  staff_token,
  cursor,
});
const setFalafel = (harness: Harness, token: string, available: boolean) =>
  post(
    harness,
    PATHS.availability,
    { target_type: 'ingredient', target_id: ingredientId('Falafel'), available },
    token,
  );
const move = (token: string, id: string, from: string, to: string) =>
  post(h, PATHS.orderStatus(id), { from, to }, token);
const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

describe('the socket', () => {
  it('refuses another origin', async () => {
    await expect(socket(h, 'http://evil.example')).rejects.toThrow('refused');
    await expect(socket(h, null)).rejects.toThrow('refused');
  });

  it('closes without a hello in time, and on any other message', async () => {
    const quiet = await socket(h);
    expect(await quiet.closedWith()).toBe(1008);
    for (const bad of ['{', JSON.stringify({ type: 'subscribe' }), 'x'.repeat(20_000)]) {
      const s = await socket(h);
      s.ws.send(bad);
      expect(await s.closedWith()).toBeTruthy();
    }
  });

  it('ignores a repeated subscription and closes on the 21st', async () => {
    const s = await socket(h);
    s.hello(catalog());
    await s.next('snapshot');
    s.hello(catalog());
    await pause(100);
    expect(s.of('snapshot')).toHaveLength(1);
    for (let i = 0; i < 19; i++) s.hello();
    expect(await s.closedWith()).toBe(1008);
  });

  it('sends heads with the committed numbers', async () => {
    const s = await socket(h);
    s.hello(catalog());
    expect((await s.next('head', 1)).streams).toEqual({ catalog: 0, orders: {} });
  });
});

describe('the catalog stream', () => {
  it('gives a snapshot, pushes changes, and replays from a cursor', async () => {
    const staff = await setUpManager(h);
    const s = await socket(h);
    s.hello(catalog());
    const first = await s.next('snapshot');
    expect(first.stream_seq).toBe(0);
    expect(first.state.menu.categories).toHaveLength(4);
    await setFalafel(h, staff, false);
    const event = await s.next('event');
    expect(event).toMatchObject({
      stream: 'catalog',
      stream_seq: 1,
      event: 'availability_changed',
    });
    expect(JSON.stringify(event)).not.toContain('2000000');

    await setFalafel(h, staff, true);
    const back = await socket(h);
    back.hello(catalog(1));
    expect(
      (await back.next('replay')).events.map((e: { stream_seq: number }) => e.stream_seq),
    ).toEqual([2]);
    const current = await socket(h);
    current.hello(catalog(2));
    expect((await current.next('replay')).events).toEqual([]);
  });

  it('answers a cursor above its number with a snapshot, then carries on', async () => {
    const staff = await setUpManager(h);
    const s = await socket(h);
    s.hello(catalog(50));
    expect((await s.next('snapshot')).stream_seq).toBe(0);
    await setFalafel(h, staff, false);
    expect((await s.next('event')).stream_seq).toBe(1);
  });

  it('sends a snapshot instead of an oversize replay', async () => {
    const staff = await setUpManager(h);
    await setFalafel(h, staff, false);
    await h.db.update(t.storeEvents).set({ payload: { big: 'x'.repeat(70_000) } });
    const s = await socket(h);
    s.hello(catalog(0));
    await s.next('snapshot');
    expect(s.of('replay')).toHaveLength(0);
  });

  it('loses nothing when a change commits while a baseline is being read', async () => {
    const staff = await setUpManager(h);
    const s = await socket(h);
    s.hello(catalog());
    await Promise.all([setFalafel(h, staff, false), setFalafel(h, staff, true)]);
    await s.next('head', 3);
    const snapshot = await s.next('snapshot');
    const applied = [snapshot.stream_seq, ...s.of('event').map((e) => e.stream_seq)];
    for (let i = 1; i < applied.length; i++) expect(applied[i]).toBe(applied[i - 1]! + 1);
    const final = (await h.db.select().from(t.stores))[0]!.catalogSeq;
    expect(applied.at(-1)).toBe(final);
  });
});

describe('a baseline read and a command at once (ADR 0008, Decision 5)', () => {
  it('holds the command and the head back until the baseline is queued', async () => {
    const staff = await setUpManager(h);
    const s = await socket(h);
    const gate = holdNextBaseline();
    s.hello(catalog());
    await gate.paused;
    let committed = false;
    const command = setFalafel(h, staff, false).then(() => (committed = true));
    // Well past a head tick.
    await pause(350);
    const seq = async () => (await h.db.select().from(t.stores))[0]!.catalogSeq;
    expect(committed).toBe(false);
    expect(await seq()).toBe(0);
    expect(s.messages).toEqual([]);
    gate.release();
    await command;
    await s.next('event');
    await s.next('head', 2);
    expect(s.messages[0]).toMatchObject({ type: 'snapshot', stream_seq: 0 });
    expect(s.of('event').map((e) => e.stream_seq)).toEqual([1]);
    expect(await seq()).toBe(1);
    expect(s.state.closed).toBeUndefined();
  });
});

describe('a push that never reaches a socket (ADR 0003, Consequences)', () => {
  it('shows in the next head', async () => {
    const staff = await setUpManager(h);
    const s = await socket(h);
    s.hello(catalog());
    await s.next('snapshot');
    const publish = h.app.ctx.publish;
    h.app.ctx.publish = () => {};
    await setFalafel(h, staff, false);
    h.app.ctx.publish = publish;
    await until(() => s.of('head').some((m) => m.streams.catalog === 1));
    expect(s.of('event')).toHaveLength(0);
  });
});

describe('the order stream', () => {
  it("gives a token holder that order only, without the customer's details", async () => {
    const staff = await setUpManager(h);
    const mine = await placeOrder(h);
    const theirs = await placeOrder(h);
    const s = await socket(h);
    s.hello(catalog(), orderSub(mine.order_token));
    const snapshot = await s.next('snapshot', 1);
    expect(snapshot).toMatchObject({ stream: 'order', stream_seq: 1 });
    await move(staff, theirs.order.order_id, 'received', 'in_progress');
    await move(staff, mine.order.order_id, 'received', 'in_progress');
    const event = await s.next('event');
    expect(event).toMatchObject({ order_id: mine.order.order_id, stream_seq: 2 });
    await s.next('head', 2);
    expect(s.of('event')).toHaveLength(1);
    expect(s.of('head').at(-1).streams.orders).toEqual({ [mine.order.order_id]: 2 });
    // The holder's own order id is random hex, which can spell out the last four digits.
    const everything = JSON.stringify(s.messages).replaceAll(mine.order.order_id, 'mine');
    for (const secret of ['2125550142', 'Testa', '0142', theirs.order.order_id]) {
      expect(everything).not.toContain(secret);
    }
  });

  it('adds an order on an open socket, and says when a token matches nothing', async () => {
    const s = await socket(h);
    s.hello(catalog());
    await s.next('snapshot');
    s.hello(orderSub('no-such-token'));
    expect(await s.next('unavailable')).toMatchObject({ stream: 'order', ref: 0, hello: 2 });
    const mine = await placeOrder(h);
    s.hello(orderSub(mine.order_token, 0));
    expect((await s.next('replay')).events).toHaveLength(1);
    expect(s.state.closed).toBeUndefined();
  });
});

describe('the store stream', () => {
  it('needs a staff session', async () => {
    const mine = await placeOrder(h);
    const s = await socket(h);
    s.hello(storeSub(mine.order_token));
    expect(await s.next('unavailable')).toMatchObject({ stream: 'store', reason: 'unauthorized' });
    expect(s.of('snapshot')).toHaveLength(0);
  });

  it('shows the queue live and masks the number after pickup, replays included', async () => {
    const staff = await setUpManager(h);
    const s = await socket(h);
    s.hello(storeSub(staff));
    await s.next('snapshot');
    const id = (await placeOrder(h)).order.order_id;
    const placed = await s.next('event');
    expect(placed.data.order).toMatchObject({ first_name: 'Testa', mobile_number: '2125550142' });
    await move(staff, id, 'received', 'in_progress');
    await move(staff, id, 'in_progress', 'ready');
    await move(staff, id, 'ready', 'picked_up');
    const picked = await s.next('event', 3);
    expect(picked.data.order.mobile_number).toBeUndefined();

    const back = await socket(h);
    back.hello(storeSub(staff, 0));
    const replay = await back.next('replay');
    expect(replay.events).toHaveLength(4);
    expect(JSON.stringify(replay)).not.toContain('2125550142');
    expect(replay.events[0].data.order.mobile_last4).toBe('0142');

    const fresh = await socket(h);
    fresh.hello(storeSub(staff));
    const state = (await fresh.next('snapshot')).state;
    expect(state.orders).toHaveLength(1);
    expect(JSON.stringify(state)).not.toContain('2125550142');
    // The next New York day, finished orders are gone from the queue.
    h.clock.now = new Date('2026-12-19T06:00:00Z');
    const token = (await signIn(h, 'morgan', PIN)).body.staff_token;
    const tomorrow = await socket(h);
    tomorrow.hello(storeSub(token));
    expect((await tomorrow.next('snapshot')).state.orders).toEqual([]);
  });

  it('closes with 4401 on sign-out, expiry and a reset made by command', async () => {
    const staff = await setUpManager(h);
    const s = await socket(h);
    s.hello(storeSub(staff));
    await s.next('snapshot');
    await post(h, PATHS.signOut, undefined, staff);
    expect(await s.closedWith()).toBe(4401);

    const next = (await signIn(h, 'morgan', PIN)).body.staff_token;
    const expiring = await socket(h);
    expiring.hello(storeSub(next));
    await expiring.next('snapshot');
    h.clock.now = new Date(h.clock.now.getTime() + 12 * 3_600_000);
    expect(await expiring.closedWith()).toBe(4401);

    const last = (await signIn(h, 'morgan', PIN)).body.staff_token;
    const reset = await socket(h);
    reset.hello(storeSub(last));
    await reset.next('snapshot');
    await resetManager(h.db, STORE, h.clock.now);
    expect(await reset.closedWith()).toBe(4401);
  });
});

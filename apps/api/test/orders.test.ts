import { PATHS, placeOrderResponseSchema, totals } from '@level-eat/shared';
import { sql } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { setAvailability } from '../src/orders/commands.ts';
import { createOrder } from '../src/orders/create-order.ts';
import * as t from '../src/db/schema.ts';
import {
  ingredientId,
  itemId,
  line,
  optionId,
  order,
  placeOrder,
  post,
  get,
  setUpManager,
  STORE,
  useApp,
} from './helpers.ts';

const h = useApp();
const send = (body: unknown) => post(h, PATHS.orders(STORE), body);
const counts = async () => ({
  orders: (await h.db.select().from(t.orders)).length,
  payments: (await h.db.select().from(t.payments)).length,
  events: (await h.db.select().from(t.storeEvents)).length,
});
const none = { orders: 0, payments: 0, events: 0 };
const soldOut = (target_type: 'item' | 'ingredient', target_id: string) =>
  setAvailability(
    h.app.ctx,
    { storeId: STORE, staffId: '20000000-0000-4000-8000-000000000001' } as never,
    { target_type, target_id, available: false },
  );

describe('placing an order', () => {
  it('prices from the server, numbers the order and answers with a token', async () => {
    const reply = await placeOrder(h);
    expect(placeOrderResponseSchema.parse({ outcome: 'accepted', ...reply })).toBeTruthy();
    expect(reply.order).toMatchObject({
      order_number: 1,
      status: 'received',
      subtotal_cents: 1200,
      tax_cents: 107,
      total_cents: 1307,
    });
    expect(reply.order.first_name).toBeUndefined();
    expect(reply.order.mobile_number).toBeUndefined();
    expect((await placeOrder(h)).order.order_number).toBe(2);
    const [row] = await h.db.select().from(t.orders);
    expect(row).toMatchObject({ source: 'phone_app', mobileNumber: '2125550142' });
    // Only hashes of the token and the key are stored.
    const tokens = await h.db.select().from(t.orderTokens);
    expect(tokens.map((x) => x.tokenHash)).not.toContain(reply.order_token);
  });

  it('restarts numbers on a new New York day', async () => {
    await placeOrder(h);
    h.clock.now = new Date('2026-12-19T17:00:00Z');
    expect((await placeOrder(h)).order.order_number).toBe(1);
  });

  it('works without HTTP (NFR-EXT-04)', async () => {
    const reply = await createOrder(h.app.ctx, STORE, order(), 'phone_app');
    expect(reply?.outcome).toBe('accepted');
  });

  it.each([['4000 0000 0000 0002'], ['1111 1111 1111 1111']])(
    'declines card %s and writes nothing',
    async (card_number) => {
      const card = { card_number, expiry: '12/34', security_code: '123' };
      expect((await send(order({ card }))).body).toEqual({ outcome: 'declined' });
      expect(await counts()).toEqual(none);
    },
  );

  const card = { card_number: '4242424242424242', expiry: '12/34', security_code: '123' };
  it.each([
    ['first_name', { first_name: '  ' }],
    ['first_name', { first_name: 'a'.repeat(41) }],
    ['mobile_number', { mobile_number: '555' }],
    ['card_number', { card: { ...card, card_number: '42' } }],
    ['card_number', { card: undefined }],
    ['expiry', { card: { ...card, expiry: '11/26' } }],
    ['security_code', { card: { ...card, security_code: '12' } }],
    ['cart', { cart: [] }],
    ['cart', { cart: 'everything' }],
    ['cart', { cart: [{ ...line(), quantity: 11 }] }],
    ['cart', { cart: [{ ...line(), item_id: STORE }] }],
    ['cart', { cart: [{ ...line(), option_ids: [] }] }],
    ['cart', { cart: [{ ...line(), option_ids: [...line().option_ids, 'x'] }] }],
    ['cart', { expected_total_cents: '1307' }],
  ])('rejects an invalid %s (%#)', async (field, change) => {
    const { status, body } = await send(order(change));
    expect(status).toBe(200);
    expect(body).toEqual({ outcome: 'rejected', reason: 'invalid_field', field });
    expect(await counts()).toEqual(none);
  });

  it('rejects a total the customer was not shown', async () => {
    const { body } = await send(order({ expected_total_cents: 1 }));
    expect(body).toEqual({ outcome: 'rejected', reason: 'price_changed', total_cents: 1307 });
    expect(await counts()).toEqual(none);
  });

  it('rejects sold out items and ingredients, naming them', async () => {
    await soldOut('ingredient', ingredientId('Roast chicken'));
    await soldOut('item', itemId('Build your own sandwich'));
    const { body } = await send(order());
    expect(body.reason).toBe('sold_out');
    expect(body.sold_out.map((s: { name: string }) => s.name)).toEqual([
      'Build your own sandwich',
      'Roast chicken',
    ]);
    expect((await counts()).orders).toBe(0);
  });

  it('reports something removed from the menu as sold out', async () => {
    await h.db.execute(
      sql`update item_options set removed = true
          where id = ${optionId('Build your own sandwich', 'Roast chicken')}`,
    );
    const { body } = await send(order());
    expect(body).toMatchObject({ reason: 'sold_out', sold_out: [{ name: 'Roast chicken' }] });
  });

  it.each([
    ['2026-12-18T14:59:59Z', false],
    ['2026-12-18T15:00:00Z', true],
    ['2026-12-19T02:44:59Z', true],
    ['2026-12-19T02:45:00Z', false],
  ])('takes orders from 10:00 to 15 minutes before 22:00 (%s)', async (at, open) => {
    h.clock.now = new Date(at);
    const { body } = await send(order());
    expect(body.outcome === 'accepted').toBe(open);
    if (!open) expect(body.reason).toBe('store_closed');
    const menu = (await get(h, PATHS.menu(STORE))).body;
    expect(menu.ordering.accepting).toBe(open);
    expect(menu.ordering.next_opens_at === null).toBe(open);
  });

  it('refuses a bad envelope, an unknown store, a large body and non-JSON', async () => {
    expect((await send(order({ attempt_key: 'short' }))).body.error.code).toBe('invalid_request');
    const elsewhere = PATHS.orders('10000000-0000-4000-8000-000000000999');
    expect((await post(h, elsewhere, order())).status).toBe(404);
    expect((await send(order({ first_name: 'a'.repeat(40_000) }))).status).toBe(413);
    for (const [contentType, payload] of [
      ['text/plain', JSON.stringify(order())],
      ['application/json', '{"card_number": 4242'],
    ]) {
      const response = await h.app.app.inject({
        method: 'POST',
        url: PATHS.orders(STORE),
        headers: { 'content-type': contentType! },
        payload: payload!,
      });
      expect(response.statusCode).toBeGreaterThanOrEqual(400);
      expect(response.statusCode).toBeLessThan(500);
    }
    expect((await get(h, '/api/nope')).body).toEqual({ error: { code: 'not_found' } });
    expect(await counts()).toEqual(none);
  });
});

describe('a lost reply (ADR 0005)', () => {
  it('returns the same order whatever has changed since', async () => {
    const body = order();
    const first = (await send(body)).body;
    await soldOut('item', itemId('Build your own sandwich'));
    h.clock.now = new Date('2026-12-19T04:00:00Z'); // closed
    const retry = (
      await send({
        ...body,
        expected_total_cents: 1,
        card: { card_number: '4000000000000002', expiry: '12/34', security_code: '123' },
      })
    ).body;
    expect(retry.outcome).toBe('accepted');
    expect(retry.order.order_id).toBe(first.order.order_id);
    expect(retry.order_token).not.toBe(first.order_token);
    expect(await counts()).toMatchObject({ orders: 1, payments: 1 });
  });

  it('gives one order for ten requests at once, and keeps at most 10 tokens', async () => {
    const body = order();
    const replies = await Promise.all(Array.from({ length: 10 }, () => send(body)));
    expect(new Set(replies.map((r) => r.body.order.order_id)).size).toBe(1);
    expect(await counts()).toMatchObject({ orders: 1, payments: 1 });
    expect(await h.db.select().from(t.orderTokens)).toHaveLength(10);
    await send(body);
    expect(await h.db.select().from(t.orderTokens)).toHaveLength(10);
  });

  it('checks a never accepted attempt afresh', async () => {
    const body = order({ expected_total_cents: 1 });
    expect((await send(body)).body.reason).toBe('price_changed');
    expect((await send({ ...body, expected_total_cents: 1307 })).body.outcome).toBe('accepted');
  });

  it('refuses a retry more than 24 hours later, without a new order', async () => {
    const body = order();
    await send(body);
    h.clock.now = new Date(h.clock.now.getTime() + 24 * 3_600_000 + 1);
    expect((await send(body)).body).toEqual({ outcome: 'rejected', reason: 'attempt_expired' });
    expect(await counts()).toMatchObject({ orders: 1, payments: 1 });
  });
});

describe('order commands (ADR 0007)', () => {
  const move = (token: string, id: string, body: unknown) =>
    post(h, PATHS.orderStatus(id), body, token);

  it('moves one step at a time and refuses anything else', async () => {
    const token = await setUpManager(h);
    const { order: placed } = await placeOrder(h);
    const id = placed.order_id;
    const skip = await move(token, id, { from: 'received', to: 'ready' });
    expect(skip.status).toBe(409);
    expect(skip.body.error).toMatchObject({
      code: 'status_conflict',
      order: { status: 'received' },
    });

    for (const [from, to] of [
      ['received', 'in_progress'],
      ['in_progress', 'ready'],
    ]) {
      const moved = await move(token, id, { from, to });
      expect(moved.body.order).toMatchObject({ status: to, mobile_number: '2125550142' });
    }
    const stale = await move(token, id, { from: 'received', to: 'in_progress' });
    expect(stale.body.error.order.status).toBe('ready');
    const done = await move(token, id, { from: 'ready', to: 'picked_up' });
    expect(done.body.order.mobile_last4).toBe('0142');
    expect(done.body.order.mobile_number).toBeUndefined();

    const before = await counts();
    const cancel = await move(token, id, { from: 'picked_up', to: 'cancelled', reason: 'other' });
    expect(cancel.status).toBe(409);
    expect(cancel.body.error.order.mobile_number).toBeUndefined();
    expect(await counts()).toEqual(before);
    expect(await h.db.select().from(t.orderStatusChanges)).toHaveLength(3);
  });

  it('needs a reason to cancel, voids the payment, and a cancelled order stays', async () => {
    const token = await setUpManager(h);
    const id = (await placeOrder(h)).order.order_id;
    const bare = await move(token, id, { from: 'received', to: 'cancelled' });
    expect(bare.body.error).toEqual({ code: 'invalid_field', field: 'reason' });
    const made = await move(token, id, {
      from: 'received',
      to: 'cancelled',
      reason: 'out_of_ingredient',
    });
    expect(made.body.order).toMatchObject({
      cancel_reason: 'out_of_ingredient',
      payment_status: 'voided',
      mobile_last4: '0142',
    });
    const again = await move(token, id, { from: 'cancelled', to: 'cancelled', reason: 'other' });
    expect(again.status).toBe(409);
    const bad = await move(token, id, { from: 'received', to: 'done' });
    expect(bad.status).toBe(400);
    const missing = await move(token, STORE, { from: 'received', to: 'in_progress' });
    expect(missing.status).toBe(404);
  });

  it('sets availability without toggling, and refuses unknown targets', async () => {
    const token = await setUpManager(h);
    const body = {
      target_type: 'ingredient',
      target_id: ingredientId('Falafel'),
      available: false,
    };
    expect((await post(h, PATHS.availability, body, token)).body).toEqual(body);
    await post(h, PATHS.availability, body, token);
    expect((await counts()).events).toBe(1);
    expect((await get(h, PATHS.menu(STORE))).body.unavailable).toEqual([
      { target_type: 'ingredient', target_id: ingredientId('Falafel') },
    ]);
    await post(h, PATHS.availability, { ...body, available: true }, token);
    expect((await get(h, PATHS.menu(STORE))).body).toMatchObject({
      catalog_seq: 2,
      unavailable: [],
    });
    const wrong = { ...body, target_type: 'item' };
    expect((await post(h, PATHS.availability, wrong, token)).status).toBe(404);
    expect(totals([]).total_cents).toBe(0);
  });
});

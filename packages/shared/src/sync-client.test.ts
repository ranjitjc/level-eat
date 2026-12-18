import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createSyncClient,
  type CustomerOrder,
  type SocketLike,
  type StaffOrder,
  type SyncState,
} from './index.ts';

class FakeSocket implements SocketLike {
  onopen: SocketLike['onopen'] = null;
  onmessage: SocketLike['onmessage'] = null;
  onclose: SocketLike['onclose'] = null;
  onerror: SocketLike['onerror'] = null;
  sent: { subscriptions: Record<string, unknown>[] }[] = [];
  closed = false;
  send(data: string) {
    this.sent.push(JSON.parse(data));
  }
  close() {
    this.closed = true;
  }
  open() {
    this.onopen?.(undefined as never);
  }
  push(message: unknown) {
    this.onmessage?.({ data: JSON.stringify(message) });
  }
}

const order: CustomerOrder = {
  order_id: 'o1',
  order_number: 1,
  status: 'received',
  cancel_reason: null,
  cancelled_at: null,
  placed_at: '2026-12-18T15:00:00.000Z',
  lines: [],
  currency: 'USD',
  subtotal_cents: 0,
  tax_cents: 0,
  total_cents: 0,
  payment_status: 'paid',
};
const staffOrder: StaffOrder = {
  ...order,
  first_name: 'Testa',
  mobile_number: '2125550100',
  status_changed_at: order.placed_at,
};

const snapshot = (seq: number) => ({
  type: 'snapshot',
  stream: 'order',
  order_id: 'o1',
  stream_seq: seq,
  state: { order },
});
const event = (seq: number, status = 'ready') => ({
  type: 'event',
  stream: 'order',
  order_id: 'o1',
  stream_seq: seq,
  seq: seq + 100,
  event: 'status_changed',
  data: { order: { ...order, status } },
});
const head = (n: number) => ({ type: 'head', streams: { orders: { o1: n } } });

let sockets: FakeSocket[];
let state: SyncState;
let unauthorized: number;
const last = () => sockets.at(-1)!;
const make = () => {
  const client = createSyncClient({
    createSocket: () => {
      const s = new FakeSocket();
      sockets.push(s);
      return s;
    },
    onChange: (s) => (state = s),
    onUnauthorized: () => unauthorized++,
  });
  client.start();
  return client;
};
const liveOrder = () => {
  const client = make();
  client.subscribeOrder('o1', 'token');
  last().open();
  last().push(snapshot(1));
  return client;
};
const status = () => (state.orders['o1'] as CustomerOrder).status;

beforeEach(() => {
  vi.useFakeTimers();
  sockets = [];
  unauthorized = 0;
});
afterEach(() => vi.useRealTimers());

describe('sync client', () => {
  it('takes a baseline, applies the next event and ignores duplicates', () => {
    liveOrder();
    expect(state.connection).toBe('live');
    last().push(event(2));
    last().push(event(2, 'picked_up'));
    last().push(event(1, 'cancelled'));
    expect(status()).toBe('ready');
    expect(sockets).toHaveLength(1);
  });

  it('reconnects with its cursor on a gap', () => {
    liveOrder();
    last().push(event(3));
    expect(state.connection).toBe('reconnecting');
    vi.advanceTimersByTime(300);
    last().open();
    expect(last().sent[0]!.subscriptions[0]).toMatchObject({ cursor: 1 });
    last().push({ type: 'replay', stream: 'order', order_id: 'o1', events: [event(2)] });
    expect(status()).toBe('ready');
    expect(state.connection).toBe('live');
  });

  it('accepts a snapshot below its cursor, then the next event', () => {
    const client = liveOrder();
    last().push(event(2));
    client.resync();
    vi.advanceTimersByTime(1);
    last().open();
    last().push(snapshot(1));
    last().push(event(2, 'in_progress'));
    expect(status()).toBe('in_progress');
  });

  it('ignores a head before the baseline and acts on one after it', () => {
    const client = make();
    client.subscribeOrder('o1', 'token');
    last().open();
    last().push(head(9));
    expect(last().closed).toBe(false);
    last().push(snapshot(1));
    last().push(head(1));
    expect(last().closed).toBe(false);
    last().push(head(2));
    expect(last().closed).toBe(true);
  });

  it('advances on a purged row and drops the order', () => {
    liveOrder();
    last().push({
      type: 'event',
      stream: 'order',
      order_id: 'o1',
      stream_seq: 2,
      seq: 9,
      purged: true,
    });
    expect(state.orders['o1']).toBe('gone');
    last().push(head(2));
    expect(last().closed).toBe(false);
  });

  it('reconnects after 3 silent seconds', () => {
    liveOrder();
    vi.advanceTimersByTime(2999);
    expect(last().closed).toBe(false);
    vi.advanceTimersByTime(2);
    expect(sockets[0]!.closed).toBe(true);
    vi.advanceTimersByTime(300);
    expect(sockets).toHaveLength(2);
  });

  it('adds a subscription with a second hello and reports a purged order', () => {
    const client = liveOrder();
    client.subscribeOrder('o2', 'other');
    expect(state.connection).toBe('live');
    expect(last().sent).toHaveLength(2);
    expect(last().sent[1]!.subscriptions).toHaveLength(1);
    last().push({ type: 'unavailable', stream: 'order', ref: 0, hello: 2 });
    expect(state.orders['o2']).toBe('gone');
    expect(state.connection).toBe('live');
  });

  it('shows offline, then resyncs when the network is back', () => {
    const client = liveOrder();
    client.setOnline(false);
    expect(state.connection).toBe('offline');
    expect(status()).toBe('received');
    client.setOnline(true);
    vi.advanceTimersByTime(1);
    expect(sockets).toHaveLength(2);
  });

  it('keeps the store orders sorted and ends the session on 4401', () => {
    const client = make();
    client.subscribeStore('staff');
    last().open();
    last().push({
      type: 'snapshot',
      stream: 'store',
      stream_seq: 4,
      state: { orders: [], unavailable: [] },
    });
    last().push({
      type: 'event',
      stream: 'store',
      order_id: 'o1',
      stream_seq: 5,
      seq: 5,
      event: 'order_placed',
      data: { order: staffOrder },
    });
    last().push({
      type: 'event',
      stream: 'store',
      order_id: null,
      stream_seq: 6,
      seq: 6,
      event: 'availability_changed',
      data: { target_type: 'item', target_id: 'i', available: false },
    });
    expect(state.store?.orders[0]?.first_name).toBe('Testa');
    expect(state.store?.unavailable).toEqual([{ target_type: 'item', target_id: 'i' }]);
    last().onclose?.({ code: 4401 });
    expect(unauthorized).toBe(1);
    expect(state.store).toBeNull();
    vi.advanceTimersByTime(5000);
    expect(sockets).toHaveLength(1);
  });
});

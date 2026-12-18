/** The connection safeguards (ADR 0003, Decision 9 and Consequences). */
import { describe, expect, it } from 'vitest';
import type { Socket } from '../src/sync/hub.ts';
import { placeOrder, socket, STORE, until, useApp } from './helpers.ts';

const PER_IP = 25;
const h = useApp({ timing: { socketsPerIp: PER_IP, pingMs: 100, pongMs: 100 } });

/** A socket the test controls, for what a real peer cannot be made to do on demand. */
function fakeSocket(behaviour: { pongs?: boolean; sendError?: Error; buffered?: number } = {}) {
  const listeners: Record<string, (...args: unknown[]) => void> = {};
  const seen = { sent: [] as string[], closed: undefined as number | undefined, terminated: false };
  const fake: Socket = {
    bufferedAmount: behaviour.buffered ?? 0,
    send: (data, callback) => {
      seen.sent.push(data);
      callback?.(behaviour.sendError);
    },
    close: (code) => {
      seen.closed = code;
      listeners['close']?.();
    },
    terminate: () => {
      seen.terminated = true;
      listeners['close']?.();
    },
    ping: () => {
      if (behaviour.pongs ?? true) listeners['pong']?.();
    },
    on: (event: string, listener: (...args: never[]) => void) =>
      (listeners[event] = listener as (...args: unknown[]) => void),
  };
  const subscribe = (...subscriptions: unknown[]) =>
    listeners['message']!(Buffer.from(JSON.stringify({ type: 'hello', subscriptions })), false);
  return { fake, seen, subscribe };
}

const catalog = { stream: 'catalog', store: STORE };
const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

describe('a socket that cannot keep up', () => {
  it('is closed when a send to it fails', async () => {
    const s = fakeSocket({ sendError: new Error('write failed') });
    h.app.hub.add(s.fake, '10.0.0.1');
    s.subscribe(catalog);
    await until(() => s.seen.terminated);
    expect(s.seen.sent).toHaveLength(1);
  });

  it('is cut off, with nothing more queued, when too much is waiting', async () => {
    const s = fakeSocket({ buffered: 1024 * 1024 + 1 });
    h.app.hub.add(s.fake, '10.0.0.1');
    s.subscribe(catalog);
    await until(() => s.seen.terminated);
    expect(s.seen.sent).toEqual([]);
  });

  it('is closed when a ping gets no pong, and kept when it does', async () => {
    const silent = fakeSocket({ pongs: false });
    const answering = fakeSocket();
    for (const s of [silent, answering]) {
      h.app.hub.add(s.fake, '10.0.0.1');
      s.subscribe();
    }
    await until(() => silent.seen.terminated);
    await pause(250);
    expect(answering.seen.terminated).toBe(false);
  });
});

describe('limits', () => {
  it('closes a socket past the limit for one address, and only that one', () => {
    const open = Array.from({ length: PER_IP }, () => fakeSocket());
    for (const s of open) h.app.hub.add(s.fake, '10.0.0.2');
    const over = fakeSocket();
    h.app.hub.add(over.fake, '10.0.0.2');
    const other = fakeSocket();
    h.app.hub.add(other.fake, '10.0.0.3');
    expect(over.seen.closed).toBe(1008);
    expect([...open, other].every((s) => s.seen.closed === undefined)).toBe(true);
  });

  it('closes the 21st subscription of a token without calling the order unavailable', async () => {
    const { order_token } = await placeOrder(h);
    const subscription = { stream: 'order', order_token };
    for (let i = 0; i < 20; i++) {
      const s = await socket(h);
      s.hello(subscription);
      await s.next('snapshot');
    }
    const over = await socket(h);
    over.hello(subscription);
    expect(await over.closedWith()).toBe(1013);
    expect(over.of('unavailable')).toEqual([]);
    expect(over.of('snapshot')).toEqual([]);
  });
});

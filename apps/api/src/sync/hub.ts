/**
 * The sockets and their subscriptions (ADR 0003). Baselines, pushes and heads all run under the
 * store's mutex, so none of them falls between a commit and its push.
 */
import {
  clientMessageSchema,
  MAX_HELLOS,
  MAX_SUBSCRIPTIONS,
  STORE_SESSION_ENDED_CODE,
  zonedParts,
  type ServerMessage,
  type StaffOrder,
  type Subscription,
  type Target,
} from '@level-eat/shared';
import { and, asc, eq, gt, inArray } from 'drizzle-orm';
import { loadMenu, loadUnavailable } from '../catalog.ts';
import type { Transaction } from '../db/client.ts';
import type { KeyedMutex } from '../mutex.ts';
import type { AppContext } from '../context.ts';
import * as t from '../db/schema.ts';
import type { EventRow } from '../events.ts';
import { UUID } from '../input.ts';
import { safeError } from '../log.ts';
import { loadOrder, loadQueue, maskForStaff, toCustomerOrder } from '../orders/views.ts';
import { findSession } from '../staff/auth.ts';
import { sha256 } from '../tokens.ts';

export const REPLAY_LIMIT_BYTES = 64 * 1024;
const MAX_REPLAY_EVENTS = 1000;
const MAX_BUFFERED_BYTES = 1024 * 1024;
const SUBSCRIPTIONS_PER_TOKEN = 20;
/** "Try again later": a limit must never read as `unavailable`, which means purged. */
const OVER_LIMIT_CODE = 1013;

export interface Socket {
  send(data: string, callback?: (error?: Error) => void): void;
  close(code?: number): void;
  terminate(): void;
  ping(): void;
  bufferedAmount: number;
  on(event: 'message', listener: (data: Buffer, isBinary: boolean) => void): unknown;
  on(event: 'close' | 'pong', listener: () => void): unknown;
  on(event: 'error', listener: (error: Error) => void): unknown;
}

export interface Timing {
  headMs: number;
  helloMs: number;
  pingMs: number;
  pongMs: number;
  socketsPerIp: number;
}
export const DEFAULT_TIMING: Timing = {
  headMs: 1000,
  helloMs: 5000,
  pingMs: 20_000,
  pongMs: 10_000,
  socketsPerIp: 200,
};

interface StaffSub {
  token: string;
  tokenKey: string;
}

interface Connection {
  socket: Socket;
  ip: string;
  /** A socket serves one store. */
  storeId?: string;
  catalog: boolean;
  staff?: StaffSub;
  /** order ID to token hash. */
  orders: Map<string, string>;
  hellos: number;
  requested: number;
  /** Hellos are handled one at a time, in order. */
  work: Promise<unknown>;
  timers: ReturnType<typeof setTimeout>[];
  pong?: ReturnType<typeof setTimeout> | undefined;
  closed: boolean;
}

type Baseline = { message: ServerMessage; register: () => void };

/** The row as one audience sees it. `finished` marks orders that are no longer open. */
function toEvent(
  row: EventRow,
  audience: 'catalog' | 'order' | 'store',
  finished?: Set<string>,
): ServerMessage {
  const position =
    audience === 'catalog'
      ? { stream: audience, stream_seq: row.streamSeq, seq: row.seq }
      : audience === 'order'
        ? { stream: audience, order_id: row.orderId!, stream_seq: row.streamSeq, seq: row.seq }
        : { stream: audience, order_id: row.orderId, stream_seq: row.seq, seq: row.seq };
  if (row.payload === null) return { type: 'event', ...position, purged: true } as ServerMessage;
  let data: unknown = row.payload;
  if (row.orderId) {
    let order = row.payload as StaffOrder;
    if (audience === 'order') {
      data = { order: toCustomerOrder(order) };
    } else {
      // A replayed event from before pickup is masked like the order is now (ADR 0003).
      if (finished?.has(row.orderId) && order.mobile_number !== undefined) {
        const { mobile_number, ...rest } = order;
        order = { ...rest, mobile_last4: mobile_number.slice(-4) };
      }
      data = { order: maskForStaff(order) };
    }
  }
  return { type: 'event', ...position, event: row.type, data } as ServerMessage;
}

export class Hub {
  private readonly connections = new Set<Connection>();
  private readonly timing: Timing;
  private readonly ticker: ReturnType<typeof setInterval>;
  private ticking = false;
  private ctx!: AppContext;
  private locks!: KeyedMutex;

  private readonly onBaselineRead: (() => Promise<void>) | undefined;

  constructor(timing: Partial<Timing> = {}, onBaselineRead?: () => Promise<void>) {
    this.onBaselineRead = onBaselineRead;
    this.timing = { ...DEFAULT_TIMING, ...timing };
    this.ticker = setInterval(() => void this.tick(), this.timing.headMs);
    this.ticker.unref();
  }

  attach(ctx: AppContext) {
    this.ctx = ctx;
    this.locks = ctx.locks;
  }

  stop() {
    clearInterval(this.ticker);
    for (const c of this.connections) c.socket.terminate();
  }

  add(socket: Socket, ip: string) {
    if ([...this.connections].filter((c) => c.ip === ip).length >= this.timing.socketsPerIp) {
      socket.close(1008);
      return;
    }
    const connection: Connection = {
      socket,
      ip,
      catalog: false,
      orders: new Map(),
      hellos: 0,
      requested: 0,
      work: Promise.resolve(),
      timers: [],
      closed: false,
    };
    this.connections.add(connection);
    const helloDeadline = setTimeout(() => {
      if (connection.hellos === 0) this.close(connection, 1008);
    }, this.timing.helloMs);
    const ping = setInterval(() => {
      connection.pong ??= setTimeout(() => socket.terminate(), this.timing.pongMs);
      socket.ping();
    }, this.timing.pingMs);
    connection.timers.push(helloDeadline, ping);
    socket.on('pong', () => {
      clearTimeout(connection.pong);
      connection.pong = undefined;
    });
    socket.on('close', () => this.forget(connection));
    socket.on('error', () => socket.terminate());
    socket.on('message', (data, isBinary) => this.receive(connection, data, isBinary));
  }

  private forget(connection: Connection) {
    connection.closed = true;
    connection.timers.forEach(clearTimeout);
    clearTimeout(connection.pong);
    this.connections.delete(connection);
  }

  private close(connection: Connection, code: number) {
    this.forget(connection);
    connection.socket.close(code);
  }

  private send(connection: Connection, message: ServerMessage) {
    if (connection.closed) return;
    if (connection.socket.bufferedAmount > MAX_BUFFERED_BYTES) {
      connection.socket.terminate();
      return;
    }
    // A socket whose send fails is closed, so the client reconnects and replays.
    connection.socket.send(JSON.stringify(message), (error) => {
      if (error) connection.socket.terminate();
    });
  }

  private receive(connection: Connection, data: Buffer, isBinary: boolean) {
    if (connection.closed) return;
    let json: unknown;
    try {
      json = isBinary ? undefined : JSON.parse(data.toString('utf8'));
    } catch {
      json = undefined;
    }
    const message = clientMessageSchema.safeParse(json);
    if (!message.success) return this.close(connection, 1008);
    const hello = ++connection.hellos;
    connection.requested += message.data.subscriptions.length;
    if (hello > MAX_HELLOS || connection.requested > MAX_SUBSCRIPTIONS) {
      return this.close(connection, 1008);
    }
    connection.work = connection.work
      .then(async () => {
        for (const [ref, subscription] of message.data.subscriptions.entries()) {
          await this.subscribe(connection, subscription, hello, ref);
        }
      })
      .catch((error: unknown) => {
        console.error('subscribe failed', safeError(error));
        this.close(connection, 1011);
      });
  }

  /** The store a subscription belongs to, or null when it may not be had. */
  private async resolve(subscription: Subscription) {
    const { db, now } = this.ctx;
    if (subscription.stream === 'catalog') {
      if (!UUID.test(subscription.store)) return null;
      const [store] = await db.select().from(t.stores).where(eq(t.stores.id, subscription.store));
      return store ? { storeId: store.id } : null;
    }
    if (subscription.stream === 'order') {
      const tokenKey = sha256(subscription.order_token);
      const [row] = await db
        .select()
        .from(t.orderTokens)
        .where(eq(t.orderTokens.tokenHash, tokenKey));
      return row ? { storeId: row.storeId, orderId: row.orderId, tokenKey } : null;
    }
    const session = await findSession(db, subscription.staff_token, now());
    return session
      ? { storeId: session.storeId, tokenKey: sha256(subscription.staff_token) }
      : null;
  }

  private async subscribe(
    connection: Connection,
    subscription: Subscription,
    hello: number,
    ref: number,
  ) {
    const { stream } = subscription;
    const unavailable = () =>
      this.send(connection, {
        type: 'unavailable',
        stream,
        ref,
        hello,
        ...(stream === 'store' ? { reason: 'unauthorized' as const } : {}),
      });
    const found = await this.resolve(subscription);
    if (!found || (connection.storeId && connection.storeId !== found.storeId)) {
      return unavailable();
    }
    const { storeId, orderId, tokenKey } = found;
    // A repeat of a subscription the socket has is ignored.
    if (stream === 'catalog' && connection.catalog) return;
    if (stream === 'store' && connection.staff) return;
    if (orderId && connection.orders.has(orderId)) return;
    connection.storeId = storeId;

    await this.locks.run(storeId, async () => {
      if (connection.closed) return;
      // Counted under the lock, so two sockets cannot both take the last place.
      if (tokenKey && this.countToken(tokenKey) >= SUBSCRIPTIONS_PER_TOKEN) {
        return this.close(connection, OVER_LIMIT_CODE);
      }
      const baseline = await this.readBaseline(connection, subscription, found);
      if (!baseline) return unavailable();
      baseline.register();
      this.send(connection, baseline.message);
    });
  }

  /** Called inside the store's mutex: what to send, and how to register the subscription. */
  private async readBaseline(
    connection: Connection,
    subscription: Subscription,
    { storeId, orderId, tokenKey }: { storeId: string; orderId?: string; tokenKey?: string },
  ): Promise<Baseline | null> {
    const { cursor } = subscription;
    // One snapshot of the database: the purge job may run beside the API.
    const baseline = await this.ctx.db.transaction(
      async (tx): Promise<Baseline | null> => {
        if (subscription.stream === 'catalog') {
          const message = await this.catalogBaseline(tx, storeId, cursor);
          return { message, register: () => (connection.catalog = true) };
        }
        if (subscription.stream === 'store') {
          const message = await this.storeBaseline(tx, storeId, cursor);
          const token = subscription.staff_token;
          return { message, register: () => (connection.staff = { token, tokenKey: tokenKey! }) };
        }
        const message = await this.orderBaseline(tx, storeId, orderId!, cursor);
        return message
          ? { message, register: () => connection.orders.set(orderId!, tokenKey!) }
          : null;
      },
      { isolationLevel: 'repeatable read' },
    );
    await this.onBaselineRead?.();
    return baseline;
  }

  private countToken(tokenKey: string): number {
    let count = 0;
    for (const c of this.connections) {
      if (c.staff?.tokenKey === tokenKey) count++;
      for (const key of c.orders.values()) if (key === tokenKey) count++;
    }
    return count;
  }

  /**
   * The events after the cursor, if the log still holds them all and they are small enough.
   * Otherwise undefined, and a snapshot is sent.
   */
  private async replay(
    tx: Transaction,
    storeId: string,
    cursor: number | undefined,
    current: number,
    stream: 'catalog' | 'order' | 'store',
    orderId?: string,
  ) {
    if (cursor === undefined || cursor > current || current - cursor > MAX_REPLAY_EVENTS) return;
    const e = t.storeEvents;
    const number = stream === 'store' ? e.seq : e.streamSeq;
    const rows = await tx
      .select()
      .from(e)
      .where(
        and(
          eq(e.storeId, storeId),
          gt(number, cursor),
          stream === 'store' ? undefined : eq(e.stream, stream),
          orderId ? eq(e.orderId, orderId) : undefined,
        ),
      )
      .orderBy(asc(number));
    if (rows.length !== current - cursor) return;
    let finished: Set<string> | undefined;
    if (stream === 'store') {
      const ids = [...new Set(rows.flatMap((r) => (r.orderId ? [r.orderId] : [])))];
      const ended = ids.length
        ? await tx
            .select({ id: t.orders.id })
            .from(t.orders)
            .where(
              and(inArray(t.orders.id, ids), inArray(t.orders.status, ['picked_up', 'cancelled'])),
            )
        : [];
      finished = new Set(ended.map((o) => o.id));
    }
    const events = rows.map((r) => toEvent(r, stream, finished));
    return Buffer.byteLength(JSON.stringify(events)) > REPLAY_LIMIT_BYTES ? undefined : events;
  }

  private async catalogBaseline(
    tx: Transaction,
    storeId: string,
    cursor: number | undefined,
  ): Promise<ServerMessage> {
    const [store] = await tx.select().from(t.stores).where(eq(t.stores.id, storeId));
    const events = await this.replay(tx, storeId, cursor, store!.catalogSeq, 'catalog');
    if (events) return { type: 'replay', stream: 'catalog', events: events as never };
    return {
      type: 'snapshot',
      stream: 'catalog',
      stream_seq: store!.catalogSeq,
      state: {
        menu: await loadMenu(tx, storeId),
        unavailable: await loadUnavailable(tx, storeId),
      },
    };
  }

  private async storeBaseline(
    tx: Transaction,
    storeId: string,
    cursor: number | undefined,
  ): Promise<ServerMessage> {
    const [store] = await tx.select().from(t.stores).where(eq(t.stores.id, storeId));
    const events = await this.replay(tx, storeId, cursor, store!.eventSeq, 'store');
    if (events) return { type: 'replay', stream: 'store', events: events as never };
    const today = zonedParts(this.ctx.now(), store!.timeZone).date;
    const unavailable: Target[] = await loadUnavailable(tx, storeId);
    return {
      type: 'snapshot',
      stream: 'store',
      stream_seq: store!.eventSeq,
      state: { orders: await loadQueue(tx, storeId, today), unavailable },
    };
  }

  private async orderBaseline(
    tx: Transaction,
    storeId: string,
    orderId: string,
    cursor: number | undefined,
  ): Promise<ServerMessage | null> {
    const [row] = await tx.select().from(t.orders).where(eq(t.orders.id, orderId));
    if (!row) return null;
    const events = await this.replay(tx, storeId, cursor, row.eventSeq, 'order', orderId);
    if (events) {
      return { type: 'replay', stream: 'order', order_id: orderId, events: events as never };
    }
    const order = (await loadOrder(tx, storeId, orderId))!;
    return {
      type: 'snapshot',
      stream: 'order',
      order_id: orderId,
      stream_seq: row.eventSeq,
      state: { order: toCustomerOrder(order) },
    };
  }

  /** Called inside the store's mutex, after the commit. */
  publish(storeId: string, rows: EventRow[]) {
    const finished = new Set(
      rows.flatMap((r) => {
        const order = r.payload as StaffOrder | null;
        return r.orderId && order && ['picked_up', 'cancelled'].includes(order.status)
          ? [r.orderId]
          : [];
      }),
    );
    for (const c of this.connections) {
      if (c.storeId !== storeId) continue;
      for (const row of rows) {
        if (c.catalog && row.stream === 'catalog') this.send(c, toEvent(row, 'catalog'));
        if (row.orderId && c.orders.has(row.orderId)) this.send(c, toEvent(row, 'order'));
        if (c.staff) this.send(c, toEvent(row, 'store', finished));
      }
    }
  }

  /** Once a second: heads, and the end of store sessions (ADR 0003, 7; ADR 0004). */
  private async tick() {
    if (this.ticking || !this.ctx) return;
    this.ticking = true;
    try {
      this.ctx.limiter.prune();
      const open = [...this.connections].filter((c) => c.hellos > 0);
      for (const c of open.filter((c) => !c.storeId)) {
        this.send(c, { type: 'head', streams: {} });
      }
      const storeIds = new Set(open.flatMap((c) => (c.storeId ? [c.storeId] : [])));
      for (const storeId of storeIds) {
        await this.locks.run(storeId, () => this.head(storeId));
      }
    } catch (error) {
      console.error('head tick failed', safeError(error));
    } finally {
      this.ticking = false;
    }
  }

  private async head(storeId: string) {
    const { db, now } = this.ctx;
    const [store] = await db.select().from(t.stores).where(eq(t.stores.id, storeId));
    const mine = [...this.connections].filter((c) => c.storeId === storeId);
    const orderIds = [...new Set(mine.flatMap((c) => [...c.orders.keys()]))];
    const rows = orderIds.length
      ? await db
          .select({ id: t.orders.id, seq: t.orders.eventSeq })
          .from(t.orders)
          .where(inArray(t.orders.id, orderIds))
      : [];
    const orderSeq = new Map(rows.map((r) => [r.id, r.seq]));
    for (const c of mine) {
      if (c.staff && !(await findSession(db, c.staff.token, now()))) {
        this.close(c, STORE_SESSION_ENDED_CODE);
        continue;
      }
      this.send(c, {
        type: 'head',
        streams: {
          ...(c.catalog ? { catalog: store!.catalogSeq } : {}),
          ...(c.staff ? { store: store!.eventSeq } : {}),
          orders: Object.fromEntries(
            [...c.orders.keys()].flatMap((id) =>
              orderSeq.has(id) ? [[id, orderSeq.get(id)!]] : [],
            ),
          ),
        },
      });
    }
  }

  /** Ends the store subscriptions of a token at once, for sign-out. */
  endSession(token: string) {
    const key = sha256(token);
    for (const c of this.connections) {
      if (c.staff?.tokenKey === key) this.close(c, STORE_SESSION_ENDED_CODE);
    }
  }
}

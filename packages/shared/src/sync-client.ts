/**
 * The client side of ADR 0003 for both apps: baseline, ordering, gaps, heads, liveness, reconnect.
 * The app supplies the socket and the browser signals (`setOnline`, `resync`) and reads the state.
 * Cursors live in memory only, so a reload takes a snapshot.
 */
import { isUnavailable, type Target } from './menu.ts';
import type { CustomerOrder, StaffOrder } from './api.ts';
import {
  MAX_ORDER_SUBSCRIPTIONS,
  serverMessageSchema,
  STORE_SESSION_ENDED_CODE,
  type CatalogState,
  type ServerMessage,
  type StoreState,
  type Subscription,
  type SyncEvent,
} from './sync.ts';

export interface SocketLike {
  onopen: ((event: never) => unknown) | null;
  onmessage: ((event: { data: unknown }) => unknown) | null;
  onclose: ((event: { code: number }) => unknown) | null;
  onerror: ((event: never) => unknown) | null;
  send(data: string): void;
  close(): void;
}

/** `live` only when every subscription shows current data, so the banner can go (R-CON). */
export type ConnectionState = 'idle' | 'connecting' | 'live' | 'reconnecting' | 'offline';

export interface SyncState {
  connection: ConnectionState;
  catalog: CatalogState | null;
  store: StoreState | null;
  /** By order ID. `null`: not loaded yet. `gone`: the server no longer has it. */
  orders: Record<string, CustomerOrder | 'gone' | null>;
}

export interface SyncClientOptions {
  createSocket: () => SocketLike;
  onChange: (state: SyncState) => void;
  /** The staff session ended (close 4401 or an `unauthorized` reply): delete the token. */
  onUnauthorized?: () => void;
  /** Milliseconds; defaults match ADR 0003. */
  livenessMs?: number;
  backoffMs?: readonly number[];
}

interface Sub {
  subscription: Subscription;
  orderId?: string;
  /** Last applied number; undefined until a baseline arrives on any socket. */
  last: number | undefined;
  /** A baseline arrived on the current socket. */
  ready: boolean;
}

const keyOf = (stream: string, orderId?: string): string =>
  stream === 'order' ? `order:${orderId}` : stream;

export function createSyncClient(options: SyncClientOptions) {
  const liveness = options.livenessMs ?? 3000;
  const backoff = options.backoffMs ?? [250, 500, 1000, 2000];

  const subs = new Map<string, Sub>();
  const state: SyncState = { connection: 'idle', catalog: null, store: null, orders: {} };
  let socket: SocketLike | null = null;
  let open = false;
  let started = false;
  let online = true;
  let everLive = false;
  let attempts = 0;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  let liveTimer: ReturnType<typeof setTimeout> | undefined;
  /** The keys in each hello on this socket, for `unavailable`. */
  let hellos: string[][] = [];

  function emit() {
    const all = [...subs.values()];
    // A subscription just added (nothing on screen yet) does not put the banner back up.
    const allReady =
      open &&
      all.some((s) => s.ready) &&
      all.every((s) => s.ready || (everLive && s.last === undefined));
    if (allReady) {
      everLive = true;
      attempts = 0;
    }
    state.connection = !online
      ? 'offline'
      : !started || subs.size === 0
        ? 'idle'
        : allReady
          ? 'live'
          : everLive
            ? 'reconnecting'
            : 'connecting';
    options.onChange({ ...state, orders: { ...state.orders } });
  }

  function clearTimers() {
    clearTimeout(retryTimer);
    clearTimeout(liveTimer);
    retryTimer = undefined;
  }

  function drop() {
    const old = socket;
    socket = null;
    open = false;
    hellos = [];
    for (const sub of subs.values()) sub.ready = false;
    clearTimeout(liveTimer);
    if (!old) return;
    old.onopen = old.onmessage = old.onclose = old.onerror = null;
    old.close();
  }

  function schedule(delay: number) {
    clearTimeout(retryTimer);
    retryTimer = setTimeout(connect, delay);
  }

  function reconnect(immediately = false) {
    drop();
    if (!started || !online || subs.size === 0) return emit();
    schedule(immediately ? 0 : (backoff[Math.min(attempts, backoff.length - 1)] ?? 2000));
    attempts++;
    emit();
  }

  function watch() {
    clearTimeout(liveTimer);
    liveTimer = setTimeout(() => reconnect(), liveness);
  }

  function sendHello(keys: string[]) {
    if (!socket || !open || keys.length === 0) return;
    hellos.push(keys);
    const subscriptions = keys.map((key) => {
      const sub = subs.get(key)!;
      return sub.last === undefined ? sub.subscription : { ...sub.subscription, cursor: sub.last };
    });
    socket.send(JSON.stringify({ type: 'hello', subscriptions }));
  }

  function connect() {
    clearTimers();
    if (!started || !online || socket || subs.size === 0) return;
    const next = options.createSocket();
    socket = next;
    watch();
    next.onopen = () => {
      open = true;
      sendHello([...subs.keys()]);
    };
    next.onmessage = (event) => receive(event.data);
    next.onerror = null;
    next.onclose = (event) => {
      if (event.code === STORE_SESSION_ENDED_CODE) endSession();
      else reconnect();
    };
    emit();
  }

  function endSession() {
    subs.delete('store');
    state.store = null;
    reconnect(true);
    options.onUnauthorized?.();
  }

  function upsertStoreOrder(order: StaffOrder) {
    if (!state.store) return;
    const others = state.store.orders.filter((o) => o.order_id !== order.order_id);
    const orders = [...others, order].sort(
      (a, b) => a.placed_at.localeCompare(b.placed_at) || a.order_number - b.order_number,
    );
    state.store = { ...state.store, orders };
  }

  function setAvailability(list: Target[], data: Target & { available: boolean }): Target[] {
    const { target_type, target_id, available } = data;
    if (!available) {
      return isUnavailable(list, target_type, target_id)
        ? list
        : [...list, { target_type, target_id }];
    }
    return list.filter((t) => t.target_type !== target_type || t.target_id !== target_id);
  }

  function reduce(event: SyncEvent) {
    if ('purged' in event) {
      const orderId = 'order_id' in event ? event.order_id : null;
      if (event.stream === 'order' && orderId) state.orders[orderId] = 'gone';
      if (event.stream === 'store' && orderId && state.store) {
        const orders = state.store.orders.filter((o) => o.order_id !== orderId);
        state.store = { ...state.store, orders };
      }
      return;
    }
    if (event.event === 'availability_changed') {
      const target = event.stream === 'store' ? state.store : state.catalog;
      if (!target) return;
      const unavailable = setAvailability(target.unavailable, event.data);
      if (event.stream === 'store') state.store = { ...state.store!, unavailable };
      else state.catalog = { ...state.catalog!, unavailable };
    } else if (event.stream === 'order') {
      state.orders[event.order_id] = event.data.order;
    } else {
      upsertStoreOrder(event.data.order as StaffOrder);
    }
  }

  /** True when the socket was dropped because of a gap. */
  function apply(event: SyncEvent): boolean {
    const orderId = 'order_id' in event ? (event.order_id ?? undefined) : undefined;
    const sub = subs.get(keyOf(event.stream, orderId));
    if (!sub?.ready || sub.last === undefined || event.stream_seq <= sub.last) return false;
    if (event.stream_seq !== sub.last + 1) {
      reconnect();
      return true;
    }
    sub.last = event.stream_seq;
    reduce(event);
    return false;
  }

  function handle(message: ServerMessage) {
    switch (message.type) {
      case 'event':
        if (!apply(message)) emit();
        return;
      case 'replay': {
        const sub = subs.get(
          keyOf(message.stream, message.stream === 'order' ? message.order_id : undefined),
        );
        if (!sub) return;
        sub.ready = true;
        for (const event of message.events) if (apply(event)) return;
        break;
      }
      case 'snapshot': {
        // A snapshot is always applied, even when its number is below the cursor.
        const orderId = message.stream === 'order' ? message.order_id : undefined;
        const sub = subs.get(keyOf(message.stream, orderId));
        if (!sub) return;
        sub.ready = true;
        sub.last = message.stream_seq;
        if (message.stream === 'catalog') state.catalog = message.state;
        else if (message.stream === 'store') state.store = message.state;
        else state.orders[message.order_id] = message.state.order;
        break;
      }
      case 'unavailable': {
        const key = hellos[message.hello - 1]?.[message.ref];
        const sub = key === undefined ? undefined : subs.get(key);
        if (!key || !sub) return;
        if (message.stream === 'store') return endSession();
        subs.delete(key);
        if (sub.orderId) state.orders[sub.orderId] = 'gone';
        break;
      }
      case 'head': {
        const behind = [...subs.values()].some((sub) => {
          if (!sub.ready || sub.last === undefined) return false;
          const stream = sub.subscription.stream;
          const head =
            stream === 'order' ? message.streams.orders?.[sub.orderId!] : message.streams[stream];
          return head !== undefined && head > sub.last;
        });
        if (behind) reconnect();
        return;
      }
    }
    emit();
  }

  function receive(data: unknown) {
    watch();
    let json: unknown;
    try {
      json = JSON.parse(String(data));
    } catch {
      return reconnect();
    }
    const parsed = serverMessageSchema.safeParse(json);
    // A message this build does not know is ignored; a missed event shows up as a gap.
    if (parsed.success) handle(parsed.data);
  }

  function add(key: string, subscription: Subscription, orderId?: string) {
    if (subs.has(key)) return;
    subs.set(key, { subscription, orderId, last: undefined, ready: false });
    if (orderId) state.orders[orderId] ??= null;
    // The server ignores a repeat on the same socket, so re-subscribing needs a new one.
    if (hellos.some((keys) => keys.includes(key))) reconnect(true);
    else if (socket) sendHello([key]);
    else connect();
    emit();
  }

  return {
    getState: (): SyncState => ({ ...state, orders: { ...state.orders } }),
    start() {
      started = true;
      connect();
      emit();
    },
    stop() {
      started = false;
      clearTimers();
      drop();
      emit();
    },
    /** Page visible again, or anything else that makes the screen suspect (ADR 0003, 8). */
    resync() {
      attempts = 0;
      reconnect(true);
    },
    setOnline(value: boolean) {
      online = value;
      attempts = 0;
      if (value) reconnect(true);
      else {
        clearTimers();
        drop();
        emit();
      }
    },
    subscribeCatalog(storeId: string) {
      add('catalog', { stream: 'catalog', store: storeId });
    },
    /** Add the newest orders first: past 19, further ones are not followed. */
    subscribeOrder(orderId: string, orderToken: string) {
      const count = [...subs.values()].filter((s) => s.orderId).length;
      if (count >= MAX_ORDER_SUBSCRIPTIONS) return;
      add(keyOf('order', orderId), { stream: 'order', order_token: orderToken }, orderId);
    },
    unsubscribeOrder(orderId: string) {
      subs.delete(keyOf('order', orderId));
      delete state.orders[orderId];
      emit();
    },
    subscribeStore(staffToken: string) {
      add('store', { stream: 'store', staff_token: staffToken });
    },
    /** Sign-out: drops the orders from memory. */
    unsubscribeStore() {
      subs.delete('store');
      state.store = null;
      reconnect(true);
    },
  };
}
export type SyncClient = ReturnType<typeof createSyncClient>;

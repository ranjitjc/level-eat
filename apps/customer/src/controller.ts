/**
 * The phone's state and rules: cart, checkout attempt (ADR 0005), kept orders and live data.
 * No React here, so it can be tested with stubs.
 */
import {
  addToCart,
  checkCardNumber,
  checkExpiry,
  checkFirstName,
  checkMobileNumber,
  checkSecurityCode,
  createAttemptKey,
  DEFAULT_STORE_ID,
  MAX_ORDER_SUBSCRIPTIONS,
  menuResponseSchema,
  normalizeCardNumber,
  PATHS,
  placeOrderResponseSchema,
  statusWording,
  WORDING,
  type CartLine,
  type CustomerOrder,
  type Menu,
  type PlaceOrderResponse,
  type SyncClient,
  type SyncState,
  type Target,
  type WordingKey,
} from '@level-eat/shared';
import { priceCart } from './menu-data.ts';
import { ATTEMPT_LIFE_MS, liveEntries, type AppStorage, type OrderEntry } from './storage.ts';
import { t } from './strings.ts';

export const REPLY_TIMEOUT_MS = 10_000;

export interface Form {
  first_name: string;
  mobile_number: string;
  card_number: string;
  expiry: string;
  security_code: string;
}
export type Field = keyof Form;
export const FIELDS: Field[] = [
  'first_name',
  'mobile_number',
  'card_number',
  'expiry',
  'security_code',
];
const CARD_FIELDS: Field[] = ['card_number', 'expiry', 'security_code'];
const EMPTY_FORM: Form = {
  first_name: '',
  mobile_number: '',
  card_number: '',
  expiry: '',
  security_code: '',
};

const CHECKS: Record<Field, (value: string) => WordingKey | null> = {
  first_name: checkFirstName,
  mobile_number: checkMobileNumber,
  card_number: checkCardNumber,
  expiry: (v) => checkExpiry(v),
  security_code: checkSecurityCode,
};
const SERVER_ERRORS: Record<Field, WordingKey> = {
  first_name: 'w.err.name.empty',
  mobile_number: 'w.err.phone',
  card_number: 'w.err.card',
  expiry: 'w.err.expiry.format',
  security_code: 'w.err.cvc',
};

export type Errors = Partial<Record<Field, string>>;
export type PayNotice =
  { kind: 'declined' } | { kind: 'closed' } | { kind: 'priceChanged'; old: number; new: number };
export type CartNotice = { kind: 'rejected'; names: string[] } | { kind: 'invalid' };

export interface State {
  path: string;
  online: boolean;
  sync: SyncState;
  menu: Menu | null;
  unavailable: Target[];
  menuFailed: boolean;
  /** The live connection has been missing long enough to say so. */
  stalled: boolean;
  cart: CartLine[];
  phase: 'idle' | 'placing' | 'unresolved';
  /** Set when the pending attempt was restored after a reload: retry asks for the card. */
  restored: boolean;
  stillUnknown: boolean;
  /** `started_at` of an attempt given up on. */
  discarded: string | null;
  form: Form;
  errors: Errors;
  /** Counts failed submits and notices, so a screen knows to move focus. */
  focusSeq: number;
  payNotice: PayNotice | null;
  cartNotice: CartNotice | null;
  /** The item just added or saved, and the screen that confirms it. */
  added: { name: string; on: '/' | '/cart' } | null;
  limitHit: boolean;
  orders: OrderEntry[];
  /** Orders followed on screen: kept entries, and a picked-up one until it is left. */
  seen: Record<string, CustomerOrder | 'gone'>;
}

export interface Deps {
  storage: AppStorage;
  fetch: typeof fetch;
  sync: (onChange: (state: SyncState) => void) => SyncClient;
  announce: (text: string) => void;
  navigate: (path: string, replace?: boolean) => void;
  now?: () => number;
  storeId?: string;
}

export function createController(deps: Deps) {
  const { storage, announce } = deps;
  const now = deps.now ?? Date.now;
  const storeId = deps.storeId ?? DEFAULT_STORE_ID;
  const listeners = new Set<() => void>();
  let request: AbortController | null = null;
  let stallTimer: ReturnType<typeof setTimeout> | undefined;
  let expiryTimer: ReturnType<typeof setTimeout> | undefined;
  let syncedMenu: Menu | null = null;

  const stored = storage.attempt();
  let state: State = {
    path: '/',
    online: true,
    sync: { connection: 'idle', catalog: null, store: null, orders: {} },
    menu: null,
    unavailable: [],
    menuFailed: false,
    stalled: false,
    cart: storage.cart(),
    phase: stored ? 'unresolved' : 'idle',
    restored: Boolean(stored),
    stillUnknown: false,
    discarded: null,
    form: { ...EMPTY_FORM },
    errors: {},
    focusSeq: 0,
    payNotice: null,
    cartNotice: null,
    added: null,
    limitHit: false,
    orders: liveEntries(storage.orders(), now()),
    seen: {},
  };
  storage.saveOrders(state.orders);

  function set(patch: Partial<State>) {
    state = { ...state, ...patch };
    for (const listener of listeners) listener();
  }

  const sync = deps.sync(onSync);

  function onSync(next: SyncState) {
    const patch: Partial<State> = { sync: next };
    const before = state.sync.connection;
    if (next.catalog) {
      // A new menu object means a new snapshot; availability is always the stream's.
      if (next.catalog.menu !== syncedMenu) {
        syncedMenu = next.catalog.menu;
        patch.menu = next.catalog.menu;
        patch.menuFailed = false;
      }
      patch.unavailable = next.catalog.unavailable;
    }
    let entries = state.orders;
    const seen = { ...state.seen };
    for (const [orderId, order] of Object.entries(next.orders)) {
      if (!order) continue;
      const old = seen[orderId];
      seen[orderId] = order;
      if (order === 'gone') {
        entries = entries.filter((e) => e.order_id !== orderId);
        continue;
      }
      if (old && old !== 'gone' && old.status !== order.status) {
        announce(
          order.status === 'ready'
            ? t('p.order.announceReady', { number: order.order_number })
            : `${t('p.menu.orderBanner', {
                number: order.order_number,
                status: statusWording(order.status),
              })}.`,
        );
      }
      if (order.status === 'picked_up') {
        entries = entries.filter((e) => e.order_id !== orderId);
      } else if (order.status === 'cancelled') {
        entries = entries.map((e) =>
          e.order_id === orderId && !e.cancelled_at
            ? { ...e, cancelled_at: order.cancelled_at }
            : e,
        );
      }
    }
    patch.seen = seen;
    if (entries !== state.orders) {
      storage.saveOrders(entries);
      patch.orders = entries;
    }

    const lost = next.connection === 'reconnecting' || next.connection === 'connecting';
    if (next.connection === 'live') {
      clearTimeout(stallTimer);
      stallTimer = undefined;
      patch.stalled = false;
      if (before === 'reconnecting' || before === 'offline') announce(WORDING['w.con.back']);
    } else if (lost && !stallTimer) {
      // A first connection that never comes is also a lost one (R-CON-2: within 5 seconds).
      stallTimer = setTimeout(() => set({ stalled: true }), 4000);
    }
    set(patch);
  }

  async function withTimeout<T>(
    controller: AbortController,
    work: (signal: AbortSignal) => Promise<T>,
  ): Promise<T> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const late = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        controller.abort();
        reject(new Error('timeout'));
      }, REPLY_TIMEOUT_MS);
    });
    try {
      return await Promise.race([work(controller.signal), late]);
    } finally {
      clearTimeout(timer);
    }
  }

  async function loadMenu(): Promise<void> {
    set({ menuFailed: false });
    try {
      const body = await withTimeout(new AbortController(), async (signal) => {
        const reply = await deps.fetch(PATHS.menu(storeId), { signal });
        if (!reply.ok) throw new Error(String(reply.status));
        return menuResponseSchema.parse(await reply.json());
      });
      set({ menu: body.menu, unavailable: state.sync.catalog?.unavailable ?? body.unavailable });
    } catch {
      set({ menuFailed: true });
    }
  }

  function connected(): boolean {
    return state.online && state.sync.connection === 'live';
  }

  function follow(entries: OrderEntry[]) {
    const newest = [...entries].sort((a, b) => b.placed_at.localeCompare(a.placed_at));
    for (const entry of newest.slice(0, MAX_ORDER_SUBSCRIPTIONS)) {
      sync.subscribeOrder(entry.order_id, entry.order_token);
    }
  }

  /** Card details live only while an attempt is in flight or unresolved, or being typed. */
  const withoutCard = (form: Form): Form => ({
    ...form,
    card_number: '',
    expiry: '',
    security_code: '',
  });

  function discard(startedAt: string) {
    clearTimeout(expiryTimer);
    request?.abort();
    request = null;
    storage.clearAttempt();
    storage.saveCart([]);
    set({
      phase: 'idle',
      restored: false,
      stillUnknown: false,
      discarded: startedAt,
      cart: [],
      form: { ...EMPTY_FORM },
      errors: {},
    });
    deps.navigate('/unsure', true);
  }

  /** True when the attempt was too old and has been given up (R-ATT-5). */
  function expired(): boolean {
    const attempt = storage.attempt();
    if (!attempt || now() - Date.parse(attempt.started_at) < ATTEMPT_LIFE_MS) return false;
    discard(attempt.started_at);
    return true;
  }

  function watchExpiry() {
    clearTimeout(expiryTimer);
    const attempt = storage.attempt();
    if (!attempt) return;
    const left = Date.parse(attempt.started_at) + ATTEMPT_LIFE_MS - now();
    expiryTimer = setTimeout(() => void expired(), Math.max(0, left));
  }

  function finish(reply: PlaceOrderResponse, sentTotal: number) {
    const attempt = storage.attempt();
    const ended = {
      phase: 'idle' as const,
      restored: false,
      stillUnknown: false,
      focusSeq: state.focusSeq + 1,
    };
    // Name and number stay on screen after a refusal, in memory only (R-ATT-6).
    const kept: Form = {
      ...state.form,
      first_name: state.form.first_name || (attempt?.first_name ?? ''),
      mobile_number: state.form.mobile_number || (attempt?.mobile_number ?? ''),
    };

    if (reply.outcome === 'accepted') {
      const entry: OrderEntry = {
        order_id: reply.order.order_id,
        order_token: reply.order_token,
        placed_at: reply.order.placed_at,
        cancelled_at: reply.order.cancelled_at,
      };
      const orders = [...state.orders.filter((e) => e.order_id !== entry.order_id), entry];
      // The order is saved before the attempt is deleted (ADR 0005).
      storage.saveOrders(orders);
      storage.clearAttempt();
      storage.saveCart([]);
      set({
        ...ended,
        orders,
        cart: [],
        added: null,
        cartNotice: null,
        payNotice: null,
        form: { ...EMPTY_FORM },
        errors: {},
        seen: { [entry.order_id]: reply.order, ...state.seen },
      });
      sync.subscribeOrder(entry.order_id, entry.order_token);
      deps.navigate(`/order/${entry.order_id}`, true);
      return;
    }

    clearTimeout(expiryTimer);
    if (reply.outcome === 'rejected' && reply.reason === 'attempt_expired') {
      discard(attempt?.started_at ?? new Date(now()).toISOString());
      return;
    }
    storage.clearAttempt();

    if (reply.outcome === 'declined') {
      set({ ...ended, form: withoutCard(kept), payNotice: { kind: 'declined' }, errors: {} });
      deps.navigate('/pay', true);
    } else if (reply.reason === 'price_changed') {
      set({
        ...ended,
        form: kept,
        payNotice: { kind: 'priceChanged', old: sentTotal, new: reply.total_cents },
      });
      void loadMenu();
      deps.navigate('/pay', true);
    } else if (reply.reason === 'store_closed') {
      set({ ...ended, form: kept, payNotice: { kind: 'closed' } });
      deps.navigate('/pay', true);
    } else if (reply.reason === 'sold_out') {
      set({
        ...ended,
        form: kept,
        payNotice: null,
        cartNotice: { kind: 'rejected', names: reply.sold_out.map((s) => s.name) },
      });
      announce(t('p.cart.rejected', { names: reply.sold_out.map((s) => s.name).join(', ') }));
      deps.navigate('/cart', true);
    } else if (reply.field === 'cart') {
      set({ ...ended, form: kept, payNotice: null, cartNotice: { kind: 'invalid' } });
      void loadMenu();
      deps.navigate('/cart', true);
    } else {
      set({ ...ended, form: kept, errors: { [reply.field]: WORDING[SERVER_ERRORS[reply.field]] } });
      deps.navigate('/pay', true);
    }
  }

  async function send(body: unknown, sentTotal: number, isRetry: boolean): Promise<void> {
    request?.abort();
    const controller = new AbortController();
    request = controller;
    let outcome: PlaceOrderResponse | null = null;
    try {
      outcome = await withTimeout(controller, async (signal) => {
        const reply = await deps.fetch(PATHS.orders(storeId), {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
          signal,
        });
        if (reply.status !== 200) return null;
        const parsed = placeOrderResponseSchema.safeParse(await reply.json());
        return parsed.success ? parsed.data : null;
      });
    } catch {
      outcome = null;
    }
    // Discarded, or replaced by a newer try, while waiting.
    if (request !== controller) return;
    request = null;
    if (outcome) return finish(outcome, sentTotal);
    set({ phase: 'unresolved', stillUnknown: isRetry });
    watchExpiry();
    deps.navigate('/unsure', true);
  }

  function validate(fields: Field[]): boolean {
    const errors: Errors = {};
    for (const field of fields) {
      const key = CHECKS[field](state.form[field]);
      if (key) errors[field] = WORDING[key];
    }
    const ok = Object.keys(errors).length === 0;
    set({ errors, focusSeq: ok ? state.focusSeq : state.focusSeq + 1 });
    return ok;
  }

  const card = () => ({
    card_number: normalizeCardNumber(state.form.card_number),
    expiry: state.form.expiry.trim(),
    security_code: state.form.security_code,
  });

  /** A send of the current cart. Nothing starts while anything blocks it (R-BLOCK). */
  async function pay(): Promise<void> {
    if (state.phase !== 'idle' || !state.menu || !connected()) return;
    // Another tab may have an attempt open (ADR 0005, Decision 8).
    if (storage.attempt()) {
      set({ phase: 'unresolved', restored: true });
      deps.navigate('/unsure', true);
      return;
    }
    const priced = priceCart(state.menu, state.unavailable, state.cart);
    if (!state.cart.length || priced.blocked) return;
    if (!validate(FIELDS)) return;
    const attempt = {
      attempt_key: createAttemptKey(),
      started_at: new Date(now()).toISOString(),
      cart: state.cart,
      first_name: state.form.first_name.trim(),
      mobile_number: state.form.mobile_number,
      expected_total_cents: priced.total_cents,
    };
    storage.saveAttempt(attempt);
    set({ phase: 'placing', restored: false, payNotice: null, added: null });
    watchExpiry();
    const { started_at: _, ...body } = attempt;
    await send({ ...body, card: card() }, priced.total_cents, false);
  }

  async function retry(): Promise<void> {
    if (state.phase !== 'unresolved' || !state.online || expired()) return;
    const attempt = storage.attempt();
    if (!attempt) {
      set({ phase: 'idle', restored: false });
      deps.navigate('/', true);
      return;
    }
    if (!validate(CARD_FIELDS)) return;
    set({ phase: 'placing', stillUnknown: false });
    const { started_at: _, ...body } = attempt;
    await send({ ...body, card: card() }, attempt.expected_total_cents, true);
  }

  return {
    getState: (): State => state,
    attempt: () => storage.attempt(),
    navigate: deps.navigate,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    start(path: string, online: boolean) {
      set({ path, online });
      sync.setOnline(online);
      sync.start();
      sync.subscribeCatalog(storeId);
      follow(state.orders);
      void loadMenu();
      if (stored && !expired()) {
        watchExpiry();
        deps.navigate('/unsure', true);
      }
    },
    setPath(path: string) {
      const patch: Partial<State> = { path };
      if (path !== state.path) {
        // Notices last until the next screen change.
        if (path !== state.added?.on) patch.added = null;
        if (state.path === '/cart') patch.cartNotice = null;
        if (state.path === '/pay') patch.errors = {};
        if (path !== '/cart') patch.limitHit = false;
        if (state.path === '/unsure') patch.discarded = null;
        if (state.path.startsWith('/order/')) {
          const orderId = state.path.slice('/order/'.length);
          // A picked-up order is forgotten once its screen is left.
          if (!state.orders.some((e) => e.order_id === orderId)) sync.unsubscribeOrder(orderId);
        }
      }
      set(patch);
    },
    setOnline(online: boolean) {
      set({ online });
      sync.setOnline(online);
      if (online && !state.menu) void loadMenu();
    },
    resync() {
      sync.resync();
      expired();
    },
    stop() {
      clearTimeout(stallTimer);
      clearTimeout(expiryTimer);
      sync.stop();
    },
    loadMenu,
    reload() {
      sync.resync();
      void loadMenu();
    },

    /** False when an identical line is already at the most, so nothing changed. */
    addLine(line: CartLine, name: string): boolean {
      if (state.phase !== 'idle') return false;
      const next = addToCart(state.cart, line);
      const full =
        next.length === state.cart.length &&
        next.every((l, i) => l.quantity === state.cart[i]?.quantity);
      storage.saveCart(next);
      set({ cart: next, added: full ? null : { name, on: '/' }, limitHit: full });
      announce(full ? t('p.cart.max') : t('p.menu.added', { item: name }));
      return !full;
    },
    replaceLine(index: number, line: CartLine, name: string) {
      if (state.phase !== 'idle') return;
      // Saving a line can make it identical to another one (R-QTY).
      const rest = state.cart.filter((_, i) => i !== index);
      const merged = addToCart(rest, line);
      const next =
        merged.length > rest.length
          ? [...state.cart.slice(0, index), line, ...state.cart.slice(index + 1)]
          : merged;
      storage.saveCart(next);
      set({ cart: next, added: { name, on: '/cart' } });
      announce(t('p.menu.added', { item: name }));
    },
    setQuantity(index: number, quantity: number) {
      if (state.phase !== 'idle') return;
      const next = state.cart.map((l, i) => (i === index ? { ...l, quantity } : l));
      storage.saveCart(next);
      set({ cart: next });
      announce(String(quantity));
    },
    removeLine(index: number) {
      if (state.phase !== 'idle') return;
      const next = state.cart.filter((_, i) => i !== index);
      storage.saveCart(next);
      set({ cart: next, cartNotice: null });
    },
    edit(field: Field, value: string) {
      const errors = { ...state.errors };
      delete errors[field];
      set({ form: { ...state.form, [field]: value }, errors });
    },
    pay,
    retry,
  };
}
export type Controller = ReturnType<typeof createController>;

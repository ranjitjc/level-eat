/**
 * The phone's state and rules: cart, checkout attempt (ADR 0005), kept orders and live data.
 * No React here, so it can be tested with stubs.
 */
import {
  addToCart,
  cartLineKey,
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
import {
  ATTEMPT_LIFE_MS,
  liveEntries,
  type AppStorage,
  type Attempt,
  type OrderEntry,
} from './storage.ts';
import { t } from './strings.ts';

export const REPLY_TIMEOUT_MS = 10_000;
/** A resync on return to the tab is not mentioned unless it takes longer than this (R-CON-1). */
export const RESYNC_GRACE_MS = 1000;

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

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

export function createController(deps: Deps) {
  const { storage, announce } = deps;
  const now = deps.now ?? Date.now;
  const storeId = deps.storeId ?? DEFAULT_STORE_ID;
  const listeners = new Set<() => void>();
  let request: AbortController | null = null;
  let stallTimer: ReturnType<typeof setTimeout> | undefined;
  let expiryTimer: ReturnType<typeof setTimeout> | undefined;
  let syncedMenu: Menu | null = null;
  let grace: ReturnType<typeof setTimeout> | undefined;
  let unshown: SyncState | null = null;

  const stored = storage.attempt();
  /** The attempt this tab knows of: its own, or one another tab started. */
  let held: Attempt | null = stored;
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
    if (grace) {
      if (next.connection === 'reconnecting' || next.connection === 'connecting') {
        unshown = next;
        next = { ...next, connection: 'live' };
      } else {
        clearTimeout(grace);
        grace = undefined;
      }
    }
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
    // From storage, not from this tab's copy: another tab may have added or removed an order.
    const kept = storage.orders();
    let entries = kept;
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
    if (!same(entries, kept)) storage.saveOrders(entries);
    if (!same(entries, state.orders)) patch.orders = entries;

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

  /**
   * Takes in what other tabs have stored (ADR 0005, Decision 8). Run before every change and write,
   * and on a `storage` event.
   */
  function refresh() {
    const attempt = storage.attempt();
    const cart = storage.cart();
    const orders = storage.orders();
    const patch: Partial<State> = {};
    if (!same(cart, state.cart)) patch.cart = cart;
    if (!same(orders, state.orders)) patch.orders = orders;
    let adopted = false;
    // While this tab's own request is out, the phase is its own; the reply reads storage again.
    if (!request) {
      if (attempt && (state.phase === 'idle' || attempt.attempt_key !== held?.attempt_key)) {
        adopted = true;
        held = attempt;
        Object.assign(patch, {
          phase: 'unresolved',
          restored: true,
          stillUnknown: false,
          discarded: null,
          form: withoutCard(state.form),
          errors: {},
          payNotice: null,
          added: null,
        } satisfies Partial<State>);
      } else if (!attempt && state.phase !== 'idle') {
        // Ended in another tab. If it was given up there for its age, say so here too (R-ATT-5).
        const old = held && now() - Date.parse(held.started_at) >= ATTEMPT_LIFE_MS;
        if (old) patch.discarded = held!.started_at;
        held = null;
        clearTimeout(expiryTimer);
        Object.assign(patch, {
          phase: 'idle',
          restored: false,
          stillUnknown: false,
          form: withoutCard(state.form),
          errors: {},
        } satisfies Partial<State>);
      }
    }
    if (Object.keys(patch).length) set(patch);
    if (adopted) watchExpiry();
    follow(orders);
  }

  function discard(startedAt: string) {
    held = null;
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

  function finish(reply: PlaceOrderResponse, sent: Attempt) {
    const ours = storage.attempt()?.attempt_key === sent.attempt_key;
    // A refusal of an attempt that another tab has already ended says nothing any more.
    if (!ours && reply.outcome !== 'accepted') return refresh();
    const ended = {
      phase: 'idle' as const,
      restored: false,
      stillUnknown: false,
      focusSeq: state.focusSeq + 1,
    };
    // Name and number stay on screen after a refusal, in memory only (R-ATT-6). The card does
    // not: the attempt is over (R-CARDMEM).
    const kept: Form = withoutCard({
      ...state.form,
      first_name: state.form.first_name || sent.first_name,
      mobile_number: state.form.mobile_number || sent.mobile_number,
    });

    if (reply.outcome === 'accepted') {
      const entry: OrderEntry = {
        order_id: reply.order.order_id,
        order_token: reply.order_token,
        placed_at: reply.order.placed_at,
        cancelled_at: reply.order.cancelled_at,
      };
      const orders = [...storage.orders().filter((e) => e.order_id !== entry.order_id), entry];
      // The order is saved before the attempt is deleted (ADR 0005).
      storage.saveOrders(orders);
      if (ours) storage.clearAttempt();
      if (ours || same(storage.cart(), sent.cart)) storage.saveCart([]);
      held = null;
      set({
        ...ended,
        orders,
        cart: storage.cart(),
        added: null,
        cartNotice: null,
        payNotice: null,
        form: { ...EMPTY_FORM },
        errors: {},
        seen: { [entry.order_id]: reply.order, ...state.seen },
      });
      sync.subscribeOrder(entry.order_id, entry.order_token);
      deps.navigate(`/order/${entry.order_id}`, true);
      // Another tab may have started an attempt of its own meanwhile.
      refresh();
      return;
    }

    clearTimeout(expiryTimer);
    if (reply.outcome === 'rejected' && reply.reason === 'attempt_expired') {
      discard(sent.started_at);
      return;
    }
    storage.clearAttempt();
    held = null;

    if (reply.outcome === 'declined') {
      set({ ...ended, form: kept, payNotice: { kind: 'declined' }, errors: {} });
      deps.navigate('/pay', true);
    } else if (reply.reason === 'price_changed') {
      set({
        ...ended,
        form: kept,
        payNotice: { kind: 'priceChanged', old: sent.expected_total_cents, new: reply.total_cents },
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

  async function send(sent: Attempt, isRetry: boolean): Promise<void> {
    const { started_at: _, ...fields } = sent;
    const body = { ...fields, card: card() };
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
    if (outcome) return finish(outcome, sent);
    // Ended or replaced by another tab while this one waited.
    if (storage.attempt()?.attempt_key !== sent.attempt_key) return refresh();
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
    const shown = state.cart;
    refresh();
    // Another tab may have an attempt open (ADR 0005, Decision 8).
    if (state.phase === 'unresolved') return deps.navigate('/unsure', true);
    if (state.phase !== 'idle' || !state.menu || !connected()) return;
    // Never charge for an order other than the one that was on screen at the tap.
    if (!same(shown, state.cart)) return;
    const priced = priceCart(state.menu, state.unavailable, state.cart);
    if (!state.cart.length || priced.blocked) return;
    if (!validate(FIELDS)) return;
    const attempt: Attempt = {
      attempt_key: createAttemptKey(),
      started_at: new Date(now()).toISOString(),
      cart: state.cart,
      first_name: state.form.first_name.trim(),
      mobile_number: state.form.mobile_number,
      expected_total_cents: priced.total_cents,
    };
    storage.saveAttempt(attempt);
    held = attempt;
    set({ phase: 'placing', restored: false, payNotice: null, added: null });
    announce(t('p.pay.placing'));
    watchExpiry();
    await send(attempt, false);
  }

  async function retry(): Promise<void> {
    if (state.phase !== 'unresolved' || !state.online) return;
    refresh();
    const attempt = storage.attempt();
    if (!attempt) {
      // Ended in another tab.
      if (state.discarded === null) deps.navigate('/', true);
      return;
    }
    if (expired() || !validate(CARD_FIELDS)) return;
    set({ phase: 'placing', stillUnknown: false });
    announce(t('p.unsure.checking'));
    await send(attempt, true);
  }

  /** The cart line the screen showed at `index`, found again in what is stored now. */
  function freshIndex(index: number): number {
    const line = state.cart[index];
    refresh();
    if (state.phase !== 'idle' || !line) return -1;
    return state.cart.findIndex((l) => cartLineKey(l) === cartLineKey(line));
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
        if (state.path === '/pay') {
          patch.errors = {};
          // Back from payment: the card is kept only for an attempt still open (R-CARDMEM).
          if (state.phase === 'idle') patch.form = withoutCard(state.form);
        }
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
    /** On return to the tab. Quiet unless it takes longer than a moment. */
    resync() {
      if (!grace && state.sync.connection === 'live') {
        unshown = null;
        grace = setTimeout(() => {
          grace = undefined;
          if (unshown) onSync(unshown);
        }, RESYNC_GRACE_MS);
      }
      sync.resync();
      refresh();
      expired();
    },
    /** Another tab changed what the phone keeps. */
    storageChanged: refresh,
    stop() {
      clearTimeout(stallTimer);
      clearTimeout(expiryTimer);
      clearTimeout(grace);
      sync.stop();
    },
    loadMenu,
    reload() {
      sync.resync();
      void loadMenu();
    },

    /** False when an identical line is already at the most, so nothing changed. */
    addLine(line: CartLine, name: string): boolean {
      refresh();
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
      const at = freshIndex(index);
      if (at < 0) return;
      // Saving a line can make it identical to another one (R-QTY).
      const rest = state.cart.filter((_, i) => i !== at);
      const merged = addToCart(rest, line);
      const next =
        merged.length > rest.length
          ? [...state.cart.slice(0, at), line, ...state.cart.slice(at + 1)]
          : merged;
      storage.saveCart(next);
      set({ cart: next, added: { name, on: '/cart' } });
      announce(t('p.menu.added', { item: name }));
    },
    setQuantity(index: number, quantity: number) {
      const at = freshIndex(index);
      if (at < 0) return;
      const next = state.cart.map((l, i) => (i === at ? { ...l, quantity } : l));
      storage.saveCart(next);
      set({ cart: next });
      announce(String(quantity));
    },
    /** False when nothing was removed. */
    removeLine(index: number): boolean {
      const at = freshIndex(index);
      if (at < 0) return false;
      const next = state.cart.filter((_, i) => i !== at);
      storage.saveCart(next);
      set({ cart: next, cartNotice: null });
      return true;
    },
    edit(field: Field, value: string) {
      refresh();
      // Name and number cannot be changed while an attempt is open (R-ATT-2).
      if (state.phase === 'unresolved' && !CARD_FIELDS.includes(field)) return;
      const errors = { ...state.errors };
      delete errors[field];
      set({ form: { ...state.form, [field]: value }, errors });
    },
    pay,
    retry,
  };
}
export type Controller = ReturnType<typeof createController>;

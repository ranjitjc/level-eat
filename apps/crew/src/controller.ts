/**
 * The tablet's state: staff session (ADR 0004), setup and sign-in, the queue and the commands of
 * ADR 0007. Nothing is queued or sent again by itself. No React here, so it can be tested.
 */
import {
  DEFAULT_STORE_ID,
  errorResponseSchema,
  PATHS,
  sessionResponseSchema,
  setupStatusResponseSchema,
  statusResponseSchema,
  statusWording,
  isOpenStatus,
  WORDING,
  type CancelReason,
  type ErrorResponse,
  type OrderStatus,
  type SessionResponse,
  type StaffOrder,
  type SyncClient,
  type SyncState,
  type TargetType,
} from '@level-eat/shared';
import type { Sound } from './sound.ts';
import { t } from './strings.ts';

export const REPLY_TIMEOUT_MS = 10_000;
/** A resync on return to the tab is not mentioned unless it takes longer than this (R-CON-1). */
export const RESYNC_GRACE_MS = 1000;
/** How long the PIN keys stay off after a rate limit whose reply gives no time (flow/05). */
export const RETRY_AFTER_DEFAULT_S = 60;
const SESSION_KEY = 'le.crew.session';
const DEVICE_KEY = 'le.crew.device';

export type Session = Pick<SessionResponse, 'staff_token' | 'expires_at' | 'display_name' | 'role'>;

export type View = 'loading' | 'loadError' | 'setup' | 'signin' | 'app';

export type SetupError =
  | { at: 'code'; text: string }
  | { at: 'pin'; text: string }
  | { at: 'pin2'; text: string }
  | { at: 'form'; text: string; tone: 'warning' | 'danger' };

export interface PinMessage {
  text: string;
  tone: 'info' | 'warning' | 'danger';
  /** Every key but Back stays off. */
  locks: boolean;
}

export type Problem = 'error' | 'unsure';
export interface Notice {
  id: number;
  tone: 'success' | 'warning';
  title: string;
  lines?: string[];
}
export interface Confirm {
  kind: 'pickup' | 'cancel';
  order: StaffOrder;
  saving: boolean;
  problem: Problem | null;
}

export interface State {
  view: View;
  path: '/' | '/soldout';
  online: boolean;
  sync: SyncState;
  stalled: boolean;
  session: Session | null;
  /** Setup. */
  saving: boolean;
  setupDone: boolean;
  setupError: SetupError | null;
  /** Sign-in: null on the name step. */
  signInName: string | null;
  typedName: string;
  expired: boolean;
  checking: boolean;
  pinMessage: PinMessage | null;
  /** Counts the times the PIN keys came back by themselves, so the field takes focus. */
  pinFocus: number;
  /** Orders as the replies to this tablet's commands gave them. */
  replies: Record<string, StaffOrder>;
  savingOrders: Record<string, boolean>;
  orderProblems: Record<string, Problem>;
  savingTargets: Record<string, boolean>;
  targetProblems: Record<string, Problem>;
  notices: Notice[];
  confirm: Confirm | null;
  /** The newest order to arrive, for the "New order below." notice. */
  arrived: string | null;
}

export interface Deps {
  storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null;
  fetch: typeof fetch;
  sync: (onChange: (state: SyncState) => void, onUnauthorized: () => void) => SyncClient;
  announce: (text: string) => void;
  sound: Pick<Sound, 'play'> & Partial<Sound>;
  now?: () => number;
  storeId?: string;
}

/** The queue's view: the stream, unless a command's reply is newer (R-QUEUE, oldest first). */
export function openOrders(state: Pick<State, 'sync' | 'replies'>): StaffOrder[] {
  return (state.sync.store?.orders ?? [])
    .map((order) => newest(order, state.replies[order.order_id]))
    .filter((o) => isOpenStatus(o.status));
}

function newest(order: StaffOrder, reply: StaffOrder | undefined): StaffOrder {
  if (!reply) return order;
  return Date.parse(reply.status_changed_at) > Date.parse(order.status_changed_at) ? reply : order;
}

function randomDeviceId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

type Reply<T> =
  | { kind: 'ok'; body: T }
  | { kind: 'refused'; status: number; error: ErrorResponse['error'] | null }
  | { kind: 'silent' };

export function createController(deps: Deps) {
  const { storage, announce } = deps;
  const now = deps.now ?? Date.now;
  const storeId = deps.storeId ?? DEFAULT_STORE_ID;
  const listeners = new Set<() => void>();
  let stallTimer: ReturnType<typeof setTimeout> | undefined;
  let expiryTimer: ReturnType<typeof setTimeout> | undefined;
  let holdTimer: ReturnType<typeof setTimeout> | undefined;
  /** When the PIN keys come back; null while they are not held. */
  let heldUntil: number | null = null;
  let known: Set<string> | null = null;
  let noticeId = 0;
  let grace: ReturnType<typeof setTimeout> | undefined;
  let unshown: SyncState | null = null;
  let memoryDevice: string | null = null;

  const read = (key: string): string | null => {
    try {
      return storage?.getItem(key) ?? null;
    } catch {
      return null;
    }
  };
  const write = (key: string, value: string | null) => {
    try {
      if (value === null) storage?.removeItem(key);
      else storage?.setItem(key, value);
    } catch {
      /* the session then lasts until a reload */
    }
  };

  function deviceId(): string {
    let id = read(DEVICE_KEY) ?? memoryDevice;
    if (!id) {
      id = randomDeviceId();
      memoryDevice = id;
      write(DEVICE_KEY, id);
    }
    return id;
  }

  function storedSession(): Session | null {
    try {
      const value = JSON.parse(read(SESSION_KEY) ?? 'null') as Session | null;
      return value && Date.parse(value.expires_at) > now() ? value : null;
    } catch {
      return null;
    }
  }

  const signedOut = {
    session: null,
    saving: false,
    setupDone: false,
    setupError: null,
    signInName: null,
    typedName: '',
    checking: false,
    pinMessage: null,
    replies: {},
    savingOrders: {},
    orderProblems: {},
    savingTargets: {},
    targetProblems: {},
    notices: [],
    confirm: null,
    arrived: null,
    path: '/' as const,
  };

  let state: State = {
    ...signedOut,
    view: 'loading',
    online: true,
    expired: false,
    pinFocus: 0,
    sync: { connection: 'idle', catalog: null, store: null, orders: {} },
    stalled: false,
  };

  function set(patch: Partial<State>) {
    state = { ...state, ...patch };
    for (const listener of listeners) listener();
  }

  const sync = deps.sync(onSync, () => end(true));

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
    const before = state.sync.connection;
    const patch: Partial<State> = { sync: next };
    if (next.connection === 'live') {
      clearTimeout(stallTimer);
      stallTimer = undefined;
      patch.stalled = false;
      if (before === 'reconnecting' || before === 'offline') announce(WORDING['w.con.back']);
    } else if (next.connection !== 'idle' && !stallTimer) {
      stallTimer = setTimeout(() => set({ stalled: true }), 4000);
    }

    const open = next.store && state.session ? openOrders({ ...state, sync: next }) : null;
    if (open) {
      // The first load is not news; after it, any order not seen before is.
      const arrivals = known ? open.filter((o) => !known!.has(o.order_id)) : [];
      known ??= new Set();
      for (const order of next.store!.orders) known.add(order.order_id);
      for (const order of arrivals) {
        announce(t('t.queue.announce', { number: order.order_number }));
      }
      if (arrivals.length) {
        deps.sound.play();
        patch.arrived = arrivals.at(-1)!.order_id;
      }
    }

    // A confirm closes when its order changed elsewhere, and says what happened.
    const confirm = state.confirm;
    if (confirm && !confirm.saving && next.store) {
      const current = next.store.orders.find((o) => o.order_id === confirm.order.order_id);
      if (current && current.status !== confirm.order.status) {
        patch.confirm = null;
        patch.notices = [...lasting(), stale(current)];
      }
    }
    set(patch);
  }

  function notice(tone: Notice['tone'], title: string, lines?: string[]): Notice {
    announce([title, ...(lines ?? [])].join(' '));
    return { id: ++noticeId, tone, title, ...(lines ? { lines } : {}) };
  }

  /** The sign-in name after setup stays until the manager leaves the queue. */
  const lasting = (): Notice[] => state.notices.filter((n) => n.lines);

  const stale = (order: StaffOrder): Notice =>
    notice(
      'warning',
      t('t.queue.stale', {
        number: order.order_number,
        status: statusWording(order.status).toLowerCase(),
      }),
    );

  async function call<T>(
    path: string,
    body: unknown,
    parse: ((json: unknown) => T) | null,
    method = 'POST',
  ): Promise<Reply<T>> {
    const controller = new AbortController();
    const headers: Record<string, string> = {};
    if (body !== undefined) headers['content-type'] = 'application/json';
    if (state.session) headers['authorization'] = `Bearer ${state.session.staff_token}`;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const late = new Promise<Reply<T>>((resolve) => {
      timer = setTimeout(() => {
        controller.abort();
        resolve({ kind: 'silent' });
      }, REPLY_TIMEOUT_MS);
    });
    const work = async (): Promise<Reply<T>> => {
      try {
        const reply = await deps.fetch(path, {
          method,
          headers,
          ...(body === undefined ? {} : { body: JSON.stringify(body) }),
          signal: controller.signal,
        });
        if (reply.ok) {
          return { kind: 'ok', body: parse ? parse(await reply.json()) : (undefined as T) };
        }
        const error = errorResponseSchema.safeParse(await reply.json().catch(() => null));
        return {
          kind: 'refused',
          status: reply.status,
          error: error.success ? error.data.error : null,
        };
      } catch {
        return { kind: 'silent' };
      }
    };
    try {
      return await Promise.race([work(), late]);
    } finally {
      clearTimeout(timer);
    }
  }

  /** Too many tries: the keys stay off until the time given has passed. */
  function holdPad(seconds: number) {
    clearHold();
    const ms = Math.min(seconds * 1000, 2 ** 31 - 1);
    heldUntil = now() + ms;
    holdTimer = setTimeout(() => {
      heldUntil = 0;
      releasePad();
    }, ms);
  }

  function clearHold() {
    clearTimeout(holdTimer);
    heldUntil = null;
  }

  /** Also run on return to the tablet and on reconnecting, as a sleeping timer runs late. */
  function releasePad() {
    if (heldUntil === null || now() < heldUntil || !state.online) return;
    clearHold();
    set({ pinMessage: null, pinFocus: state.pinFocus + 1 });
    announce(t('t.signin.pin', { name: state.signInName ?? '' }));
  }

  function begin(session: Session, notices: Notice[] = []) {
    known = null;
    clearHold();
    set({ ...signedOut, view: 'app', session, expired: false, notices });
    clearTimeout(expiryTimer);
    // A longer wait than a timer can hold would fire at once.
    const left = Math.min(Date.parse(session.expires_at) - now(), 2 ** 31 - 1);
    expiryTimer = setTimeout(() => end(true), left);
    sync.subscribeCatalog(storeId);
    sync.subscribeStore(session.staff_token);
  }

  /** Signed out: the token and every order leave the tablet. */
  function end(expired: boolean) {
    if (!state.session) return;
    write(SESSION_KEY, null);
    clearTimeout(expiryTimer);
    clearHold();
    known = null;
    set({ ...signedOut, view: 'signin', expired });
    sync.unsubscribeStore();
    if (expired) announce(t('t.signin.expired'));
  }

  function accept(reply: SessionResponse, notices: Notice[] = []) {
    const session: Session = {
      staff_token: reply.staff_token,
      expires_at: reply.expires_at,
      display_name: reply.display_name,
      role: reply.role,
    };
    write(SESSION_KEY, JSON.stringify(session));
    begin(session, notices);
  }

  async function checkStore(): Promise<void> {
    set({ view: 'loading' });
    const reply = await call(
      PATHS.setupStatus(storeId),
      undefined,
      (j) => setupStatusResponseSchema.parse(j),
      'GET',
    );
    if (reply.kind !== 'ok') set({ view: 'loadError' });
    else set({ view: reply.body.setup_required ? 'setup' : 'signin' });
  }

  /** True when the PIN fields should be emptied. */
  async function savePin(code: string, pin: string, again: string): Promise<boolean> {
    if (state.saving || !state.online) return false;
    // Said every time, the same one again included (flow/05, T-SETUP).
    const fail = (setupError: SetupError) => {
      set({ setupError });
      announce(setupError.text);
    };
    if (!code.trim()) {
      fail({ at: 'code', text: t('t.setup.err.code.empty') });
      return false;
    }
    if (!/^\d{4}$/.test(pin)) {
      fail({ at: 'pin', text: t('t.setup.err.pin') });
      return false;
    }
    if (pin !== again) {
      fail({ at: 'pin2', text: t('t.setup.err.match') });
      return true;
    }
    set({ saving: true, setupError: null });
    announce(t('t.setup.saving'));
    const reply = await call(
      PATHS.staffSetup,
      { store_id: storeId, setup_code: code.trim(), pin, device_id: deviceId() },
      (j) => sessionResponseSchema.parse(j),
    );
    if (reply.kind === 'ok') {
      accept(reply.body, [
        notice('success', t('t.setup.success'), [
          t('t.setup.success.name', { signInName: reply.body.sign_in_name }),
        ]),
      ]);
      return false;
    }
    set({ saving: false });
    const error = reply.kind === 'refused' ? reply.error?.code : undefined;
    if (error === 'setup_done') {
      set({ setupDone: true });
      announce(t('t.setup.done'));
    } else if (error === 'setup_code_invalid') fail({ at: 'code', text: t('t.setup.err.code') });
    else if (error === 'setup_code_expired') {
      fail({ at: 'code', text: t('t.setup.err.code.expired') });
    } else if (error === 'invalid_field') fail({ at: 'pin', text: t('t.setup.err.pin') });
    else if (error === 'rate_limited') {
      fail({ at: 'form', tone: 'warning', text: t('t.signin.wait') });
    } else fail({ at: 'form', tone: 'warning', text: t('t.setup.unsure') });
    return false;
  }

  async function signIn(pin: string): Promise<void> {
    const name = state.signInName;
    if (!name || state.checking || !state.online) return;
    set({ checking: true, pinMessage: null, expired: false });
    announce(t('t.signin.checking'));
    const reply = await call(
      PATHS.signIn,
      { store_id: storeId, sign_in_name: name, pin, device_id: deviceId() },
      (j) => sessionResponseSchema.parse(j),
    );
    // Back was not possible while checking, so this is still the same step.
    if (reply.kind === 'ok') return accept(reply.body);
    const error = reply.kind === 'refused' ? reply.error : null;
    const say = (text: string, tone: PinMessage['tone'], locks: boolean) => {
      set({ checking: false, pinMessage: { text, tone, locks } });
      if (tone !== 'danger') announce(text);
    };
    switch (error?.code) {
      case 'invalid_credentials':
      case 'invalid_field':
        return say(t('t.signin.wrong.type'), 'danger', false);
      case 'no_pin':
        if (error.role === 'manager') return set({ view: 'setup', checking: false });
        return say(t('t.signin.noPin'), 'info', true);
      case 'account_locked':
        return say(
          t(error.role === 'manager' ? 't.signin.locked.manager' : 't.signin.locked.crew'),
          'danger',
          true,
        );
      case 'rate_limited':
        say(t('t.signin.wait'), 'warning', true);
        return holdPad(error.retry_after_seconds ?? RETRY_AFTER_DEFAULT_S);
      default:
        return say(t('t.signin.unsure'), 'warning', false);
    }
  }

  async function signOut(): Promise<void> {
    // The request is built before the session is forgotten.
    const done = call(PATHS.signOut, undefined, null);
    end(false);
    await done;
  }

  function connected(): boolean {
    return state.online && state.sync.connection === 'live';
  }

  function without<T>(record: Record<string, T>, key: string): Record<string, T> {
    const next = { ...record };
    delete next[key];
    return next;
  }

  async function changeStatus(
    order: StaffOrder,
    to: OrderStatus,
    reason?: CancelReason,
  ): Promise<void> {
    const id = order.order_id;
    if (state.savingOrders[id] || !connected()) return;
    const confirming = state.confirm?.order.order_id === id;
    set({
      savingOrders: { ...state.savingOrders, [id]: true },
      orderProblems: without(state.orderProblems, id),
      notices: lasting(),
      confirm: confirming ? { ...state.confirm!, saving: true, problem: null } : state.confirm,
    });
    announce(t('t.saving'));
    const reply = await call(
      PATHS.orderStatus(id),
      { from: order.status, to, ...(reason ? { reason } : {}) },
      (j) => statusResponseSchema.parse(j).order,
    );
    if (!state.session) return;
    set({ savingOrders: without(state.savingOrders, id) });
    const close = () => (state.confirm?.order.order_id === id ? { confirm: null } : {});

    if (reply.kind === 'ok') {
      const done =
        to === 'picked_up'
          ? 't.queue.done.picked'
          : to === 'cancelled'
            ? 't.queue.done.cancelled'
            : null;
      set({
        ...close(),
        replies: { ...state.replies, [id]: reply.body },
        notices: done
          ? [...state.notices, notice('success', t(done, { number: order.order_number }))]
          : state.notices,
      });
      return;
    }
    const error = reply.kind === 'refused' ? reply.error : null;
    if (reply.kind === 'refused' && reply.status === 401) return end(true);
    if (error?.code === 'status_conflict' && error.order) {
      set({
        ...close(),
        replies: { ...state.replies, [id]: error.order },
        notices: [...lasting(), stale(error.order)],
      });
      return;
    }
    const problem: Problem = reply.kind === 'silent' ? 'unsure' : 'error';
    // A failure is a danger Alert, which speaks for itself; "not confirmed" is not.
    if (problem === 'unsure') announce(t('t.action.unsure'));
    if (state.confirm?.order.order_id === id) {
      set({ confirm: { ...state.confirm, saving: false, problem } });
    } else set({ orderProblems: { ...state.orderProblems, [id]: problem } });
  }

  async function setAvailable(
    target_type: TargetType,
    target_id: string,
    available: boolean,
    name: string,
  ): Promise<void> {
    const key = `${target_type}:${target_id}`;
    if (state.savingTargets[key] || !connected()) return;
    set({
      savingTargets: { ...state.savingTargets, [key]: true },
      targetProblems: without(state.targetProblems, key),
      notices: [],
    });
    announce(t('t.saving'));
    const reply = await call(PATHS.availability, { target_type, target_id, available }, (j) => j);
    if (!state.session) return;
    set({ savingTargets: without(state.savingTargets, key) });
    if (reply.kind === 'refused' && reply.status === 401) return end(true);
    if (reply.kind === 'ok') {
      const title = t(available ? 't.sold.done.on' : 't.sold.done.off', { name });
      set({ notices: [...state.notices, notice('success', title)] });
    } else {
      const problem: Problem = reply.kind === 'silent' ? 'unsure' : 'error';
      if (problem === 'unsure') announce(t('t.action.unsure'));
      set({ targetProblems: { ...state.targetProblems, [key]: problem } });
    }
  }

  return {
    getState: (): State => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    start(online: boolean) {
      set({ online });
      sync.setOnline(online);
      sync.start();
      const session = storedSession();
      if (session) begin(session);
      else {
        // A token that is kept but no longer good: say that the session ended.
        if (read(SESSION_KEY)) set({ expired: true });
        write(SESSION_KEY, null);
        void checkStore();
      }
    },
    stop() {
      clearTimeout(stallTimer);
      clearTimeout(expiryTimer);
      clearTimeout(grace);
      clearHold();
      sync.stop();
    },
    setOnline(online: boolean) {
      set({ online });
      sync.setOnline(online);
      releasePad();
    },
    /** On return to the tab or unlock. Quiet unless it takes longer than a moment. */
    resync() {
      if (!grace && state.sync.connection === 'live') {
        unshown = null;
        grace = setTimeout(() => {
          grace = undefined;
          if (unshown) onSync(unshown);
        }, RESYNC_GRACE_MS);
      }
      sync.resync();
      releasePad();
    },
    navigate(path: string) {
      const next = path === '/soldout' ? '/soldout' : '/';
      if (next !== state.path) set({ path: next, notices: [], targetProblems: {} });
    },
    checkStore,
    savePin,
    goToSignIn() {
      clearHold();
      set({ view: 'signin', signInName: null, setupError: null, pinMessage: null });
    },
    typeName(typedName: string) {
      set({ typedName });
    },
    /** False when nothing was typed. */
    next(): boolean {
      const name = state.typedName.trim();
      if (!name || !state.online) return false;
      set({ signInName: name, pinMessage: null, expired: false });
      return true;
    },
    back() {
      clearHold();
      set({ signInName: null, pinMessage: null });
    },
    signIn,
    signOut,
    changeStatus,
    setAvailable,
    openConfirm(kind: Confirm['kind'], order: StaffOrder) {
      set({
        confirm: { kind, order, saving: false, problem: null },
        notices: lasting(),
      });
    },
    closeConfirm() {
      if (!state.confirm?.saving) set({ confirm: null });
    },
    seenArrival() {
      if (state.arrived) set({ arrived: null });
    },
  };
}
export type Controller = ReturnType<typeof createController>;

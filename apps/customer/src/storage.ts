/**
 * What the phone keeps (ADR 0003 Decision 12, ADR 0005). Never card data. If storage cannot be
 * read or written, the value is kept in memory for the session.
 */
import { cartSchema, type CartLine } from '@level-eat/shared';

export interface Attempt {
  attempt_key: string;
  started_at: string;
  cart: CartLine[];
  first_name: string;
  mobile_number: string;
  /** The total the customer was shown, sent again with a retry. Not personal data. */
  expected_total_cents: number;
}

export interface OrderEntry {
  order_id: string;
  order_token: string;
  placed_at: string;
  cancelled_at: string | null;
}

export type KeyValue = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const KEYS = { cart: 'le.cart', attempt: 'le.attempt', orders: 'le.orders' } as const;
const HOUR = 3_600_000;
export const ATTEMPT_LIFE_MS = 24 * HOUR;

export function createStorage(backing: KeyValue | null) {
  const memory = new Map<string, string>();

  function read(key: string): unknown {
    try {
      const text = memory.get(key) ?? backing?.getItem(key);
      return text ? JSON.parse(text) : null;
    } catch {
      return null;
    }
  }
  function write(key: string, value: unknown) {
    const text = JSON.stringify(value);
    try {
      if (!backing) throw new Error('no storage');
      backing.setItem(key, text);
      memory.delete(key);
    } catch {
      memory.set(key, text);
    }
  }
  function remove(key: string) {
    memory.delete(key);
    try {
      backing?.removeItem(key);
    } catch {
      /* nothing kept */
    }
  }

  return {
    cart(): CartLine[] {
      const parsed = cartSchema.safeParse(read(KEYS.cart));
      return parsed.success ? parsed.data : [];
    },
    saveCart(cart: CartLine[]) {
      if (cart.length) write(KEYS.cart, cart);
      else remove(KEYS.cart);
    },
    attempt(): Attempt | null {
      const value = read(KEYS.attempt) as Attempt | null;
      return value && typeof value.attempt_key === 'string' ? value : null;
    },
    saveAttempt(attempt: Attempt) {
      write(KEYS.attempt, attempt);
    },
    clearAttempt() {
      remove(KEYS.attempt);
    },
    orders(): OrderEntry[] {
      const value = read(KEYS.orders);
      return Array.isArray(value) ? (value as OrderEntry[]) : [];
    },
    saveOrders(orders: OrderEntry[]) {
      if (orders.length) write(KEYS.orders, orders);
      else remove(KEYS.orders);
    },
  };
}
export type AppStorage = ReturnType<typeof createStorage>;

/** At app open: 24 hours after a cancellation, or 90 days after the order was placed. */
export function liveEntries(entries: OrderEntry[], now: number): OrderEntry[] {
  return entries.filter(
    (e) =>
      !(e.cancelled_at && now - Date.parse(e.cancelled_at) >= 24 * HOUR) &&
      now - Date.parse(e.placed_at) < 90 * 24 * HOUR,
  );
}

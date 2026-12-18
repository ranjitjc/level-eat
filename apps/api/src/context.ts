import type { Config } from './config.ts';
import type { Database, Transaction } from './db/client.ts';
import { EventWriter, type EventRow } from './events.ts';
import type { KeyedMutex } from './mutex.ts';
import type { PaymentProvider } from './payments.ts';
import type { RateLimiter } from './staff/rate-limit.ts';

export interface AppContext {
  config: Config;
  db: Database;
  now: () => Date;
  locks: KeyedMutex;
  limiter: RateLimiter;
  payments: PaymentProvider;
  /** Hands committed events to the subscribed sockets. */
  publish: (storeId: string, events: EventRow[]) => void;
}

/**
 * The one way shared state changes: under the store's mutex, in one transaction holding the store
 * row, then pushed to sockets before the mutex is released (ADR 0003, Decisions 2 and 3).
 */
export function writeStore<T>(
  ctx: AppContext,
  storeId: string,
  change: (tx: Transaction, events: EventWriter) => Promise<T>,
): Promise<T> {
  return ctx.locks.run(storeId, async () => {
    const { result, events } = await ctx.db.transaction(async (tx) => {
      const writer = new EventWriter(tx, storeId, ctx.now);
      await writer.lockStore();
      const result = await change(tx, writer);
      return { result, events: writer.rows };
    });
    ctx.publish(storeId, events);
    return result;
  });
}

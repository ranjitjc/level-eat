/** Writes events with the three counters of ADR 0003, Decision 2. */
import type { Target } from '@level-eat/shared';
import { and, eq, sql } from 'drizzle-orm';
import type { Transaction } from './db/client.ts';
import { orders, storeEvents, stores } from './db/schema.ts';

export type EventRow = typeof storeEvents.$inferSelect;

export class EventWriter {
  readonly rows: EventRow[] = [];
  private readonly tx: Transaction;
  private readonly storeId: string;
  private readonly now: () => Date;

  constructor(tx: Transaction, storeId: string, now: () => Date) {
    this.tx = tx;
    this.storeId = storeId;
    this.now = now;
  }

  async lockStore(): Promise<void> {
    await this.tx.select().from(stores).where(eq(stores.id, this.storeId)).for('update');
  }

  async catalog(data: Target & { available: boolean }): Promise<void> {
    const [store] = await this.tx
      .update(stores)
      .set({ eventSeq: sql`${stores.eventSeq} + 1`, catalogSeq: sql`${stores.catalogSeq} + 1` })
      .where(eq(stores.id, this.storeId))
      .returning();
    await this.insert(store!.eventSeq, 'catalog', null, store!.catalogSeq, {
      type: 'availability_changed',
      payload: data,
    });
  }

  /** `order` is the full tablet view; what each audience sees is cut down when it is sent. */
  async order(orderId: string, type: 'order_placed' | 'status_changed', order: unknown) {
    const [store] = await this.tx
      .update(stores)
      .set({ eventSeq: sql`${stores.eventSeq} + 1` })
      .where(eq(stores.id, this.storeId))
      .returning();
    const [row] = await this.tx
      .update(orders)
      .set({ eventSeq: sql`${orders.eventSeq} + 1` })
      .where(and(eq(orders.storeId, this.storeId), eq(orders.id, orderId)))
      .returning();
    await this.insert(store!.eventSeq, 'order', orderId, row!.eventSeq, { type, payload: order });
  }

  private async insert(
    seq: number,
    stream: 'catalog' | 'order',
    orderId: string | null,
    streamSeq: number,
    event: { type: string; payload: unknown },
  ) {
    const [row] = await this.tx
      .insert(storeEvents)
      .values({
        storeId: this.storeId,
        seq,
        stream,
        orderId,
        streamSeq,
        ...event,
        createdAt: this.now(),
      })
      .returning();
    this.rows.push(row!);
  }
}

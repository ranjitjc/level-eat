/** Sliding-window counts of failed tries, in memory (ADR 0004, "Rate limits"). */
export interface Limit {
  key: string;
  max: number;
}
export type Ticket = { ok: true; refund: () => void } | { ok: false; retryAfterSeconds: number };

export class RateLimiter {
  private hits = new Map<string, number[]>();
  private readonly windowMs: number;
  private readonly now: () => Date;

  constructor(windowMs: number, now: () => Date) {
    this.windowMs = windowMs;
    this.now = now;
  }

  private recent(key: string): number[] {
    const since = this.now().getTime() - this.windowMs;
    const list = (this.hits.get(key) ?? []).filter((at) => at > since);
    if (list.length) this.hits.set(key, list);
    else this.hits.delete(key);
    return list;
  }

  /** Counts the try before it is checked, so a parallel burst cannot slip past. */
  take(limits: Limit[]): Ticket {
    const now = this.now().getTime();
    const waits = limits.flatMap(({ key, max }) => {
      const list = this.recent(key);
      return list.length >= max ? [list[list.length - max]! + this.windowMs - now] : [];
    });
    if (waits.length) {
      return { ok: false, retryAfterSeconds: Math.ceil(Math.max(...waits) / 1000) };
    }
    for (const { key } of limits) this.hits.set(key, [...this.recent(key), now]);
    return {
      ok: true,
      refund: () => {
        for (const { key } of limits) {
          const list = this.hits.get(key);
          const index = list?.lastIndexOf(now) ?? -1;
          if (index >= 0) list!.splice(index, 1);
        }
      },
    };
  }

  prune(): void {
    for (const key of [...this.hits.keys()]) this.recent(key);
  }
}

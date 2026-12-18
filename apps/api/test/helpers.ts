import {
  DEFAULT_STORE_ID,
  PATHS,
  totals,
  createAttemptKey,
  type CartLine,
  type ServerMessage,
  serverMessageSchema,
} from '@level-eat/shared';
import { sql } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, expect } from 'vitest';
import { buildApp } from '../src/app.ts';
import { createSetupCode } from '../src/commands.ts';
import { loadConfig, type Config } from '../src/config.ts';
import { openDatabase } from '../src/db/client.ts';
import * as data from '../src/seed/data.ts';
import { seed } from '../src/seed/seed.ts';
import type { Timing } from '../src/sync/hub.ts';
import { testDatabaseUrl } from './database-url.ts';

export const STORE = DEFAULT_STORE_ID;
export const ORIGIN = 'http://localhost:5174';
export const PIN = '2580';
export const DEVICE = 'device-0123456789abcdef';
/** Friday noon in New York. */
export const NOON = new Date('2026-12-18T17:00:00Z');

export const testConfig = (overrides: Record<string, string> = {}): Config =>
  loadConfig({
    DATABASE_URL: testDatabaseUrl(),
    PIN_PEPPER: 'test-only-pepper-'.padEnd(64, 'x'),
    APP_ENV: 'test',
    ...overrides,
  });

export interface Harness {
  app: Awaited<ReturnType<typeof buildApp>>;
  db: ReturnType<typeof openDatabase>['db'];
  clock: { now: Date };
  logs: string[];
  url: string;
}

export function useApp(
  options: {
    env?: Record<string, string>;
    timing?: Partial<Timing>;
    onBaselineRead?: () => Promise<void>;
  } = {},
) {
  const h = {} as Harness;
  let database: ReturnType<typeof openDatabase>;
  beforeAll(() => {
    database = openDatabase(testDatabaseUrl());
    h.db = database.db;
  });
  afterAll(async () => {
    await database.close();
  });
  beforeEach(async () => {
    await h.db.execute(sql`truncate stores cascade`);
    await seed(h.db);
    h.clock = { now: NOON };
    h.logs = [];
    h.app = await buildApp({
      config: testConfig(options.env),
      db: h.db,
      now: () => h.clock.now,
      logStream: { write: (line) => void h.logs.push(line) },
      timing: { headMs: 100, ...options.timing },
      onBaselineRead: options.onBaselineRead,
    });
    const address = await h.app.app.listen({ host: '127.0.0.1', port: 0 });
    h.url = address.replace('http', 'ws') + PATHS.ws;
    return async () => {
      await h.app.app.close();
    };
  });
  return h;
}

/* eslint-disable @typescript-eslint/no-explicit-any -- replies are asserted field by field */
export async function post(h: Harness, url: string, payload: unknown, token?: string) {
  const response = await h.app.app.inject({
    method: 'POST',
    url,
    payload: payload as object,
    headers: token ? { authorization: `Bearer ${token}` } : {},
  });
  return { status: response.statusCode, body: (response.body ? response.json() : null) as any };
}

export async function get(h: Harness, url: string) {
  const response = await h.app.app.inject({ method: 'GET', url });
  return { status: response.statusCode, body: response.json() as any };
}

export const itemId = (name: string) => data.ITEM_ROWS.find((i) => i.name === name)!.id;
export const ingredientId = (name: string) => data.INGREDIENT_ROWS.find((i) => i.name === name)!.id;

export function optionId(item: string, ingredient: string): string {
  const groups = data.GROUP_ROWS.filter((g) => g.menuItemId === itemId(item)).map((g) => g.id);
  return data.OPTION_ROWS.find(
    (o) => groups.includes(o.groupId) && o.ingredientId === ingredientId(ingredient),
  )!.id;
}

/** Sandwich $9.00 + roast chicken $3.00 = $12.00. */
export const line = (): CartLine => ({
  item_id: itemId('Build your own sandwich'),
  option_ids: ['Sourdough', 'Roast chicken', 'Tomato'].map((n) =>
    optionId('Build your own sandwich', n),
  ),
  quantity: 1,
});

export const order = (overrides: Record<string, unknown> = {}) => ({
  attempt_key: createAttemptKey(),
  cart: [line()],
  first_name: 'Testa',
  mobile_number: '(212) 555-0142',
  card: { card_number: '4242 4242 4242 4242', expiry: '12/34', security_code: '123' },
  expected_total_cents: totals([{ unit_price_cents: 1200, quantity: 1 }]).total_cents,
  ...overrides,
});

export async function placeOrder(h: Harness, overrides: Record<string, unknown> = {}) {
  const { status, body } = await post(h, PATHS.orders(STORE), order(overrides));
  expect(status).toBe(200);
  expect(body.outcome).toBe('accepted');
  return body as { order: any; order_token: string };
}

export async function setUpManager(h: Harness) {
  const code = await createSetupCode(h.db, STORE, h.clock.now);
  const { status, body } = await post(h, PATHS.staffSetup, {
    store_id: STORE,
    setup_code: code,
    pin: PIN,
    device_id: DEVICE,
  });
  expect(status).toBe(200);
  return body.staff_token as string;
}

export const signIn = (h: Harness, name: string, pin: string, device = DEVICE) =>
  post(h, PATHS.signIn, { store_id: STORE, sign_in_name: name, pin, device_id: device });

export async function until<T>(check: () => T | undefined | false, ms = 3000): Promise<T> {
  const end = Date.now() + ms;
  for (;;) {
    const value = check();
    if (value) return value;
    if (Date.now() > end) throw new Error('Timed out waiting.');
    await new Promise((done) => setTimeout(done, 10));
  }
}

/** A raw socket client that keeps what it receives. */
export async function socket(h: Harness, origin: string | null = ORIGIN) {
  const ws = new WebSocket(h.url, { headers: origin ? { origin } : {} } as never);
  const messages: any[] = [];
  const state = { closed: undefined as number | undefined };
  ws.onmessage = (event) => {
    const message = JSON.parse(String(event.data));
    // Everything the server sends is in the shared contract.
    serverMessageSchema.parse(message) satisfies ServerMessage;
    messages.push(message);
  };
  ws.onclose = (event) => (state.closed = event.code);
  await new Promise<void>((resolve, reject) => {
    ws.onopen = () => resolve();
    ws.onerror = () => reject(new Error('refused'));
  });
  const of = (type: string) => messages.filter((m) => m.type === type);
  return {
    ws,
    messages,
    state,
    of,
    hello: (...subscriptions: unknown[]) =>
      ws.send(JSON.stringify({ type: 'hello', subscriptions })),
    next: (type: string, n = 0) => until(() => of(type)[n]),
    closedWith: () => until(() => state.closed),
  };
}

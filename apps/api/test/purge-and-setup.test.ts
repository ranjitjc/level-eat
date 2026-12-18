import { isOpenStatus, PATHS, SUCCESS_CARD_NUMBER } from '@level-eat/shared';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { sql } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.ts';
import { createSetupCode, storeHoursCommand } from '../src/commands.ts';
import { loadConfig, loadPurgeConfig } from '../src/config.ts';
import * as t from '../src/db/schema.ts';
import { loadHours, nextOpening } from '../src/hours.ts';
import { purgeStore } from '../src/purge.ts';
import { testDatabaseUrl } from './database-url.ts';
import * as data from '../src/seed/data.ts';
import { seed } from '../src/seed/seed.ts';
import {
  DEVICE,
  get,
  ingredientId,
  NOON,
  order,
  PIN,
  placeOrder,
  post,
  setUpManager,
  signIn,
  socket,
  STORE,
  testConfig,
  useApp,
} from './helpers.ts';

const h = useApp();
const DAY = 86_400_000;
const at = (days: number) => new Date(NOON.getTime() + days * DAY);
const events = () => h.db.select().from(t.storeEvents).orderBy(t.storeEvents.seq);
const toggle = (token: string, available: boolean) =>
  post(
    h,
    PATHS.availability,
    { target_type: 'ingredient', target_id: ingredientId('Falafel'), available },
    token,
  );

describe('purge (ADR 0003, Decision 13)', () => {
  it('removes a due order and its details, leaving every stream without a hole', async () => {
    let token = await setUpManager(h);
    await toggle(token, false);
    const due = await placeOrder(h, { first_name: 'Duedate', mobile_number: '2125550111' });
    await toggle(token, true);
    h.clock.now = at(2);
    const kept = await placeOrder(h, { first_name: 'Keeper' });
    token = (await signIn(h, 'morgan', PIN)).body.staff_token;
    await post(
      h,
      PATHS.orderStatus(due.order.order_id),
      { from: 'received', to: 'in_progress' },
      token,
    );
    const before = await events();

    // 82 days old: nothing happens. 83 days less the 2 hour margin: it goes.
    await purgeStore(h.db, STORE, at(82), 83);
    expect(await h.db.select().from(t.orders)).toHaveLength(2);
    // Keep the log itself, to see the cleared rows.
    await h.db.execute(sql`update store_events set created_at = ${at(5).toISOString()}`);
    expect(await purgeStore(h.db, STORE, at(83), 83)).toEqual({ orders: 1 });

    const after = await events();
    expect(after.map((e) => [e.seq, e.streamSeq])).toEqual(before.map((e) => [e.seq, e.streamSeq]));
    for (const row of after) {
      expect(row.payload === null).toBe(row.orderId === due.order.order_id);
    }
    const everything = JSON.stringify([
      after,
      await h.db.select().from(t.orders),
      await h.db.select().from(t.payments),
    ]);
    expect(everything).not.toContain('Duedate');
    expect(everything).not.toContain('2125550111');
    expect(everything).toContain('Keeper');
    expect(await h.db.select().from(t.orderStatusChanges)).toHaveLength(0);

    const phone = await socket(h);
    phone.hello({ stream: 'order', order_token: due.order_token, cursor: 0 });
    await phone.next('unavailable');
    token = (await signIn(h, 'morgan', PIN)).body.staff_token;
    const tablet = await socket(h);
    tablet.hello({ stream: 'store', staff_token: token, cursor: 0 });
    const replay = await tablet.next('replay');
    expect(replay.events.map((e: { seq: number }) => e.seq)).toEqual(before.map((e) => e.seq));
    expect(replay.events[1]).toMatchObject({ purged: true, order_id: due.order.order_id });
    expect(kept.order.status).toBe('received');
    expect(isOpenStatus('received')).toBe(true);
  });

  it('trims only from the oldest end, so an old cursor gets a snapshot', async () => {
    const token = await setUpManager(h);
    await toggle(token, false);
    h.clock.now = at(10);
    await toggle((await signIn(h, 'morgan', PIN)).body.staff_token, true);
    await purgeStore(h.db, STORE, at(84), 83);
    expect((await events()).map((e) => e.seq)).toEqual([2]);
    const s = await socket(h);
    s.hello({ stream: 'catalog', store: STORE, cursor: 0 });
    expect((await s.next('snapshot')).stream_seq).toBe(2);
  });

  it('honours a lower age and purge --all, and deletes long expired sessions', async () => {
    await setUpManager(h);
    await placeOrder(h);
    expect(await purgeStore(h.db, STORE, at(1), 2)).toEqual({ orders: 0 });
    expect(await purgeStore(h.db, STORE, at(2), 2)).toEqual({ orders: 1 });
    await placeOrder(h);
    expect(await purgeStore(h.db, STORE, at(0), 'all')).toEqual({ orders: 1 });
    expect(await events()).toEqual([]);
    expect(await h.db.select().from(t.staffSessions)).toHaveLength(1);
    await purgeStore(h.db, STORE, at(8), 83);
    expect(await h.db.select().from(t.staffSessions)).toHaveLength(0);
  });
});

describe('settings', () => {
  it('refuses a bad purge age, and 1 unless this is development or test', () => {
    for (const PURGE_AGE_DAYS of ['0', '84', '1.5', 'x']) {
      expect(() => testConfig({ PURGE_AGE_DAYS })).toThrow('PURGE_AGE_DAYS');
    }
    expect(testConfig({ PURGE_AGE_DAYS: '1' }).purgeAgeDays).toBe(1);
    for (const APP_ENV of ['', 'hosted']) {
      expect(() => testConfig({ APP_ENV, PURGE_AGE_DAYS: '1' })).toThrow('at least 2');
    }
    expect(testConfig({ APP_ENV: '', STORE_ALWAYS_OPEN: 'true' }).storeAlwaysOpen).toBe(false);
  });

  it('needs the secrets, and never repeats their values', () => {
    expect(() => loadConfig({ PIN_PEPPER: 'short-secret' })).toThrow(/DATABASE_URL, PIN_PEPPER/);
    expect(() => loadConfig({ PIN_PEPPER: 'short-secret' })).not.toThrow(/short-secret/);
    expect(testConfig().host).toBe('127.0.0.1');
  });
  it('gives the purge job its own three settings and no pepper (ADR 0009)', () => {
    const env = { DATABASE_URL: testDatabaseUrl(), APP_ENV: 'test' };
    expect(loadPurgeConfig(env)).toEqual({ databaseUrl: env.DATABASE_URL, purgeAgeDays: 83 });
    expect(() => loadPurgeConfig({})).toThrow(/settings: DATABASE_URL\./);
    expect(() => loadPurgeConfig({ ...env, APP_ENV: 'hosted', PURGE_AGE_DAYS: '1' })).toThrow(
      'at least 2',
    );
    // The command itself, with no .env file and nothing else in its environment.
    const cli = join(import.meta.dirname, '../src/cli.ts');
    const run = spawnSync(process.execPath, [cli, 'purge'], { env, encoding: 'utf8' });
    expect(run.stderr).not.toContain('PIN_PEPPER');
    expect(run.status).toBe(0);
    expect(run.stdout).toContain('Purged 0 orders.');
  });
});

describe('STORE_ALWAYS_OPEN (ADR 0009)', () => {
  const night = new Date('2026-12-18T08:00:00Z'); // 03:00 in New York

  it.each([
    ['development', 'true', 'accepted'],
    ['development', 'false', 'rejected'],
    ['hosted', 'true', 'rejected'],
  ])('in %s set to %s: an order outside hours is %s', async (APP_ENV, flag, outcome) => {
    const app = await buildApp({
      config: testConfig({ APP_ENV, STORE_ALWAYS_OPEN: flag }),
      db: h.db,
      now: () => night,
      logStream: { write: () => {} },
    });
    try {
      const menu = await app.app.inject({ method: 'GET', url: PATHS.menu(STORE) });
      expect(menu.json().ordering.accepting).toBe(outcome === 'accepted');
      const reply = await app.app.inject({
        method: 'POST',
        url: PATHS.orders(STORE),
        payload: order(),
      });
      expect(reply.json().outcome).toBe(outcome);
    } finally {
      await app.app.close();
    }
  });
});

/**
 * A log line without the numbers that differ on every run (time, process id, host name, duration,
 * listening port), any of which can spell out a PIN by chance. Each pattern is tied to the place
 * where the logger itself writes the value, so the same digits anywhere else are still scanned.
 */
const withoutRunNumbers = (line: string) =>
  line
    .replace(/^(\{"level":\d+),"time":\d+,"pid":\d+,"hostname":"[^"\\]*"/, '$1')
    .replace(/,"responseTime":[\d.e+-]+(?=,"msg":"request completed"\}\n$)/, '')
    .replace(/("msg":"Server listening at http:\/\/127\.0\.0\.1:)\d+(?="\}\n$)/, '$1');

describe('logs (ADR 0001, "Log redaction")', () => {
  it('are scanned without the numbers of one run, and with everything else', () => {
    const head = '{"level":30,"time":1798317904600,"pid":8317,"hostname":"ci-8317"';
    expect(
      [
        `${head},"res":{"statusCode":200},"responseTime":1.9046831700000001,"msg":"request completed"}\n`,
        `${head},"msg":"Server listening at http://127.0.0.1:58317"}\n`,
      ]
        .map(withoutRunNumbers)
        .join(''),
    ).not.toMatch(/8317|9046/);
    for (const field of [
      '"pin":8317',
      '"time":8317',
      '"pid":8317',
      '"responseTime":8317',
      '"msg":"8317"',
    ]) {
      expect(withoutRunNumbers(`${head},${field}}\n`)).toContain('8317');
    }
  });

  it('hold no PIN, code, number, token, key or card, also when a write fails', async () => {
    const code = await createSetupCode(h.db, STORE, h.clock.now);
    const setup = await post(h, PATHS.staffSetup, {
      store_id: STORE,
      setup_code: code,
      pin: '8317',
      device_id: DEVICE,
    });
    await signIn(h, 'morgan', '9046');
    const body = order({ mobile_number: '2125550173' });
    const placed = await post(h, PATHS.orders(STORE), body);
    const retry = await post(h, PATHS.orders(STORE), body);
    // A write the database refuses: the error it raises quotes the row.
    await h.db.execute(sql`alter table orders add constraint test_fail check (order_number < 2)`);
    const failed = await post(h, PATHS.orders(STORE), order({ mobile_number: '2125550199' }));
    await h.db.execute(sql`alter table orders drop constraint test_fail`);
    expect(failed.status).toBe(500);
    expect(failed.body).toEqual({ error: { code: 'internal' } });
    await get(h, `/api/nope?token=${setup.body.staff_token}`);

    const log = h.logs.map(withoutRunNumbers).join('');
    // The logger's format still matches the patterns, so none of those numbers is left.
    expect(log).not.toMatch(/^\{"level":\d+,"time":/m);
    expect(log).not.toContain('"responseTime":');
    expect(log).not.toMatch(/listening at http:\/\/127\.0\.0\.1:\d/);
    expect(log).toContain('test_fail');
    expect(log).toContain('sign-in or setup refused');
    for (const secret of [
      code,
      '8317',
      // The wrong PIN, as text or as a number.
      '9046',
      '2125550173',
      '2125550199',
      SUCCESS_CARD_NUMBER,
      '4242 4242',
      body.attempt_key,
      placed.body.order_token,
      retry.body.order_token,
      setup.body.staff_token,
    ]) {
      expect(log).not.toContain(secret);
    }
  });
});

describe('seed data and schema', () => {
  it('is big enough and no name hides inside another', () => {
    const built = data.ITEM_ROWS.filter((i) =>
      data.GROUP_ROWS.some(
        (g) => g.menuItemId === i.id && g.name === 'Bread' && g.min === 1 && g.max === 1,
      ),
    );
    expect(data.CATEGORY_ROWS.length).toBeGreaterThanOrEqual(3);
    expect(built.length).toBeGreaterThanOrEqual(6);
    expect(data.INGREDIENT_ROWS.length).toBeGreaterThanOrEqual(20);
    const names = [...data.ITEM_ROWS, ...data.INGREDIENT_ROWS].map((r) => r.name.toLowerCase());
    for (const a of names) {
      expect(names.filter((b) => b.includes(a))).toEqual([a]);
    }
    const ids = [...data.ITEM_ROWS, ...data.GROUP_ROWS, ...data.OPTION_ROWS].map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('reloads without changing IDs, PINs, availability, hours or orders', async () => {
    const token = await setUpManager(h);
    await toggle(token, false);
    await placeOrder(h);
    await storeHoursCommand(h.db, STORE, ['set', 'fri', '08:00', '23:59']);
    await h.db.execute(sql`update menu_items set name = 'Renamed', base_price_cents = 1`);
    const ids = (await h.db.select().from(t.menuItems)).map((i) => i.id).sort();
    await seed(h.db);
    const items = await h.db.select().from(t.menuItems);
    expect(items.map((i) => i.id).sort()).toEqual(ids);
    expect(items.map((i) => i.name)).not.toContain('Renamed');
    expect((await get(h, PATHS.menu(STORE))).body.unavailable).toHaveLength(1);
    expect(await h.db.select().from(t.orders)).toHaveLength(1);
    expect((await signIn(h, 'morgan', PIN)).status).toBe(200);
    expect((await loadHours(h.db, STORE)).week.find((d) => d.dayOfWeek === 5)!.opens).toBe('08:00');
    const staff = await h.db.select().from(t.staff);
    expect(staff.filter((s) => s.role === 'manager')).toHaveLength(1);
  });

  it('gives every business table a store ID (NFR-DATA-06)', async () => {
    const result = await h.db.execute(sql`
      select t.table_name from information_schema.tables t
      where t.table_schema = 'public' and t.table_name <> 'stores' and not exists (
        select 1 from information_schema.columns c
        where c.table_name = t.table_name and c.table_schema = 'public'
          and c.column_name = 'store_id' and c.is_nullable = 'NO')`);
    expect(result.rows).toEqual([]);
  });

  it('refuses a second catalog event with the same number', async () => {
    const row = {
      storeId: STORE,
      stream: 'catalog' as const,
      streamSeq: 1,
      type: 'x',
      createdAt: NOON,
    };
    await h.db.insert(t.storeEvents).values({ ...row, seq: 1 });
    await expect(h.db.insert(t.storeEvents).values({ ...row, seq: 2 })).rejects.toThrow();
  });
});

describe('store hours command (FR-STORE-06)', () => {
  const run = (...args: string[]) => storeHoursCommand(h.db, STORE, args);

  it('changes the week and holidays, and refuses hours past midnight', async () => {
    expect(await run('show')).toContain('fri  10:00 to 22:00');
    expect((await placeOrderReply()).outcome).toBe('accepted');
    // The change applies to the next order, with no restart.
    expect(await run('close', 'fri')).toContain('fri  closed');
    expect((await placeOrderReply()).reason).toBe('store_closed');
    await run('set', 'fri', '00:00', '23:59');
    expect((await placeOrderReply()).outcome).toBe('accepted');
  });

  it('closes on a holiday and finds the next opening', async () => {
    await run('holiday', '2026-12-18', 'closed');
    await h.db.execute(sql`delete from store_hours where day_of_week = 6`);
    const closed = await placeOrderReply();
    expect(closed.reason).toBe('store_closed');
    const hours = await loadHours(h.db, STORE);
    // Saturday has no hours now, so Sunday 10:00 New York.
    expect(nextOpening(hours, NOON, 'America/New_York')?.toISOString()).toBe(
      '2026-12-20T15:00:00.000Z',
    );
    await run('holiday', '2026-12-18', '11:00', '14:00');
    expect((await placeOrderReply()).outcome).toBe('accepted');
    expect(await run('holiday-remove', '2026-12-18')).not.toContain('2026-12-18');
  });

  it.each([
    ['set', 'fri', '18:00', '02:00'],
    ['set', 'fri', '10:00', '24:00'],
    ['set', 'someday', '10:00', '12:00'],
    ['holiday', '2026-02-30', 'closed'],
    ['nonsense'],
  ])('refuses %s %s %s', async (...args) => {
    await expect(run(...args.filter(Boolean))).rejects.toThrow();
  });

  const placeOrderReply = async () => (await post(h, PATHS.orders(STORE), order())).body;
});

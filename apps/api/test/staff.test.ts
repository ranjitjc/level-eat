import { PATHS, sessionResponseSchema } from '@level-eat/shared';
import { eq, sql } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { createSetupCode, resetManager } from '../src/commands.ts';
import * as t from '../src/db/schema.ts';
import { findSession } from '../src/staff/auth.ts';
import { seed } from '../src/seed/seed.ts';
import {
  DEVICE,
  get,
  order,
  PIN,
  post,
  setUpManager,
  signIn,
  socket,
  STORE,
  useApp,
  type Harness,
} from './helpers.ts';

const h = useApp({ env: { RATE_LIMIT_DEVICE: '100', RATE_LIMIT_IP: '100' } });
const code = (r: { body: { error: { code: string } } }) => r.body.error.code;
const account = async (name: string) =>
  (await h.db.select().from(t.staff).where(eq(t.staff.signInName, name)))[0]!;
const setup = (setup_code: string, pin = PIN) =>
  post(h, PATHS.staffSetup, { store_id: STORE, setup_code, pin, device_id: DEVICE });
const later = (harness: Harness, ms: number) =>
  (harness.clock.now = new Date(harness.clock.now.getTime() + ms));
const anyStatus = (token: string, id: string) =>
  post(h, PATHS.orderStatus(id), { from: 'received', to: 'in_progress' }, token);

describe('first-run setup', () => {
  it('works once, signs the manager in, and accepts the code however it is typed', async () => {
    expect((await get(h, PATHS.setupStatus(STORE))).body).toEqual({ setup_required: true });
    const setupCode = await createSetupCode(h.db, STORE, h.clock.now);
    expect(setupCode).toMatch(/^[0-9A-HJKMNP-TV-Z]{10}$/);
    expect(code(await setup('0000000000'))).toBe('setup_code_invalid');
    const bad = await setup(setupCode, '12');
    expect(bad.body.error).toEqual({ code: 'invalid_field', field: 'pin' });
    const typed = `${setupCode.slice(0, 5)} ${setupCode.slice(5)}`.toLowerCase();
    const done = await setup(typed);
    expect(sessionResponseSchema.parse(done.body)).toMatchObject({
      sign_in_name: 'morgan',
      role: 'manager',
    });
    expect(code(await setup(setupCode))).toBe('setup_done');
    expect((await get(h, PATHS.setupStatus(STORE))).body).toEqual({ setup_required: false });
    await expect(createSetupCode(h.db, STORE)).rejects.toThrow('already has a PIN');
    expect((await anyStatus(done.body.staff_token, STORE)).status).toBe(404);
    const stored = await account('morgan');
    expect(stored.pinHash).toMatch(/^scrypt\$32768\$8\$3\$/);
    expect(stored.setupCodeHash).toBeNull();
  });

  it('expires after 24 hours, and a new code replaces the old', async () => {
    const old = await createSetupCode(h.db, STORE, h.clock.now);
    const current = await createSetupCode(h.db, STORE, h.clock.now);
    expect(code(await setup(old))).toBe('setup_code_invalid');
    later(h, 24 * 3_600_000);
    expect(code(await setup(current))).toBe('setup_code_expired');
  });

  it('lets exactly one of two requests with the right code succeed', async () => {
    const setupCode = await createSetupCode(h.db, STORE, h.clock.now);
    const replies = await Promise.all([setup(setupCode), setup(setupCode)]);
    expect(replies.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(code(replies.find((r) => r.status === 409)!)).toBe('setup_done');
    expect(await h.db.select().from(t.staffSessions)).toHaveLength(1);
  });
});

describe('sign-in and lockout', () => {
  it('signs in by typed name in any case, and answers no_pin without counting', async () => {
    await setUpManager(h);
    expect((await signIn(h, ' MORGAN ', PIN)).status).toBe(200);
    expect((await signIn(h, 'riley', PIN)).body.error).toEqual({ code: 'no_pin', role: 'crew' });
    expect((await account('riley')).failedAttempts).toBe(0);
    expect(code(await signIn(h, 'nobody', PIN))).toBe('invalid_credentials');
    expect(code(await signIn(h, 'morgan', 'abcd'))).toBe('invalid_field');
  });

  it('locks on the 5th wrong PIN; a good sign-in resets the count', async () => {
    await setUpManager(h);
    for (let round = 0; round < 2; round++) {
      for (let i = 0; i < 4; i++) {
        expect(code(await signIn(h, 'morgan', '1111'))).toBe('invalid_credentials');
      }
      expect((await signIn(h, 'morgan', PIN)).status).toBe(200);
    }
    for (let i = 0; i < 4; i++) await signIn(h, 'morgan', '1111');
    const fifth = await signIn(h, 'morgan', '1111');
    expect(fifth.body.error).toEqual({ code: 'account_locked', role: 'manager' });
    expect(code(await signIn(h, 'morgan', PIN))).toBe('account_locked');
  });

  it('checks at most 5 of 20 parallel guesses', async () => {
    await setUpManager(h);
    const replies = await Promise.all(
      Array.from({ length: 20 }, () => signIn(h, 'morgan', '1111')),
    );
    // Four wrong-PIN answers, then every other one is locked.
    expect(replies.filter((r) => code(r) === 'invalid_credentials')).toHaveLength(4);
    expect((await account('morgan')).failedAttempts).toBe(5);
  });

  it('restores a locked manager by command: reset, setup, sign in', async () => {
    const token = await setUpManager(h);
    for (let i = 0; i < 5; i++) await signIn(h, 'morgan', '1111');
    // A lock does not end an open session.
    expect((await anyStatus(token, STORE)).status).toBe(404);
    const fresh = await resetManager(h.db, STORE, h.clock.now);
    expect((await anyStatus(token, STORE)).status).toBe(401);
    expect((await setup(fresh, '1357')).status).toBe(200);
    expect((await signIn(h, 'morgan', '1357')).status).toBe(200);
  });

  it('lets only a manager set a crew PIN, which unlocks and ends that sessions', async () => {
    const manager = await setUpManager(h);
    const setPin = (token: string, sign_in_name: string, pin: string) =>
      post(h, PATHS.staffPin, { sign_in_name, pin }, token);
    expect((await setPin(manager, 'riley', '4321')).status).toBe(204);
    const crew = (await signIn(h, 'riley', '4321')).body.staff_token;
    expect((await setPin(crew, 'sam', '4321')).status).toBe(403);
    expect((await setPin(manager, 'morgan', '4321')).status).toBe(404);
    for (let i = 0; i < 5; i++) await signIn(h, 'riley', '1111');
    await setPin(manager, 'riley', '8642');
    expect((await anyStatus(crew, STORE)).status).toBe(401);
    expect((await signIn(h, 'riley', '8642')).status).toBe(200);
  });
});

describe('sessions and the guard', () => {
  it('refuses a token after 12 hours and after sign-out', async () => {
    const token = await setUpManager(h);
    later(h, 12 * 3_600_000 - 1);
    expect((await anyStatus(token, STORE)).status).toBe(404);
    later(h, 1);
    expect((await anyStatus(token, STORE)).status).toBe(401);
    const next = (await signIn(h, 'morgan', PIN)).body.staff_token;
    expect((await post(h, PATHS.signOut, undefined, next)).status).toBe(204);
    expect((await anyStatus(next, STORE)).status).toBe(401);
    const rows = await h.db.select().from(t.staffSessions);
    expect(rows.map((r) => r.tokenHash)).not.toContain(next);
  });

  it.each([[PATHS.signOut], [PATHS.staffPin], [PATHS.orderStatus(STORE)], [PATHS.availability]])(
    'refuses %s without a valid session',
    async (url) => {
      for (const token of [undefined, 'not-a-token', 'bad token']) {
        const reply = await post(h, url, {}, token);
        expect(reply.status).toBe(401);
        expect(code(reply)).toBe('unauthorized');
      }
    },
  );

  it("keeps a second store's data out of reach", async () => {
    const other = '10000000-0000-4000-8000-000000000002';
    const token = await setUpManager(h);
    await h.db.insert(t.stores).values({ id: other, name: 'Other', timeZone: 'America/New_York' });
    await h.db.execute(sql`
      insert into orders (store_id, source, business_date, order_number, first_name,
        mobile_number, status, attempt_key_hash, currency, subtotal_cents,
        tax_rate_per_100000, tax_cents, total_cents, created_at, status_changed_at)
      values (${other}, 'phone_app', '2026-12-18', 1, 'Other', '2125550199', 'received', 'x',
        'USD', 0, 8875, 0, 0, now(), now())`);
    const [theirs] = await h.db.select().from(t.orders);
    expect((await anyStatus(token, theirs!.id)).status).toBe(404);
    expect((await h.db.select().from(t.orders))[0]!.status).toBe('received');
  });
});

describe('rate limits', () => {
  it('counts a store ID in any case as the same store', async () => {
    await setUpManager(h);
    const upper = await post(h, PATHS.signIn, {
      store_id: STORE.toUpperCase(),
      sign_in_name: 'morgan',
      pin: PIN,
      device_id: DEVICE,
    });
    expect(upper.status).toBe(200);
  });

  const tight = useApp({ env: { RATE_LIMIT_DEVICE: '3' } });
  const attempt = () => signIn(tight, 'morgan', '1111');

  it('refuses with a retry time and does not count against the account', async () => {
    await seed(tight.db);
    await setUpManager(tight);
    for (let i = 0; i < 3; i++) await attempt();
    const limited = await attempt();
    expect(limited.status).toBe(429);
    expect(limited.body.error).toEqual({ code: 'rate_limited', retry_after_seconds: 900 });
    const [row] = await tight.db.select().from(t.staff).where(eq(t.staff.signInName, 'morgan'));
    expect(row!.failedAttempts).toBe(3);
    tight.clock.now = new Date(tight.clock.now.getTime() + 15 * 60_000);
    expect((await signIn(tight, 'morgan', PIN)).status).toBe(200);
  });
});

describe('text the database cannot take', () => {
  it('is a refusal, never a server error', async () => {
    const manager = await setUpManager(h);
    for (const name of ['mor\u0000gan', 'morgan\u0007']) {
      const reply = await signIn(h, name, PIN);
      expect([reply.status, code(reply)]).toEqual([401, 'invalid_credentials']);
      const pin = await post(h, PATHS.staffPin, { sign_in_name: name, pin: '1234' }, manager);
      expect(pin.status).toBe(404);
    }
    for (const first_name of ['Te\u0000sta', 'Te\nsta', 'Te\ud800sta']) {
      const reply = await post(h, PATHS.orders(STORE), order({ first_name }));
      expect(reply.body).toEqual({
        outcome: 'rejected',
        reason: 'invalid_field',
        field: 'first_name',
      });
    }
    const hyphens = '-'.repeat(36);
    const reply = await post(h, PATHS.signIn, {
      store_id: hyphens,
      sign_in_name: 'morgan',
      pin: PIN,
      device_id: DEVICE,
    });
    expect([reply.status, code(reply)]).toEqual([401, 'invalid_credentials']);
    const set = await post(h, PATHS.staffSetup, {
      store_id: hyphens,
      setup_code: '0000000000',
      pin: PIN,
      device_id: DEVICE,
    });
    expect(code(set)).toBe('setup_code_invalid');
    const s = await socket(h);
    s.hello({ stream: 'catalog', store: hyphens });
    expect(await s.next('unavailable')).toMatchObject({ stream: 'catalog' });
    expect(s.state.closed).toBeUndefined();
  });
});

describe('a PIN reset during a sign-in (ADR 0004, Sessions)', () => {
  it('also revokes the session being made', async () => {
    const manager = await setUpManager(h);
    const setPin = (pin: string) =>
      post(h, PATHS.staffPin, { sign_in_name: 'riley', pin }, manager);
    expect((await setPin('1357')).status).toBe(204);
    const waiting = async () =>
      (
        await h.db.execute(sql`select 1 from pg_stat_activity
          where datname = current_database() and wait_event_type = 'Lock'`)
      ).rows.length;
    const waitFor = async (check: () => Promise<boolean>) => {
      for (let i = 0; i < 300 && !(await check()); i++) await new Promise((r) => setTimeout(r, 10));
      expect(await check()).toBe(true);
    };
    // The session insert waits on a lock the test holds, so the reset arrives in between.
    await h.db.execute(sql`create or replace function test_wait() returns trigger language plpgsql
      as $$ begin perform pg_advisory_xact_lock(4242); return new; end $$`);
    await h.db.execute(sql`create trigger test_wait before insert on staff_sessions
      for each row execute function test_wait()`);
    try {
      let signedIn!: ReturnType<typeof signIn>;
      let reset!: ReturnType<typeof setPin>;
      let resetDone = false;
      await h.db.transaction(async (tx) => {
        await tx.execute(sql`select pg_advisory_xact_lock(4242)`);
        signedIn = signIn(h, 'riley', '1357');
        await waitFor(async () => (await waiting()) === 1);
        reset = setPin('2468').then((r) => {
          resetDone = true;
          return r;
        });
        await waitFor(async () => resetDone || (await waiting()) === 2);
      });
      expect((await reset).status).toBe(204);
      const reply = await signedIn;
      expect(reply.status).toBe(200);
      expect(await findSession(h.db, reply.body.staff_token, h.clock.now)).toBeUndefined();
    } finally {
      await h.db.execute(sql`drop trigger test_wait on staff_sessions`);
      await h.db.execute(sql`drop function test_wait`);
    }
  });
});

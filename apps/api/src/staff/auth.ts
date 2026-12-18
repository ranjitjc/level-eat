/** Sign-in, first-run setup, sessions and crew PINs (ADR 0004). */
import {
  PIN_PATTERN,
  type SessionResponse,
  type SetupRequest,
  type SignInRequest,
} from '@level-eat/shared';
import { and, eq, gt, isNull, lt, sql } from 'drizzle-orm';
import type { AppContext } from '../context.ts';
import type { Queryable } from '../db/client.ts';
import { staff, staffSessions, stores } from '../db/schema.ts';
import { ApiError } from '../errors.ts';
import { hasUnsafeText, UUID } from '../input.ts';
import { newToken, sha256 } from '../tokens.ts';
import { hashPin, normalizeSetupCode, verifyPin } from './pin.ts';

export const SESSION_MS = 12 * 60 * 60_000;
export const MAX_FAILED_ATTEMPTS = 5;

export interface Caller {
  ip: string;
  /** Records a failed try. Never given the typed name, the PIN or a code. */
  logFailure: (fields: { staff_id?: string; device_id: string; ip: string; why: string }) => void;
}

export interface StaffSession {
  sessionId: string;
  staffId: string;
  storeId: string;
  role: 'manager' | 'crew';
  expiresAt: Date;
}

type StaffRow = typeof staff.$inferSelect;

function takeTicket(ctx: AppContext, storeId: string, deviceId: string, ip: string) {
  const { device, ip: perIp, store } = ctx.config.rateLimits;
  const ticket = ctx.limiter.take([
    { key: `device:${deviceId}`, max: device },
    { key: `ip:${ip}`, max: perIp },
    { key: `store:${storeId}`, max: store },
  ]);
  if (!ticket.ok) {
    throw new ApiError('rate_limited', { retry_after_seconds: ticket.retryAfterSeconds });
  }
  return ticket;
}

async function createSession(
  ctx: AppContext,
  db: Queryable,
  account: StaffRow,
  deviceId: string,
): Promise<SessionResponse> {
  const token = newToken();
  const createdAt = ctx.now();
  const expiresAt = new Date(createdAt.getTime() + SESSION_MS);
  await db.insert(staffSessions).values({
    storeId: account.storeId,
    staffId: account.id,
    tokenHash: sha256(token),
    deviceId,
    createdAt,
    expiresAt,
  });
  return {
    staff_token: token,
    expires_at: expiresAt.toISOString(),
    display_name: account.name,
    sign_in_name: account.signInName,
    role: account.role,
  };
}

async function findAccount(db: Queryable, storeId: string, signInName: string) {
  if (hasUnsafeText(signInName)) return undefined;
  const [account] = await db
    .select()
    .from(staff)
    .where(
      and(
        eq(staff.storeId, storeId),
        sql`lower(${staff.signInName}) = lower(${signInName.trim()})`,
      ),
    );
  return account;
}

const storeExists = async (db: Queryable, storeId: string): Promise<boolean> =>
  UUID.test(storeId) &&
  (await db.select({ id: stores.id }).from(stores).where(eq(stores.id, storeId))).length > 0;

let dummyHash: Promise<string> | undefined;

export async function signIn(
  ctx: AppContext,
  request: SignInRequest,
  caller: Caller,
): Promise<SessionResponse> {
  const { sign_in_name, pin, device_id } = request;
  const store_id = request.store_id.toLowerCase();
  const ticket = takeTicket(ctx, store_id, device_id, caller.ip);
  if (!PIN_PATTERN.test(pin)) {
    ticket.refund();
    throw new ApiError('invalid_field', { field: 'pin' });
  }
  const failed = (why: string, staffId?: string) =>
    caller.logFailure({ staff_id: staffId, device_id, ip: caller.ip, why });

  const account = (await storeExists(ctx.db, store_id))
    ? await findAccount(ctx.db, store_id, sign_in_name)
    : undefined;
  if (!account) {
    // Spend the same work as for a real account.
    dummyHash ??= hashPin('0000', ctx.config.pinPepper);
    await verifyPin(pin, ctx.config.pinPepper, await dummyHash);
    failed('unknown_name');
    throw new ApiError('invalid_credentials');
  }
  if (!account.pinHash) {
    failed('no_pin', account.id);
    throw new ApiError('no_pin', { role: account.role });
  }
  // Counted before the check, so parallel guesses cannot get more than 5 checks.
  const [counted] = await ctx.db
    .update(staff)
    .set({ failedAttempts: sql`${staff.failedAttempts} + 1` })
    .where(and(eq(staff.id, account.id), lt(staff.failedAttempts, MAX_FAILED_ATTEMPTS)))
    .returning();
  if (!counted) {
    failed('locked', account.id);
    throw new ApiError('account_locked', { role: account.role });
  }
  if (!(await verifyPin(pin, ctx.config.pinPepper, account.pinHash))) {
    failed('wrong_pin', account.id);
    if (counted.failedAttempts >= MAX_FAILED_ATTEMPTS) {
      throw new ApiError('account_locked', { role: account.role });
    }
    throw new ApiError('invalid_credentials');
  }
  ticket.refund();
  // One transaction holding the staff row: a PIN reset waits for it, then revokes this session too.
  return ctx.db.transaction(async (tx) => {
    // Only while the PIN that was checked is still the PIN.
    const [reset] = await tx
      .update(staff)
      .set({ failedAttempts: 0 })
      .where(and(eq(staff.id, account.id), eq(staff.pinHash, account.pinHash!)))
      .returning();
    if (!reset) throw new ApiError('invalid_credentials');
    return createSession(ctx, tx, account, device_id);
  });
}

async function findManager(db: Queryable, storeId: string) {
  if (!(await storeExists(db, storeId))) return undefined;
  const [manager] = await db
    .select()
    .from(staff)
    .where(and(eq(staff.storeId, storeId), eq(staff.role, 'manager')));
  return manager;
}

export async function setupRequired(ctx: AppContext, storeId: string): Promise<boolean> {
  const manager = await findManager(ctx.db, storeId);
  if (!manager) throw new ApiError('not_found');
  return manager.pinHash === null;
}

export async function setUpStore(
  ctx: AppContext,
  request: SetupRequest,
  caller: Caller,
): Promise<SessionResponse> {
  const { setup_code, pin, device_id } = request;
  const store_id = request.store_id.toLowerCase();
  const ticket = takeTicket(ctx, store_id, device_id, caller.ip);
  const refuse = (error: ApiError, counts = false) => {
    if (counts) {
      caller.logFailure({ device_id, ip: caller.ip, why: error.body.error.code });
    } else {
      ticket.refund();
    }
    return error;
  };
  if (!PIN_PATTERN.test(pin)) throw refuse(new ApiError('invalid_field', { field: 'pin' }));
  const manager = await findManager(ctx.db, store_id);
  if (!manager) throw refuse(new ApiError('setup_code_invalid'), true);
  if (manager.pinHash) throw refuse(new ApiError('setup_done'));
  const codeHash = sha256(normalizeSetupCode(setup_code));
  if (codeHash !== manager.setupCodeHash) throw refuse(new ApiError('setup_code_invalid'), true);
  if (manager.setupCodeExpiresAt! <= ctx.now()) {
    throw refuse(new ApiError('setup_code_expired'), true);
  }
  const pinHash = await hashPin(pin, ctx.config.pinPepper);
  const session = await ctx.db.transaction(async (tx) => {
    // One conditional update: of two requests with the right code, one changes the row.
    const [updated] = await tx
      .update(staff)
      .set({ pinHash, failedAttempts: 0, setupCodeHash: null, setupCodeExpiresAt: null })
      .where(
        and(
          eq(staff.id, manager.id),
          isNull(staff.pinHash),
          eq(staff.setupCodeHash, codeHash),
          gt(staff.setupCodeExpiresAt, ctx.now()),
        ),
      )
      .returning();
    return updated ? createSession(ctx, tx, updated, device_id) : null;
  });
  if (!session) throw refuse(new ApiError('setup_done'));
  ticket.refund();
  return session;
}

/** The one guard behind every staff request and subscription (NFR-SEC-03, 04). */
export async function findSession(
  db: Queryable,
  token: string,
  now: Date,
): Promise<StaffSession | undefined> {
  const [row] = await db
    .select({
      sessionId: staffSessions.id,
      staffId: staff.id,
      storeId: staff.storeId,
      role: staff.role,
      expiresAt: staffSessions.expiresAt,
    })
    .from(staffSessions)
    .innerJoin(
      staff,
      and(eq(staff.id, staffSessions.staffId), eq(staff.storeId, staffSessions.storeId)),
    )
    .where(
      and(
        eq(staffSessions.tokenHash, sha256(token)),
        isNull(staffSessions.revokedAt),
        gt(staffSessions.expiresAt, now),
      ),
    );
  return row;
}

export async function revokeSessions(db: Queryable, staffId: string, now: Date): Promise<void> {
  await db
    .update(staffSessions)
    .set({ revokedAt: now })
    .where(and(eq(staffSessions.staffId, staffId), isNull(staffSessions.revokedAt)));
}

export async function signOut(ctx: AppContext, session: StaffSession): Promise<void> {
  await ctx.db
    .update(staffSessions)
    .set({ revokedAt: ctx.now() })
    .where(eq(staffSessions.id, session.sessionId));
}

/** A manager sets a crew account's PIN, which also unlocks it (FR-AUTH-08, 09; NFR-SEC-05). */
export async function setCrewPin(
  ctx: AppContext,
  session: StaffSession,
  signInName: string,
  pin: string,
): Promise<void> {
  if (session.role !== 'manager') throw new ApiError('forbidden');
  if (!PIN_PATTERN.test(pin)) throw new ApiError('invalid_field', { field: 'pin' });
  const account = await findAccount(ctx.db, session.storeId, signInName);
  if (!account || account.role !== 'crew') throw new ApiError('not_found');
  const pinHash = await hashPin(pin, ctx.config.pinPepper);
  await ctx.db.transaction(async (tx) => {
    await tx.update(staff).set({ pinHash, failedAttempts: 0 }).where(eq(staff.id, account.id));
    await revokeSessions(tx, account.id, ctx.now());
  });
}

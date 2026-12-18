/** The documented server commands (ADR 0004; FR-AUTH-10, FR-STORE-06). No HTTP endpoint. */
import { and, eq } from 'drizzle-orm';
import type { Database } from './db/client.ts';
import * as t from './db/schema.ts';
import { isTime, loadHours } from './hours.ts';
import { revokeSessions } from './staff/auth.ts';
import { newSetupCode } from './staff/pin.ts';
import { sha256 } from './tokens.ts';

export const SETUP_CODE_MS = 24 * 60 * 60_000;

/** A message for the operator. */
export class CommandError extends Error {}

async function manager(db: Database, storeId: string) {
  const [row] = await db
    .select()
    .from(t.staff)
    .where(and(eq(t.staff.storeId, storeId), eq(t.staff.role, 'manager')));
  if (!row) throw new CommandError('No manager account for this store. Load the seed data first.');
  return row;
}

async function issueCode(db: Database, storeId: string, now: Date, reset: boolean) {
  const account = await manager(db, storeId);
  if (!reset && account.pinHash) {
    throw new CommandError('The manager already has a PIN. Use reset-manager to replace it.');
  }
  const code = newSetupCode();
  await db.transaction(async (tx) => {
    await tx
      .update(t.staff)
      .set({
        ...(reset ? { pinHash: null } : {}),
        failedAttempts: 0,
        setupCodeHash: sha256(code),
        setupCodeExpiresAt: new Date(now.getTime() + SETUP_CODE_MS),
      })
      .where(eq(t.staff.id, account.id));
    if (reset) await revokeSessions(tx, account.id, now);
  });
  return code;
}

export const createSetupCode = (db: Database, storeId: string, now = new Date()) =>
  issueCode(db, storeId, now, false);

/** Clears the manager's PIN, unlocks, ends their sessions and issues a new code. */
export const resetManager = (db: Database, storeId: string, now = new Date()) =>
  issueCode(db, storeId, now, true);

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
export const HOURS_USAGE = [
  'show',
  'set <sun|mon|tue|wed|thu|fri|sat> <HH:MM> <HH:MM>',
  'close <day>',
  'holiday <YYYY-MM-DD> closed',
  'holiday <YYYY-MM-DD> <HH:MM> <HH:MM>',
  'holiday-remove <YYYY-MM-DD>',
].join('\n  ');

function times(opens?: string, closes?: string) {
  if (!opens || !closes || !isTime(opens) || !isTime(closes) || closes <= opens) {
    throw new CommandError('Give two times as HH:MM, closing after opening, 23:59 at latest.');
  }
  return { opens, closes };
}

function dayNumber(name?: string): number {
  const day = DAYS.indexOf(name?.toLowerCase() ?? '');
  if (day < 0) throw new CommandError(`Give a day: ${DAYS.join(', ')}.`);
  return day;
}

function isoDate(value?: string): string {
  const ok = /^\d{4}-\d\d-\d\d$/.test(value ?? '') && !Number.isNaN(Date.parse(value!));
  if (!ok || new Date(value!).toISOString().slice(0, 10) !== value) {
    throw new CommandError('Give a real date as YYYY-MM-DD.');
  }
  return value!;
}

/** Changes apply to the next order; no restart is needed. */
export async function storeHoursCommand(
  db: Database,
  storeId: string,
  args: string[],
): Promise<string> {
  const [action, a, b, c] = args;
  const { storeHours, storeHolidays } = t;
  if (action === 'set') {
    const day = { storeId, dayOfWeek: dayNumber(a), ...times(b, c) };
    await db
      .insert(storeHours)
      .values(day)
      .onConflictDoUpdate({ target: [storeHours.storeId, storeHours.dayOfWeek], set: day });
  } else if (action === 'close') {
    await db
      .delete(storeHours)
      .where(and(eq(storeHours.storeId, storeId), eq(storeHours.dayOfWeek, dayNumber(a))));
  } else if (action === 'holiday') {
    const row = {
      storeId,
      date: isoDate(a),
      ...(b === 'closed'
        ? { closed: true, opens: null, closes: null }
        : { closed: false, ...times(b, c) }),
    };
    await db
      .insert(storeHolidays)
      .values(row)
      .onConflictDoUpdate({ target: [storeHolidays.storeId, storeHolidays.date], set: row });
  } else if (action === 'holiday-remove') {
    await db
      .delete(storeHolidays)
      .where(and(eq(storeHolidays.storeId, storeId), eq(storeHolidays.date, isoDate(a))));
  } else if (action !== 'show') {
    throw new CommandError(`Usage: store:hours\n  ${HOURS_USAGE}`);
  }
  const hours = await loadHours(db, storeId);
  const week = DAYS.map((name, day) => {
    const row = hours.week.find((d) => d.dayOfWeek === day);
    return `${name}  ${row ? `${row.opens} to ${row.closes}` : 'closed'}`;
  });
  const holidays = hours.holidays
    .sort((x, y) => x.date.localeCompare(y.date))
    .map((h) => `${h.date}  ${h.closed ? 'closed' : `${h.opens} to ${h.closes}`}`);
  return [...week, ...holidays].join('\n');
}

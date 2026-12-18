/** Store hours in the store's time zone, by the server's clock (FR-STORE-01 to 04, 07). */
import { zonedParts } from '@level-eat/shared';
import { eq } from 'drizzle-orm';
import type { Queryable } from './db/client.ts';
import { storeHolidays, storeHours } from './db/schema.ts';

export const LAST_ORDER_MINUTES = 15;

export interface DayHours {
  opens: string;
  closes: string;
}
export interface Hours {
  week: (DayHours & { dayOfWeek: number })[];
  holidays: { date: string; closed: boolean; opens: string | null; closes: string | null }[];
}

export const isTime = (value: string): boolean => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

const seconds = (time: string): number =>
  Number(time.slice(0, 2)) * 3600 + Number(time.slice(3, 5)) * 60;

function hoursFor(hours: Hours, date: string, weekday: number): DayHours | null {
  const holiday = hours.holidays.find((h) => h.date === date);
  if (holiday) {
    return holiday.closed ? null : { opens: holiday.opens!, closes: holiday.closes! };
  }
  return hours.week.find((d) => d.dayOfWeek === weekday) ?? null;
}

/** From opening up to, but not including, 15 minutes before closing. */
export function isAccepting(hours: Hours, now: Date, timeZone: string): boolean {
  const at = zonedParts(now, timeZone);
  const day = hoursFor(hours, at.date, at.weekday);
  if (!day) return false;
  const lastOrder = seconds(day.closes) - LAST_ORDER_MINUTES * 60;
  return at.secondsOfDay >= seconds(day.opens) && at.secondsOfDay < lastOrder;
}

/** The instant a wall-clock time happens in the zone. */
function instant(date: string, time: string, timeZone: string): Date {
  const wanted = Date.parse(`${date}T${time}:00Z`);
  let guess = wanted;
  for (let i = 0; i < 2; i++) {
    const got = zonedParts(new Date(guess), timeZone);
    const shown = Date.parse(`${got.date}T00:00:00Z`) + got.secondsOfDay * 1000;
    guess += wanted - shown;
  }
  return new Date(guess);
}

export function nextOpening(hours: Hours, now: Date, timeZone: string): Date | null {
  const today = Date.parse(`${zonedParts(now, timeZone).date}T00:00:00Z`);
  for (let ahead = 0; ahead <= 366; ahead++) {
    const day = new Date(today + ahead * 86_400_000);
    const date = day.toISOString().slice(0, 10);
    const open = hoursFor(hours, date, day.getUTCDay());
    if (!open || seconds(open.closes) - seconds(open.opens) <= LAST_ORDER_MINUTES * 60) continue;
    const opening = instant(date, open.opens, timeZone);
    if (opening > now) return opening;
  }
  return null;
}

export async function loadHours(db: Queryable, storeId: string): Promise<Hours> {
  const week = await db.select().from(storeHours).where(eq(storeHours.storeId, storeId));
  const holidays = await db.select().from(storeHolidays).where(eq(storeHolidays.storeId, storeId));
  return { week, holidays };
}

/** Calendar and clock in the store's time zone, with Intl only (ADR 0006). */
export const STORE_TIME_ZONE = 'America/New_York';

export interface ZonedParts {
  /** YYYY-MM-DD */
  date: string;
  /** YYYY-MM */
  month: string;
  /** 0 is Sunday. */
  weekday: number;
  secondsOfDay: number;
}

const formatters = new Map<string, Intl.DateTimeFormat>();

export function zonedParts(at: Date, timeZone = STORE_TIME_ZONE): ZonedParts {
  let format = formatters.get(timeZone);
  if (!format) {
    format = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    formatters.set(timeZone, format);
  }
  const p = Object.fromEntries(format.formatToParts(at).map((x) => [x.type, x.value]));
  const date = `${p['year']}-${p['month']}-${p['day']}`;
  return {
    date,
    month: `${p['year']}-${p['month']}`,
    weekday: new Date(`${date}T00:00:00Z`).getUTCDay(),
    secondsOfDay: Number(p['hour']) * 3600 + Number(p['minute']) * 60 + Number(p['second']),
  };
}

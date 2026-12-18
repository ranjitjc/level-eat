/** New York time, like 2:14 PM. */
export const placedTime = (iso: string): string =>
  new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/New_York',
  })
    .format(new Date(iso))
    .replace(/\u202f/g, ' ');

/** (212) 555-0147; after pickup or cancellation only the last 4 digits arrive (R-MASK). */
export const phoneText = (digits: string): string =>
  digits.length === 10
    ? `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
    : digits;

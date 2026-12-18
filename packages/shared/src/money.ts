/** R-MONEY, R-TAX: integer cents, one tax calculation on the subtotal (ADR 0006). */
export const CURRENCY = 'USD';
export const TAX_RATE_PER_100000 = 8875;

export function computeTax(subtotalCents: number, ratePer100000 = TAX_RATE_PER_100000): number {
  return Math.floor((subtotalCents * ratePer100000 + 50_000) / 100_000);
}

export function totals(lines: { unit_price_cents: number; quantity: number }[]) {
  const subtotal_cents = lines.reduce((sum, l) => sum + l.unit_price_cents * l.quantity, 0);
  const tax_cents = computeTax(subtotal_cents);
  return { subtotal_cents, tax_cents, total_cents: subtotal_cents + tax_cents };
}

/** `$12.00` */
export function formatCents(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  return `${sign}$${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}

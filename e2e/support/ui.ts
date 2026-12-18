/** Small helpers shared by the phone and tablet drivers. */
import type { Locator, Page } from '@playwright/test';

export const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** A control by accessible name; the designs use links for some and buttons for others. */
export const control = (scope: Page | Locator, name: string | RegExp): Locator =>
  scope
    .getByRole('button', { name, exact: true })
    .or(scope.getByRole('link', { name, exact: true }))
    .or(scope.getByRole('tab', { name, exact: true }));

export const cents = (text: string): number => {
  const m = text.match(/\$(\d+)\.(\d\d)/);
  if (!m) throw new Error(`No dollar amount in "${text}".`);
  return Number(m[1]) * 100 + Number(m[2]);
};

export const dollars = (value: number): string => `$${(value / 100).toFixed(2)}`;

/** R-TAX: 8.875% of the subtotal, once, rounded half up. */
export const tax = (subtotal: number): number => Math.floor((subtotal * 8875 + 50_000) / 100_000);

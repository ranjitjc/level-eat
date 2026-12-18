/** Small helpers shared by the phone and tablet drivers. */
import type { Locator, Page } from '@playwright/test';

export const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Text on the screen itself. Each app also writes announced strings to one visually hidden live
 * region (design system, patterns/states-and-messages.md), which Playwright counts as visible, so
 * it is left out here: it must not satisfy, or double, a check of what the user sees.
 */
export const shown = (scope: Page | Locator, text: string | RegExp): Locator =>
  scope
    .getByText(text)
    .and(
      scope.locator(
        ':not([role="status"][aria-live="polite"], [role="status"][aria-live="polite"] *)',
      ),
    );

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

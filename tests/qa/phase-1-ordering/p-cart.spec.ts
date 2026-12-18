// Source: docs/ux/phase-1-ordering/flow/04-phone-states.md "P-CART" (report 19 added two rows);
// docs/design-system/patterns/lists-and-orders.md "Cart" (quiet "Change" and "Remove"); components/button.md "quiet"
import { test, expect } from '@playwright/test';
import { designUrl } from '../lib/checks';
import { definePageChecks, FEATURE } from './shared';

const invalid = "We couldn't place your order because something in it doesn't match our menu. You haven't been charged. Remove your items and add them again.";

definePageChecks({
  screen: 'p-cart',
  kind: 'phone',
  frames: {
    filled: ['Your order', 'Subtotal', 'Sales tax (8.875%)', 'Total', 'Go to payment', 'Change', 'Remove', 'Back to menu'],
    max: ['10 is the most you can order of one item.'],
    flagged: ['Sold out: Roast chicken. Change or remove this item.', 'Rosemary fries is sold out. Remove it to continue.', 'Fix the sold-out items to continue.'],
    rejected: ["Something sold out before we got your order: Roast chicken. You haven't been charged."],
    invalid: [invalid, 'Remove', 'Go to payment'],
    'line-gone': [invalid, "That item isn't on the menu.", 'Remove', 'Go to payment'],
    empty: ['Your order is empty.', 'Browse the menu'],
    restoring: ['Loading your order'],
    error: ["We couldn't load the menu.", 'Try again'],
  },
  anywhere: {
    "Order doesn't match the menu (p.cart.invalid)": invalid,
    'Line no longer on the menu (p.item.gone)': "That item isn't on the menu.",
  },
});

test.describe('p-cart line buttons (design)', () => {
  test('"Change" and "Remove" on a line are quiet', async ({ page }) => {
    await page.goto(designUrl(FEATURE, 'p-cart'));
    const loud = await page.locator('.frames figure[id] .rs-list__actions > button').evaluateAll((bs) =>
      bs
        .filter((b) => !b.classList.contains('rs-btn--quiet'))
        .map((b) => `#${b.closest('figure')!.id} ${b.getAttribute('aria-label')}`),
    );
    expect.soft(loud, 'line buttons that are not quiet').toEqual([]);
  });
});

// Source: docs/ux/phase-1-ordering/flow/04-phone-states.md intro and "P-ITEM" (back labels, lower-case {group},
// one price only, "Check your order" when an attempt is unresolved); 06-phone-copy.md
import { test, expect } from '@playwright/test';
import { designUrl } from '../lib/checks';
import { definePageChecks, FEATURE } from './shared';

definePageChecks({
  screen: 'p-item',
  kind: 'phone',
  frames: {
    loading: ['Loading the menu', 'Back to menu'],
    default: ['Choose 1', 'Optional, up to 2', 'Choose 1 to 3', 'Add to order · $9.00', 'Back to menu'],
    chosen: ["You've chosen 3. Remove one to choose another.", 'Sold out'],
    missing: ['Choose a bread.', 'Choose at least 1 from toppings.'],
    removed: ['Roast chicken just sold out, so we took it off.'],
    edit: ['Save changes · $12.00', 'Back to your order'],
    limit: ['10 is the most you can order of one item.'],
    success: ['Build your own sandwich added to your order.'],
    whole: ['Rosemary fries is sold out.', 'Back to menu'],
    nobread: ["We're out of bread for this one, so it can't be ordered right now."],
    unsure: ["Your last order isn't confirmed yet. Check it before you order again.", 'Check your order'],
    placing: ['Placing your order'],
    gone: ["That item isn't on the menu."],
  },
});

test.describe('p-item price (design)', () => {
  test('the only item price is the one on the add or save button', async ({ page }) => {
    await page.goto(designUrl(FEATURE, 'p-item'));
    // Option surcharges ("+$3.00") are not item prices.
    const extra = await page.locator('.frames figure[id]').evaluateAll((figs) =>
      figs.flatMap((f) => {
        const root = f.querySelector<HTMLElement>(':scope > .ph')!.cloneNode(true) as HTMLElement;
        root.querySelectorAll('.bar button, .le-choice .num').forEach((e) => e.remove());
        return (root.textContent!.match(/\$\d+\.\d\d/g) ?? []).map((p) => `#${f.id} ${p}`);
      }),
    );
    expect.soft(extra, 'item prices outside the action button').toEqual([]);
  });
});

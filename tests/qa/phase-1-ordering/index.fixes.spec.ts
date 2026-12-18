// Verifies the 18 Dec design minor fixes (docs/reviews/design/23-ui-minor-fixes.md) that no other spec covers.
// Source: docs/design-system/components/dialog.md "Accessibility" (maximum height uses --space-4);
// typed-name sign-in is decided, so no "pending" or "A / B" labels remain on the sign-in designs.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { designUrl, repoRoot } from '../lib/checks';

test.describe('design minor fixes (design)', () => {
  test('dialog maximum height and preview scrim use --space-4', async () => {
    const css = readFileSync(join(repoRoot, 'docs', 'ui', 'phase-1-ordering', 'preview.css'), 'utf8');
    const rules = css.split('}').filter((r) => /\.le-dialog|\.le-scrim|\.scrim/.test(r));
    console.log(`DIALOGCSS ${rules.join('}\n')}`);
    expect.soft(rules.length, 'dialog rules found').toBeGreaterThan(0);
    // Only the height limit and the scrim padding are in scope; the dialog's inner padding is --space-5 by design.
    const dialog = rules.find((r) => r.includes('.le-dialog{')) ?? '';
    const scrim = rules.find((r) => r.includes('.scrim{')) ?? '';
    expect.soft(dialog.match(/max-height:[^;}]+/)?.[0] ?? '', 'dialog max-height').toContain('var(--space-4)');
    expect.soft(scrim.match(/padding:[^;}]+/)?.[0] ?? '', 'preview scrim padding').toContain('var(--space-4)');
  });

  for (const screen of ['t-signin', 't-setup', 'index']) {
    test(`${screen}: no pending or A / B labels`, async ({ page }) => {
      await page.goto(designUrl('phase-1-ordering', screen));
      const text = await page.locator('body').innerText();
      expect.soft(text.match(/pending|variant [AB]\b|\bA \/ B\b/gi) ?? [], 'leftover labels').toEqual([]);
    });
  }
});

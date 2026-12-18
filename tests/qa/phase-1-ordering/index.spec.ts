// Source: NFR-PRIV-04 (no third-party requests), FR-APP-04 and FR-APP-05 (theme follows device, matching
// wordmark), docs/design-system/foundations/color.md (contrast table, checked here with a tool).
import { test, expect } from '@playwright/test';
import { designUrl } from '../lib/checks';
import { FEATURE } from './shared';

const PAGES = ['index', 'p-menu', 'p-item', 'p-cart', 'p-pay', 'p-unsure', 'p-order', 't-setup', 't-signin', 't-queue', 't-pickup', 't-cancel', 't-soldout'];

test.describe('all pages (design)', () => {
  for (const scheme of ['light', 'dark'] as const) {
    for (const size of [{ width: 375, height: 812 }, { width: 1024, height: 768 }]) {
      test(`requests, theme and preview width, ${scheme} ${size.width}`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme });
        await page.setViewportSize(size);
        const bad: string[] = [];
        const local = new Set<string>();
        page.on('request', (r) => (/^(file|data):/.test(r.url()) ? local.add(r.url().replace(/^data:.*/, 'data:').replace(/.*\/docs\//, 'docs/').replace(/[?#].*/, '')) : bad.push(r.url())));
        page.on('requestfailed', (r) => bad.push('failed: ' + r.url()));
        page.on('pageerror', (e) => bad.push('script error: ' + e.message));
        const wide: string[] = [];
        for (const name of PAGES) {
          await page.goto(designUrl(FEATURE, name), { waitUntil: 'networkidle' });
          await expect.soft(page.locator('html'), `${name} follows the device`).toHaveAttribute('data-theme', scheme);
          const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
          if (over > 0) wide.push(`${name} +${over}px`);
        }
        console.log(`PREVIEW ${scheme} ${size.width}: sideways scroll ${wide.join(', ') || 'none'}; requests ${[...local].join(' ')}`);
        expect.soft(bad, 'requests that are not local files, or failed').toEqual([]);
      });
    }
  }

  test('every index link leads to a page and state that exist', async ({ page }) => {
    await page.goto(designUrl(FEATURE, 'index'));
    const links = await page.locator('main a').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
    const missing: string[] = [];
    for (const href of links) {
      const [file, hash] = href.split('#');
      await page.goto(designUrl(FEATURE, file.replace('.html', '')));
      if (hash && !(await page.locator(`[id="${hash}"]`).count())) missing.push(href);
    }
    expect.soft(missing).toEqual([]);
    for (const name of PAGES) expect.soft(name === 'index' || links.some((l) => l.startsWith(name + '.html')), `${name} is linked`).toBe(true);
  });

  test('design-system contrast table, computed from tokens.css', async ({ page }) => {
    await page.goto(designUrl(FEATURE, 'index'));
    const rows = await page.evaluate(() => {
      const lum = (hex: string) => {
        const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      // [foreground, background, Oat claim, Espresso claim, minimum]
      const pairs: [string, string, number, number, number][] = [];
      const row = (fg: string, bgs: string[], oat: number[], esp: number[], min: number) => bgs.forEach((bg, i) => pairs.push([fg, bg, oat[i], esp[i], min]));
      const all = ['surface', 'surface-raised', 'surface-sunken', 'selected'];
      row('ink', all, [14.4, 15.9, 12.9, 12.6], [15.1, 13.9, 15.9, 11.3], 4.5);
      row('ink-muted', all, [6.3, 6.9, 5.6, 5.5], [7.8, 7.1, 8.2, 5.8], 4.5);
      row('gold-ink', ['surface', 'surface-raised', 'gold-soft'], [5.5, 6.1, 5.0], [9.6, 8.8, 7.1], 4.5);
      for (const [c, o, e] of [['success', [5.3, 5.8, 4.9], [9.3, 8.5, 7.0]], ['warning', [5.7, 6.3, 5.2], [9.0, 8.2, 6.9]], ['danger', [5.7, 6.3, 5.0], [8.1, 7.4, 6.9]], ['info', [6.0, 6.6, 5.5], [8.8, 8.1, 7.4]]] as [string, number[], number[]][])
        row(c, ['surface', 'surface-raised', `${c}-soft`], o, e, 4.5);
      row('on-roast', ['roast', 'roast-hover'], [9.0, 11.4], [5.7, 7.3], 4.5);
      row('gold', ['roast', 'roast-hover'], [3.6, 4.6], [3.2, 4.1], 3);
      row('ink', ['gold-soft'], [13.0], [11.3], 4.5);
      row('line-strong', ['surface', 'surface-raised', 'selected'], [3.9, 4.3, 3.4], [4.1, 3.7, 3.0], 3);
      row('focus', all, [5.2, 5.7, 4.6, 4.5], [9.6, 8.8, 10.1, 7.2], 3);
      row('gold-ink', ['selected'], [4.8], [7.2], 3);
      row('roast', ['surface-raised'], [0], [2.75], 0);
      const out: string[] = [];
      const bad: string[] = [];
      for (const theme of ['light', 'dark']) {
        document.documentElement.setAttribute('data-theme', theme);
        const s = getComputedStyle(document.documentElement);
        for (const [fg, bg, oat, esp, min] of pairs) {
          const [a, b] = [fg, bg].map((t) => lum(s.getPropertyValue('--' + t).trim()));
          const got = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
          const claim = theme === 'light' ? oat : esp;
          if (claim && Math.abs(got - claim) > 0.1) out.push(`${theme} ${fg} on ${bg}: claimed ${claim}, is ${got.toFixed(2)}`);
          if (got < min) bad.push(`${theme} ${fg} on ${bg}: ${got.toFixed(2)} < ${min}`);
        }
      }
      return { out, bad, n: pairs.length * 2 };
    });
    console.log(`TOKENS checked ${rows.n}: claim differences: ${rows.out.join(' | ') || 'none'}; below minimum: ${rows.bad.join(' | ') || 'none'}`);
    expect.soft(rows.bad, 'token pairs below minimum').toEqual([]);
    expect.soft(rows.out, 'contrast table differs from computed by more than 0.1').toEqual([]);
  });
});

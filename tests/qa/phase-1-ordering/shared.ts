// Shared runner for the Phase 1 design checks. Each <screen>.spec.ts passes its copy expectations.
// Checks against: docs/ux/phase-1-ordering/ (flow/04 to 07, contract/), docs/design-system/,
// NFR-A11Y-01, NFR-A11Y-03, NFR-PLAT-01, NFR-PLAT-02, NFR-PRIV-04 and WCAG 2.2 AA.
import { test, expect, type Page, type TestInfo } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { designUrl, repoRoot, findSmallTargets, expectNoAxeViolations } from '../lib/checks';

export const FEATURE = 'phase-1-ordering';
type Theme = 'light' | 'dark';
const THEMES: Theme[] = ['light', 'dark'];
type Size = { width: number; height: number };

/** Text every frame (by figure id) must contain, plus text that must be in some product frame. */
export type Spec = {
  screen: string;
  kind: 'phone' | 'tablet';
  frames: Record<string, string[]>;
  anywhere?: Record<string, string>; // state or control named in the UX docs -> its text
};

const url = (screen: string, theme: Theme) => `${designUrl(FEATURE, screen)}?theme=${theme}`;

async function stash(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const w = window as any;
    w.__frames = {};
    for (const f of document.querySelectorAll<HTMLElement>('.frames figure[id]')) {
      const el = f.querySelector(':scope > .ph, :scope > .tb');
      if (el) w.__frames[f.id] = el;
    }
    return Object.keys(w.__frames);
  });
}

/** Shows one state frame alone, filling the viewport, as the product page would. */
async function isolate(page: Page, id: string, theme: Theme) {
  await page.evaluate(
    ({ id, theme }) => {
      const el = (window as any).__frames[id].cloneNode(true) as HTMLElement;
      el.setAttribute('data-theme', theme);
      if (id !== 'portrait') {
        Object.assign(el.style, { width: '100%', maxWidth: 'none', minWidth: '0', minHeight: '100vh', border: '0', borderRadius: '0' });
      }
      document.body.replaceChildren(el);
    },
    { id, theme },
  );
}

export async function measure(page: Page) {
  return page.evaluate(() => {
    const desc = (el: Element) => {
      const cls = el.classList.length ? '.' + [...el.classList].join('.') : '';
      return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${cls} "${(el.textContent ?? '').trim().slice(0, 40)}"`;
    };
    const vw = document.documentElement.clientWidth;
    const all = [...document.body.querySelectorAll<HTMLElement>('*')].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && !el.closest('.vh, .le-vh') && getComputedStyle(el).visibility !== 'hidden';
    });
    const overflow: string[] = [];
    if (document.documentElement.scrollWidth - vw > 0) overflow.push(`page scrolls sideways by ${document.documentElement.scrollWidth - vw}px`);
    for (const el of all) {
      const r = el.getBoundingClientRect();
      if (r.right > vw + 0.5 || r.left < -0.5) overflow.push(`outside viewport: ${desc(el)} right=${Math.round(r.right)}`);
      else if (!['INPUT', 'I'].includes(el.tagName) && el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline')
        overflow.push(`content wider than box: ${desc(el)} ${el.scrollWidth}>${el.clientWidth}`);
    }
    const wrapped: string[] = [];
    for (const el of document.querySelectorAll('.rs-btn, .tab, .rs-badge, .wm ~ nav ~ span, .rs-list__trailing')) {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let n: Node | null;
      while ((n = walker.nextNode())) {
        if (!n.textContent?.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        const tops = new Set([...range.getClientRects()].map((r) => Math.round(r.top / 4)));
        if (tops.size > 1) wrapped.push(`wraps to ${tops.size} lines: ${desc(el)}`);
      }
    }
    const tight: string[] = [];
    const controls = [...document.querySelectorAll('a[href], button, input, label')].filter(
      (e) => e.getBoundingClientRect().width > 0 && !(e.tagName === 'INPUT' && e.closest('label')),
    );
    for (let i = 0; i < controls.length; i++) {
      for (let j = i + 1; j < controls.length; j++) {
        const a = controls[i], b = controls[j];
        if (a.contains(b) || b.contains(a) || a.closest('.rs-list__row[href]') || (a as HTMLInputElement).labels?.[0] === b || (b as HTMLLabelElement).control === a) continue;
        if (a.matches('a.rs-list__row') && b.matches('a.rs-list__row')) continue;
        if (a.matches('label') !== b.matches('label') && (a.matches('input') || b.matches('input'))) continue;
        const x = a.getBoundingClientRect(), y = b.getBoundingClientRect();
        const dx = Math.max(y.left - x.right, x.left - y.right);
        const dy = Math.max(y.top - x.bottom, x.top - y.bottom);
        const gap = Math.max(dx, dy);
        if (gap < 7.5) tight.push(`${Math.round(gap)}px between ${desc(a)} and ${desc(b)}`);
      }
    }

    type C = [number, number, number, number];
    const parse = (s: string): C => {
      const m = s.match(/[\d.]+/g)!.map(Number);
      return s.startsWith('color(') ? [m[0] * 255, m[1] * 255, m[2] * 255, m[3] ?? 1] : [m[0], m[1], m[2], m[3] ?? 1];
    };
    const over = (top: C, bot: C): C => [0, 1, 2].map((i) => top[i] * top[3] + bot[i] * (1 - top[3])).concat(1) as C;
    const bgOf = (el: Element | null): C => {
      const layers: C[] = [];
      for (let n = el; n; n = n.parentElement) {
        const c = parse(getComputedStyle(n).backgroundColor);
        if (c[3] > 0) layers.push(c);
        if (c[3] >= 1) break;
      }
      return layers.reverse().reduce<C>((acc, c) => over(c, acc), [255, 255, 255, 1]);
    };
    const lum = (c: C) => {
      const [r, g, b] = c.slice(0, 3).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const ratio = (a: C, b: C) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
    const hex = (c: C) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
    const contrast: { kind: string; ratio: number; need: number; pair: string; what: string }[] = [];
    const add = (kind: string, fg: C, bg: C, need: number, what: string) =>
      contrast.push({ kind, ratio: Math.round(ratio(over(fg, bg), bg) * 100) / 100, need, pair: `${hex(over(fg, bg))} on ${hex(bg)}`, what });
    for (const el of all) {
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim());
      const isField = el instanceof HTMLInputElement && el.type !== 'radio' && el.type !== 'checkbox' && el.value;
      if (!own && !isField) continue;
      const s = getComputedStyle(el);
      const size = parseFloat(s.fontSize);
      const large = size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700);
      const disabled = !!el.closest('[aria-disabled="true"], [disabled]');
      add(disabled ? 'disabled text (exempt)' : 'text', parse(s.color), bgOf(el), disabled ? 0 : large ? 3 : 4.5, desc(el));
    }
    for (const el of document.querySelectorAll('.rs-input, .rs-btn:not(.rs-btn--primary):not(.rs-btn--quiet):not([aria-disabled="true"])')) {
      add('control edge', parse(getComputedStyle(el).borderTopColor), bgOf(el.parentElement), 3, desc(el));
    }
    for (const el of document.querySelectorAll('.rs-alert > i')) add('icon', parse(getComputedStyle(el).backgroundColor), bgOf(el.parentElement), 3, desc(el.parentElement!));
    for (const el of document.querySelectorAll('.le-steps li')) add('step marker', parse(getComputedStyle(el, '::before').borderTopColor), bgOf(el), 3, desc(el));
    for (const el of document.querySelectorAll('.le-pinpad .dots i')) add('pin dot', parse(getComputedStyle(el).borderTopColor), bgOf(el.parentElement), 3, desc(el));
    for (const el of document.querySelectorAll('.tab[aria-current]')) add('tab underline', parse(getComputedStyle(el).borderBottomColor), bgOf(el), 3, desc(el));
    // Class names of the built apps (packages/design-system/src/styles.css), where they differ from the designs.
    for (const el of document.querySelectorAll('.rs-alert > .le-icon')) add('icon', parse(getComputedStyle(el).color), bgOf(el.parentElement), 3, desc(el.parentElement!));
    for (const el of document.querySelectorAll('.le-pinfield__dots i')) add('pin dot', parse(getComputedStyle(el).borderTopColor), bgOf(el.parentElement), 3, desc(el));
    for (const el of document.querySelectorAll('.le-tab[aria-current]')) add('tab underline', parse(getComputedStyle(el).borderBottomColor), bgOf(el), 3, desc(el));

    const headings = [...document.querySelectorAll('h1,h2,h3,h4')].filter((h) => !h.closest('[inert]')).map((h) => Number(h.tagName[1]));
    const dialog = document.querySelector('.le-dialog');
    const tall = dialog && dialog.getBoundingClientRect().height > window.innerHeight - 16 ? [`dialog ${Math.round(dialog.getBoundingClientRect().height)}px tall in ${window.innerHeight}px viewport`] : [];
    return { overflow, wrapped, tight, contrast, headings, tall, height: document.documentElement.scrollHeight };
  });
}

/** One image of every frame side by side, for the visual pass. */
async function sheet(page: Page, shots: { id: string; data: string }[], width: number, path: string) {
  const p = await page.context().newPage();
  await p.setViewportSize({ width: 1800, height: 600 });
  await p.setContent(
    `<body style="margin:0;background:#777;display:flex;flex-wrap:wrap;gap:12px;padding:12px;align-items:flex-start;font:14px sans-serif">` +
      shots.map((s) => `<figure style="margin:0;width:${width}px"><figcaption style="color:#fff">${s.id}</figcaption><img style="width:100%" src="data:image/jpeg;base64,${s.data}"></figure>`).join('') +
      '</body>',
  );
  await p.screenshot({ path, fullPage: true, type: 'jpeg', quality: 55 });
  await p.close();
}

async function frameRun(page: Page, spec: Spec, theme: Theme, size: Size, testInfo: TestInfo, opts: { shots?: boolean; zoom?: boolean }) {
  await page.setViewportSize(size);
  await page.goto(url(spec.screen, theme));
  const ids = (await stash(page)).filter((id) => id !== 'wide');
  const found: Record<string, Set<string>> = {};
  const add = (k: string, id: string, v: string) => {
    found[k] ??= new Set();
    found[k].add(`${v} [#${id}]`);
  };
  const shots: { id: string; data: string }[] = [];
  const all: Record<string, unknown> = {};
  const mins: Record<string, number> = {};
  const seen = new Set<string>();
  for (const id of ids) {
    await isolate(page, id, theme);
    if (opts.zoom) await page.evaluate(() => (document.documentElement.style.fontSize = '200%'));
    const m = await measure(page);
    all[id] = { headings: m.headings, height: m.height };
    m.overflow.forEach((v) => add('layout: overflow', id, v));
    m.tall.forEach((v) => add('layout: dialog too tall', id, v));
    if (!opts.zoom) {
      m.wrapped.forEach((v) => add('wrapped labels', id, v));
      m.tight.forEach((v) => add('targets closer than 8px', id, v));
      for (const c of m.contrast) {
        mins[c.kind] = Math.min(mins[c.kind] ?? 99, c.ratio);
        const key = `${c.kind} ${c.pair}`;
        if (c.ratio < c.need && !seen.has(key)) {
          seen.add(key);
          add('contrast below WCAG', id, `${c.kind} ${c.ratio}:1 (need ${c.need}) ${c.pair} ${c.what}`);
        }
      }
      for (const min of [24, 44]) {
        // A radio or checkbox wrapped by its row label (ChoiceGroup) is operated through the whole row,
        // so it is small only if that label is.
        const bigRows = await page.evaluate(
          (min) =>
            [...document.querySelectorAll('input[type=radio], input[type=checkbox]')].every((i) => {
              const r = i.closest('label')?.getBoundingClientRect();
              return !!r && r.width >= min && r.height >= min;
            }),
          min,
        );
        (await findSmallTargets(page, min)).filter((v) => !(bigRows && v === 'input "" is 20x20')).forEach((v) => add(`targets under ${min}px`, id, v));
      }
    }
    if (opts.shots) shots.push({ id, data: (await page.screenshot({ fullPage: true, type: 'jpeg', quality: 70 })).toString('base64') });
  }
  const label = `${spec.screen}-${theme}-${size.width}x${size.height}${opts.zoom ? '-text200' : ''}`;
  // A predictable folder, so a reviewer can open the sheets: runs/<run-id>/artifacts/sheets/.
  const sheets = join(testInfo.project.outputDir, 'sheets');
  mkdirSync(sheets, { recursive: true });
  if (opts.shots) await sheet(page, shots, spec.kind === 'phone' ? (size.width > 500 ? 430 : 285) : 585, join(sheets, `${label}.jpg`));
  if (found['wrapped labels']) writeFileSync(join(sheets, `${label}-wrapped.txt`), [...found['wrapped labels']].join('\n'));
  writeFileSync(testInfo.outputPath('measure.json'), JSON.stringify({ all, mins, found: Object.fromEntries(Object.entries(found).map(([k, v]) => [k, [...v]])) }, null, 1));
  console.log(`MIN ${label} ${JSON.stringify(mins)}`);
  for (const [k, v] of Object.entries(found)) {
    const list = [...v];
    console.log(`FOUND ${label} ${k} (${list.length})\n  ${list.slice(0, 12).join('\n  ')}`);
    if (!['wrapped labels'].includes(k)) expect.soft(list.slice(0, 15), `${label}: ${k}`).toEqual([]);
  }
}

function deck(): RegExp[] {
  const dir = join(repoRoot, 'docs', 'ux', FEATURE);
  const out: string[] = [];
  for (const f of ['flow/06-phone-copy.md', 'flow/07-tablet-copy.md', 'contract/03-wording.md']) {
    for (const line of readFileSync(join(dir, f), 'utf8').split('\n')) {
      const m = line.match(/^\| `[pwt]\.[^|]*\|\s*([^|]+?)\s*\|/);
      if (m) out.push(m[1]);
      const h = line.match(/hint: "([^"]+)"/);
      if (h) out.push(h[1]);
    }
  }
  for (const line of readFileSync(join(dir, 'contract/01-statuses.md'), 'utf8').split('\n')) {
    const m = line.match(/^\| CR-\d \| `[^`]+` \| ([^|]+?) \| ([^|]+?) \|/);
    if (m) out.push(m[1], m[2]);
  }
  out.push('Phones show this as sold out: no {group} left.');
  return out.map((s) => new RegExp('^' + s.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{[^}]+\}/g, '.+?') + '$'));
}

export function definePageChecks(spec: Spec) {
  const phone = spec.kind === 'phone';
  test.describe(`${spec.screen} (design)`, () => {
    test('copy: each state frame has the deck text, and no placeholders', async ({ page }) => {
      await page.goto(url(spec.screen, 'light'));
      const res = await page.evaluate(() => {
        const norm = (s: string) => s.replace(/\s+/g, ' ').trim();
        const frames: Record<string, string> = {};
        const strings: string[] = [];
        for (const f of document.querySelectorAll('.frames figure[id]')) {
          const root = f.querySelector(':scope > .ph, :scope > .tb')!;
          frames[f.id] = norm((root as HTMLElement).innerText);
          const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
          let n: Node | null;
          while ((n = walker.nextNode())) if (n.textContent!.trim() && !n.parentElement!.closest('.pend')) strings.push(norm(n.textContent!));
          root.querySelectorAll('[aria-label]').forEach((e) => strings.push('aria-label: ' + e.getAttribute('aria-label')));
        }
        return { frames, strings };
      });
      const patterns = deck();
      const off = [...new Set(res.strings)].filter((s) => !patterns.some((p) => p.test(s)));
      console.log(`NOTDECK ${spec.screen}: ${off.join(' || ')}`);
      for (const [id, strings] of Object.entries(spec.frames)) {
        expect.soft(res.frames[id], `frame #${id} exists`).toBeDefined();
        for (const s of strings) expect.soft((res.frames[id] ?? '').includes(s), `#${id} lacks "${s}"`).toBe(true);
      }
      const whole = Object.values(res.frames).join(' ');
      for (const [state, s] of Object.entries(spec.anywhere ?? {})) expect.soft(whole.includes(s), `UX "${state}" is not drawn: "${s}"`).toBe(true);
      expect.soft(res.strings.filter((s) => s.includes('COPY NEEDED')), 'copy placeholders').toEqual([]);
    });

    for (const theme of THEMES) {
      const main: Size = phone ? { width: 375, height: 812 } : { width: 1024, height: 768 };
      const other: Size = phone ? { width: 1024, height: 768 } : { width: 1280, height: 800 };
      for (const size of [main, other]) {
        test(`layout, targets and contrast, ${theme} ${size.width}x${size.height}`, async ({ page }, testInfo) => {
          await frameRun(page, spec, theme, size, testInfo, { shots: size === main || theme === 'light' });
        });
      }
      test(`axe WCAG 2.2 AA, ${theme}`, async ({ page }, testInfo) => {
        await page.setViewportSize({ width: 1328, height: 900 });
        await page.goto(url(spec.screen, theme));
        await page.evaluate((t) => document.querySelectorAll('.ph, .tb').forEach((e) => e.setAttribute('data-theme', t)), theme);
        await page.waitForTimeout(250);
        await expectNoAxeViolations(page, testInfo);
      });
    }

    test(`text at 200% (${phone ? '375' : '1024'} wide)`, async ({ page }, testInfo) => {
      await frameRun(page, spec, 'light', phone ? { width: 375, height: 812 } : { width: 1024, height: 768 }, testInfo, { zoom: true, shots: ['p-menu', 't-signin'].includes(spec.screen) });
    });

    test(phone ? 'reflow at 320 px' : 'reflow at browser zoom 200% of 1280 (640 wide)', async ({ page }, testInfo) => {
      await frameRun(page, spec, 'light', phone ? { width: 320, height: 640 } : { width: 640, height: 400 }, testInfo, {});
    });

    test('keyboard: every control takes focus and shows it, both themes', async ({ page }) => {
      for (const theme of THEMES) {
        await page.goto(url(spec.screen, theme));
        const bad: string[] = [];
        let reached = 0;
        for (let i = 0; i < 700; i++) {
          await page.keyboard.press('Tab');
          const r = await page.evaluate(() => {
            const el = document.activeElement as HTMLElement | null;
            if (!el || el === document.body) return null;
            if (el.dataset.qaSeen) return { done: true, visible: true, text: '' };
            el.dataset.qaSeen = '1';
            const s = getComputedStyle(el);
            return { done: false, visible: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2, text: el.outerHTML.slice(0, 90) };
          });
          if (!r) continue;
          if (r.done) break;
          reached++;
          if (!r.visible) bad.push(r.text);
        }
        const expected = await page.evaluate(() => {
          const els = [...document.querySelectorAll<HTMLInputElement>('a[href], button, input')].filter(
            (e) => !e.closest('[inert]') && !e.matches(':disabled') && e.getClientRects().length > 0,
          );
          const radios = new Set(els.filter((e) => e.type === 'radio').map((e) => e.name));
          return els.filter((e) => e.type !== 'radio').length + radios.size;
        });
        expect.soft(bad.slice(0, 10), `${theme}: focus not visible`).toEqual([]);
        expect.soft(reached, `${theme}: controls reached by Tab`).toBeGreaterThanOrEqual(expected);
      }
    });
  });
}

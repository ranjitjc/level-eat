// Helpers for the checks of the built apps. The apps are the running dev servers (phone 5173, tablet
// 5174, docs/build/phase-1-ordering-frontend.md "Run"). The API and the live connection are answered
// inside the browser (page.route, page.routeWebSocket) with the shapes of packages/shared, so every
// state can be reached and nothing is written to the developer database. The menu is read, read-only,
// from the running API. Real-stack behaviour is covered by e2e/.
//
// When the dev servers are not running (QA may not start them), the same checks load the built apps
// (`pnpm build`, apps/*/dist) by answering the page requests inside the browser, and take the menu from
// the seed data. Such a test is annotated "target: built app". Run `pnpm build` first, or the files are
// stale.
import { test, expect, type BrowserContext, type Page, type Route, type TestInfo, type WebSocketRoute } from '@playwright/test';
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { findSmallTargets, expectNoAxeViolations, repoRoot } from '../lib/checks';
import { measure } from './shared';

export const PHONE = process.env.QA_PHONE_URL ?? 'http://localhost:5173';
export const TABLET = process.env.QA_TABLET_URL ?? 'http://localhost:5174';
export const STORE = '10000000-0000-4000-8000-000000000001';

let serverUp: boolean | undefined;
async function devServersUp(target: Page | BrowserContext): Promise<boolean> {
  if (serverUp === undefined) {
    try {
      await target.request.get(`${PHONE}/`, { timeout: 1500 });
      await target.request.get(`${TABLET}/`, { timeout: 1500 });
      serverUp = true;
    } catch {
      serverUp = false;
    }
  }
  return serverUp;
}

/** The menu reply's shape (packages/shared menu.ts), from apps/api/src/seed/data.ts. */
async function seedMenu(): Promise<any> {
  const data: any = await import('../../../apps/api/src/seed/data');
  const byPosition = (a: any, b: any) => a.position - b.position;
  const ingredient = (id: string) => data.INGREDIENT_ROWS.find((i: any) => i.id === id).name;
  return {
    categories: [...data.CATEGORY_ROWS].sort(byPosition).map((c: any) => ({
      id: c.id,
      name: c.name,
      items: data.ITEM_ROWS.filter((i: any) => i.categoryId === c.id)
        .sort(byPosition)
        .map((i: any) => ({
          id: i.id,
          name: i.name,
          base_price_cents: i.basePriceCents,
          groups: data.GROUP_ROWS.filter((g: any) => g.menuItemId === i.id)
            .sort(byPosition)
            .map((g: any) => ({
              id: g.id,
              name: g.name,
              min: g.min,
              max: g.max,
              options: data.OPTION_ROWS.filter((o: any) => o.groupId === g.id)
                .sort(byPosition)
                .map((o: any) => ({ id: o.id, ingredient_id: o.ingredientId, name: ingredient(o.ingredientId), price_cents: o.priceCents })),
            })),
        })),
    })),
  };
}

let cachedMenu: any;
export async function realMenu(page: Page): Promise<any> {
  if (!cachedMenu) {
    if (await devServersUp(page)) {
      const res = await page.request.get(`${PHONE}/api/stores/${STORE}/menu`);
      expect(res.status(), 'running API answers the menu').toBe(200);
      cachedMenu = (await res.json()).menu;
    } else cachedMenu = await seedMenu();
  }
  return cachedMenu;
}

/** Answers page requests for both apps from their built files, as a static server would. */
async function serveBuilt(target: Page | BrowserContext) {
  test.info().annotations.push({ type: 'target', description: 'built app (apps/*/dist) loaded in the browser, API mocked' });
  for (const [base, app] of [[PHONE, 'customer'], [TABLET, 'crew']] as const) {
    const dist = join(repoRoot, 'apps', app, 'dist');
    expect(existsSync(join(dist, 'index.html')), `${app} is built (pnpm build)`).toBe(true);
    await target.route(`${base}/**`, (route) => {
      const file = join(dist, decodeURIComponent(new URL(route.request().url()).pathname));
      return route.fulfill({ path: existsSync(file) && statSync(file).isFile() ? file : join(dist, 'index.html') });
    });
  }
}

export const items = (menu: any): any[] => menu.categories.flatMap((c: any) => c.items);
/** An item with a bread group and at least one optional group. */
export const builtItem = (menu: any): any =>
  items(menu).find((i) => i.groups.some((g: any) => g.name.toLowerCase() === 'bread') && i.groups.length > 1) ?? items(menu)[0];
/** The fewest options that satisfy every group. */
export const minimumOptions = (item: any): string[] => item.groups.flatMap((g: any) => g.options.slice(0, g.min).map((o: any) => o.id));
export const unit = (item: any, ids: string[]): number =>
  item.base_price_cents + item.groups.flatMap((g: any) => g.options).filter((o: any) => ids.includes(o.id)).reduce((s: number, o: any) => s + o.price_cents, 0);

export function makeOrder(menu: any, n: number, status = 'received', extra: Record<string, unknown> = {}) {
  const item = builtItem(menu);
  const ids = minimumOptions(item);
  const price = unit(item, ids);
  const tax = Math.round(price * 0.08875);
  const at = new Date(Date.now() - (30 - n) * 60_000).toISOString();
  return {
    order_id: `00000000-0000-4000-9000-0000000000${String(n).padStart(2, '0')}`,
    order_number: n,
    status,
    cancel_reason: status === 'cancelled' ? 'out_of_ingredient' : null,
    cancelled_at: status === 'cancelled' ? new Date().toISOString() : null,
    placed_at: at,
    status_changed_at: at,
    lines: [
      {
        name: item.name,
        unit_price_cents: price,
        quantity: 1,
        options: item.groups.flatMap((g: any) => g.options).filter((o: any) => ids.includes(o.id)).map((o: any) => ({ name: o.name, price_cents: o.price_cents })),
      },
    ],
    currency: 'USD',
    subtotal_cents: price,
    tax_cents: tax,
    total_cents: price + tax,
    payment_status: status === 'cancelled' ? 'voided' : 'paid',
    first_name: 'Maximiliana-Alexandra',
    mobile_number: '2125550142',
    ...extra,
  };
}
const forPhone = ({ first_name: _f, mobile_number: _m, mobile_last4: _l, status_changed_at: _s, ...o }: any) => o;

type Handler = (route: Route, body: any) => unknown;
export const reply = (route: Route, body: unknown, status = 200) =>
  route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

export class Backend {
  unavailable: { target_type: string; target_id: string }[] = [];
  orders: any[] = [];
  posts: { url: string; body: any }[] = [];
  down = false;
  setupRequired = false;
  onOrder: Handler = (route, body) => reply(route, this.accept(body));
  onSignIn: Handler = (route) => reply(route, this.session());
  onSetup: Handler = (route) => reply(route, this.session());
  onStatus: Handler = (route, body) => {
    const id = route.request().url().split('/orders/')[1].split('/')[0];
    reply(route, { order: this.changeStatus(id, body.to, body.reason) });
  };
  onAvailability: Handler = (route, body) => {
    this.setAvailable(body.target_type, body.target_id, body.available);
    reply(route, {});
  };
  private sockets = new Set<{ ws: WebSocketRoute; streams: Set<string> }>();
  private seq: Record<string, number> = {};

  constructor(public menu: any) {}

  private next(key: string) {
    return (this.seq[key] = (this.seq[key] ?? 0) + 1);
  }
  session() {
    return { staff_token: 'qa-token', expires_at: new Date(Date.now() + 3_600_000).toISOString(), display_name: 'Sam', sign_in_name: 'sam', role: 'manager' };
  }
  accept(body: any) {
    const order = makeOrder(this.menu, 14 + this.orders.length, 'received', { total_cents: body.expected_total_cents, placed_at: new Date().toISOString() });
    this.place(order);
    return { outcome: 'accepted', order: forPhone(order), order_token: `token-${order.order_id}` };
  }

  async attach(target: Page | BrowserContext) {
    // Registered first, so the API route below takes precedence.
    if (!(await devServersUp(target))) await serveBuilt(target);
    await target.route(/^http:\/\/localhost:517[34]\/api\//, async (route) => {
      const req = route.request();
      const path = new URL(req.url()).pathname;
      let body: any = null;
      try {
        body = req.postDataJSON();
      } catch {
        body = null;
      }
      if (req.method() === 'POST') this.posts.push({ url: path, body });
      if (path.endsWith('/menu'))
        return reply(route, { store: { id: STORE, name: 'LEVEL eat', time_zone: 'America/New_York' }, catalog_seq: 1, menu: this.menu, unavailable: this.unavailable, ordering: { accepting: true, next_opens_at: null } });
      if (path.endsWith('/orders')) return this.onOrder(route, body);
      if (path.endsWith('/setup') && req.method() === 'GET') return reply(route, { setup_required: this.setupRequired });
      if (path === '/api/staff/setup') return this.onSetup(route, body);
      if (path === '/api/staff/sign-in') return this.onSignIn(route, body);
      if (path === '/api/staff/sign-out') return route.fulfill({ status: 204 });
      if (path === '/api/staff/availability') return this.onAvailability(route, body);
      if (path.endsWith('/status')) return this.onStatus(route, body);
      return reply(route, { error: { code: 'not_found' } }, 404);
    });
    await target.routeWebSocket(/\/ws$/, (ws) => {
      if (this.down) return void ws.close({ code: 1001 });
      const socket = { ws, streams: new Set<string>() };
      this.sockets.add(socket);
      let hello = 0;
      const beat = setInterval(() => this.send(socket, { type: 'head', streams: {} }), 1000);
      ws.onClose(() => {
        clearInterval(beat);
        this.sockets.delete(socket);
      });
      ws.onMessage((raw) => {
        const message = JSON.parse(String(raw));
        hello++;
        message.subscriptions.forEach((s: any, ref: number) => {
          if (s.stream === 'catalog') {
            socket.streams.add('catalog');
            this.send(socket, { type: 'snapshot', stream: 'catalog', stream_seq: (this.seq.catalog ??= 1), state: { menu: this.menu, unavailable: this.unavailable } });
          } else if (s.stream === 'store') {
            socket.streams.add('store');
            this.send(socket, { type: 'snapshot', stream: 'store', stream_seq: (this.seq.store ??= 1), state: { orders: this.orders, unavailable: this.unavailable } });
          } else {
            const order = this.orders.find((o) => `token-${o.order_id}` === s.order_token);
            if (!order) return this.send(socket, { type: 'unavailable', stream: 'order', ref, hello });
            socket.streams.add(`order:${order.order_id}`);
            this.send(socket, { type: 'snapshot', stream: 'order', order_id: order.order_id, stream_seq: (this.seq[`order:${order.order_id}`] ??= 1), state: { order: forPhone(order) } });
          }
        });
      });
    });
  }
  private send(socket: { ws: WebSocketRoute }, message: unknown) {
    try {
      socket.ws.send(JSON.stringify(message));
    } catch {
      /* closed */
    }
  }
  private publish(key: string, message: (seq: number) => unknown) {
    const seq = this.next(key);
    for (const s of this.sockets) if (s.streams.has(key)) this.send(s, message(seq));
  }

  place(order: any) {
    this.seq.store ??= 1;
    this.seq[`order:${order.order_id}`] ??= 1;
    this.orders.push(order);
    this.publish('store', (n) => ({ type: 'event', stream: 'store', order_id: order.order_id, stream_seq: n, seq: n, event: 'order_placed', data: { order } }));
  }
  changeStatus(id: string, status: string, reason?: string) {
    const order = this.orders.find((o) => o.order_id === id)!;
    Object.assign(order, { status, status_changed_at: new Date().toISOString() });
    if (status === 'cancelled') Object.assign(order, { cancel_reason: reason ?? 'other', cancelled_at: new Date().toISOString(), payment_status: 'voided' });
    const copy = { ...order };
    this.publish('store', (n) => ({ type: 'event', stream: 'store', order_id: id, stream_seq: n, seq: n, event: 'status_changed', data: { order: copy } }));
    this.publish(`order:${id}`, (n) => ({ type: 'event', stream: 'order', order_id: id, stream_seq: n, seq: n, event: 'status_changed', data: { order: forPhone(copy) } }));
    return copy;
  }
  setAvailable(target_type: string, target_id: string, available: boolean) {
    this.unavailable = this.unavailable.filter((t) => t.target_type !== target_type || t.target_id !== target_id);
    if (!available) this.unavailable.push({ target_type, target_id });
    const data = { target_type, target_id, available };
    this.publish('catalog', (n) => ({ type: 'event', stream: 'catalog', stream_seq: n, seq: n, event: 'availability_changed', data }));
    this.publish('store', (n) => ({ type: 'event', stream: 'store', order_id: null, stream_seq: n, seq: n, event: 'availability_changed', data }));
  }
  /** Loses the live connection (the device still has a network). */
  cut() {
    this.down = true;
    for (const s of [...this.sockets]) {
      this.sockets.delete(s);
      void s.ws.close({ code: 1001 });
    }
  }
}

/**
 * Records everything written to a live region: the app's own, and the one an open dialog carries
 * because the app's is inert then (components/dialog.md "Live region").
 */
export async function listen(page: Page) {
  await page.addInitScript(() => {
    const w = window as any;
    w.__said = [];
    w.__saidIn = [];
    const last = new WeakMap<Element, string>();
    new MutationObserver(() => {
      for (const region of document.querySelectorAll('.le-vh[role=status]')) {
        const text = region.textContent ?? '';
        if (text && text !== last.get(region)) {
          w.__said.push(text);
          w.__saidIn.push([region.closest('dialog') ? 'dialog' : 'app', text]);
        }
        last.set(region, text);
      }
    }).observe(document, { subtree: true, childList: true, characterData: true });
  });
}
export const said = (page: Page): Promise<string> => page.evaluate(() => (window as any).__said.join(' | '));
export const saidIn = (page: Page): Promise<[string, string][]> => page.evaluate(() => (window as any).__saidIn);
export const hush = (page: Page) => page.evaluate(() => ((window as any).__said = [], (window as any).__saidIn = []));
export async function expectSaid(page: Page, text: string, what = text) {
  await expect.soft.poll(() => said(page), { message: `announced in the live region: ${what}`, timeout: 4000 }).toContain(text);
}

export const focused = (page: Page): Promise<string> =>
  page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el || el === document.body) return 'body';
    const label = el.getAttribute('aria-label') ?? (el instanceof HTMLInputElement ? (el.labels?.[0]?.textContent ?? el.type) : el.textContent) ?? '';
    return `${el.tagName.toLowerCase()} "${label.trim().slice(0, 80)}"`;
  });

/** Tab through: every control is reached, shows focus and is not hidden behind the sticky bar. */
export async function keyboard(page: Page, label: string) {
  await page.evaluate(() => {
    (document.activeElement as HTMLElement | null)?.blur();
    window.scrollTo(0, 0);
    document.querySelectorAll('[data-qa-seen]').forEach((e) => e.removeAttribute('data-qa-seen'));
  });
  const bad: string[] = [];
  let reached = 0;
  for (let i = 0; i < 250; i++) {
    await page.keyboard.press('Tab');
    const r = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      if (el.dataset.qaSeen) return { done: true, problem: '' };
      el.dataset.qaSeen = '1';
      const ring = (n: Element | null) => !!n && getComputedStyle(n).outlineStyle !== 'none' && parseFloat(getComputedStyle(n).outlineWidth) >= 2;
      const box = el.closest('label') ?? (el.closest('.le-pinfield') ? el : null) ?? el;
      const rect = box.getBoundingClientRect();
      const hit = document.elementFromPoint(rect.left + rect.width / 2, Math.min(Math.max(rect.top + rect.height / 2, 0), innerHeight - 1));
      const covered = hit && !box.contains(hit) && !hit.contains(box) && !hit.closest('.le-pinfield');
      const name = el.outerHTML.slice(0, 100);
      return { done: false, problem: !ring(el) && !ring(el.closest('label')) ? `no focus ring: ${name}` : covered ? `focus hidden behind ${hit!.className}: ${name}` : '' };
    });
    if (!r) continue;
    if (r.done) break;
    reached++;
    if (r.problem) bad.push(r.problem);
  }
  const expected = await page.evaluate(() => {
    const scope = document.querySelector('dialog[open]') ?? document;
    const els = [...scope.querySelectorAll<HTMLInputElement>('a[href], button, input')].filter(
      (e) => !e.closest('[inert]') && !e.matches(':disabled') && e.tabIndex >= 0 && e.checkVisibility({ visibilityProperty: true }),
    );
    const radios = new Set(els.filter((e) => e.type === 'radio').map((e) => e.name));
    return els.filter((e) => e.type !== 'radio').length + radios.size;
  });
  expect.soft(bad, `${label}: keyboard focus`).toEqual([]);
  expect.soft(reached, `${label}: controls reached by Tab (of ${expected})`).toBeGreaterThanOrEqual(expected);
}

type Mode = { name: string; width: number; height: number; scheme: 'light' | 'dark'; text?: boolean; axe?: boolean; shot?: boolean };
const PHONE_MODES: Mode[] = [
  { name: 'light-375', width: 375, height: 812, scheme: 'light', axe: true },
  { name: 'dark-375', width: 375, height: 812, scheme: 'dark', axe: true, shot: true },
  { name: 'light-320', width: 320, height: 640, scheme: 'light' },
  { name: 'text200-375', width: 375, height: 812, scheme: 'light', text: true, shot: true },
  { name: 'light-1280', width: 1280, height: 800, scheme: 'light' },
];
const TABLET_MODES: Mode[] = [
  { name: 'light-1180', width: 1180, height: 820, scheme: 'light', axe: true },
  { name: 'dark-1180', width: 1180, height: 820, scheme: 'dark', axe: true, shot: true },
  { name: 'light-1024', width: 1024, height: 768, scheme: 'light' },
  { name: 'text200-1180', width: 1180, height: 820, scheme: 'light', text: true, shot: true },
  { name: 'zoom200-640', width: 640, height: 400, scheme: 'light', shot: true },
];

/** Contrast (both themes), targets, reflow, 200% text and axe for the state now on screen. */
export async function audit(page: Page, testInfo: TestInfo, state: string, kind: 'phone' | 'tablet') {
  const problems: string[] = [];
  for (const mode of kind === 'phone' ? PHONE_MODES : TABLET_MODES) {
    await test.step(`${state} ${mode.name}`, async () => {
      await page.setViewportSize({ width: mode.width, height: mode.height });
      await page.emulateMedia({ colorScheme: mode.scheme, reducedMotion: 'reduce' });
      await page.evaluate((big) => (document.documentElement.style.fontSize = big ? '200%' : ''), !!mode.text);
      await page.waitForTimeout(200);
      const theme = await page.evaluate(() => document.documentElement.dataset.theme);
      if (theme !== mode.scheme) problems.push(`${mode.name}: theme is ${theme}, device is ${mode.scheme}`);
      const m = await measure(page);
      m.overflow.forEach((v) => problems.push(`${mode.name}: ${v}`));
      m.tall.forEach((v) => problems.push(`${mode.name}: ${v}`));
      for (const c of m.contrast) if (c.ratio < c.need) problems.push(`${mode.name}: contrast ${c.kind} ${c.ratio}:1 (need ${c.need}) ${c.pair} ${c.what}`);
      const bigRows = await page.evaluate(() =>
        [...document.querySelectorAll('input[type=radio], input[type=checkbox]')].every((i) => (i.closest('label')?.getBoundingClientRect().height ?? 0) >= 44),
      );
      // input.le-vh is PinPad's hidden autofill account name (pin-pad.md): aria-hidden, not a target.
      (await findSmallTargets(page, 44))
        .filter((v) => !(bigRows && v === 'input "" is 20x20') && v !== 'input.le-vh "" is 1x1')
        .forEach((v) => problems.push(`${mode.name}: target under 44px: ${v}`));
      // How much of the screen the sticky action bar takes.
      const bar = await page.evaluate(() => (document.querySelector('.le-actionbar')?.getBoundingClientRect().height ?? 0) / innerHeight);
      if (bar > 0.4) problems.push(`${mode.name}: action bar takes ${Math.round(bar * 100)}% of the screen`);
      if (mode.axe) await expectNoAxeViolations(page, testInfo);
      // A predictable folder, so a reviewer can open them: runs/<run-id>/artifacts/shots/.
      if (mode.shot) await page.screenshot({ path: `${testInfo.project.outputDir}/shots/${state}-${mode.name}.jpg`, type: 'jpeg', quality: 55 });
    });
  }
  await page.evaluate(() => (document.documentElement.style.fontSize = ''));
  await page.emulateMedia({ colorScheme: 'light' });
  await page.setViewportSize(kind === 'phone' ? { width: 375, height: 812 } : { width: 1180, height: 820 });
  expect.soft([...new Set(problems)], `${state}: layout, contrast and targets`).toEqual([]);
}

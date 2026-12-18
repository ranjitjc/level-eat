// The built phone app. Checks against: docs/ux/phase-1-ordering/flow/02-phone-flow.md, 04-phone-states.md,
// 06-phone-copy.md; contract/02-rules.md (R-ATT, R-BLOCK, R-CARDMEM, R-CON); docs/design-system/
// patterns/ and components/; WCAG 2.2 AA (1.4.3, 1.4.4, 1.4.10, 2.1.1, 2.4.2, 2.4.3, 2.4.7, 2.4.11, 4.1.3).
import { test, expect, type Page } from '@playwright/test';
import { PHONE, Backend, audit, builtItem, expectSaid, focused, hush, items, keyboard, listen, makeOrder, minimumOptions, realMenu, reply, said } from './app';

// The built app registers a service worker, which would bypass the in-browser answers.
test.use({ serviceWorkers: 'block' });

async function open(page: Page, setup?: (b: Backend, menu: any) => Record<string, unknown> | void) {
  const menu = await realMenu(page);
  const backend = new Backend(menu);
  const stored = setup?.(backend, menu) ?? {};
  await backend.attach(page);
  await listen(page);
  await page.addInitScript((entries) => {
    if (sessionStorage.getItem('qa.seeded')) return;
    sessionStorage.setItem('qa.seeded', '1');
    for (const [key, value] of Object.entries(entries)) localStorage.setItem(key, JSON.stringify(value));
  }, stored);
  await page.setViewportSize({ width: 375, height: 812 });
  return { backend, menu };
}
const line = (menu: any, quantity = 1) => {
  const item = builtItem(menu);
  return { item_id: item.id, option_ids: minimumOptions(item), quantity };
};
const go = (page: Page, path: string) => page.goto(`${PHONE}${path}`);
const fill = async (page: Page, card = '4242 4242 4242 4242') => {
  await page.getByLabel('First name').fill('Testy');
  await page.getByLabel('Mobile number').fill('2125550100');
  await page.getByLabel('Card number').fill(card);
  await page.getByLabel('Expiry date (MM/YY)').fill('12/29');
  await page.getByLabel('Security code').fill('123');
};
const card = async (page: Page) => {
  await page.getByLabel('Card number').fill('4242 4242 4242 4242');
  await page.getByLabel('Expiry date (MM/YY)').fill('12/29');
  await page.getByLabel('Security code').fill('123');
};
const attempt = (menu: any, ago = 60_000) => ({
  attempt_key: 'qaAttemptKey0000000000',
  started_at: new Date(Date.now() - ago).toISOString(),
  cart: [line(menu)],
  first_name: 'Testy',
  mobile_number: '2125550100',
  expected_total_cents: 1307,
});

test.describe('phone screens: contrast, themes, 200% text, reflow, targets, keyboard (app)', () => {
  test('menu, with a cart and open orders', async ({ page }, info) => {
    await open(page, (b, menu) => {
      const order = makeOrder(menu, 14, 'ready');
      b.orders.push(order);
      b.setAvailable('item', items(menu).at(-1).id, false);
      return { 'le.cart': [line(menu, 10)], 'le.orders': [{ order_id: order.order_id, order_token: `token-${order.order_id}`, placed_at: order.placed_at, cancelled_at: null }] };
    });
    await go(page, '/');
    await expect(page.getByRole('link', { name: 'Order 14: Ready' })).toBeVisible();
    await audit(page, info, 'menu', 'phone');
    await keyboard(page, 'menu');
  });

  test('item, with every missing choice flagged', async ({ page }, info) => {
    const { menu } = await open(page);
    await go(page, `/item/${builtItem(menu).id}`);
    await page.getByRole('button', { name: /^Add to order/ }).click();
    await expect(page.getByText('Choose a bread.')).toBeVisible();
    expect.soft(await focused(page), 'focus moves to the group with the missing choice').toContain('input');
    await audit(page, info, 'item-error', 'phone');
    await keyboard(page, 'item');
  });

  test('cart with a flagged line and quantity at 10', async ({ page }, info) => {
    await open(page, (b, menu) => {
      const other = items(menu).find((i) => i.id !== builtItem(menu).id)!;
      b.setAvailable('item', other.id, false);
      return { 'le.cart': [line(menu, 10), { item_id: other.id, option_ids: minimumOptions(other), quantity: 1 }] };
    });
    await go(page, '/cart');
    await expect(page.getByText('Fix the sold-out items to continue.')).toBeVisible();
    await audit(page, info, 'cart', 'phone');
    await keyboard(page, 'cart');
  });

  test('empty cart', async ({ page }, info) => {
    await open(page);
    await go(page, '/cart');
    await expect(page.getByText('Your order is empty.')).toBeVisible();
    await audit(page, info, 'cart-empty', 'phone');
  });

  test('payment: field errors, then declined', async ({ page }, info) => {
    const { backend } = await open(page, (_b, menu) => ({ 'le.cart': [line(menu)] }));
    backend.onOrder = (route) => reply(route, { outcome: 'declined' });
    await go(page, '/pay');
    await page.getByRole('button', { name: /^Pay / }).click();
    await expect(page.getByText('Enter your first name.')).toBeVisible();
    expect.soft(await focused(page), 'focus on the first field in error').toContain('First name');
    await audit(page, info, 'pay-errors', 'phone');
    await keyboard(page, 'pay');
    await fill(page, '4000 0000 0000 0002');
    await page.getByRole('button', { name: /^Pay / }).click();
    await expect(page.getByText(/Your card was declined/)).toBeVisible();
    expect.soft(await focused(page), 'focus on the declined message').toContain('declined');
    for (const label of ['Card number', 'Expiry date (MM/YY)', 'Security code']) await expect.soft(page.getByLabel(label), `${label} emptied`).toHaveValue('');
    await expect.soft(page.getByLabel('First name')).toHaveValue('Testy');
    await audit(page, info, 'pay-declined', 'phone');
  });

  test('unconfirmed order after a reload', async ({ page }, info) => {
    await open(page, (_b, menu) => ({ 'le.cart': [line(menu)], 'le.attempt': attempt(menu) }));
    await go(page, '/');
    await expect(page.getByRole('heading', { name: "Your order isn't confirmed yet" })).toBeVisible();
    await audit(page, info, 'unsure', 'phone');
    await keyboard(page, 'unsure');
  });

  for (const status of ['received', 'ready', 'cancelled', 'picked_up']) {
    test(`order ${status}`, async ({ page }, info) => {
      await open(page, (b, menu) => {
        const order = makeOrder(menu, 14, status);
        b.orders.push(order);
        return { 'le.orders': [{ order_id: order.order_id, order_token: `token-${order.order_id}`, placed_at: order.placed_at, cancelled_at: order.cancelled_at }] };
      });
      await go(page, `/order/00000000-0000-4000-9000-000000000014`);
      await expect(page.getByRole('heading', { name: 'Order 14' })).toBeVisible();
      await audit(page, info, `order-${status}`, 'phone');
      if (status === 'received') await keyboard(page, 'order');
    });
  }
});

test.describe('phone: keyboard only order, focus and announcements (app)', () => {
  test('a whole order by keyboard, with focus on each new screen and every status announced', async ({ page }) => {
    const { backend, menu } = await open(page);
    let release!: () => void;
    const held = new Promise<void>((r) => (release = r));
    backend.onOrder = async (route, body) => {
      await held;
      await reply(route, backend.accept(body));
    };
    await go(page, '/');
    const item = builtItem(menu);
    await page.getByRole('link', { name: new RegExp(item.name) }).first().focus();
    await page.keyboard.press('Enter');
    await expect.soft(page.getByRole('heading', { level: 1, name: item.name }), 'focus on the item title').toBeFocused();
    for (const group of item.groups) {
      for (const option of group.options.slice(0, group.min)) {
        await page.getByRole('group', { name: group.name }).getByRole(group.max === 1 && group.min === 1 ? 'radio' : 'checkbox', { name: option.name }).focus();
        await page.keyboard.press('Space');
      }
    }
    await page.getByRole('button', { name: /^Add to order/ }).focus();
    await page.keyboard.press('Enter');
    await expectSaid(page, `${item.name} added to your order.`);
    await expect.soft(page.getByRole('heading', { level: 1, name: 'Menu' }), 'focus on the menu title').toBeFocused();
    await page.getByRole('button', { name: /^View your order/ }).focus();
    await page.keyboard.press('Enter');
    await expect.soft(page.getByRole('heading', { level: 1, name: 'Your order' }), 'focus on the cart title').toBeFocused();
    await hush(page);
    await page.getByRole('button', { name: `Add one ${item.name}` }).focus();
    await page.keyboard.press('Enter');
    await expectSaid(page, '2', 'the new quantity');
    await expect.soft(page.getByRole('button', { name: `Add one ${item.name}` }), 'focus stays on the stepper button').toBeFocused();
    await page.getByRole('button', { name: 'Go to payment' }).focus();
    await page.keyboard.press('Enter');
    await expect.soft(page.getByRole('heading', { level: 1, name: 'Payment' }), 'focus on the payment title').toBeFocused();
    await fill(page);
    await hush(page);
    await page.getByLabel('Security code').press('Enter');
    await expect(page.getByRole('button', { name: 'Placing your order' })).toBeVisible();
    await page.waitForTimeout(600);
    expect.soft(await said(page), '"Placing your order" announced while the button is locked (WCAG 4.1.3)').toContain('Placing your order');
    release();
    await expect.soft(page.getByRole('heading', { level: 1, name: /^Order \d+$/ }), 'focus on the order title').toBeFocused();
    const order = backend.orders[0];
    const n = order.order_number;
    await hush(page);
    backend.changeStatus(order.order_id, 'in_progress');
    await expectSaid(page, `Order ${n}: In progress.`);
    backend.changeStatus(order.order_id, 'ready');
    await expectSaid(page, `Order ${n} is ready.`);
    backend.changeStatus(order.order_id, 'picked_up');
    await expectSaid(page, `Order ${n}: Picked up.`);
    expect(backend.posts.length, 'one order request').toBe(1);
    const stored = await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }));
    expect.soft(stored, 'no card data kept on the phone (NFR-SEC-07)').not.toContain('4242');
  });

  test('cart: focus after Remove, and after the last line', async ({ page }) => {
    await open(page, (_b, menu) => {
      const other = items(menu).find((i) => i.id !== builtItem(menu).id)!;
      return { 'le.cart': [line(menu), { item_id: other.id, option_ids: minimumOptions(other), quantity: 1 }] };
    });
    await go(page, '/cart');
    await page.getByRole('button', { name: /^Remove (?!one)/ }).first().focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    expect.soft(await focused(page), 'focus is not dropped to the page top after Remove (WCAG 2.4.3)').not.toBe('body');
    await page.getByRole('button', { name: /^Remove (?!one)/ }).first().focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    expect.soft(await focused(page), 'focus is not dropped after the last line is removed').not.toBe('body');
  });

  test('sold out while building and in the cart is announced', async ({ page }) => {
    const { backend, menu } = await open(page, (_b, m) => ({ 'le.cart': [line(m)] }));
    const item = builtItem(menu);
    const group = item.groups.find((g: any) => g.min === 0) ?? item.groups.at(-1);
    const option = group.options[0];
    await go(page, `/item/${item.id}`);
    await page.getByRole('group', { name: group.name }).getByLabel(option.name).check();
    await hush(page);
    backend.setAvailable('ingredient', option.ingredient_id, false);
    await expectSaid(page, `${option.name} just sold out, so we took it off.`);
    await hush(page);
    await go(page, '/cart');
    await page.getByRole('heading', { level: 1 }).waitFor();
    backend.setAvailable('item', item.id, false);
    await expectSaid(page, `${item.name} is sold out. Remove it to continue.`);
  });

  test('losing and regaining the connection is shown and announced', async ({ page, context }) => {
    const { backend } = await open(page, (_b, m) => ({ 'le.cart': [line(m)] }));
    await go(page, '/pay');
    await page.getByRole('heading', { name: 'Payment' }).waitFor();
    await page.waitForTimeout(500);
    await hush(page);
    backend.cut();
    await expect.soft(page.locator('#root').getByText('Reconnecting. What you see may be out of date.')).toBeVisible({ timeout: 5000 });
    await expectSaid(page, 'Reconnecting. What you see may be out of date.');
    await expect.soft(page.getByRole('button', { name: /^Pay / })).toHaveAttribute('aria-disabled', 'true');
    backend.down = false;
    await expectSaid(page, 'Connected again.');
    await context.setOffline(true);
    await expectSaid(page, "You're offline. What you see may be out of date.");
    await expect.soft(page.getByRole('button', { name: /^Pay / })).toHaveAttribute('aria-disabled', 'true');
    await expect.soft(page.getByText("You can pay once you're connected.")).toBeVisible();
    await context.setOffline(false);
  });

  test('unconfirmed while reconnecting: the unavailable "Try again" has a linked reason', async ({ page }) => {
    // Source: docs/design-system/patterns/disabled-with-reason.md.
    const { backend } = await open(page, (_b, m) => ({ 'le.cart': [line(m)], 'le.attempt': attempt(m) }));
    await go(page, '/unsure');
    await page.getByRole('heading', { level: 1 }).waitFor();
    await page.waitForTimeout(500);
    backend.cut();
    const retry = page.getByRole('button', { name: 'Try again' });
    await expect(retry).toHaveAttribute('aria-disabled', 'true', { timeout: 6000 });
    expect.soft(await retry.getAttribute('aria-describedby'), 'aria-describedby points at the visible reason').not.toBeNull();
  });

  test('unconfirmed: checking and still-unknown are announced', async ({ page }) => {
    const { backend } = await open(page, (_b, m) => ({ 'le.cart': [line(m)], 'le.attempt': attempt(m) }));
    let release!: () => void;
    const held = new Promise<void>((r) => (release = r));
    backend.onOrder = async (route) => {
      await held;
      await route.abort();
    };
    await go(page, '/unsure');
    await card(page);
    await hush(page);
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.getByRole('button', { name: 'Checking your order' })).toBeVisible();
    await page.waitForTimeout(600);
    expect.soft(await said(page), '"Checking your order" announced (WCAG 4.1.3)').toContain('Checking your order');
    release();
    await expectSaid(page, 'Still no answer. Try again shortly, or ask at the counter.');
  });

  test('an attempt older than 24 hours is given up and said', async ({ page }) => {
    await open(page, (_b, m) => ({ 'le.cart': [line(m)], 'le.attempt': attempt(m, 25 * 3_600_000) }));
    await go(page, '/');
    await expect(page.getByText(/We couldn't confirm your order from/)).toBeVisible();
  });

  for (const [name, body, text] of [
    ['closed store', { outcome: 'rejected', reason: 'store_closed' }, "The store isn't taking orders right now. You haven't been charged."],
    ['price changed', { outcome: 'rejected', reason: 'price_changed', total_cents: 9999 }, 'Prices changed. Your total was'],
  ] as const) {
    test(`payment refused: ${name}`, async ({ page }) => {
      const { backend } = await open(page, (_b, m) => ({ 'le.cart': [line(m)] }));
      backend.onOrder = (route) => reply(route, body);
      await go(page, '/pay');
      await fill(page);
      await page.getByRole('button', { name: /^Pay / }).click();
      await expect(page.locator('#root').getByText(text)).toBeVisible();
      expect.soft(await focused(page), 'focus on the message').toContain(text.slice(0, 20));
    });
  }

  test('each screen has its own page title (WCAG 2.4.2)', async ({ page }) => {
    const { menu } = await open(page, (_b, m) => ({ 'le.cart': [line(m)] }));
    const titles: string[] = [];
    for (const path of ['/', `/item/${builtItem(menu).id}`, '/cart', '/pay']) {
      await go(page, path);
      await page.getByRole('heading', { level: 1 }).waitFor();
      titles.push(await page.title());
    }
    expect.soft(new Set(titles).size, `titles: ${titles.join(' / ')}`).toBe(titles.length);
  });

  test('no request leaves the machine (NFR-PRIV-04)', async ({ page }) => {
    const outside: string[] = [];
    page.on('request', (r) => {
      if (!/^(http:\/\/localhost|data:|blob:)/.test(r.url())) outside.push(r.url());
    });
    await open(page);
    await go(page, '/');
    await page.getByRole('heading', { name: 'Menu' }).waitFor();
    await page.waitForTimeout(500);
    expect(outside).toEqual([]);
  });
});

test.describe('phone: two tabs (app)', () => {
  async function two(page: Page, stored: (m: any) => Record<string, unknown>, first: string, second: string) {
    const context = page.context();
    const menu = await realMenu(page);
    const backend = new Backend(menu);
    await backend.attach(context);
    await page.goto(`${PHONE}/cart`);
    await page.evaluate((entries) => {
      for (const [k, v] of Object.entries(entries)) localStorage.setItem(k, JSON.stringify(v));
    }, stored(menu));
    const other = await context.newPage();
    for (const [p, path] of [[page, first], [other, second]] as const) {
      await p.setViewportSize({ width: 375, height: 812 });
      await p.goto(`${PHONE}${path}`);
      await p.getByRole('heading', { level: 1 }).waitFor();
    }
    return { a: page, b: other, backend, menu };
  }

  test('paying in one tab empties the other, which cannot order again', async ({ page }) => {
    const { a, b, backend } = await two(page, (m) => ({ 'le.cart': [line(m)] }), '/pay', '/pay');
    await fill(b);
    await fill(a);
    await a.getByRole('button', { name: /^Pay / }).click();
    await expect(a.getByRole('heading', { name: /^Order \d+$/ })).toBeVisible();
    // While the first tab sends, the second shows the unconfirmed order (R-ATT-2), then the menu.
    await expect.soft(b.getByRole('button', { name: /^Pay / }), 'the second tab has no Pay button left').toHaveCount(0);
    await expect.poll(() => b.evaluate(() => localStorage.getItem('le.cart'))).toBeNull();
    expect.soft(backend.posts.length).toBe(1);
    await b.goto(`${PHONE}/`);
    await expect.soft(b.getByRole('button', { name: /^View your order/ })).toHaveCount(0);
    await expect.soft(b.getByRole('link', { name: /^Order \d+: Received$/ }), 'the second tab shows the order').toBeVisible();
  });

  test('while one tab is sending, the other cannot change or start an order', async ({ page }) => {
    const { a, b, backend } = await two(page, (m) => ({ 'le.cart': [line(m)] }), '/pay', '/');
    let release!: () => void;
    const held = new Promise<void>((r) => (release = r));
    backend.onOrder = async (route, body) => {
      await held;
      await reply(route, backend.accept(body));
    };
    await fill(a);
    await a.getByRole('button', { name: /^Pay / }).click();
    await expect.soft(b.getByText("Your last order isn't confirmed yet. Check it before you order again.").first()).toBeVisible();
    await expect.soft(b.getByRole('button', { name: /^View your order/ })).toHaveCount(0);
    release();
    await expect(a.getByRole('heading', { name: /^Order \d+$/ })).toBeVisible();
    await expect.soft(b.getByText("Your last order isn't confirmed yet. Check it before you order again."), 'the warning clears').toHaveCount(0);
    await expect.soft(b.getByRole('link', { name: /^Order \d+: Received$/ })).toBeVisible();
    expect.soft(backend.posts.length).toBe(1);
  });

  test('lines added in both tabs are both kept', async ({ page }) => {
    const { a, b, menu } = await two(page, () => ({}), '/', '/');
    const plain = items(menu).filter((i) => i.groups.every((g: any) => g.min === 0));
    const picks = (plain.length >= 2 ? plain : items(menu)).slice(0, 2);
    for (const [tab, item] of [[a, picks[0]], [b, picks[1]]] as const) {
      await tab.getByRole('link', { name: new RegExp(item.name) }).first().click();
      for (const id of minimumOptions(item)) {
        const option = item.groups.flatMap((g: any) => g.options).find((o: any) => o.id === id);
        await tab.getByLabel(option.name).first().check();
      }
      await tab.getByRole('button', { name: /^Add to order/ }).click();
    }
    for (const tab of [a, b]) await expect.soft(tab.getByRole('button', { name: /^View your order \(2\)/ })).toBeVisible();
    expect.soft(await a.evaluate(() => JSON.parse(localStorage.getItem('le.cart') ?? '[]').length)).toBe(2);
  });
});

test.describe('phone against the running API, read only (app)', () => {
  test('the menu loads, the live connection holds and no banner shows', async ({ page }) => {
    await page.goto(`${PHONE}/`);
    await expect(page.getByRole('heading', { name: 'Menu' })).toBeVisible();
    await expect.soft(page.getByRole('link').first()).toBeVisible();
    await page.waitForTimeout(6000);
    await expect.soft(page.getByText(/Reconnecting|You're offline/)).toHaveCount(0);
  });
});

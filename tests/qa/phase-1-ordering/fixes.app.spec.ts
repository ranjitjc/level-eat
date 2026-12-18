// Re-check of issues 1 to 8 of docs/qa/phase-1-ordering/reviews/2026-12-18-built-phase-1.md, in the
// apps. Checks against: docs/ux/phase-1-ordering/flow/04-phone-states.md ("Busy states", "Focus after
// Remove"), 05-tablet-states.md (T-SETUP, T-SIGNIN "Too many tries", T-PICKUP, T-CANCEL, "If the browser
// or device closes a confirm"), 06 and 07 ("Page titles"); docs/design-system/components/dialog.md,
// pin-pad.md; patterns/disabled-with-reason.md; WCAG 2.4.2, 2.4.3, 2.4.7, 3.3.1, 4.1.3.
import { test, expect, type Page } from '@playwright/test';
import { PHONE, TABLET, Backend, expectSaid, focused, hush, items, listen, makeOrder, realMenu, reply, said, saidIn } from './app';

test.use({ serviceWorkers: 'block' });

async function tablet(page: Page, options: { signedIn?: boolean; orders?: number; setup?: boolean; prepare?: (b: Backend) => void } = {}) {
  const menu = await realMenu(page);
  const backend = new Backend(menu);
  backend.setupRequired = !!options.setup;
  const states = ['received', 'in_progress', 'ready'];
  for (let i = 0; i < (options.orders ?? 0); i++) backend.orders.push(makeOrder(menu, 14 + i, states[i % 3]));
  options.prepare?.(backend);
  await backend.attach(page);
  await listen(page);
  if (options.signedIn) {
    await page.addInitScript(() => {
      localStorage.setItem('le.crew.session', JSON.stringify({ staff_token: 'qa-token', expires_at: new Date(Date.now() + 3_600_000).toISOString(), display_name: 'Sam', role: 'manager' }));
    });
  }
  await page.setViewportSize({ width: 1180, height: 820 });
  await page.goto(`${TABLET}/`);
  return { backend, menu };
}
async function phone(page: Page, stored: (m: any, b: Backend) => Record<string, unknown> = () => ({})) {
  const menu = await realMenu(page);
  const backend = new Backend(menu);
  const entries = stored(menu, backend);
  await backend.attach(page);
  await listen(page);
  await page.addInitScript((all) => {
    if (sessionStorage.getItem('qa.seeded')) return;
    sessionStorage.setItem('qa.seeded', '1');
    for (const [key, value] of Object.entries(all)) localStorage.setItem(key, JSON.stringify(value));
  }, entries);
  await page.setViewportSize({ width: 375, height: 812 });
  return { backend, menu };
}

const card = (page: Page, n: number) => page.getByRole('article', { name: `Order ${n}` });
const dialog = (page: Page) => page.getByRole('dialog');
const nativeOpen = (page: Page) => page.evaluate(() => !!document.querySelector('dialog')?.open);
const times = async (page: Page, text: string) => (await saidIn(page)).filter(([, t]) => t.includes(text)).length;

/** What the accessibility tree gives from live "status" regions that are not inert. */
async function exposedStatus(page: Page): Promise<string> {
  const cdp = await page.context().newCDPSession(page);
  const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as { nodes: any[] };
  const byId = new Map(nodes.map((n) => [n.nodeId, n]));
  const text = (n: any): string =>
    n.role?.value === 'StaticText' ? (n.name?.value ?? '') : (n.childIds ?? []).map((id: string) => byId.get(id)).filter(Boolean).map(text).join(' ');
  return nodes.filter((n) => !n.ignored && n.role?.value === 'status').map(text).join(' | ');
}

/** A save that waits until released, then answers with `status` (0: no reply; 200: accepted). */
function hold(backend: Backend) {
  let release!: (status: number) => void;
  const held = new Promise<number>((r) => (release = r));
  backend.onStatus = async (route, body) => {
    const status = await held;
    const id = route.request().url().split('/orders/')[1].split('/')[0];
    if (status === 200) await reply(route, { order: backend.changeStatus(id, body.to, body.reason) });
    else if (status) await reply(route, { error: { code: 'internal' } }, status);
    else await route.abort();
  };
  return release;
}

const CONFIRMS = [
  { name: 'pick-up', open: 'Mark picked up', confirm: 'Yes, picked up', keep: 'Keep as ready', done: 'Order 16 picked up.' },
  { name: 'cancel', open: 'Cancel order 16', confirm: 'Cancel this order', keep: 'Keep order', done: 'Order 16 cancelled.' },
] as const;

test.describe('issue 1: a confirm while saving (app)', () => {
  for (const c of CONFIRMS) {
    for (const end of [500, 0, 200]) {
      test(`${c.name}: Escape, scrim and forced closes while saving, then ${end || 'no reply'}`, async ({ page }, info) => {
        const { backend } = await tablet(page, { signedIn: true, orders: 3 });
        const release = hold(backend);
        const opener = card(page, 16).getByRole('button', { name: c.open });
        await opener.click();
        if (c.name === 'cancel') await dialog(page).getByLabel('Customer asked').check();
        await dialog(page).getByRole('button', { name: c.confirm }).click();
        await expect(dialog(page).getByRole('button', { name: 'Saving' })).toBeVisible();
        const stillOpen = async (how: string) => {
          await page.waitForTimeout(100);
          expect.soft(await nativeOpen(page), `open after ${how}`).toBe(true);
        };
        for (let i = 0; i < 5; i++) await page.keyboard.press('Escape');
        await stillOpen('five Escapes');
        await dialog(page).locator('p').first().click();
        await page.keyboard.press('Escape');
        await page.keyboard.press('Escape');
        await stillOpen('a tap on the text and two Escapes');
        await page.mouse.click(5, 5);
        await stillOpen('a tap on the scrim');
        for (let i = 0; i < 3; i++) {
          await page.evaluate(() => document.querySelector('dialog')!.close());
          await stillOpen(`the browser closing it (${i + 1})`);
          await expect.soft(dialog(page).getByRole('button', { name: 'Saving' }), 'focus on the confirm button after reopening').toBeFocused();
        }
        expect.soft(backend.posts.filter((p) => p.url.endsWith('/status')).length, 'one save request').toBe(1);
        await hush(page);
        release(end);
        if (end === 200) {
          await expect.soft(dialog(page)).toHaveCount(0);
          await expect.soft(card(page, 16)).toHaveCount(0);
          await expectSaid(page, c.done);
          return;
        }
        const text = end ? "That didn't save. Try again." : "We couldn't confirm that. Check what's on screen, then try again if needed.";
        await expect.soft(dialog(page).getByText(text).first(), 'the failure shows in the open dialog').toBeVisible();
        if (c.name === 'cancel') await expect.soft(dialog(page).getByLabel('Customer asked'), 'reason kept').toBeChecked();
        for (const name of [c.confirm, c.keep]) {
          await expect.soft(dialog(page).getByRole('button', { name }), `${name} is on again`).not.toHaveAttribute('aria-disabled', 'true');
        }
        await page.waitForTimeout(400); // let the button's transition from busy end before the picture
        await page.screenshot({ path: `${info.project.outputDir}/shots/after-escapes-${c.name}-${end}.jpg`, type: 'jpeg', quality: 55 });
        await page.keyboard.press('Escape');
        await expect.soft(dialog(page), 'Escape works once saving has ended').toHaveCount(0);
        await expect.soft(opener, 'focus returns to the opening button').toBeFocused();
        await opener.click();
        await expect.soft(dialog(page), 'the button opens the confirm again').toBeVisible();
      });
    }

    test(`${c.name}: closed by the browser while not saving, the button still opens it`, async ({ page }) => {
      await tablet(page, { signedIn: true, orders: 3 });
      const opener = card(page, 16).getByRole('button', { name: c.open });
      await opener.click();
      await page.evaluate(() => document.querySelector('dialog')!.close());
      await expect.soft(dialog(page), 'gone from the app too').toHaveCount(0);
      await opener.click();
      await expect.soft(dialog(page)).toBeVisible();
      for (let i = 0; i < 3; i++) await page.keyboard.press('Escape');
      await expect.soft(dialog(page)).toHaveCount(0);
      await opener.click();
      await expect.soft(dialog(page)).toBeVisible();
    });
  }
});

test.describe('issue 2: messages while a modal is open (app)', () => {
  test('new order and connection changes are written to the dialog region and exposed', async ({ page }) => {
    const { backend, menu } = await tablet(page, { signedIn: true, orders: 3 });
    await card(page, 16).getByRole('button', { name: 'Mark picked up' }).click();
    await hush(page);
    backend.place(makeOrder(menu, 29, 'received', { placed_at: new Date().toISOString() }));
    await expectSaid(page, 'New order 29.');
    expect.soft(await exposedStatus(page), 'exposed to assistive technology').toContain('New order 29.');
    backend.cut();
    await expectSaid(page, 'Reconnecting. What you see may be out of date.');
    expect.soft(await exposedStatus(page)).toContain('Reconnecting.');
    backend.down = false;
    await expectSaid(page, 'Connected again.');
    expect.soft((await saidIn(page)).filter(([where]) => where === 'app'), 'nothing to the inert region').toEqual([]);
    await dialog(page).getByRole('button', { name: 'Keep as ready' }).click();
    await hush(page);
    backend.place(makeOrder(menu, 30, 'received', { placed_at: new Date().toISOString() }));
    await expectSaid(page, 'New order 30.');
    expect.soft((await saidIn(page)).map(([where]) => where), 'back in the app region').toEqual(['app']);
    expect.soft(await exposedStatus(page)).toContain('New order 30.');
  });

  test('"not confirmed" inside the dialog is exposed', async ({ page }) => {
    const { backend } = await tablet(page, { signedIn: true, orders: 3 });
    backend.onStatus = (route) => route.abort();
    await card(page, 16).getByRole('button', { name: 'Mark picked up' }).click();
    await dialog(page).getByRole('button', { name: 'Yes, picked up' }).click();
    const text = "We couldn't confirm that. Check what's on screen, then try again if needed.";
    await expectSaid(page, text);
    expect.soft(await exposedStatus(page)).toContain(text);
  });
});

test.describe('issue 3: busy states are announced once (app)', () => {
  test('Signing in', async ({ page }) => {
    const { backend } = await tablet(page);
    backend.onSignIn = () => new Promise(() => {});
    await page.getByLabel('Sign-in name').fill('sam');
    await page.getByLabel('Sign-in name').press('Enter');
    await expect(page.locator('.le-pinfield input')).toBeFocused();
    await hush(page);
    await page.keyboard.type('1234');
    await expectSaid(page, 'Signing in');
    await page.waitForTimeout(500);
    expect.soft(await times(page, 'Signing in')).toBe(1);
  });

  test('Saving your PIN', async ({ page }) => {
    const { backend } = await tablet(page, { setup: true });
    backend.onSetup = () => new Promise(() => {});
    await page.getByLabel('Setup code').fill('ABCDE12345');
    await page.getByLabel('Choose a 4-digit PIN').fill('1234');
    await page.getByLabel('Enter the PIN again').fill('1234');
    await hush(page);
    await page.getByRole('button', { name: 'Save PIN' }).click();
    await expectSaid(page, 'Saving your PIN');
    await page.waitForTimeout(500);
    expect.soft(await times(page, 'Saving your PIN')).toBe(1);
  });

  test('Saving: in the confirm dialog, and on a sold-out button', async ({ page }) => {
    const { backend, menu } = await tablet(page, { signedIn: true, orders: 3 });
    backend.onStatus = () => new Promise(() => {});
    backend.onAvailability = () => new Promise(() => {});
    await card(page, 16).getByRole('button', { name: 'Mark picked up' }).click();
    await hush(page);
    await dialog(page).getByRole('button', { name: 'Yes, picked up' }).click();
    await expectSaid(page, 'Saving');
    expect.soft(await exposedStatus(page), 'exposed while the modal is open').toContain('Saving');
    await page.reload();
    await page.getByRole('link', { name: /^Sold out/ }).click();
    await hush(page);
    await page.getByRole('button', { name: `Mark sold out: ${items(menu)[0].name}` }).click();
    await expectSaid(page, 'Saving');
  });
});

test.describe('issue 4: setup messages are announced, with focus as flow/05 says (app)', () => {
  const CASES = [
    { name: 'empty code', fill: ['', '1234', '1234'], code: '', status: 0, text: 'Enter the setup code.', focus: 'Setup code' },
    { name: 'short PIN', fill: ['ABCDE12345', '12', '12'], code: '', status: 0, text: 'Enter 4 digits.', focus: 'Choose a 4-digit PIN' },
    { name: 'PINs differ', fill: ['ABCDE12345', '1234', '9999'], code: '', status: 0, text: "The PINs don't match. Enter them again.", focus: 'Choose a 4-digit PIN' },
    { name: 'wrong code', fill: ['ABCDE12345', '1234', '1234'], code: 'setup_code_invalid', status: 401, text: "That setup code isn't right. Check it and try again.", focus: 'Setup code' },
    { name: 'expired code', fill: ['ABCDE12345', '1234', '1234'], code: 'setup_code_expired', status: 401, text: 'That setup code has expired. Ask the person who installed the system for a new one.', focus: 'Setup code' },
    { name: 'too many tries', fill: ['ABCDE12345', '1234', '1234'], code: 'rate_limited', status: 429, text: 'Too many tries. Wait a moment, then try again.', focus: 'Save PIN' },
    { name: 'no reply', fill: ['ABCDE12345', '1234', '1234'], code: 'abort', status: 0, text: "We couldn't confirm that. Tap Save PIN again.", focus: 'Save PIN' },
    { name: 'already set up', fill: ['ABCDE12345', '1234', '1234'], code: 'setup_done', status: 409, text: 'This store is already set up. Sign in with your PIN.', focus: 'Go to sign in' },
  ];
  for (const c of CASES) {
    test(c.name, async ({ page }) => {
      const { backend } = await tablet(page, { setup: true });
      if (c.code === 'abort') backend.onSetup = (route) => route.abort();
      else if (c.code) backend.onSetup = (route) => reply(route, { error: { code: c.code } }, c.status);
      const save = async () => {
        await page.getByLabel('Setup code').fill(c.fill[0]);
        await page.getByLabel('Choose a 4-digit PIN').fill(c.fill[1]);
        await page.getByLabel('Enter the PIN again').fill(c.fill[2]);
        await hush(page);
        await page.getByRole('button', { name: 'Save PIN' }).click();
      };
      await save();
      await expectSaid(page, c.text);
      await expect.soft(page.locator('#root').getByText(c.text), 'shown').toBeVisible();
      await expect.poll(() => focused(page), { message: 'focus' }).toContain(c.focus);
      expect.soft(await page.locator('#root [role=alert]').filter({ hasText: c.text }).count(), 'not said twice').toBe(0);
      if (c.code === 'setup_done') return;
      await save();
      await expectSaid(page, c.text, `the same message again: ${c.text}`);
    });
  }
});

test.describe('issue 5: page titles (app)', () => {
  test('tablet: every screen, as flow/07 "Page titles"', async ({ page }) => {
    const { backend, menu } = await tablet(page, { signedIn: true, orders: 3 });
    await expect.soft(page).toHaveTitle('Orders (3) · LEVEL eat');
    await card(page, 16).getByRole('button', { name: 'Mark picked up' }).click();
    await expect.soft(page, 'a dialog is not a screen').toHaveTitle('Orders (3) · LEVEL eat');
    await dialog(page).getByRole('button', { name: 'Keep as ready' }).click();
    backend.place(makeOrder(menu, 29, 'received', { placed_at: new Date().toISOString() }));
    await expect.soft(page, 'follows the count').toHaveTitle('Orders (4) · LEVEL eat');
    await page.getByRole('link', { name: /^Sold out/ }).click();
    await expect.soft(page).toHaveTitle('Sold out · LEVEL eat');
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect.soft(page).toHaveTitle("Who's signing in? · LEVEL eat");
    await page.getByLabel('Sign-in name').fill('sam');
    await page.getByLabel('Sign-in name').press('Enter');
    await expect.soft(page).toHaveTitle('Enter your PIN, sam · LEVEL eat');
  });

  test('tablet: setup', async ({ page }) => {
    await tablet(page, { setup: true });
    await expect.soft(page).toHaveTitle('Set up this store · LEVEL eat');
  });

  test('phone: every screen, as flow/06 "Page titles"', async ({ page }) => {
    const { menu } = await phone(page, (m, b) => {
      const order = makeOrder(m, 14);
      b.orders.push(order);
      return {
        'le.cart': [{ item_id: items(m)[6].id, option_ids: [], quantity: 1 }],
        'le.orders': [{ order_id: order.order_id, order_token: `token-${order.order_id}`, placed_at: order.placed_at, cancelled_at: null }],
      };
    });
    const at = async (path: string, title: string) => {
      await page.goto(`${PHONE}${path}`);
      await expect.soft(page, path).toHaveTitle(`${title} · LEVEL eat`);
    };
    await at('/', 'Menu');
    await at(`/item/${items(menu)[0].id}`, items(menu)[0].name);
    await at('/item/not-on-the-menu', 'Menu');
    await at('/cart', 'Your order');
    await at('/pay', 'Payment');
    await at('/order/00000000-0000-4000-9000-000000000014', 'Order 14');
    await at('/order/00000000-0000-4000-9000-000000000099', 'Your order');
  });
});

test.describe('issue 6: focus after "Remove" (app)', () => {
  test('next line, line above, then "Browse the menu", by keyboard and visibly', async ({ page }) => {
    const { backend, menu } = await phone(page, (m) => ({
      'le.cart': items(m).slice(6, 10).map((i: any) => ({ item_id: i.id, option_ids: [], quantity: 1 })),
    }));
    const [a, b, c, d] = items(menu).slice(6, 10).map((i: any) => i.name as string);
    await page.goto(`${PHONE}/cart`);
    await expect(page.getByRole('button', { name: `Remove ${a}`, exact: true })).toBeVisible();
    backend.setAvailable('item', items(menu)[8].id, false); // c is flagged
    const remove = async (name: string) => {
      await page.getByRole('button', { name: `Remove ${name}`, exact: true }).focus();
      await page.keyboard.press('Enter');
      await page.waitForTimeout(150);
    };
    const ring = () => page.evaluate(() => {
      const s = getComputedStyle(document.activeElement!);
      return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2;
    });
    await remove(b);
    expect.soft(await focused(page), 'next line, a flagged one').toBe(`span "${c}"`);
    expect.soft(await ring(), 'focus is visible on the name').toBe(true);
    await page.keyboard.press('Tab');
    expect.soft(await focused(page), "Tab reaches that line's controls").toContain(`Remove ${c}`);
    await remove(d);
    expect.soft(await focused(page), 'at the bottom: the line above').toBe(`span "${c}"`);
    await remove(c);
    expect.soft(await focused(page)).toBe(`span "${a}"`);
    await remove(a);
    expect.soft(await focused(page), 'the only line').toBe('button "Browse the menu"');
  });
});

test.describe('issue 7: "Try again" has its reason linked (app)', () => {
  const stored = (m: any) => ({
    'le.cart': [{ item_id: items(m)[6].id, option_ids: [], quantity: 1 }],
    'le.attempt': { attempt_key: 'qaAttemptKey0000000000', started_at: new Date().toISOString(), cart: [{ item_id: items(m)[6].id, option_ids: [], quantity: 1 }], first_name: 'Testy', mobile_number: '2125550100', expected_total_cents: 463 },
  });
  const reason = (page: Page) =>
    page.getByRole('button', { name: 'Try again' }).evaluate((b) =>
      (b.getAttribute('aria-describedby') ?? '').split(' ').map((id) => {
        const el = document.getElementById(id);
        return el && el.getClientRects().length ? el.textContent : '';
      }).join(' '),
    );

  test('reconnecting, then offline', async ({ page, context }) => {
    const { backend } = await phone(page, stored);
    await page.goto(`${PHONE}/unsure`);
    await page.getByRole('heading', { level: 1 }).waitFor();
    await page.waitForTimeout(500);
    backend.cut();
    const retry = page.getByRole('button', { name: 'Try again' });
    await expect(retry).toHaveAttribute('aria-disabled', 'true', { timeout: 6000 });
    expect.soft(await reason(page)).toContain('Reconnecting. What you see may be out of date.');
    await context.setOffline(true);
    await expect.poll(() => reason(page)).toContain("You're offline. Try again once you're connected.");
    await context.setOffline(false);
  });
});

test.describe('issue 8: too many tries on the PIN pad (app)', () => {
  const WAIT = 'Too many tries. Wait a moment, then try again.';
  const PROMPT = 'Enter your PIN, sam';
  const field = (page: Page) => page.locator('.le-pinfield input');
  const key = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

  async function limited(page: Page, retry?: number) {
    const { backend } = await tablet(page);
    backend.onSignIn = (route) => reply(route, { error: { code: 'rate_limited', ...(retry ? { retry_after_seconds: retry } : {}) } }, 429);
    await page.getByLabel('Sign-in name').fill('sam');
    await page.getByLabel('Sign-in name').press('Enter');
    await expect(field(page)).toBeFocused();
    await hush(page);
    await page.keyboard.type('1234');
    await expect(page.locator('#root').getByText(WAIT)).toBeVisible();
    return backend;
  }
  async function held(page: Page) {
    for (const name of ['1', '0', 'Delete']) await expect.soft(key(page, name), `${name} off`).toHaveAttribute('aria-disabled', 'true');
    await expect.soft(key(page, 'Back')).not.toHaveAttribute('aria-disabled', 'true');
    await expect.soft(field(page)).toHaveAttribute('readonly', '');
    await expect.soft(field(page)).toHaveValue('');
  }
  async function back(page: Page) {
    await expect.soft(key(page, '1')).not.toHaveAttribute('aria-disabled', 'true');
    await expect.soft(page.locator('#root').getByText(WAIT)).toHaveCount(0);
    await expect.soft(field(page)).toBeEditable();
    await expect.soft(field(page)).toBeFocused();
    await expectSaid(page, PROMPT);
  }

  test('keys return after the time in the reply', async ({ page }) => {
    await limited(page, 3);
    await expectSaid(page, WAIT);
    await held(page);
    await expect.soft(page.getByRole('group', { name: PROMPT })).toHaveAccessibleDescription(WAIT);
    await key(page, 'Back').focus();
    await page.waitForTimeout(1500);
    await held(page);
    await hush(page);
    await page.waitForTimeout(2000);
    await back(page);
    await page.keyboard.type('12');
    await expect.soft(field(page)).toHaveValue('12');
  });

  test('with no time in the reply, after 60 seconds', async ({ page }) => {
    await page.clock.install();
    await limited(page);
    await page.clock.runFor(55_000);
    await held(page);
    await hush(page);
    await page.clock.runFor(6_000);
    await back(page);
  });

  test('offline when the time passes: keys return with the connection', async ({ page, context }) => {
    await limited(page, 2);
    await context.setOffline(true);
    await page.waitForTimeout(3000);
    await expect.soft(key(page, '1')).toHaveAttribute('aria-disabled', 'true');
    await hush(page);
    await context.setOffline(false);
    await back(page);
  });

  test('Back leaves the message and the timer behind', async ({ page }) => {
    await limited(page, 3);
    await key(page, 'Back').click();
    await expect.soft(page.getByLabel('Sign-in name')).toHaveValue('sam');
    await page.getByLabel('Sign-in name').focus();
    await hush(page);
    await page.waitForTimeout(3500);
    expect.soft(await said(page), 'no prompt from a step that was left').not.toContain(PROMPT);
    await expect.soft(page.getByLabel('Sign-in name')).toBeFocused();
  });
});

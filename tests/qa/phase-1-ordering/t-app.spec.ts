// The built tablet app. Checks against: docs/ux/phase-1-ordering/flow/03-tablet-flow.md,
// 05-tablet-states.md, 07-tablet-copy.md; contract/02-rules.md (R-CON, R-QUEUE); docs/design-system/
// components/ (dialog.md, pin-pad.md, button.md, alert.md) and patterns/; WCAG 2.2 AA.
import { test, expect, type Page } from '@playwright/test';
import { TABLET, Backend, audit, expectSaid, focused, hush, items, keyboard, listen, makeOrder, realMenu, reply, said } from './app';

// The built app registers a service worker, which would bypass the in-browser answers.
test.use({ serviceWorkers: 'block' });

async function open(page: Page, options: { signedIn?: boolean; orders?: number; setup?: boolean } = {}) {
  const menu = await realMenu(page);
  const backend = new Backend(menu);
  backend.setupRequired = !!options.setup;
  const states = ['received', 'in_progress', 'ready', 'received'];
  for (let i = 0; i < (options.orders ?? 0); i++) backend.orders.push(makeOrder(menu, 14 + i, states[i % 4]));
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
const card = (page: Page, n: number) => page.getByRole('article', { name: `Order ${n}` });
const dialog = (page: Page) => page.getByRole('dialog');
const nativeOpen = (page: Page) => page.evaluate(() => !!document.querySelector('dialog')?.open);

test.describe('tablet screens: contrast, themes, 200% text, zoom, targets, keyboard (app)', () => {
  test('setup, with errors', async ({ page }, info) => {
    await open(page, { setup: true });
    await page.getByRole('button', { name: 'Save PIN' }).click();
    // In #root: the live region on body repeats the text, as flow/05 "Setup messages are announced" asks.
    await expect(page.locator('#root').getByText('Enter the setup code.')).toBeVisible();
    expect.soft(await focused(page), 'focus on the field in error').toContain('Setup code');
    await audit(page, info, 'setup', 'tablet');
    await keyboard(page, 'setup');
  });

  test('sign-in name step and PIN step', async ({ page }, info) => {
    const { backend } = await open(page);
    await page.getByRole('button', { name: 'Next' }).click();
    await expect(page.getByText('Enter your sign-in name.')).toBeVisible();
    await audit(page, info, 'signin-name', 'tablet');
    await keyboard(page, 'sign-in name');
    backend.onSignIn = (route) => reply(route, { error: { code: 'invalid_credentials' } }, 401);
    await page.getByLabel('Sign-in name').fill('sam');
    await page.getByLabel('Sign-in name').press('Enter');
    const field = page.locator('.le-pinfield input');
    await expect.soft(field, 'focus on the PIN field when the step opens').toBeFocused();
    await page.keyboard.type('1234');
    await expect(page.getByRole('alert')).toContainText("That name or PIN isn't right. Try again.");
    await audit(page, info, 'signin-pin', 'tablet');
    await keyboard(page, 'PIN step');
    // A digit key pressed on a focused pad button, then Backspace.
    await page.getByRole('button', { name: '5', exact: true }).focus();
    await page.keyboard.press('Enter');
    await expect.soft(field).toHaveValue('5');
    await page.keyboard.press('Backspace');
    await expect.soft(field).toHaveValue('');
  });

  test('queue', async ({ page }, info) => {
    await open(page, { signedIn: true, orders: 4 });
    await expect(card(page, 17)).toBeVisible();
    await audit(page, info, 'queue', 'tablet');
    await keyboard(page, 'queue');
  });

  test('pick-up confirm', async ({ page }, info) => {
    await open(page, { signedIn: true, orders: 3 });
    await card(page, 16).getByRole('button', { name: 'Mark picked up' }).click();
    await expect.soft(page.getByRole('button', { name: 'Keep as ready' }), 'focus starts on the dismiss button').toBeFocused();
    await audit(page, info, 'pickup', 'tablet');
    await keyboard(page, 'pick-up dialog');
  });

  test('cancel dialog with no reason chosen, and a failed save', async ({ page }, info) => {
    const { backend } = await open(page, { signedIn: true, orders: 3 });
    await page.getByRole('button', { name: 'Cancel order 14' }).click();
    await expect.soft(dialog(page).getByRole('radio').first(), 'focus starts on the first reason').toBeFocused();
    await dialog(page).getByRole('button', { name: 'Cancel this order' }).click();
    await expect(dialog(page).getByText('Choose a reason.')).toBeVisible();
    await audit(page, info, 'cancel', 'tablet');
    backend.onStatus = (route) => reply(route, { error: { code: 'internal' } }, 500);
    await dialog(page).getByLabel('Customer asked').check();
    await dialog(page).getByRole('button', { name: 'Cancel this order' }).click();
    await expect(dialog(page).getByText("That didn't save. Try again.")).toBeVisible();
    await audit(page, info, 'cancel-failed', 'tablet');
    await keyboard(page, 'cancel dialog');
  });

  test('sold out, with things switched off', async ({ page }, info) => {
    const { backend, menu } = await open(page, { signedIn: true, orders: 1 });
    backend.setAvailable('item', items(menu)[1].id, false);
    await page.getByRole('link', { name: /^Sold out/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Sold out' })).toBeVisible();
    await audit(page, info, 'soldout', 'tablet');
    await keyboard(page, 'sold out');
  });

  test('queue while reconnecting', async ({ page }, info) => {
    const { backend } = await open(page, { signedIn: true, orders: 3 });
    await expect(card(page, 14)).toBeVisible();
    backend.cut();
    await expect(page.locator('#root').getByText('Reconnecting. What you see may be out of date.')).toBeVisible({ timeout: 5000 });
    for (const button of await page.locator('.rs-card__footer button').all()) await expect.soft(button).toHaveAttribute('aria-disabled', 'true');
    await audit(page, info, 'queue-reconnecting', 'tablet');
  });
});

test.describe('tablet: keyboard, focus and announcements (app)', () => {
  test('a whole order by keyboard, with arrivals and results announced', async ({ page }) => {
    const { backend, menu } = await open(page, { signedIn: true });
    await expect(page.getByText('No open orders. New orders show up here.')).toBeVisible();
    await hush(page);
    backend.place(makeOrder(menu, 14));
    await expectSaid(page, 'New order 14.');
    const next = (name: string) => card(page, 14).getByRole('button', { name });
    await next('Start order').focus();
    await page.keyboard.press('Enter');
    await expect.soft(next('Mark ready'), 'focus stays on the next step button').toBeFocused();
    await page.keyboard.press('Enter');
    await expect.soft(next('Mark picked up')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect.soft(page.getByRole('button', { name: 'Keep as ready' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect.soft(dialog(page)).toHaveCount(0);
    await expect.soft(next('Mark picked up'), 'Escape returns focus to the opening button').toBeFocused();
    await page.keyboard.press('Enter');
    await hush(page);
    await dialog(page).getByRole('button', { name: 'Yes, picked up' }).focus();
    await page.keyboard.press('Enter');
    await expectSaid(page, 'Order 14 picked up.');
    await expect.soft(page.getByRole('heading', { level: 1 }), 'the card has gone: focus on the screen title').toBeFocused();
  });

  test('Tab stays inside the open dialog', async ({ page }) => {
    await open(page, { signedIn: true, orders: 3 });
    await page.getByRole('button', { name: 'Cancel order 14' }).click();
    const outside: string[] = [];
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      const at = await page.evaluate(() => (document.activeElement === document.body || document.activeElement!.closest('dialog') ? '' : document.activeElement!.outerHTML.slice(0, 80)));
      if (at) outside.push(at);
    }
    expect.soft(outside).toEqual([]);
  });

  for (const [name, status, code, text] of [
    ['a failed save', 500, 'internal', "That didn't save. Try again."],
    ['no reply', 0, '', "We couldn't confirm that. Check what's on screen, then try again if needed."],
  ] as const) {
    test(`a problem inside the confirm dialog reaches a screen reader: ${name} (WCAG 4.1.3)`, async ({ page }) => {
      const { backend } = await open(page, { signedIn: true, orders: 3 });
      backend.onStatus = (route) => (status ? reply(route, { error: { code } }, status) : route.abort());
      await card(page, 16).getByRole('button', { name: 'Mark picked up' }).click();
      await dialog(page).getByRole('button', { name: 'Yes, picked up' }).click();
      await expect(dialog(page).getByText(text)).toBeVisible();
      await page.waitForTimeout(300);
      // What assistive technology is given: an alert, or a live region that is not made inert by the modal.
      const cdp = await page.context().newCDPSession(page);
      const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as { nodes: any[] };
      const live = nodes.filter((n) => !n.ignored && ['alert', 'status'].includes(n.role?.value)).map((n) => n.role.value);
      console.log(`LIVE ${name}: ${JSON.stringify(live)}; region text: ${await said(page)}`);
      expect.soft(live, 'a live region or alert is exposed while the modal dialog is open').not.toEqual([]);
    });
  }

  test('setup: a problem for the whole form is announced (WCAG 4.1.3)', async ({ page }) => {
    const { backend } = await open(page, { setup: true });
    backend.onSetup = (route) => reply(route, { error: { code: 'rate_limited' } }, 429);
    await page.getByLabel('Setup code').fill('ABCDE12345');
    await page.getByLabel('Choose a 4-digit PIN').fill('1234');
    await page.getByLabel('Enter the PIN again').fill('1234');
    await hush(page);
    await page.getByRole('button', { name: 'Save PIN' }).click();
    const text = 'Too many tries. Wait a moment, then try again.';
    await expect(page.locator('#root').getByText(text)).toBeVisible();
    await page.waitForTimeout(500);
    const asAlert = await page.getByRole('alert').filter({ hasText: text }).count();
    expect.soft(asAlert > 0 || (await said(page)).includes(text) || (await focused(page)).includes(text), 'announced, an alert, or focused').toBe(true);
  });

  test('setup: "PINs don\'t match" reaches a screen reader (WCAG 3.3.1, 4.1.3)', async ({ page }) => {
    await open(page, { setup: true });
    await page.getByLabel('Setup code').fill('ABCDE12345');
    await page.getByLabel('Choose a 4-digit PIN').fill('1234');
    await page.getByLabel('Enter the PIN again').fill('9999');
    await hush(page);
    await page.getByRole('button', { name: 'Save PIN' }).click();
    const text = "The PINs don't match. Enter them again.";
    await expect(page.locator('#root').getByText(text)).toBeVisible();
    await page.waitForTimeout(500);
    const describedByFocused = await page.evaluate(() =>
      (document.activeElement?.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id)?.textContent ?? '').join(' '),
    );
    expect.soft(describedByFocused.includes(text) || (await said(page)).includes(text), 'the focused field carries the error, or it is announced').toBe(true);
  });

  test('saving is announced (WCAG 4.1.3)', async ({ page }) => {
    const { backend } = await open(page, { signedIn: true, orders: 1 });
    backend.onStatus = () => new Promise(() => {});
    await hush(page);
    await card(page, 14).getByRole('button', { name: 'Start order' }).click();
    await expect(page.getByRole('button', { name: 'Saving' })).toBeVisible();
    await page.waitForTimeout(600);
    expect.soft(await said(page)).toContain('Saving');
    await expect.soft(page.locator('#root').getByText("We couldn't confirm that. Check what's on screen, then try again if needed.")).toBeVisible({ timeout: 12_000 });
  });

  test('a new order that arrives while a confirm is open reaches a screen reader (WCAG 4.1.3)', async ({ page }) => {
    const { backend, menu } = await open(page, { signedIn: true, orders: 3 });
    await card(page, 16).getByRole('button', { name: 'Mark picked up' }).click();
    await hush(page);
    backend.place(makeOrder(menu, 29, 'received', { placed_at: new Date().toISOString() }));
    await expectSaid(page, 'New order 29.');
    const cdp = await page.context().newCDPSession(page);
    const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as { nodes: any[] };
    expect.soft(nodes.filter((n) => !n.ignored && n.role?.value === 'status').length, 'the live region is exposed while the modal dialog is open').toBeGreaterThan(0);
  });

  test('sold out switching is announced and keeps focus', async ({ page }) => {
    const { menu } = await open(page, { signedIn: true });
    const name = items(menu)[0].name;
    await page.getByRole('link', { name: /^Sold out/ }).click();
    const button = page.getByRole('button', { name: `Mark sold out: ${name}` });
    await button.focus();
    await page.keyboard.press('Enter');
    await expectSaid(page, `${name} is now sold out.`);
    await expect.soft(page.getByRole('button', { name: `Put back on menu: ${name}` }), 'focus stays on the same row button').toBeFocused();
  });

  test('a change on another tablet closes the confirm and says so', async ({ page }) => {
    const { backend } = await open(page, { signedIn: true, orders: 3 });
    await card(page, 16).getByRole('button', { name: 'Mark picked up' }).click();
    await hush(page);
    backend.changeStatus(backend.orders[2].order_id, 'cancelled', 'other');
    await expect.soft(dialog(page)).toHaveCount(0);
    await expectSaid(page, 'Order 16 is already cancelled. Nothing was changed.');
  });

  test('sign out leaves no order data', async ({ page }) => {
    await open(page, { signedIn: true, orders: 2 });
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page.getByRole('heading', { name: "Who's signing in?" })).toBeVisible();
    const kept = await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }) + document.body.textContent);
    expect.soft(kept).not.toContain('Maximiliana');
    expect.soft(kept).not.toContain('qa-token');
  });

  test('portrait shows the turn message over the screen, and over an open dialog', async ({ page }) => {
    await open(page, { signedIn: true, orders: 3 });
    await card(page, 16).getByRole('button', { name: 'Mark picked up' }).click();
    await page.setViewportSize({ width: 820, height: 1180 });
    await expect.soft(page.getByRole('heading', { name: 'Turn the tablet sideways.' })).toBeVisible();
    await expect.soft(dialog(page)).toBeHidden();
    await page.setViewportSize({ width: 1180, height: 820 });
    await expect.soft(dialog(page)).toBeVisible();
  });

  test('the new-order notice can be reached when the arrival is off screen', async ({ page }) => {
    const { backend, menu } = await open(page, { signedIn: true, orders: 8 });
    await expect(card(page, 21)).toBeVisible();
    await hush(page);
    backend.place(makeOrder(menu, 29, 'received', { placed_at: new Date().toISOString() }));
    await expect.soft(page.getByText('New order below.')).toBeVisible();
    await expectSaid(page, 'New order 29.');
    await page.getByRole('button', { name: 'Show it' }).focus();
    await page.keyboard.press('Enter');
    await expect.soft(card(page, 29)).toBeInViewport();
  });

  test('each screen has its own page title (WCAG 2.4.2)', async ({ page }) => {
    await open(page, { signedIn: true });
    const queue = await page.title();
    await page.getByRole('link', { name: /^Sold out/ }).click();
    await page.getByRole('heading', { level: 1, name: 'Sold out' }).waitFor();
    expect.soft(await page.title(), 'title differs between Orders and Sold out').not.toBe(queue);
  });
});

test.describe('tablet: double Escape on a confirm (app)', () => {
  test('two quick Escapes while nothing is saving just close it', async ({ page }) => {
    await open(page, { signedIn: true, orders: 3 });
    const opener = card(page, 16).getByRole('button', { name: 'Mark picked up' });
    await opener.click();
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toHaveCount(0);
    await opener.click();
    await expect.soft(dialog(page), 'it opens again').toBeVisible();
  });

  for (const [name, finish] of [
    ['and the save then fails', 500],
    ['and no reply comes', 0],
  ] as const) {
    test(`two Escapes while saving ${name}: the dialog, its message and the button still work`, async ({ page }) => {
      const { backend } = await open(page, { signedIn: true, orders: 3 });
      let release!: () => void;
      const held = new Promise<void>((r) => (release = r));
      backend.onStatus = async (route) => {
        await held;
        if (finish) await reply(route, { error: { code: 'internal' } }, finish);
        else await route.abort();
      };
      const opener = card(page, 16).getByRole('button', { name: 'Mark picked up' });
      await opener.click();
      await dialog(page).getByRole('button', { name: 'Yes, picked up' }).click();
      await expect(page.getByRole('button', { name: 'Saving' }).first()).toBeVisible();
      await page.keyboard.press('Escape');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
      console.log(`ESC ${name}: native dialog open after two Escapes while saving: ${await nativeOpen(page)}`);
      expect.soft(await nativeOpen(page), 'the dialog stays open while saving (dialog.md "saving")').toBe(true);
      release();
      await page.waitForTimeout(800);
      expect.soft(await nativeOpen(page), 'the failed save is shown in an open dialog').toBe(true);
      if (!(await nativeOpen(page))) {
        await opener.click();
        await page.waitForTimeout(300);
        console.log(`ESC ${name}: dialog open after tapping "Mark picked up" again: ${await nativeOpen(page)}`);
        expect.soft(await nativeOpen(page), '"Mark picked up" opens the confirm again').toBe(true);
        await page.screenshot({ path: `${test.info().project.outputDir}/shots/double-escape-${finish}.jpg`, type: 'jpeg', quality: 55 });
        // Is there a way out short of a reload? The other confirm has another key, so try it.
        await card(page, 16).getByRole('button', { name: 'Cancel order 16' }).click();
        console.log(`ESC ${name}: "Cancel order" opens: ${await nativeOpen(page)}`);
        if (await nativeOpen(page)) await dialog(page).getByRole('button', { name: 'Keep order' }).click();
        await opener.click();
        await page.waitForTimeout(300);
        console.log(`ESC ${name}: "Mark picked up" after opening and closing Cancel: ${await nativeOpen(page)}`);
      }
    });
  }
});

test.describe('tablet against the running API, read only (app)', () => {
  test('a signed-out tablet reaches setup or sign-in', async ({ page }) => {
    await page.setViewportSize({ width: 1180, height: 820 });
    await page.goto(`${TABLET}/`);
    await expect(page.getByRole('heading', { name: /Who's signing in\?|Set up this store/ })).toBeVisible();
  });
});

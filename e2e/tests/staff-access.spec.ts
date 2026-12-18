/** US-14 first-run setup and US-13 sign-in by typed name, lockout and sign-out. */
import type { Page } from '@playwright/test';
import { customer, PIN, WRONG_PIN } from '../support/data.ts';
import { newSetupCode } from '../support/env.ts';
import { expect, newTablet, test } from '../support/fixtures.ts';
import { placeOrder } from '../support/phone.ts';
import {
  completeSetup,
  enterName,
  enterPin,
  fillSetup,
  orderCard,
  queueHeading,
  setupHeading,
  signIn,
  signInHeading,
} from '../support/tablet.ts';
import { shown } from '../support/ui.ts';

const wrong = "That name or PIN isn't right. Try again.";
const locked = 'This account is locked. Ask the person who installed the system to reset it.';

const signOut = async (page: Page) => {
  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await expect(signInHeading(page)).toBeVisible();
};

// US-14.1, 14.2, US-13.1, FR-AUTH-06, 07: only the one-time code sets the PIN, and only once.
test('US-14.1 US-14.2: first-run setup needs the code, which works once', async ({ browser }) => {
  const first = await newTablet(browser);
  const second = await newTablet(browser);
  await first.goto('/');
  await expect(setupHeading(first).or(signInHeading(first))).toBeVisible();
  const code = newSetupCode();
  await first.reload();
  await second.goto('/');
  await expect(setupHeading(first)).toBeVisible();
  await expect(setupHeading(second)).toBeVisible();

  await fillSetup(first, code === '0000000000' ? '1111111111' : '0000000000');
  await expect(shown(first, "That setup code isn't right. Check it and try again.")).toBeVisible();

  await first.reload();
  const name = await completeSetup(first, code);

  await fillSetup(second, code);
  await expect(shown(second, 'This store is already set up. Sign in with your PIN.')).toBeVisible();

  // The new account works by typed name and PIN.
  await signOut(first);
  await enterName(first, name);
  await enterPin(first, PIN);
  await expect(queueHeading(first)).toBeVisible();
  await first.context().close();
  await second.context().close();
});

// US-13.2, FR-AUTH-03, 04: a good sign-in resets the wrong-PIN count.
test('US-13.2: four wrong PINs, a right one, four more: not locked', async ({ tablet }) => {
  const name = await signIn(tablet);
  await signOut(tablet);
  for (let round = 0; round < 2; round++) {
    await enterName(tablet, name);
    for (let i = 0; i < 4; i++) {
      await enterPin(tablet, WRONG_PIN);
      await expect(shown(tablet, wrong)).toBeVisible();
    }
    await enterPin(tablet, PIN);
    await expect(queueHeading(tablet)).toBeVisible();
    await signOut(tablet);
  }
});

// US-13.3, FR-AUTH-03, 10: five wrong PINs lock; the right PIN is then refused.
test('US-13.3: five wrong PINs in a row lock the account', async ({ browser, tablet }) => {
  const name = await signIn(tablet);
  await signOut(tablet);
  const other = await newTablet(browser);
  await other.goto('/');
  await enterName(other, name);
  for (let i = 0; i < 4; i++) {
    await enterPin(other, WRONG_PIN);
    await expect(shown(other, wrong)).toBeVisible();
  }
  await enterPin(other, WRONG_PIN);
  await expect(shown(other, locked)).toBeVisible();
  await other.getByRole('button', { name: 'Back', exact: true }).click();
  await enterName(other, name);
  await enterPin(other, PIN);
  await expect(shown(other, locked)).toBeVisible();
  await expect(queueHeading(other)).toHaveCount(0);

  // FR-AUTH-10: the manager reset command repeats first-run setup. This also restores the account.
  const code = newSetupCode();
  await other.goto('/');
  await expect(setupHeading(other)).toBeVisible();
  await completeSetup(other, code);
  await other.context().close();
});

// US-13.4, FR-AUTH-11, NFR-SEC-03: after sign-out no order is shown, also after a reload.
test('US-13.4: signed out, the tablet shows no orders', async ({ phone, tablet }) => {
  const who = customer();
  await placeOrder(phone, who);
  await expect(orderCard(tablet, who.name)).toBeVisible();
  await signOut(tablet);
  await expect(tablet.getByText(who.name)).toHaveCount(0);
  await tablet.reload();
  await expect(signInHeading(tablet)).toBeVisible();
  await expect(tablet.getByText(who.name)).toHaveCount(0);
});

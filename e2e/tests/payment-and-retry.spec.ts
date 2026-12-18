/** US-05 payment refusals and US-06 retry without ordering twice. */
import type { Page } from '@playwright/test';
import { customer, DECLINE_CARD, SUCCESS_CARD } from '../support/data.ts';
import { expect, test } from '../support/fixtures.ts';
import { controlLink } from '../support/network.ts';
import { fillCard, openMenu, orderNumber, payButton, readyToPay } from '../support/phone.ts';
import { orderCard } from '../support/tablet.ts';
import { shown } from '../support/ui.ts';

const declined = "Your card was declined. You haven't been charged. Try another card.";

/** The server gets the next POST and answers it, but the phone never sees the reply. */
async function loseReply(page: Page): Promise<void> {
  let lost = false;
  await page.route('**/api/**', async (route) => {
    if (lost || route.request().method() !== 'POST') return route.fallback();
    lost = true;
    await route.fetch();
    await route.abort('connectionreset');
  });
}

const storage = (page: Page) => page.evaluate(() => JSON.stringify({ ...localStorage }));

// US-05.3, FR-PAY-03 to 06: the decline card and any other number make no order; all else is kept.
for (const card of [DECLINE_CARD, '1234 5678 9012 3456']) {
  test(`US-05.3: card ${card} is declined, keeping the cart, name and number`, async ({
    phone,
    tablet,
  }) => {
    const who = customer();
    await readyToPay(phone, who, { card });
    await payButton(phone).click();
    await expect(shown(phone, declined)).toBeVisible();
    await expect(phone.getByLabel('Card number')).toHaveValue('');
    await expect(phone.getByLabel('Security code')).toHaveValue('');
    await expect(phone.getByLabel('First name')).toHaveValue(who.name);
    await expect(phone.getByLabel('Mobile number')).toHaveValue(who.phone);
    // US-06.10, NFR-PRIV-05: the attempt ended, so nothing about the customer is stored.
    expect(await storage(phone)).not.toContain(who.name);
    await expect(orderCard(tablet, who.name)).toHaveCount(0);

    await fillCard(phone, SUCCESS_CARD);
    await payButton(phone).click();
    await expect(orderCard(tablet, who.name)).toHaveCount(1);
  });
}

// US-05.2, US-06.11, FR-PAY-11 to 14, R-BLOCK: invalid fields are identified and nothing is sent.
test('US-05.2 US-06.11: invalid fields send no order', async ({ phone }) => {
  const who = customer();
  await readyToPay(phone, who);
  let posts = 0;
  phone.on('request', (r) => {
    if (r.method() === 'POST' && r.url().includes('/api/')) posts++;
  });
  await phone.getByLabel('First name').fill('');
  await phone.getByLabel('Mobile number').fill('212 555 010');
  await phone.getByLabel('Card number').fill('4242 4242 4242 424');
  await phone.getByLabel('Expiry date (MM/YY)').fill('01/20');
  await phone.getByLabel('Security code').fill('12');
  await payButton(phone).click();
  for (const message of [
    'Enter your first name.',
    'Enter a US mobile number with 10 digits.',
    'Enter a card number with 16 digits.',
    'This card has expired. Use another card.',
    'Enter the 3-digit security code.',
  ]) {
    await expect(shown(phone, message)).toBeVisible();
  }
  expect(posts).toBe(0);
});

// US-06.1, 06.8, 06.10, FR-CHK-12 to 15, 21: the reply is lost; retry gives the one order.
test('US-06.1: a lost reply and a retry make exactly one order', async ({ phone, tablet }) => {
  const who = customer();
  await readyToPay(phone, who);
  await loseReply(phone);
  await payButton(phone).click();

  await expect(
    phone.getByRole('heading', { name: "Your order isn't confirmed yet" }),
  ).toBeVisible();
  // The server did accept it.
  await expect(orderCard(tablet, who.name)).toHaveCount(1);

  await phone.getByRole('button', { name: 'Try again', exact: true }).click();
  const number = await orderNumber(phone);
  await expect(orderCard(tablet, who.name)).toHaveCount(1);
  await expect(
    orderCard(tablet, who.name).getByRole('heading', { name: `Order ${number}`, exact: true }),
  ).toBeVisible();
  expect(await storage(phone)).not.toContain(who.name);

  // The phone follows that order.
  await orderCard(tablet, who.name).getByRole('button', { name: 'Start order' }).click();
  await expect(shown(phone, "We're making your order.")).toBeVisible({ timeout: 2000 });
});

// US-06.2, 06.6, FR-CHK-17, 20, 22: after a reload only the card is asked for; even the decline
// card then returns the accepted order.
test('US-06.2 US-06.6: a retry after reload asks only for card', async ({ phone, tablet }) => {
  const who = customer();
  await readyToPay(phone, who);
  await loseReply(phone);
  await payButton(phone).click();
  await expect(
    phone.getByRole('heading', { name: "Your order isn't confirmed yet" }),
  ).toBeVisible();
  expect(await storage(phone)).not.toContain('4242');

  await phone.reload();
  await expect(
    shown(phone, "Enter your card again to try again. We don't save card details."),
  ).toBeVisible();
  await expect(phone.getByLabel('First name')).toHaveCount(0);
  await expect(phone.getByLabel('Mobile number')).toHaveCount(0);
  await fillCard(phone, DECLINE_CARD);
  await phone.getByRole('button', { name: 'Try again', exact: true }).click();
  await orderNumber(phone);
  await expect(orderCard(tablet, who.name)).toHaveCount(1);
});

// US-06.4, FR-CHK-19: no reply in 10 seconds means unknown, with a retry.
test('US-06.4: after 10 seconds with no reply the outcome is unknown', async ({ phone }) => {
  await readyToPay(phone, customer());
  await phone.route('**/api/**', async (route) => {
    if (route.request().method() !== 'POST') return route.fallback();
    // Never answered.
  });
  const sent = Date.now();
  await payButton(phone).click();
  await expect(shown(phone, 'Placing your order')).toBeVisible();
  await expect(phone.getByRole('heading', { name: "Your order isn't confirmed yet" })).toBeVisible({
    timeout: 11_000,
  });
  expect(Date.now() - sent).toBeGreaterThanOrEqual(10_000);
  await expect(phone.getByRole('button', { name: 'Try again', exact: true })).toBeEnabled();
});

// US-06.3, FR-CHK-12: two taps make one order.
test('US-06.3: a double tap on Pay makes one order', async ({ phone, tablet }) => {
  const who = customer();
  await readyToPay(phone, who);
  await payButton(phone).dblclick();
  await orderNumber(phone);
  await expect(orderCard(tablet, who.name)).toHaveCount(1);
});

// US-06.11, NFR-REL-02: offline, Pay is off and nothing is queued.
test('US-06.11 NFR-REL-02: offline nothing is sent or queued', async ({ phone }) => {
  const link = await controlLink(phone);
  await openMenu(phone);
  await readyToPay(phone, customer());
  let posts = 0;
  phone.on('request', (r) => {
    if (r.method() === 'POST' && r.url().includes('/api/')) posts++;
  });
  await link.goOffline();
  await expect(shown(phone, "You can pay once you're connected.")).toBeVisible();
  await expect(payButton(phone)).toBeDisabled();
  await link.restore();
  await expect(payButton(phone)).toBeEnabled({ timeout: 5000 });
  expect(posts).toBe(0);
});

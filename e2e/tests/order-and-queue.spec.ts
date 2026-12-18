/** US-05 place an order, US-09 see it on the tablet, US-07.5 and US-08.1 on the phone. */
import { customer } from '../support/data.ts';
import { expect, test } from '../support/fixtures.ts';
import { orderHeading, orderNumber, payButton, placeOrder, readyToPay } from '../support/phone.ts';
import { orderCard, orderCards } from '../support/tablet.ts';
import { control, dollars, shown, tax } from '../support/ui.ts';

// US-05.1, US-09.1, US-17.5, FR-CHK-01, 04, 10, 11, FR-ORDER-02, FR-QUEUE-01, 03, 08,
// NFR-SYNC-01: guest checkout creates a Received order that the tablet shows within 2 seconds.
test('US-05.1 US-09.1 NFR-SYNC-01: a phone order reaches the tablet within 2 seconds', async ({
  phone,
  tablet,
}) => {
  const who = { ...customer() };
  who.phone = `+1 ${who.phone}`;
  const added = await readyToPay(phone, who, { withIngredient: true });
  await expect(shown(phone, "Pickup at the counter, as soon as it's ready.")).toBeVisible();
  const total = added.price + tax(added.price);
  await expect(payButton(phone)).toHaveText(`Pay ${dollars(total)}`);

  await payButton(phone).click();
  const card = orderCard(tablet, who.name);
  await expect(card).toBeVisible({ timeout: 2000 });

  const number = await orderNumber(phone);
  await expect(shown(phone, "We've got your order.")).toBeVisible();
  await expect(phone.getByRole('main')).toContainText(added.item);
  await expect(phone.getByRole('main')).toContainText(dollars(total));

  await expect(card.getByRole('heading', { name: `Order ${number}`, exact: true })).toBeVisible();
  await expect(card).toContainText(/Placed \d{1,2}:\d\d [AP]M/);
  await expect(card).toContainText('Received');
  await expect(card).toContainText(who.digits.slice(0, 3));
  await expect(card).toContainText(`555-${who.last4}`);
  await expect(card).toContainText(`1 x ${added.item}`);
  await expect(card).toContainText(added.ingredient!);
});

// US-09.2, US-09.3, FR-QUEUE-02, 04: oldest first; new until the status changes.
test('US-09.2 US-09.3: the queue is oldest first and marks new orders', async ({
  phone,
  tablet,
}) => {
  const first = customer();
  const second = customer();
  await placeOrder(phone, first);
  await control(phone, 'Back to menu').click();
  await placeOrder(phone, second);

  await expect(orderCard(tablet, first.name)).toBeVisible();
  await expect(orderCard(tablet, second.name)).toBeVisible();
  const texts = await orderCards(tablet).allInnerTexts();
  const at = (name: string) => texts.findIndex((t) => t.includes(name));
  expect(at(first.name)).toBeLessThan(at(second.name));

  const card = orderCard(tablet, first.name);
  await expect(card.getByText('New', { exact: true })).toBeVisible();
  await card.getByRole('button', { name: 'Start order', exact: true }).click();
  await expect(card.getByText('New', { exact: true })).toHaveCount(0);
});

// US-07.5, FR-ORDER-05, 06: no way to cancel, and no notification permission is asked for.
// US-08.1, FR-ORDER-11, 12: after a reload the current status shows.
test('US-07.5 US-08.1: no cancel or notifications, and the order survives a reload', async ({
  phone,
}) => {
  await phone.addInitScript(() => {
    const w = window as unknown as { askedToNotify?: boolean };
    if ('Notification' in window) {
      Notification.requestPermission = () => {
        w.askedToNotify = true;
        return Promise.resolve('denied');
      };
    }
  });
  await phone.reload();
  const order = await placeOrder(phone, customer());
  await expect(phone.getByRole('button', { name: /cancel/i })).toHaveCount(0);
  await expect(
    shown(
      phone,
      'This order shows only in this browser. If you lose it, give your name at the counter.',
    ),
  ).toBeVisible();
  expect(
    await phone.evaluate(() => (window as unknown as { askedToNotify?: boolean }).askedToNotify),
  ).toBeFalsy();

  await phone.reload();
  // The app may reopen on the order or on the menu with its banner.
  const banner = control(phone, `Order ${order.number}: Received`);
  await expect(banner.or(orderHeading(phone))).toBeVisible();
  if (await banner.isVisible()) await banner.click();
  await expect(shown(phone, "We've got your order.")).toBeVisible();
});

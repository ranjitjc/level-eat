/** US-07 the phone follows, US-10 the crew moves an order on. */
import { customer, pickupCustomer } from '../support/data.ts';
import { expect, newTablet, test } from '../support/fixtures.ts';
import { controlLink } from '../support/network.ts';
import { placeOrder } from '../support/phone.ts';
import { orderCard, signIn } from '../support/tablet.ts';
import { shown } from '../support/ui.ts';

// US-07.1, US-10.1, US-10.6, FR-ORDER-03, 04, FR-QUEUE-06, 12, NFR-SYNC-02: one step at a time,
// Picked up needs a confirm, and the phone shows each status within 2 seconds.
test('US-07.1 US-10.1 US-10.6: the phone follows each step, pickup is confirmed', async ({
  phone,
  tablet,
}) => {
  const who = customer();
  const { number } = await placeOrder(phone, who);
  const card = orderCard(tablet, who.name);
  const button = (name: string) => card.getByRole('button', { name, exact: true });

  await expect(button('Mark ready')).toHaveCount(0);
  await button('Start order').click();
  await expect(shown(phone, "We're making your order.")).toBeVisible({ timeout: 2000 });
  await expect(card).toContainText('In progress');

  await expect(button('Mark picked up')).toHaveCount(0);
  await button('Mark ready').click();
  await expect(shown(phone, 'Your order is ready. Pick it up at the counter.')).toBeVisible({
    timeout: 2000,
  });

  // Not confirmed: stays Ready.
  await card.getByText('Mark picked up', { exact: true }).click();
  const dialog = tablet.getByRole('dialog', { name: `Mark order ${number} picked up?` });
  await expect(dialog).toContainText(`Check the customer is ${who.name}. You can't undo this.`);
  await dialog.getByRole('button', { name: 'Keep as ready', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(card).toContainText('Ready');
  await expect(shown(phone, 'Your order is ready. Pick it up at the counter.')).toBeVisible();

  await card.getByText('Mark picked up', { exact: true }).click();
  await dialog.getByRole('button', { name: 'Yes, picked up', exact: true }).click();
  await expect(shown(phone, 'Picked up. Enjoy your food.')).toBeVisible({ timeout: 2000 });
  await expect(card).toHaveCount(0);
  await expect(shown(tablet, `Order ${number} picked up.`)).toBeVisible();
});

// US-10.2, FR-QUEUE-09, R-MASK: after pickup the data sent to a tablet has only the last 4 digits.
test('US-10.2: a picked up order reaches the tablet with only the last 4 digits', async ({
  phone,
  tablet,
}) => {
  const data: string[] = [];
  tablet.on('websocket', (ws) => ws.on('framereceived', (f) => data.push(String(f.payload))));
  tablet.on('response', (r) => {
    if (r.url().includes('/api/'))
      void r
        .text()
        .then((t) => data.push(t))
        .catch(() => {});
  });
  const who = pickupCustomer();
  const { number } = await placeOrder(phone, who);
  const full = new RegExp(`212\\D{0,3}555\\D?${who.last4}`);
  await tablet.reload();
  const card = orderCard(tablet, who.name);
  await expect(card).toBeVisible();
  // Control: the check below can see the number while the order is open.
  expect(data.some((d) => full.test(d))).toBe(true);

  await card.getByRole('button', { name: 'Start order', exact: true }).click();
  await card.getByRole('button', { name: 'Mark ready', exact: true }).click();
  await card.getByText('Mark picked up', { exact: true }).click();
  await tablet.getByRole('button', { name: 'Yes, picked up', exact: true }).click();
  await expect(shown(tablet, `Order ${number} picked up.`)).toBeVisible();

  data.length = 0;
  await tablet.reload();
  await expect(tablet.getByRole('heading', { name: /^Orders \(\d+\)$/ })).toBeVisible();
  await expect.poll(() => data.some((d) => d.includes(who.name))).toBe(true);
  expect(data.filter((d) => full.test(d))).toEqual([]);
  await expect(tablet.getByText(who.phone)).toHaveCount(0);
});

// US-10.3, FR-QUEUE-11: a tablet acting on an old status is rejected and shows the current one.
test('US-10.3: a change from an out-of-date status is rejected', async ({
  browser,
  phone,
  tablet,
}) => {
  const other = await newTablet(browser);
  const link = await controlLink(other);
  await signIn(other);
  const who = customer();
  const { number } = await placeOrder(phone, who);
  const stale = orderCard(other, who.name).getByRole('button', {
    name: 'Start order',
    exact: true,
  });
  await expect(stale).toBeVisible();

  link.mute();
  const card = orderCard(tablet, who.name);
  await card.getByRole('button', { name: 'Start order', exact: true }).click();
  await expect(card).toContainText('In progress');
  await stale.click();

  await expect(
    shown(other, `Order ${number} is already in progress. Nothing was changed.`),
  ).toBeVisible({ timeout: 2000 });
  await expect(orderCard(other, who.name)).toContainText('In progress');
  await other.context().close();
});

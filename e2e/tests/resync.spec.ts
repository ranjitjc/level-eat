/** NFR-SYNC-05, NFR-REL-01 and 02, US-07.3, 07.4, US-09.5: losing and regaining the connection. */
import { customer } from '../support/data.ts';
import { expect, newPhone, newTablet, test } from '../support/fixtures.ts';
import { controlLink } from '../support/network.ts';
import { openMenu, placeOrder } from '../support/phone.ts';
import { orderCard, signIn } from '../support/tablet.ts';
import { shown } from '../support/ui.ts';

const offline = "You're offline. What you see may be out of date.";
const reconnecting = 'Reconnecting. What you see may be out of date.';

test('US-07.3 US-07.4: an offline phone says so, then shows the current status', async ({
  browser,
  tablet,
}) => {
  const phone = await newPhone(browser);
  const link = await controlLink(phone);
  await openMenu(phone);
  const who = customer();
  await placeOrder(phone, who);

  await link.goOffline();
  await expect(shown(phone, offline)).toBeVisible({ timeout: 5000 });
  const card = orderCard(tablet, who.name);
  await card.getByRole('button', { name: 'Start order', exact: true }).click();
  await card.getByRole('button', { name: 'Mark ready', exact: true }).click();
  await expect(card).toContainText('Ready');
  await expect(shown(phone, "We've got your order.")).toBeVisible();

  await link.restore();
  await expect(shown(phone, 'Your order is ready. Pick it up at the counter.')).toBeVisible({
    timeout: 5000,
  });
  await expect(shown(phone, offline)).toBeHidden();
  await phone.context().close();
});

for (const [way, banner] of [
  ['goOffline', offline],
  ['loseServer', reconnecting],
] as const) {
  test(`US-09.5 NFR-REL-01: tablet ${way}: banner, buttons off, then orders within 5 seconds`, async ({
    browser,
    phone,
  }) => {
    const tablet = await newTablet(browser);
    const link = await controlLink(tablet);
    await signIn(tablet);
    const before = customer();
    await placeOrder(phone, before);
    const start = orderCard(tablet, before.name).getByRole('button', {
      name: 'Start order',
      exact: true,
    });
    await expect(start).toBeEnabled();

    await link[way]();
    await expect(shown(tablet, banner)).toBeVisible({ timeout: 5000 });
    await expect(orderCard(tablet, before.name)).toBeVisible();
    await expect(start).toBeDisabled();

    await openMenu(phone);
    const during = customer();
    await placeOrder(phone, during);
    await expect(orderCard(tablet, during.name)).toHaveCount(0);

    await link.restore();
    await expect(orderCard(tablet, during.name)).toBeVisible({ timeout: 5000 });
    await expect(shown(tablet, banner)).toBeHidden();
    await expect(start).toBeEnabled();
    await tablet.context().close();
  });
}

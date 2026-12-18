/** US-11 cancel with a reason; US-07.2 and US-08.2 on the phone. */
import { customer } from '../support/data.ts';
import { expect, test } from '../support/fixtures.ts';
import { placeOrder } from '../support/phone.ts';
import { orderCard } from '../support/tablet.ts';

// US-11.1, 11.2, 11.5, US-07.2, FR-ORDER-07 to 09, FR-QUEUE-13, contract "Cancel reasons".
test('US-11.1 US-11.2 US-07.2: cancel needs a reason and a confirm, and the phone shows it', async ({
  phone,
  tablet,
}) => {
  const who = customer();
  const { number } = await placeOrder(phone, who);
  const card = orderCard(tablet, who.name);
  const dialog = tablet.getByRole('dialog', { name: `Cancel order ${number}?` });
  const openCancel = () => card.getByText('Cancel order', { exact: true }).click();

  await openCancel();
  await expect(dialog).toContainText(`${who.name} will see the reason you choose.`);
  const labels = [
    'Out of an ingredient',
    'Customer asked',
    'Not collected',
    'Store closing',
    'Other',
  ];
  const reasons = dialog.getByRole('radio');
  await expect(reasons).toHaveCount(labels.length);
  for (const [i, label] of labels.entries()) {
    await expect(reasons.nth(i)).toHaveAccessibleName(label);
    await expect(reasons.nth(i)).not.toBeChecked();
  }

  await dialog.getByRole('button', { name: 'Cancel this order', exact: true }).click();
  await expect(dialog.getByText('Choose a reason.')).toBeVisible();
  await expect(phone.getByText("We've got your order.")).toBeVisible();

  await dialog.getByRole('radio', { name: 'Out of an ingredient' }).check();
  await dialog.getByRole('button', { name: 'Keep order', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(card).toContainText('Received');
  await expect(phone.getByText("We've got your order.")).toBeVisible();

  await openCancel();
  await dialog.getByRole('radio', { name: 'Out of an ingredient' }).check();
  await dialog.getByRole('button', { name: 'Cancel this order', exact: true }).click();
  await expect(phone.getByText('Your order was cancelled.')).toBeVisible({ timeout: 2000 });
  await expect(phone.getByText('We ran out of an ingredient.')).toBeVisible();
  await expect(phone.getByText("You won't be charged for this order.")).toBeVisible();
  await expect(card).toHaveCount(0);
  await expect(tablet.getByText(`Order ${number} cancelled.`)).toBeVisible();

  // US-08.2: still shown, with its reason, after a reload.
  await phone.reload();
  await expect(
    phone
      .getByText('We ran out of an ingredient.')
      .or(phone.getByText(`Order ${number}: Cancelled`)),
  ).toBeVisible();
});

// US-11.1: a Ready order can still be cancelled; a different reason reads as its own sentence.
test('US-11.1: a ready order can be cancelled', async ({ phone, tablet }) => {
  const who = customer();
  await placeOrder(phone, who);
  const card = orderCard(tablet, who.name);
  await card.getByRole('button', { name: 'Start order', exact: true }).click();
  await card.getByRole('button', { name: 'Mark ready', exact: true }).click();
  await expect(card).toContainText('Ready');
  await card.getByText('Cancel order', { exact: true }).click();
  await tablet.getByRole('radio', { name: 'Store closing' }).check();
  await tablet.getByRole('button', { name: 'Cancel this order', exact: true }).click();
  await expect(phone.getByText('The store is closing.')).toBeVisible({ timeout: 2000 });
});

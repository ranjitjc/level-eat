/** US-12 sold out and back, seen on the phone menu, item screen and cart. */
import type { Page } from '@playwright/test';
import { customer } from '../support/data.ts';
import { expect, newPhone, test } from '../support/fixtures.ts';
import {
  addBreadItem,
  addButton,
  chooseRequired,
  goToPayment,
  menuRows,
  openBreadItem,
  openCart,
  openMenu,
  optionalIngredient,
  payButton,
  placeOrder,
  readyToPay,
} from '../support/phone.ts';
import { markSoldOut, openOrders, openSoldOut, orderCard, putBack } from '../support/tablet.ts';
import { shown } from '../support/ui.ts';

/**
 * Every test shares one store, so whatever was switched off is switched on again. This is cleanup:
 * a failure here is printed, so that it doesn't replace the test's own failure. Putting things back
 * is asserted inside the tests (US-12.3, US-12.5).
 */
async function restore(tablet: Page, name: string): Promise<void> {
  try {
    await openSoldOut(tablet);
    if (await putBack(tablet, name).isVisible()) await putBack(tablet, name).click();
    await expect(markSoldOut(tablet, name)).toBeVisible();
  } catch (error) {
    console.warn(`Could not put "${name}" back on the menu: ${String(error)}`);
  }
}

// US-12.2, 12.3, US-02.5, FR-AVAIL-01, 03, 04, NFR-SYNC-03, R-AVAIL-4: a whole item.
test('US-12.2 US-12.3: a sold out item shows on menu and cart within 2 seconds, and comes back', async ({
  phone,
  tablet,
  browser,
}) => {
  const { item } = await addBreadItem(phone);
  await openCart(phone);
  const menuPhone = await newPhone(browser);
  await openMenu(menuPhone);
  const row = menuRows(menuPhone).filter({ hasText: item }).first();

  await openSoldOut(tablet);
  try {
    await markSoldOut(tablet, item).click();
    await expect(row).toContainText('Sold out', { timeout: 2000 });
    await expect(shown(phone, `${item} is sold out. Remove it to continue.`)).toBeVisible();
    await expect(shown(phone, 'Fix the sold-out items to continue.')).toBeVisible();
    await expect(goToPayment(phone)).toBeDisabled();
    await row.click();
    await expect(shown(menuPhone, `${item} is sold out.`).first()).toBeVisible();
    await expect(addButton(menuPhone)).toBeDisabled();

    await putBack(tablet, item).click();
    await expect(goToPayment(phone)).toBeEnabled({ timeout: 2000 });
    await expect(phone.getByText(`${item} is sold out. Remove it to continue.`)).toHaveCount(0);
    await expect(addButton(menuPhone)).toBeEnabled({ timeout: 2000 });
  } finally {
    await restore(tablet, item);
    await menuPhone.context().close();
  }
});

// US-12.1, US-03.6, US-02.5, FR-AVAIL-02, 04, FR-CART-07, 08: one ingredient, on the cart and on
// an open item screen.
test('US-12.1 US-03.6: a sold out ingredient flags the cart line and unselects on the open item', async ({
  phone,
  tablet,
  browser,
}) => {
  const added = await addBreadItem(phone, { withIngredient: true });
  const ingredient = added.ingredient!;
  await openCart(phone);
  const open = await newPhone(browser);
  await openMenu(open);
  await openBreadItem(open);
  await chooseRequired(open);
  const chosen = await optionalIngredient(open);
  expect(chosen.name).toBe(ingredient);
  await chosen.input.check();

  await openSoldOut(tablet);
  try {
    await markSoldOut(tablet, ingredient).click();
    await expect(shown(phone, `Sold out: ${ingredient}. Change or remove this item.`)).toBeVisible({
      timeout: 2000,
    });
    await expect(goToPayment(phone)).toBeDisabled();
    await expect(shown(open, `${ingredient} just sold out, so we took it off.`)).toBeVisible();
    await expect(chosen.input).not.toBeChecked();
    await expect(chosen.input).toBeDisabled();

    await putBack(tablet, ingredient).click();
    await expect(goToPayment(phone)).toBeEnabled({ timeout: 2000 });
    await expect(chosen.input).toBeEnabled();
    await expect(chosen.input).not.toBeChecked();
  } finally {
    await restore(tablet, ingredient);
    await open.context().close();
  }
});

// US-05.5, FR-CHK-09: it sells out as the order is sent; nothing is charged and no order is made.
test('US-05.5: an order with something just sold out is rejected and named', async ({
  phone,
  tablet,
}) => {
  const who = customer();
  const added = await readyToPay(phone, who, { withIngredient: true });
  const ingredient = added.ingredient!;
  let release = () => {};
  const held = new Promise<void>((done) => (release = done));
  await phone.route('**/api/**', async (route) => {
    if (route.request().method() === 'POST') await held;
    await route.continue();
  });
  await openSoldOut(tablet);
  try {
    await payButton(phone).click();
    await markSoldOut(tablet, ingredient).click();
    await expect(putBack(tablet, ingredient)).toBeVisible();
    release();
    await expect(
      shown(
        phone,
        `Something sold out before we got your order: ${ingredient}. You haven't been charged.`,
      ),
    ).toBeVisible();
    await openOrders(tablet);
    await expect(orderCard(tablet, who.name)).toHaveCount(0);
  } finally {
    release();
    await restore(tablet, ingredient);
  }
});

// US-12.5, US-03 R-AVAIL-5, FR-AVAIL-07: accepted orders never change.
test('US-12.5: an accepted order is not changed by a sell out', async ({ phone, tablet }) => {
  const who = customer();
  const added = await placeOrder(phone, who, { withIngredient: true });
  const ingredient = added.ingredient!;
  await openSoldOut(tablet);
  try {
    await markSoldOut(tablet, ingredient).click();
    await expect(shown(tablet, `${ingredient} is now sold out.`)).toBeVisible();
    await openOrders(tablet);
    await expect(orderCard(tablet, who.name)).toContainText(ingredient);
    await expect(orderCard(tablet, who.name)).toContainText('Received');
    await expect(phone.getByRole('main')).toContainText(ingredient);
    await openSoldOut(tablet);
    await putBack(tablet, ingredient).click();
    await expect(shown(tablet, `${ingredient} is back on the menu.`)).toBeVisible();
  } finally {
    await restore(tablet, ingredient);
  }
});

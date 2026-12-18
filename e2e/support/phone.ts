/**
 * Drives the phone app by role and the UX wording. Menu names and prices come from seed data the
 * suite doesn't know, so they are read from the screen.
 */
import { expect, type Locator, type Page } from '@playwright/test';
import { SUCCESS_CARD, type Customer } from './data.ts';
import { cents, control, escape, shown } from './ui.ts';

export async function openMenu(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Menu', exact: true })).toBeVisible();
  await expect(menuRows(page).first()).toBeVisible();
}

export const menuRows = (page: Page): Locator =>
  page
    .getByRole('main')
    .getByRole('link')
    .or(page.getByRole('main').getByRole('button'))
    .filter({ hasText: /\$\d+\.\d\d/ })
    .filter({ hasNotText: 'View your order' });

export const backToMenu = async (page: Page): Promise<void> => {
  await control(page, 'Back to menu').first().click();
  await expect(page.getByRole('heading', { name: 'Menu', exact: true })).toBeVisible();
};

export const addButton = (page: Page): Locator =>
  page.getByRole('button', { name: /^Add to order · \$\d+\.\d\d$/ });

export const breadGroup = (page: Page): Locator =>
  page.getByRole('group', { name: 'Bread', exact: true });

/** Opens the nth (from 0) item that has a Bread group, and returns its name. */
export async function openBreadItem(page: Page, nth = 0): Promise<string> {
  const count = await menuRows(page).count();
  let found = 0;
  for (let i = 0; i < count; i++) {
    await menuRows(page).nth(i).click();
    await expect(addButton(page)).toBeVisible();
    if ((await breadGroup(page).count()) > 0 && found++ === nth) {
      return (await page.getByRole('heading', { level: 1 }).innerText()).trim();
    }
    await backToMenu(page);
  }
  throw new Error(`The menu has no build-your-own item number ${nth + 1}.`);
}

/** The option's name: its label without the price and the sold-out mark. */
export async function optionName(input: Locator): Promise<string> {
  const text = await input.evaluate(
    (el) => (el as HTMLInputElement).labels?.[0]?.textContent ?? '',
  );
  return text.replace(/\+?\$\d+\.\d\d|Sold out/g, '').trim();
}

/** Picks the first bread and whatever else the other groups' minimums need. */
export async function chooseRequired(page: Page): Promise<void> {
  await breadGroup(page).getByRole('radio', { disabled: false }).first().check();
  const groups = page.getByRole('main').getByRole('group');
  for (let i = 0; i < (await groups.count()); i++) {
    const group = groups.nth(i);
    // Bread is a radio group, chosen above; its "Choose 1" hint is not a checkbox minimum.
    if ((await group.getByRole('radio').count()) > 0) continue;
    const min = (await group.innerText()).match(/Choose (\d+)/)?.[1];
    const boxes = group.getByRole('checkbox', { disabled: false });
    for (let n = 0; n < Number(min ?? 0); n++) await boxes.nth(n).check();
  }
}

/** The first optional ingredient that can be chosen on the open item. */
export async function optionalIngredient(page: Page): Promise<{ input: Locator; name: string }> {
  const groups = page
    .getByRole('main')
    .getByRole('group')
    .filter({ hasText: /Optional, up to/ });
  const name = await optionName(groups.getByRole('checkbox', { disabled: false }).first());
  // Found by name, so the locator stays on this ingredient when it is later switched off.
  return { input: groups.getByRole('checkbox', { name: new RegExp(`^${escape(name)}`) }), name };
}

export interface Added {
  item: string;
  /** Unit price in cents, as shown on the add button. */
  price: number;
  ingredient?: string;
}

export async function addBreadItem(
  page: Page,
  opts: { nth?: number; withIngredient?: boolean } = {},
): Promise<Added> {
  const item = await openBreadItem(page, opts.nth);
  await chooseRequired(page);
  let ingredient: string | undefined;
  if (opts.withIngredient) {
    const chosen = await optionalIngredient(page);
    await chosen.input.check();
    ingredient = chosen.name;
  }
  const price = cents(await addButton(page).innerText());
  await addButton(page).click();
  await expect(shown(page, `${item} added to your order.`)).toBeVisible();
  return { item, price, ingredient };
}

export const openCart = async (page: Page): Promise<void> => {
  await control(page, /^View your order \(\d+\) · \$\d+\.\d\d$/).click();
  await expect(page.getByRole('heading', { name: 'Your order', exact: true })).toBeVisible();
};

export const goToPayment = (page: Page): Locator => control(page, 'Go to payment');
export const payButton = (page: Page): Locator =>
  page.getByRole('button', { name: /^Pay \$\d+\.\d\d$/ });

export async function fillCard(page: Page, card = SUCCESS_CARD): Promise<void> {
  await page.getByLabel('Card number').fill(card);
  await page.getByLabel('Expiry date (MM/YY)').fill('12/34');
  await page.getByLabel('Security code').fill('123');
}

export async function fillPayment(page: Page, who: Customer, card = SUCCESS_CARD): Promise<void> {
  await expect(page.getByRole('heading', { name: 'Payment', exact: true })).toBeVisible();
  await page.getByLabel('First name').fill(who.name);
  await page.getByLabel('Mobile number').fill(who.phone);
  await fillCard(page, card);
}

/** Adds one item and fills the payment form, stopping before Pay. */
export async function readyToPay(
  page: Page,
  who: Customer,
  opts: { card?: string; withIngredient?: boolean } = {},
): Promise<Added> {
  const added = await addBreadItem(page, { withIngredient: opts.withIngredient });
  await openCart(page);
  await goToPayment(page).click();
  await fillPayment(page, who, opts.card);
  return added;
}

export const orderHeading = (page: Page): Locator =>
  page.getByRole('heading', { name: /^Order \d+$/ });

export async function orderNumber(page: Page): Promise<number> {
  await expect(orderHeading(page)).toBeVisible();
  return Number((await orderHeading(page).innerText()).replace(/\D/g, ''));
}

export async function placeOrder(
  page: Page,
  who: Customer,
  opts: { withIngredient?: boolean } = {},
): Promise<Added & { number: number }> {
  const added = await readyToPay(page, who, opts);
  await payButton(page).click();
  return { ...added, number: await orderNumber(page) };
}

/** US-01 browse the menu, US-02 build an item, US-03.4 totals, at phone size. */
import { expect, test } from '../support/fixtures.ts';
import {
  addBreadItem,
  addButton,
  backToMenu,
  breadGroup,
  chooseRequired,
  menuRows,
  openBreadItem,
  openCart,
} from '../support/phone.ts';
import { openSoldOut } from '../support/tablet.ts';
import { cents, dollars, tax } from '../support/ui.ts';

// US-01.1, FR-MENU-01: each category shows its items with names and prices in USD.
test('US-01.1: the menu lists categories with named, priced items', async ({ phone }) => {
  expect(await phone.getByRole('heading', { level: 2 }).count()).toBeGreaterThanOrEqual(3);
  const rows = await menuRows(phone).allInnerTexts();
  for (const row of rows) {
    expect(row).toMatch(/\$\d+\.\d\d/);
    expect(row.replace(/\$\d+\.\d\d|Sold out/g, '').trim()).not.toBe('');
  }
});

// US-01.2, FR-MENU-06: at least 6 build-your-own items, 4 breads and 20 ingredients.
test('US-01.2: the seeded menu is big enough', async ({ phone, tablet }) => {
  const count = await menuRows(phone).count();
  let built = 0;
  const breads = new Set<string>();
  for (let i = 0; i < count; i++) {
    await menuRows(phone).nth(i).click();
    await expect(addButton(phone)).toBeVisible();
    if ((await breadGroup(phone).count()) > 0) {
      built++;
      for (const label of await breadGroup(phone).locator('label').allInnerTexts()) {
        breads.add(label.replace(/\+?\$\d+\.\d\d|Sold out/g, '').trim());
      }
    }
    await backToMenu(phone);
  }
  expect(built).toBeGreaterThanOrEqual(6);
  expect(breads.size).toBeGreaterThanOrEqual(4);

  await openSoldOut(tablet);
  // Every row has one button; items are the menu rows, the rest are ingredients.
  const buttons = tablet.getByRole('button', { name: /^(Mark sold out|Put back on menu)/ });
  await expect(buttons.first()).toBeVisible();
  expect((await buttons.count()) - count).toBeGreaterThanOrEqual(20);
});

// US-02.1, FR-MENU-07: no bread chosen, so the item is not added and the group is named.
test('US-02.1: an item with no bread is not added', async ({ phone }) => {
  await openBreadItem(phone);
  await addButton(phone).click();
  await expect(phone.getByText('Choose a bread.')).toBeVisible();
  await backToMenu(phone);
  await expect(phone.getByText(/^View your order/)).toHaveCount(0);
});

// US-02.2, FR-MENU-04: picking another bread leaves only one selected.
test('US-02.2: only one bread stays selected', async ({ phone }) => {
  await openBreadItem(phone);
  const breads = breadGroup(phone).getByRole('radio');
  await breads.nth(0).check();
  await breads.nth(1).check();
  await expect(breads.nth(1)).toBeChecked();
  await expect(breads.nth(0)).not.toBeChecked();
});

// US-02.3, FR-MENU-05: the shown price rises by exactly the option's price.
test('US-02.3: a priced option raises the price by its price', async ({ phone }) => {
  await openBreadItem(phone);
  await chooseRequired(phone);
  const before = cents(await addButton(phone).innerText());
  const boxes = phone.getByRole('main').getByRole('checkbox');
  for (let i = 0; i < (await boxes.count()); i++) {
    const box = boxes.nth(i);
    const label = await box.evaluate(
      (el) => (el as HTMLInputElement).labels?.[0]?.textContent ?? '',
    );
    if (!/\+\$\d/.test(label) || !(await box.isEnabled()) || (await box.isChecked())) continue;
    await box.check();
    await expect(addButton(phone)).toHaveText(`Add to order · ${dollars(before + cents(label))}`);
    return;
  }
  throw new Error('This item has no priced option to choose.');
});

// US-02.4, FR-MENU-03: at a group's maximum nothing more in it can be selected.
test('US-02.4: a full group takes no more selections', async ({ phone }) => {
  await openBreadItem(phone);
  const group = phone
    .getByRole('main')
    .getByRole('group')
    .filter({ hasText: /(up to|Choose \d+ to) \d+/ })
    .first();
  const max = Number((await group.innerText()).match(/(?:up to|to) (\d+)/)?.[1]);
  const boxes = group.getByRole('checkbox');
  expect(await boxes.count()).toBeGreaterThan(max);
  for (let i = 0; i < max; i++) await boxes.nth(i).check();
  await expect(
    group.getByText(`You've chosen ${max}. Remove one to choose another.`),
  ).toBeVisible();
  await expect(boxes.nth(max)).toBeDisabled();
});

// US-03.4, FR-CART-01, 05, FR-CHK-05, 06, R-TAX: two lines, subtotal, tax, total and no tip.
test('US-03.4: the cart adds up several items with 8.875% tax and no tip', async ({ phone }) => {
  const first = await addBreadItem(phone);
  const second = await addBreadItem(phone, { nth: 1 });
  await openCart(phone);
  await expect(phone.getByText(first.item)).toBeVisible();
  await expect(phone.getByText(second.item)).toBeVisible();
  const subtotal = first.price + second.price;
  const main = phone.getByRole('main');
  await expect(main).toContainText(new RegExp(`Subtotal\\s*\\${dollars(subtotal)}`));
  await expect(main).toContainText(
    new RegExp(`Sales tax \\(8\\.875%\\)\\s*\\${dollars(tax(subtotal))}`),
  );
  await expect(main).toContainText(new RegExp(`Total\\s*\\${dollars(subtotal + tax(subtotal))}`));
  await expect(phone.getByText(/\btip\b/i)).toHaveCount(0);
});

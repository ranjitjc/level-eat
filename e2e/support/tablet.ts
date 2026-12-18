/** Drives the crew tablet by role and the UX wording. */
import { expect, type Locator, type Page } from '@playwright/test';
import { PIN } from './data.ts';
import { newSetupCode, saveSignInName, savedSignInName } from './env.ts';
import { control, escape } from './ui.ts';

export const setupHeading = (page: Page): Locator =>
  page.getByRole('heading', { name: 'Set up this store', exact: true });
export const signInHeading = (page: Page): Locator =>
  page.getByRole('heading', { name: "Who's signing in?", exact: true });
export const queueHeading = (page: Page): Locator =>
  page.getByRole('heading', { name: /^Orders \(\d+\)$/ });

export async function fillSetup(page: Page, code: string, pin = PIN): Promise<void> {
  await page.getByLabel('Setup code', { exact: true }).fill(code);
  await page.getByLabel('Choose a 4-digit PIN').fill(pin);
  await page.getByLabel('Enter the PIN again').fill(pin);
  await page.getByRole('button', { name: 'Save PIN', exact: true }).click();
}

/** First-run setup on a tablet showing T-SETUP. Returns the manager's sign-in name. */
export async function completeSetup(page: Page, code: string): Promise<string> {
  await fillSetup(page, code);
  await expect(queueHeading(page)).toBeVisible();
  await expect(page.getByText('Your PIN is saved.')).toBeVisible();
  const notice = page.getByText(/Your sign-in name is .+\./);
  const name = (await notice.innerText()).match(/Your sign-in name is (.+?)\./)?.[1];
  if (!name) throw new Error('The setup notice does not give the sign-in name.');
  saveSignInName(name);
  return name;
}

export async function enterName(page: Page, name: string): Promise<void> {
  await page.getByLabel('Sign-in name').fill(name);
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: `Enter your PIN, ${name}`, exact: true }),
  ).toBeVisible();
}

export async function enterPin(page: Page, pin: string): Promise<void> {
  for (const digit of pin) await page.getByRole('button', { name: digit, exact: true }).click();
}

/**
 * Leaves the tablet signed in as the manager, whatever state the store is in: first run, a PIN set
 * earlier in this run, or a PIN this run doesn't know (manager reset, then setup).
 */
export async function signIn(page: Page): Promise<string> {
  await page.goto('/');
  await expect(setupHeading(page).or(signInHeading(page)).or(queueHeading(page))).toBeVisible();
  const known = savedSignInName();
  if ((await queueHeading(page).isVisible()) && known) return known;
  if ((await signInHeading(page).isVisible()) && known) {
    await enterName(page, known);
    await enterPin(page, PIN);
    // An earlier failed test may have left the account locked; reset it then.
    const locked = page.getByText(/^This account is locked\./);
    await expect(queueHeading(page).or(locked)).toBeVisible();
    if (await queueHeading(page).isVisible()) return known;
    await page.goto('/');
  }
  const code = newSetupCode();
  await page.reload();
  await expect(setupHeading(page)).toBeVisible();
  return completeSetup(page, code);
}

export const orderCards = (page: Page): Locator => page.getByRole('article');
export const orderCard = (page: Page, customerName: string): Locator =>
  orderCards(page).filter({ hasText: customerName });

export async function openSoldOut(page: Page): Promise<void> {
  await control(page, /^Sold out \(\d+\)$/).click();
  await expect(page.getByRole('heading', { name: 'Sold out', exact: true })).toBeVisible();
}

export async function openOrders(page: Page): Promise<void> {
  await control(page, /^Orders \(\d+\)$/).click();
  await expect(queueHeading(page)).toBeVisible();
}

export const markSoldOut = (page: Page, name: string): Locator =>
  page.getByRole('button', { name: new RegExp(`^Mark sold out\\b.*${escape(name)}$`) });
export const putBack = (page: Page, name: string): Locator =>
  page.getByRole('button', { name: new RegExp(`^Put back on menu\\b.*${escape(name)}$`) });

/** Fixtures: a phone and a landscape tablet, each in its own browser context. */
import { test as base, expect, type Browser, type Page } from '@playwright/test';
import { CREW_URL, CUSTOMER_URL, SCRIPTS } from './env.ts';
import { signIn } from './tablet.ts';
import { openMenu } from './phone.ts';

export { expect };

async function reachable(url: string): Promise<boolean> {
  try {
    return (await fetch(url, { signal: AbortSignal.timeout(3000) })).ok;
  } catch {
    return false;
  }
}

export async function newPhone(browser: Browser): Promise<Page> {
  const context = await browser.newContext({
    baseURL: CUSTOMER_URL,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    locale: 'en-US',
    timezoneId: 'America/New_York',
  });
  return context.newPage();
}

export async function newTablet(browser: Browser): Promise<Page> {
  const context = await browser.newContext({
    baseURL: CREW_URL,
    viewport: { width: 1280, height: 800 },
    hasTouch: true,
    locale: 'en-US',
    timezoneId: 'America/New_York',
  });
  return context.newPage();
}

interface Fixtures {
  appRunning: void;
  /** A phone on the menu. */
  phone: Page;
  /** A tablet signed in as the manager, on the queue. */
  tablet: Page;
}

export const test = base.extend<Fixtures>({
  // Fails every test with the reason, so a run without the app reports real counts.
  appRunning: [
    // Playwright needs a destructuring pattern here, even an empty one.
    // eslint-disable-next-line no-empty-pattern
    async ({}, use) => {
      for (const url of [CUSTOMER_URL, CREW_URL]) {
        if (!(await reachable(url))) {
          throw new Error(
            `The app is not running at ${url}. The suite starts it with "pnpm ${SCRIPTS.serve}" once that script and both apps exist.`,
          );
        }
      }
      await use();
    },
    { auto: true },
  ],
  phone: async ({ browser, appRunning: _ }, use) => {
    const page = await newPhone(browser);
    await openMenu(page);
    await use(page);
    await page.context().close();
  },
  tablet: async ({ browser, appRunning: _ }, use) => {
    const page = await newTablet(browser);
    await signIn(page);
    await use(page);
    await page.context().close();
  },
});

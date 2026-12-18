import { defineConfig, type ReporterDescription } from '@playwright/test';
import { join } from 'node:path';
import { appsExist, CREW_URL, hasScript, root, SCRIPTS } from './support/env.ts';

/**
 * `pnpm test:e2e` (e2e/run.ts) sets E2E_RUN_DIR to a new folder under e2e/runs/: the HTML report,
 * the JSON and JUnit results and (for failed tests only) traces and screenshots go there. Without
 * it (plain `playwright test`), only the list output and the old test-results folder are used.
 */
const runDir = process.env['E2E_RUN_DIR'];
const reporter: ReporterDescription[] = runDir
  ? [
      ['list'],
      ['html', { outputFolder: join(runDir, 'report'), open: 'never' }],
      ['json', { outputFile: join(runDir, 'results.json') }],
      ['junit', { outputFile: join(runDir, 'results.xml') }],
    ]
  : [['list']];

/**
 * End-to-end acceptance tests, written by the Test Author agent from the requirements (e2e/README.md).
 * `pnpm e2e:serve` (Backend Build) gives a fresh test database and starts the API and both apps.
 * Set E2E_EXTERNAL_APP=1 to use apps that are already running (E2E_CUSTOMER_URL, E2E_CREW_URL).
 *
 * One worker: every test shares one store, and tests change what is sold out and who is signed in.
 */
const startApp = !process.env['E2E_EXTERNAL_APP'] && hasScript(SCRIPTS.serve) && appsExist();

export default defineConfig({
  testDir: './tests',
  outputDir: runDir ? join(runDir, 'artifacts') : './test-results',
  globalSetup: './support/global-setup.ts',
  ...(startApp
    ? {
        webServer: {
          command: `pnpm run ${SCRIPTS.serve}`,
          cwd: root,
          url: CREW_URL,
          reuseExistingServer: false,
          timeout: 120_000,
        },
      }
    : {}),
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter,
  use: {
    browserName: 'chromium',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    locale: 'en-US',
  },
});

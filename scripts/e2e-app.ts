/**
 * The app as the end-to-end suite needs it, on its own database (never the development one):
 *   serve          a fresh database, sample data, the store always open, then the API and both apps
 *   setup-code     print a new setup code (refused once the manager has a PIN)
 *   reset-manager  clear the manager's PIN and print a new setup code
 */
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { startApps } from './apps.ts';
import { ensureEnv, root, run, startDatabase } from './env.ts';

const base = ensureEnv();
const url = new URL(base['DATABASE_URL'] ?? '');
url.pathname = '/leveleat_e2e';
const env: Record<string, string> = {
  ...base,
  DATABASE_URL: url.toString(),
  APP_ENV: 'test',
  STORE_ALWAYS_OPEN: 'true',
  HOST: '127.0.0.1',
  PORT: '3000',
  ALLOWED_ORIGINS: 'http://localhost:5173,http://localhost:5174',
  // PINs made during a run are thrown away with the database.
  PIN_PEPPER: base['E2E_PIN_PEPPER'] ?? randomBytes(32).toString('hex'),
};
const cli = join(root, 'apps/api/src/cli.ts');

const action = process.argv[2];
if (action === 'serve') {
  startDatabase(env);
  run('node', [cli, 'recreate-test-database'], env);
  run('node', [cli, 'migrate'], env);
  run('node', [cli, 'seed'], env);
  startApps(env, false);
} else if (action === 'setup-code' || action === 'reset-manager') {
  run('node', [cli, action], env);
} else {
  console.error('Usage: node scripts/e2e-app.ts serve | setup-code | reset-manager');
  process.exit(1);
}

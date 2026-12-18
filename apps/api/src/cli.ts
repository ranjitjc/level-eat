/** `node src/cli.ts <command>`: migrations, seed and the operator's commands. */
import { DEFAULT_STORE_ID } from '@level-eat/shared';
import { CommandError, createSetupCode, resetManager, storeHoursCommand } from './commands.ts';
import { loadConfig, loadPurgeConfig } from './config.ts';
import { migrateDatabase, openDatabase, recreateDatabase } from './db/client.ts';
import { stores } from './db/schema.ts';
import { safeError } from './log.ts';
import { purgeStore } from './purge.ts';
import { seed } from './seed/seed.ts';

const [command, ...args] = process.argv.slice(2);

async function purge() {
  const { databaseUrl, purgeAgeDays } = loadPurgeConfig();
  const { db, close } = openDatabase(databaseUrl);
  try {
    const age = args.includes('--all') ? 'all' : purgeAgeDays;
    for (const { id } of await db.select({ id: stores.id }).from(stores)) {
      const result = await purgeStore(db, id, new Date(), age);
      process.stdout.write(`Purged ${result.orders} orders.\n`);
    }
  } finally {
    await close();
  }
}

async function run() {
  if (command === 'purge') return purge();
  const config = loadConfig();
  if (command === 'recreate-test-database') {
    if (config.appEnv !== 'test') throw new CommandError('Only with APP_ENV=test.');
    return recreateDatabase(config.databaseUrl);
  }
  const { db, close } = openDatabase(config.databaseUrl);
  try {
    if (command === 'migrate') await migrateDatabase(db);
    else if (command === 'seed') await seed(db);
    else if (command === 'setup-code' || command === 'reset-manager') {
      const issue = command === 'setup-code' ? createSetupCode : resetManager;
      // Straight to the operator's terminal, never through the logger.
      const code = await issue(db, DEFAULT_STORE_ID);
      process.stdout.write(`Setup code (works once, for 24 hours): ${code}\n`);
    } else if (command === 'hours') {
      process.stdout.write(`${await storeHoursCommand(db, DEFAULT_STORE_ID, args)}\n`);
    } else {
      throw new CommandError(
        'Commands: migrate, seed, setup-code, reset-manager, hours, purge [--all].',
      );
    }
  } finally {
    await close();
  }
}

run().catch((error: unknown) => {
  if (error instanceof CommandError) console.error(error.message);
  else if (error instanceof Error && error.message.startsWith('Missing or invalid settings')) {
    console.error(error.message);
  } else console.error('Command failed.', safeError(error));
  process.exit(1);
});

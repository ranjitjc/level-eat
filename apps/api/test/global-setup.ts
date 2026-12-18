import { migrateDatabase, openDatabase, recreateDatabase } from '../src/db/client.ts';
import { testDatabaseUrl } from './database-url.ts';

export default async function setup() {
  const url = testDatabaseUrl();
  try {
    await recreateDatabase(url);
  } catch (error) {
    throw new Error('PostgreSQL is not reachable. Run "pnpm db:up".', { cause: error });
  }
  const database = openDatabase(url);
  await migrateDatabase(database.db);
  await database.close();
}

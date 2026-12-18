import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { join } from 'node:path';
import pg from 'pg';
import * as schema from './schema.ts';

export function openDatabase(connectionString: string, onError?: (code?: string) => void) {
  const pool = new pg.Pool({ connectionString, max: 10 });
  // An idle connection the server closed must not crash the process.
  pool.on('error', (error) => onError?.(error.code));
  const db = drizzle(pool as never, { schema });
  return { db, pool, close: () => pool.end() };
}

export type Database = ReturnType<typeof openDatabase>['db'];
export type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0];
export type Queryable = Database | Transaction;

export async function migrateDatabase(db: Database): Promise<void> {
  await migrate(db, { migrationsFolder: join(import.meta.dirname, '../../drizzle') });
}

/** A fresh database for tests. Refuses any name that does not end in `_test` or `_e2e`. */
export async function recreateDatabase(connectionString: string): Promise<void> {
  const url = new URL(connectionString);
  const name = url.pathname.slice(1);
  if (!/^[a-z0-9_]+_(test|e2e)$/.test(name)) {
    throw new Error('Only a database whose name ends in _test or _e2e can be recreated.');
  }
  url.pathname = '/postgres';
  const client = new pg.Client({ connectionString: url.toString() });
  await client.connect();
  try {
    await client.query(`drop database if exists "${name}" with (force)`);
    await client.query(`create database "${name}"`);
  } finally {
    await client.end();
  }
}

/** The test database: the configured server, in a database of its own. */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseEnv } from 'node:util';

export function testDatabaseUrl(): string {
  const file = join(import.meta.dirname, '../../../.env');
  const fromFile = existsSync(file) ? parseEnv(readFileSync(file, 'utf8')) : {};
  const value = process.env['DATABASE_URL'] ?? fromFile['DATABASE_URL'];
  if (!value) throw new Error('No DATABASE_URL. Run "pnpm setup:env" and "pnpm db:up".');
  const url = new URL(value);
  url.pathname = '/leveleat_test';
  return url.toString();
}

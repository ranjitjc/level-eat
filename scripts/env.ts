/** Shared by the dev scripts: the local .env file and the Docker database. */
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseEnv } from 'node:util';

export const root = resolve(import.meta.dirname, '..');

/** The example file with fresh random secrets in it. */
export function renderEnv(example: string, password: string, pepper: string): string {
  return example
    .replaceAll('change-me', password)
    .replace('replace-with-at-least-32-random-bytes', pepper);
}

/** Writes .env if there is none (never overwrites), then returns it merged under process.env. */
export function ensureEnv(): Record<string, string> {
  const file = join(root, '.env');
  if (!existsSync(file)) {
    const example = readFileSync(join(root, '.env.example'), 'utf8');
    const text = renderEnv(
      example,
      randomBytes(18).toString('hex'),
      randomBytes(32).toString('hex'),
    );
    writeFileSync(file, text, { flag: 'wx', mode: 0o600 });
    console.log('Wrote .env with new random secrets.');
  }
  const fromFile = parseEnv(readFileSync(file, 'utf8')) as Record<string, string>;
  return { ...fromFile, ...(process.env as Record<string, string>) };
}

export function run(command: string, args: string[], env: Record<string, string>): void {
  const result = spawnSync(command, args, { cwd: root, env, stdio: 'inherit' });
  if (result.status !== 0) throw new Error(`"${command} ${args.join(' ')}" failed.`);
}

export function startDatabase(env: Record<string, string>): void {
  // stdout stays clean for the commands whose output is read by the e2e suite.
  const result = spawnSync('docker', ['compose', 'up', '-d', '--wait', 'db'], {
    cwd: root,
    env,
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  if (result.status !== 0) throw new Error('Could not start PostgreSQL. Is Docker running?');
}

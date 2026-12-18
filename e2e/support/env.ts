/**
 * Where the app under test is, and the commands the suite needs from the backend. The three
 * scripts are a request to Backend Build (docs/reviews/develop/02-test-author.md, "Needs").
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

export const root = resolve(import.meta.dirname, '../..');
export const CUSTOMER_URL = process.env['E2E_CUSTOMER_URL'] ?? 'http://localhost:5173';
export const CREW_URL = process.env['E2E_CREW_URL'] ?? 'http://localhost:5174';

/** Root package.json scripts the suite calls. */
export const SCRIPTS = {
  serve: 'e2e:serve',
  setupCode: 'e2e:setup-code',
  resetManager: 'e2e:reset-manager',
} as const;

export function hasScript(name: string): boolean {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
    scripts?: Record<string, string>;
  };
  return Boolean(pkg.scripts?.[name]);
}

export const appsExist = (): boolean =>
  existsSync(join(root, 'apps/customer')) && existsSync(join(root, 'apps/crew'));

function run(script: string): string {
  if (!hasScript(script)) {
    throw new Error(`The root package.json has no "${script}" script yet (Backend Build).`);
  }
  return execFileSync('pnpm', ['--silent', 'run', script], { cwd: root, encoding: 'utf8' });
}

/** A new one-time setup code: first run, or after the manager reset command (FR-AUTH-07, 10). */
export function newSetupCode(): string {
  let output: string;
  try {
    output = run(SCRIPTS.setupCode);
  } catch {
    // The setup-code command refuses once the manager has a PIN (ADR 0004): reset instead.
    output = run(SCRIPTS.resetManager);
  }
  // ADR 0004: 10 characters of Crockford base32.
  const code = output.match(/\b[0-9A-HJKMNP-TV-Z]{10}\b/)?.[0];
  if (!code) throw new Error('No 10 character setup code in the command output.');
  return code;
}

/** The manager's sign-in name, learnt at setup; kept in a file because workers restart. */
const stateFile = join(tmpdir(), 'level-eat-e2e-state.json');

export function saveSignInName(signInName: string): void {
  writeFileSync(stateFile, JSON.stringify({ signInName }));
}

export function savedSignInName(): string | undefined {
  if (!existsSync(stateFile)) return undefined;
  return (JSON.parse(readFileSync(stateFile, 'utf8')) as { signInName?: string }).signInName;
}

export function clearState(): void {
  writeFileSync(stateFile, '{}');
}

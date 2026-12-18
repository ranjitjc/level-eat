/** Starts the API and whichever client apps exist, and stops them together. */
import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './env.ts';

export function startApps(env: Record<string, string>, watch: boolean): void {
  const children: ChildProcess[] = [];
  const stop = (code: number) => {
    for (const child of children) child.kill('SIGTERM');
    process.exit(code);
  };
  process.on('SIGINT', () => stop(0));
  process.on('SIGTERM', () => stop(0));

  const start = (command: string, args: string[], cwd: string) => {
    const child = spawn(command, args, { cwd, env, stdio: 'inherit' });
    child.on('exit', (code) => stop(code ?? 1));
    children.push(child);
  };

  start('node', [...(watch ? ['--watch'] : []), 'src/main.ts'], join(root, 'apps/api'));
  for (const app of ['customer', 'crew']) {
    const dir = join(root, 'apps', app);
    if (existsSync(join(dir, 'package.json'))) start('pnpm', ['run', 'dev'], dir);
    else console.log(`apps/${app} does not exist yet: not started.`);
  }
}

/** `pnpm dev`: database, migrations, sample data, then the API and both apps. */
import { join } from 'node:path';
import { startApps } from './apps.ts';
import { ensureEnv, root, run, startDatabase } from './env.ts';

const env = ensureEnv();
startDatabase(env);
const cli = join(root, 'apps/api/src/cli.ts');
run('node', [cli, 'migrate'], env);
run('node', [cli, 'seed'], env);
startApps(env, true);

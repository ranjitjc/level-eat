import { ensureEnv, startDatabase } from './env.ts';

startDatabase(ensureEnv());

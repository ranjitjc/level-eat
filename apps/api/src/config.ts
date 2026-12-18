/** Settings from the environment (.env.example). Errors name the setting, never its value. */
import { z } from 'zod';

const whole = (fallback: number, min = 0, max = 1_000_000) =>
  z.coerce.number().int().min(min).max(max).default(fallback);

const environment = z.object({
  DATABASE_URL: z.string().min(1),
  PIN_PEPPER: z.string().min(32),
  APP_ENV: z.enum(['development', 'test', 'hosted']).default('hosted'),
  HOST: z.string().min(1).default('127.0.0.1'),
  PORT: whole(3000, 0, 65_535),
  ALLOWED_ORIGINS: z.string().default('http://localhost:5173,http://localhost:5174'),
  PURGE_AGE_DAYS: whole(83, 1, 83),
  STORE_ALWAYS_OPEN: z.enum(['true', 'false']).default('false'),
  RATE_LIMIT_DEVICE: whole(10, 1),
  RATE_LIMIT_IP: whole(20, 1),
  RATE_LIMIT_STORE: whole(40, 1),
  TRUST_PROXY_HOPS: whole(0, 0, 10),
});

export interface Config {
  databaseUrl: string;
  pinPepper: string;
  appEnv: 'development' | 'test' | 'hosted';
  host: string;
  port: number;
  allowedOrigins: string[];
  purgeAgeDays: number;
  storeAlwaysOpen: boolean;
  rateLimits: { device: number; ip: number; store: number; windowMs: number };
  trustProxyHops: number;
}

/** ADR 0005, Decision 9: only developer machines and CI may purge after 1 day. */
function checkPurgeAge(appEnv: Config['appEnv'], days: number) {
  if (appEnv === 'hosted' && days < 2) {
    throw new Error('PURGE_AGE_DAYS must be at least 2 unless APP_ENV is development or test.');
  }
}

function read<T>(schema: z.ZodType<T>, env: NodeJS.ProcessEnv): T {
  const given = Object.fromEntries(Object.entries(env).filter(([, v]) => v !== ''));
  const parsed = schema.safeParse(given);
  if (!parsed.success) {
    const names = [...new Set(parsed.error.issues.map((i) => i.path.join('.')))];
    throw new Error(`Missing or invalid settings: ${names.join(', ')}. See .env.example.`);
  }
  return parsed.data;
}

const purgeEnvironment = environment.pick({
  DATABASE_URL: true,
  APP_ENV: true,
  PURGE_AGE_DAYS: true,
});

/** All the purge job reads: it never checks a PIN, so it gets no pepper (ADR 0009). */
export function loadPurgeConfig(env: NodeJS.ProcessEnv = process.env) {
  const e = read(purgeEnvironment, env);
  checkPurgeAge(e.APP_ENV, e.PURGE_AGE_DAYS);
  return { databaseUrl: e.DATABASE_URL, purgeAgeDays: e.PURGE_AGE_DAYS };
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const e = read(environment, env);
  checkPurgeAge(e.APP_ENV, e.PURGE_AGE_DAYS);
  return {
    databaseUrl: e.DATABASE_URL,
    pinPepper: e.PIN_PEPPER,
    appEnv: e.APP_ENV,
    host: e.HOST,
    port: e.PORT,
    allowedOrigins: e.ALLOWED_ORIGINS.split(',').map((o) => o.trim()),
    purgeAgeDays: e.PURGE_AGE_DAYS,
    storeAlwaysOpen: e.STORE_ALWAYS_OPEN === 'true' && e.APP_ENV !== 'hosted',
    rateLimits: {
      device: e.RATE_LIMIT_DEVICE,
      ip: e.RATE_LIMIT_IP,
      store: e.RATE_LIMIT_STORE,
      windowMs: 15 * 60_000,
    },
    trustProxyHops: e.TRUST_PROXY_HOPS,
  };
}

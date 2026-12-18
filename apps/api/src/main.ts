/** Starts the API: purge first, then listen, then purge every hour (NFR-DATA-05). */
import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { openDatabase } from './db/client.ts';
import { stores } from './db/schema.ts';
import { safeError } from './log.ts';
import { purgeStore } from './purge.ts';

const config = loadConfig();
const database = openDatabase(config.databaseUrl, (code) =>
  console.error('database connection lost', code),
);
const { app, ctx } = await buildApp({ config, db: database.db });

async function purge() {
  for (const { id } of await ctx.db.select({ id: stores.id }).from(stores)) {
    const result = await ctx.locks.run(id, () =>
      purgeStore(ctx.db, id, ctx.now(), config.purgeAgeDays),
    );
    app.log.info({ store_id: id, orders: result.orders }, 'purge done');
  }
}

try {
  await purge();
  await app.listen({ host: config.host, port: config.port });
} catch (error) {
  app.log.error({ err: error }, 'could not start. Is the database up and migrated?');
  process.exit(1);
}

const hourly = setInterval(() => {
  purge().catch((error: unknown) => console.error('purge failed', safeError(error)));
}, 3_600_000);

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    clearInterval(hourly);
    void app
      .close()
      .then(() => database.close())
      .then(() => process.exit(0));
  });
}

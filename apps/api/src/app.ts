/** The HTTP and WebSocket edge: every input is checked here before anything uses it. */
import websocket from '@fastify/websocket';
import {
  availabilityCommandSchema,
  PATHS,
  setPinRequestSchema,
  setupRequestSchema,
  signInRequestSchema,
  statusCommandSchema,
  type MenuResponse,
} from '@level-eat/shared';
import { eq } from 'drizzle-orm';
import Fastify, { type FastifyInstance, type FastifyRequest } from 'fastify';
import type { z } from 'zod';
import { loadMenu, loadUnavailable } from './catalog.ts';
import type { Config } from './config.ts';
import type { AppContext } from './context.ts';
import type { Database } from './db/client.ts';
import { stores } from './db/schema.ts';
import { ApiError } from './errors.ts';
import { isAccepting, loadHours, nextOpening } from './hours.ts';
import { UUID } from './input.ts';
import { loggerOptions, type LogStream } from './log.ts';
import { KeyedMutex } from './mutex.ts';
import { changeStatus, setAvailability } from './orders/commands.ts';
import { createOrder, orderEnvelopeSchema } from './orders/create-order.ts';
import { mockPaymentProvider, type PaymentProvider } from './payments.ts';
import * as auth from './staff/auth.ts';
import { RateLimiter } from './staff/rate-limit.ts';
import { Hub, type Socket, type Timing } from './sync/hub.ts';

export interface AppOptions {
  config: Config;
  db: Database;
  now?: () => Date;
  payments?: PaymentProvider;
  logStream?: LogStream;
  timing?: Partial<Timing>;
  /** Test seam: awaited as part of reading a sync baseline (ADR 0008, Decision 5). */
  onBaselineRead?: () => Promise<void>;
}

const MAX_BODY_BYTES = 32 * 1024;
const MAX_MESSAGE_BYTES = 16 * 1024;

function parse<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success) throw new ApiError('invalid_request');
  return result.data;
}

/** An ID from the path; anything else is simply not there. */
function pathId(request: FastifyRequest, name: string): string {
  const value = (request.params as Record<string, string>)[name]!;
  if (!UUID.test(value)) throw new ApiError('not_found');
  // One spelling per ID: the locks and subscriptions compare them as text.
  return value.toLowerCase();
}

export async function buildApp(options: AppOptions) {
  const { config, db } = options;
  const now = options.now ?? (() => new Date());
  const hub = new Hub(options.timing, options.onBaselineRead);
  const ctx: AppContext = {
    config,
    db,
    now,
    locks: new KeyedMutex(),
    limiter: new RateLimiter(config.rateLimits.windowMs, now),
    payments: options.payments ?? mockPaymentProvider,
    publish: (storeId, events) => hub.publish(storeId, events),
  };
  hub.attach(ctx);

  const app: FastifyInstance = Fastify({
    logger: loggerOptions(options.logStream),
    bodyLimit: MAX_BODY_BYTES,
    // Trust only that many proxies in front; a client's own forwarded header is ignored.
    trustProxy: (_address: string, hop: number) => hop < config.trustProxyHops,
  });
  // JSON only: a form or plain-text post from another site is refused.
  app.removeContentTypeParser('text/plain');

  app.setErrorHandler((error: Error & { statusCode?: number }, request, reply) => {
    let known = error instanceof ApiError ? error : undefined;
    if (!known && error.statusCode && error.statusCode < 500) {
      known = new ApiError(error.statusCode === 413 ? 'payload_too_large' : 'invalid_request');
    }
    if (!known) {
      request.log.error({ err: error }, 'request failed');
      known = new ApiError('internal');
    }
    return reply.status(known.statusCode).send(known.body);
  });
  app.setNotFoundHandler((_request, reply) =>
    reply.status(404).send(new ApiError('not_found').body),
  );
  app.addHook('onSend', async (_request, reply) => {
    reply.header('cache-control', 'no-store');
    reply.header('x-content-type-options', 'nosniff');
  });

  const findStore = async (storeId: string) => {
    const [store] = await db.select().from(stores).where(eq(stores.id, storeId));
    if (!store) throw new ApiError('not_found');
    return store;
  };

  /** Refuses a staff request without a live session (NFR-SEC-03). */
  const requireStaff = async (request: FastifyRequest) => {
    const match = /^Bearer ([A-Za-z0-9_-]{1,128})$/.exec(request.headers.authorization ?? '');
    const session = match && (await auth.findSession(db, match[1]!, now()));
    if (!session) throw new ApiError('unauthorized');
    return { session, token: match[1]! };
  };

  const caller = (request: FastifyRequest): auth.Caller => ({
    ip: request.ip,
    logFailure: (fields) => request.log.warn(fields, 'sign-in or setup refused'),
  });

  app.get(PATHS.health, async () => ({ ok: true }));

  app.get(PATHS.menu(':storeId'), async (request): Promise<MenuResponse> => {
    const store = await findStore(pathId(request, 'storeId'));
    // Under the store's lock, so the menu and its number belong together.
    return ctx.locks.run(store.id, async () => {
      const current = await findStore(store.id);
      const hours = await loadHours(db, store.id);
      const accepting = config.storeAlwaysOpen || isAccepting(hours, now(), store.timeZone);
      return {
        store: { id: store.id, name: store.name, time_zone: store.timeZone },
        catalog_seq: current.catalogSeq,
        menu: await loadMenu(db, store.id),
        unavailable: await loadUnavailable(db, store.id),
        ordering: {
          accepting,
          next_opens_at: accepting
            ? null
            : (nextOpening(hours, now(), store.timeZone)?.toISOString() ?? null),
        },
      };
    });
  });

  app.post(PATHS.orders(':storeId'), async (request) => {
    const storeId = pathId(request, 'storeId');
    const envelope = parse(orderEnvelopeSchema, request.body);
    const reply = await createOrder(ctx, storeId, envelope, 'phone_app');
    if (!reply) throw new ApiError('not_found');
    return reply;
  });

  app.get(PATHS.setupStatus(':storeId'), async (request) => ({
    setup_required: await auth.setupRequired(ctx, pathId(request, 'storeId')),
  }));
  app.post(PATHS.staffSetup, async (request) =>
    auth.setUpStore(ctx, parse(setupRequestSchema, request.body), caller(request)),
  );
  app.post(PATHS.signIn, async (request) =>
    auth.signIn(ctx, parse(signInRequestSchema, request.body), caller(request)),
  );
  app.post(PATHS.signOut, async (request, reply) => {
    const { session, token } = await requireStaff(request);
    await auth.signOut(ctx, session);
    hub.endSession(token);
    return reply.status(204).send();
  });
  app.post(PATHS.staffPin, async (request, reply) => {
    const { session } = await requireStaff(request);
    const body = parse(setPinRequestSchema, request.body);
    await auth.setCrewPin(ctx, session, body.sign_in_name, body.pin);
    return reply.status(204).send();
  });
  app.post(PATHS.orderStatus(':orderId'), async (request) => {
    const { session } = await requireStaff(request);
    const orderId = pathId(request, 'orderId');
    const command = parse(statusCommandSchema, request.body);
    return { order: await changeStatus(ctx, session, orderId, command) };
  });
  app.post(PATHS.availability, async (request) => {
    const { session } = await requireStaff(request);
    const command = parse(availabilityCommandSchema, request.body);
    if (!UUID.test(command.target_id)) throw new ApiError('not_found');
    const target = { ...command, target_id: command.target_id.toLowerCase() };
    await setAvailability(ctx, session, target);
    return target;
  });

  await app.register(websocket, { options: { maxPayload: MAX_MESSAGE_BYTES } });
  app.get(
    PATHS.ws,
    {
      websocket: true,
      preValidation: async (request) => {
        const origin = request.headers.origin;
        if (!origin || !config.allowedOrigins.includes(origin)) throw new ApiError('forbidden');
      },
    },
    (socket, request) => hub.add(socket as unknown as Socket, request.ip),
  );

  app.addHook('preClose', async () => hub.stop());
  return { app, ctx, hub };
}

/**
 * The one operation that creates orders (ADR 0005, 0006; NFR-EXT-04). It knows nothing of HTTP.
 * A rejection or a decline writes nothing.
 */
import {
  attemptKeySchema,
  checkCardNumber,
  checkExpiry,
  checkFirstName,
  checkMobileNumber,
  checkSecurityCode,
  checkSelection,
  chosenOptions,
  cartSchema,
  CURRENCY,
  findItem,
  normalizeMobileNumber,
  soldOutInLine,
  TAX_RATE_PER_100000,
  totals,
  unitPrice,
  zonedParts,
  type CartLine,
  type InvalidOrderField,
  type PlaceOrderResponse,
  type SoldOutThing,
} from '@level-eat/shared';
import { and, asc, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { loadMenuRows, loadUnavailable, toMenu, type MenuRows } from '../catalog.ts';
import { writeStore, type AppContext } from '../context.ts';
import type { Transaction } from '../db/client.ts';
import * as t from '../db/schema.ts';
import { isAccepting, loadHours } from '../hours.ts';
import { hasUnsafeText } from '../input.ts';
import { newToken, sha256 } from '../tokens.ts';
import { loadOrder, toCustomerOrder } from './views.ts';

export const RETRY_WINDOW_MS = 24 * 60 * 60_000;
export const MAX_ORDER_TOKENS = 10;

/** Step 1 checks only the envelope; everything else is judged after the attempt lookup. */
export const orderEnvelopeSchema = z.object({
  attempt_key: attemptKeySchema,
  cart: z.unknown().optional(),
  first_name: z.unknown().optional(),
  mobile_number: z.unknown().optional(),
  card: z.unknown().optional(),
  expected_total_cents: z.unknown().optional(),
});
export type OrderEnvelope = z.infer<typeof orderEnvelopeSchema>;
export type OrderSource = 'phone_app';

const rejected = (field: InvalidOrderField): PlaceOrderResponse => ({
  outcome: 'rejected',
  reason: 'invalid_field',
  field,
});

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

async function issueToken(ctx: AppContext, tx: Transaction, storeId: string, orderId: string) {
  const token = newToken();
  await tx
    .insert(t.orderTokens)
    .values({ storeId, orderId, tokenHash: sha256(token), createdAt: ctx.now() });
  await tx.execute(sql`
    delete from order_tokens where order_id = ${orderId} and id not in (
      select id from order_tokens where order_id = ${orderId}
      order by issued desc limit ${MAX_ORDER_TOKENS})`);
  return token;
}

interface PricedLine {
  line: CartLine;
  name: string;
  unitPriceCents: number;
  options: { name: string; priceCents: number }[];
}

/** Prices the cart from the server's menu, or says why it can't be sold. */
function priceCart(
  rows: MenuRows,
  unavailable: Awaited<ReturnType<typeof loadUnavailable>>,
  cart: CartLine[],
): { invalid: true } | { invalid: false; soldOut: SoldOutThing[]; lines: PricedLine[] } {
  const menu = toMenu(rows);
  // A removed row is still a known ID: it is reported as sold out, not as a bad cart.
  const all = toMenu({
    categories: rows.categories.map((r) => ({ ...r, removed: false })),
    items: rows.items.map((r) => ({ ...r, removed: false })),
    groups: rows.groups.map((r) => ({ ...r, removed: false })),
    options: rows.options.map((r) => ({ ...r, removed: false })),
    ingredients: rows.ingredients.map((r) => ({ ...r, removed: false })),
  });
  const soldOut = new Map<string, SoldOutThing>();
  const lines: PricedLine[] = [];
  for (const line of cart) {
    const known = findItem(all, line.item_id);
    if (!known) return { invalid: true };
    const item = findItem(menu, line.item_id);
    if (!item) {
      soldOut.set(known.id, { target_type: 'item', target_id: known.id, name: known.name });
      continue;
    }
    if (checkSelection(known, line.option_ids).invalidIds) return { invalid: true };
    const offered = new Set(item.groups.flatMap((g) => g.options.map((o) => o.id)));
    const gone = chosenOptions(known, line.option_ids).filter((o) => !offered.has(o.id));
    for (const o of gone) {
      const thing = {
        target_type: 'ingredient' as const,
        target_id: o.ingredient_id,
        name: o.name,
      };
      soldOut.set(o.ingredient_id, thing);
    }
    if (gone.length === 0 && !checkSelection(item, line.option_ids).ok) return { invalid: true };
    for (const thing of soldOutInLine(item, line.option_ids, unavailable)) {
      soldOut.set(thing.target_id, thing);
    }
    lines.push({
      line,
      name: item.name,
      unitPriceCents: unitPrice(item, line.option_ids),
      options: chosenOptions(item, line.option_ids).map((o) => ({
        name: o.name,
        priceCents: o.price_cents,
      })),
    });
  }
  return { invalid: false, soldOut: [...soldOut.values()], lines };
}

/** Null when there is no such store. */
export function createOrder(
  ctx: AppContext,
  storeId: string,
  input: OrderEnvelope,
  source: OrderSource,
): Promise<PlaceOrderResponse | null> {
  return writeStore(ctx, storeId, async (tx, events) => {
    const [store] = await tx.select().from(t.stores).where(eq(t.stores.id, storeId));
    if (!store) return null;
    const now = ctx.now();
    const keyHash = sha256(input.attempt_key);

    // A retry of an accepted attempt is answered before any other check (FR-CHK-17).
    const [existing] = await tx
      .select()
      .from(t.orders)
      .where(and(eq(t.orders.storeId, storeId), eq(t.orders.attemptKeyHash, keyHash)))
      .orderBy(asc(t.orders.createdAt));
    if (existing) {
      if (now.getTime() - existing.createdAt.getTime() > RETRY_WINDOW_MS) {
        return { outcome: 'rejected', reason: 'attempt_expired' };
      }
      const order = await loadOrder(tx, storeId, existing.id);
      return {
        outcome: 'accepted',
        order: toCustomerOrder(order!),
        order_token: await issueToken(ctx, tx, storeId, existing.id),
      };
    }

    const card = (input.card ?? {}) as Record<string, unknown>;
    const firstName = text(input.first_name).trim();
    if (checkFirstName(firstName) || hasUnsafeText(firstName)) return rejected('first_name');
    if (checkMobileNumber(text(input.mobile_number))) return rejected('mobile_number');
    if (checkCardNumber(text(card['card_number']))) return rejected('card_number');
    if (checkExpiry(text(card['expiry']), now)) return rejected('expiry');
    if (checkSecurityCode(text(card['security_code']))) return rejected('security_code');
    const cart = cartSchema.safeParse(input.cart);
    const expected = z.number().int().nonnegative().safeParse(input.expected_total_cents);
    if (!cart.success || !expected.success) return rejected('cart');
    const rows = await loadMenuRows(tx, storeId);
    const priced = priceCart(rows, await loadUnavailable(tx, storeId), cart.data);
    if (priced.invalid) return rejected('cart');

    if (
      !ctx.config.storeAlwaysOpen &&
      !isAccepting(await loadHours(tx, storeId), now, store.timeZone)
    ) {
      return { outcome: 'rejected', reason: 'store_closed' };
    }
    if (priced.soldOut.length) {
      return { outcome: 'rejected', reason: 'sold_out', sold_out: priced.soldOut };
    }
    const sum = totals(
      priced.lines.map((l) => ({ unit_price_cents: l.unitPriceCents, quantity: l.line.quantity })),
    );
    if (sum.total_cents !== expected.data) {
      return { outcome: 'rejected', reason: 'price_changed', total_cents: sum.total_cents };
    }
    const payment = await ctx.payments.charge({
      amountCents: sum.total_cents,
      card: {
        card_number: text(card['card_number']),
        expiry: text(card['expiry']),
        security_code: text(card['security_code']),
      },
    });
    if (!payment.approved) return { outcome: 'declined' };

    const businessDate = zonedParts(now, store.timeZone).date;
    const [counter] = await tx
      .insert(t.orderNumberCounters)
      .values({ storeId, businessDate, lastNumber: 1 })
      .onConflictDoUpdate({
        target: [t.orderNumberCounters.storeId, t.orderNumberCounters.businessDate],
        set: { lastNumber: sql`${t.orderNumberCounters.lastNumber} + 1` },
      })
      .returning();
    const [order] = await tx
      .insert(t.orders)
      .values({
        storeId,
        source,
        businessDate,
        orderNumber: counter!.lastNumber,
        firstName,
        mobileNumber: normalizeMobileNumber(text(input.mobile_number))!,
        status: 'received',
        attemptKeyHash: keyHash,
        currency: CURRENCY,
        subtotalCents: sum.subtotal_cents,
        taxRatePer100000: TAX_RATE_PER_100000,
        taxCents: sum.tax_cents,
        totalCents: sum.total_cents,
        createdAt: now,
        statusChangedAt: now,
      })
      .returning();
    const orderId = order!.id;
    for (const [index, priceLine] of priced.lines.entries()) {
      const [line] = await tx
        .insert(t.orderItems)
        .values({
          storeId,
          orderId,
          lineNo: index + 1,
          menuItemId: priceLine.line.item_id,
          name: priceLine.name,
          unitPriceCents: priceLine.unitPriceCents,
          quantity: priceLine.line.quantity,
        })
        .returning();
      if (priceLine.options.length) {
        await tx.insert(t.orderItemOptions).values(
          priceLine.options.map((o, position) => ({
            storeId,
            orderItemId: line!.id,
            position,
            ...o,
          })),
        );
      }
    }
    await tx.insert(t.payments).values({
      storeId,
      orderId,
      provider: ctx.payments.name,
      providerReference: payment.reference,
      outcome: 'paid',
      amountCents: sum.total_cents,
    });
    const view = (await loadOrder(tx, storeId, orderId))!;
    await events.order(orderId, 'order_placed', view);
    return {
      outcome: 'accepted',
      order: toCustomerOrder(view),
      order_token: await issueToken(ctx, tx, storeId, orderId),
    };
  });
}

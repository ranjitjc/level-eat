/** Contract section 1 (docs/ux/phase-1-ordering/contract/01-statuses.md). */
export const ORDER_STATUSES = [
  'received',
  'in_progress',
  'ready',
  'picked_up',
  'cancelled',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** The only changes allowed: one step forward, or cancel before pickup. No undo. */
export const ALLOWED_CHANGES: Readonly<Record<OrderStatus, readonly OrderStatus[]>> = {
  received: ['in_progress', 'cancelled'],
  in_progress: ['ready', 'cancelled'],
  ready: ['picked_up', 'cancelled'],
  picked_up: [],
  cancelled: [],
};

export function canChange(from: OrderStatus, to: OrderStatus): boolean {
  return ALLOWED_CHANGES[from].includes(to);
}

/** The next step forward (the tablet's one button), or null when the order has ended. */
export function nextStatus(status: OrderStatus): OrderStatus | null {
  return ALLOWED_CHANGES[status].find((s) => s !== 'cancelled') ?? null;
}

export function isOpenStatus(status: OrderStatus): boolean {
  return ALLOWED_CHANGES[status].length > 0;
}

/** Fixed list, in the contract's order. */
export const CANCEL_REASONS = [
  'out_of_ingredient',
  'customer_asked',
  'not_collected',
  'store_closing',
  'other',
] as const;
export type CancelReason = (typeof CANCEL_REASONS)[number];

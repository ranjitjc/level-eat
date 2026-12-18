/**
 * Contract wording, word for word (contract sections 1 and 3). Screen-only copy (`p.`, `t.`) is in
 * the UX copy decks and belongs to the apps.
 */
import type { CancelReason, OrderStatus } from './statuses.ts';

export const WORDING = {
  'w.status.received': 'Received',
  'w.status.in_progress': 'In progress',
  'w.status.ready': 'Ready',
  'w.status.picked_up': 'Picked up',
  'w.status.cancelled': 'Cancelled',
  'w.reason.out_of_ingredient': 'We ran out of an ingredient.',
  'w.reason.customer_asked': 'You asked us to cancel it.',
  'w.reason.not_collected': 'It was not picked up.',
  'w.reason.store_closing': 'The store is closing.',
  'w.reason.other': 'Ask at the counter for details.',
  'w.soldout': 'Sold out',
  'w.err.name.empty': 'Enter your first name.',
  'w.err.name.long': 'Use 40 characters or fewer.',
  'w.err.phone': 'Enter a US mobile number with 10 digits.',
  'w.err.card': 'Enter a card number with 16 digits.',
  'w.err.expiry.format': 'Enter the expiry date as MM/YY, like 08/29.',
  'w.err.expiry.past': 'This card has expired. Use another card.',
  'w.err.cvc': 'Enter the 3-digit security code.',
  'w.con.reconnecting': 'Reconnecting. What you see may be out of date.',
  'w.con.offline': "You're offline. What you see may be out of date.",
  'w.con.back': 'Connected again.',
  'w.brand.alt': 'LEVEL eat',
} as const;
export type WordingKey = keyof typeof WORDING;

/** The crew tablet's labels for cancel reasons (contract section 1). */
export const CANCEL_REASON_LABELS: Readonly<Record<CancelReason, string>> = {
  out_of_ingredient: 'Out of an ingredient',
  customer_asked: 'Customer asked',
  not_collected: 'Not collected',
  store_closing: 'Store closing',
  other: 'Other',
};

export const statusWording = (status: OrderStatus): string => WORDING[`w.status.${status}`];
export const reasonWording = (reason: CancelReason): string => WORDING[`w.reason.${reason}`];

/** The seam for a real provider (FR-PAY-07). Phase 1 has only the mock; no money moves. */
import { normalizeCardNumber, SUCCESS_CARD_NUMBER } from '@level-eat/shared';
import { randomUUID } from 'node:crypto';

export interface Card {
  card_number: string;
  expiry: string;
  security_code: string;
}

export interface PaymentProvider {
  readonly name: string;
  charge(request: {
    amountCents: number;
    card: Card;
  }): Promise<{ approved: true; reference: string } | { approved: false }>;
}

/** The success test card is approved; the decline card and every other number are not. */
export const mockPaymentProvider: PaymentProvider = {
  name: 'mock',
  async charge({ card }) {
    return normalizeCardNumber(card.card_number) === SUCCESS_CARD_NUMBER
      ? { approved: true, reference: `mock_${randomUUID()}` }
      : { approved: false };
  },
};

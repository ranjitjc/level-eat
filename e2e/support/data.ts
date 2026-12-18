/** Made-up customers only (NFR-DATA-10). 555-01xx numbers are reserved for fiction. */
export const SUCCESS_CARD = '4242 4242 4242 4242';
export const DECLINE_CARD = '4000 0000 0000 0002';
export const PIN = '2580';
export const WRONG_PIN = '1111';

export interface Customer {
  name: string;
  /** As typed. */
  phone: string;
  digits: string;
  last4: string;
}

const FIRST = ['Testa', 'Samplio', 'Mockwell', 'Fixtura', 'Demory', 'Trialle'];

/** A name no other test uses, so its order can be picked out of the queue. */
export function customer(): Customer {
  // 0100 to 0198. 0199 is left out: it belongs to pickupCustomer().
  return withNumber(Math.floor(Math.random() * 99));
}

/**
 * A customer whose phone number customer() never gives. For US-10.2, which checks that the full
 * number is nowhere in the tablet's data once picked up: another open order with the same number
 * would rightly send it. Only that test may use this.
 */
export function pickupCustomer(): Customer {
  return withNumber(99);
}

function withNumber(n: number): Customer {
  const last4 = `01${String(n).padStart(2, '0')}`;
  const tag = Math.random().toString(36).slice(2, 7);
  return {
    name: `${FIRST[n % FIRST.length]} ${tag}`,
    phone: `(212) 555-${last4}`,
    digits: `212555${last4}`,
    last4,
  };
}

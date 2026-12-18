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
  const n = Math.floor(Math.random() * 100);
  const last4 = `01${String(n).padStart(2, '0')}`;
  const tag = Math.random().toString(36).slice(2, 7);
  return {
    name: `${FIRST[n % FIRST.length]} ${tag}`,
    phone: `(212) 555-${last4}`,
    digits: `212555${last4}`,
    last4,
  };
}

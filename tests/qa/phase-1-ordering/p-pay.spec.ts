// Source: docs/ux/phase-1-ordering/flow/04-phone-states.md "P-PAY"; contract/03-wording.md field errors
import { definePageChecks } from './shared';

definePageChecks({
  screen: 'p-pay',
  kind: 'phone',
  frames: {
    default: ['Payment', "Pickup at the counter, as soon as it's ready.", 'First name', 'Mobile number', 'The store uses your number for this order only. We delete it within 90 days.', "Test checkout. No money is taken. Don't enter a real card.", 'Card number', 'Expiry date (MM/YY)', 'Security code', '3 digits on the back of your card', 'Pay $13.07', 'Back to your order'],
    errors: ['Enter your first name.', 'Enter a US mobile number with 10 digits.', 'Enter a card number with 16 digits.', 'Enter the expiry date as MM/YY, like 08/29.', 'Enter the 3-digit security code.'],
    'server-field': ['Use 40 characters or fewer.', 'This card has expired. Use another card.'],
    flag: ['Fix the sold-out items to continue.', 'Back to your order'],
    'total-changed': ['Your total changed to $13.61.', 'Pay $13.61'],
    offline: ["You can pay once you're connected."],
    reconnecting: ["You can pay once you're connected."],
    placing: ['Placing your order'],
    declined: ["Your card was declined. You haven't been charged. Try another card."],
    price: ["Prices changed. Your total was $13.07 and is now $13.61. You haven't been charged.", 'Pay $13.61'],
    closed: ["The store isn't taking orders right now. You haven't been charged.", 'Back to menu'],
  },
});

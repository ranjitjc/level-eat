// Source: docs/ux/phase-1-ordering/flow/04-phone-states.md "P-ORDER"; contract/01-statuses.md cancel reasons
import { definePageChecks } from './shared';

const keep = 'This order shows only in this browser. If you lose it, give your name at the counter.';

definePageChecks({
  screen: 'p-order',
  kind: 'phone',
  frames: {
    received: ['Order 17', 'Received', "We've got your order.", 'In progress', 'Ready', 'Picked up', 'Total', keep, 'Back to menu'],
    'in-progress': ["We're making your order.", keep],
    ready: ['Your order is ready. Pick it up at the counter.', keep],
    'picked-up': ['Picked up. Enjoy your food.', 'Start a new order'],
    cancelled: ['Your order was cancelled.', 'We ran out of an ingredient.', "You won't be charged for this order.", 'Start a new order'],
    reasons: ['You asked us to cancel it.', 'It was not picked up.', 'The store is closing.', 'Ask at the counter for details.'],
    loading: ['Loading your order'],
    error: ["We couldn't load your order.", 'Try again'],
    'offline-empty': ["You're offline. Connect to see your order.", 'Try again'],
    gone: ["We can't show this order any more. Ask at the counter if you need help."],
  },
});

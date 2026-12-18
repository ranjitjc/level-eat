// Source: docs/ux/phase-1-ordering/flow/04-phone-states.md "P-MENU"; 06-phone-copy.md; contract/03-wording.md
import { definePageChecks } from './shared';

definePageChecks({
  screen: 'p-menu',
  kind: 'phone',
  frames: {
    loading: ['Loading the menu'],
    loaded: ['Menu', 'Sold out'],
    added: ['Build your own sandwich added to your order.', 'View your order (1) · $12.00'],
    'open-order': ['Order 17: Received', 'Order 14: Cancelled'],
    placing: ['Placing your order'],
    unresolved: ["Your last order isn't confirmed yet. Check it before you order again.", 'Check your order'],
    empty: ["The menu isn't ready yet. Try again in a moment.", 'Try again'],
    error: ["We couldn't load the menu.", 'Try again'],
    'offline-first': ["You're offline. Connect to see the menu.", 'Try again'],
    reconnecting: ['Reconnecting. What you see may be out of date.'],
    offline: ["You're offline. What you see may be out of date."],
  },
});

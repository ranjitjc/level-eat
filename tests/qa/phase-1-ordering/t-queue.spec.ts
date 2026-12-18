// Source: docs/ux/phase-1-ordering/flow/05-tablet-states.md "T-QUEUE" (every order shows the full mobile number), 07-tablet-copy.md
import { definePageChecks } from './shared';

definePageChecks({
  screen: 't-queue',
  kind: 'tablet',
  frames: {
    filled: ['Orders (4)', 'Sold out (2)', 'Sign out', 'New', 'Placed 2:14 PM', '(212) 555-0147', 'Start order', 'Mark ready', 'Mark picked up', 'Cancel order'],
    below: ['New order below.', 'Show it', 'Sound is off.', 'Turn on sound'],
    'card-states': ['Saving', "We couldn't confirm that. Check what's on screen, then try again if needed.", "That didn't save. Try again.", '(212) 555-'],
    moved: ['Order 14 picked up.', 'Order 15 cancelled.', 'Order 16 is already ready. Nothing was changed.', '555-'],
    offline: ["You're offline. What you see may be out of date.", '555-'],
    reconnecting: ['Reconnecting. What you see may be out of date.', '555-'],
    empty: ['No open orders. New orders show up here.'],
    loading: ['Loading orders'],
    error: ["We couldn't load this. Check the connection and try again.", 'Try again'],
    portrait: ['Turn the tablet sideways.'],
  },
});

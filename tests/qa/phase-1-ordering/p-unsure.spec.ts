// Source: docs/ux/phase-1-ordering/flow/04-phone-states.md "P-UNSURE" ("Browse control": "Back to menu" in every
// state except resolved and discarded; "what happened, total, items"; "same, plus card fields")
import { definePageChecks } from './shared';

const body = "We didn't hear back from the store. Tap Try again. If your order went through, we'll show it. If it didn't, we'll place it then. You won't be charged twice.";
const back = 'Back to menu';
const line = '1 x Build your own sandwich';
const kept = [body, 'Total', line, back];

definePageChecks({
  screen: 'p-unsure',
  kind: 'phone',
  frames: {
    unknown: ["Your order isn't confirmed yet", ...kept, 'Try again'],
    reload: ['Enter your card again to try again. We don\'t save card details.', ...kept, 'Try again'],
    'card-errors': ['Enter a card number with 16 digits.', 'Enter the 3-digit security code.', ...kept],
    offline: ["You're offline. Try again once you're connected.", ...kept],
    reconnecting: ['Reconnecting. What you see may be out of date.', ...kept],
    checking: ['Checking your order', ...kept],
    still: ['Still no answer. Try again shortly, or ask at the counter.', ...kept],
    expired: ["We couldn't confirm your order from Dec 16 at 1:42 PM. Check with the store before you order again.", 'Start a new order'],
  },
});

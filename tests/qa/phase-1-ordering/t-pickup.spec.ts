// Source: docs/ux/phase-1-ordering/flow/05-tablet-states.md "T-PICKUP", 07-tablet-copy.md
import { definePageChecks } from './shared';

const base = ['Mark order 14 picked up?', "Check the customer is Maya. You can't undo this.", 'Keep as ready', 'Yes, picked up'];

definePageChecks({
  screen: 't-pickup',
  kind: 'tablet',
  frames: {
    open: base,
    saving: ['Saving'],
    failed: ["That didn't save. Try again."],
    unsure: [...base, "We couldn't confirm that. Check what's on screen, then try again if needed."],
    offline: [...base, "You're offline. What you see may be out of date."],
    reconnecting: [...base, 'Reconnecting. What you see may be out of date.'],
  },
});

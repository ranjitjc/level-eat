// Source: docs/ux/phase-1-ordering/flow/05-tablet-states.md "T-CANCEL" (number, name, five reasons), contract/01-statuses.md
import { definePageChecks } from './shared';

const reasons = ['Out of an ingredient', 'Customer asked', 'Not collected', 'Store closing', 'Other'];
const base = ['Cancel order 16?', "Dev will see the reason you choose. You can't undo this.", 'Keep order', 'Cancel this order', ...reasons];

definePageChecks({
  screen: 't-cancel',
  kind: 'tablet',
  frames: {
    open: base,
    'no-reason': [...base, 'Choose a reason.'],
    saving: ['Saving', ...reasons],
    failed: [...reasons, "That didn't save. Try again."],
    unsure: [...base, "We couldn't confirm that. Check what's on screen, then try again if needed."],
    offline: [...base, "You're offline. What you see may be out of date."],
    reconnecting: [...base, 'Reconnecting. What you see may be out of date.'],
  },
});

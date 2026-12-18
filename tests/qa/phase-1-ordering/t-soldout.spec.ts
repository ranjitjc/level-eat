// Source: docs/ux/phase-1-ordering/flow/05-tablet-states.md "T-SOLDOUT", 07-tablet-copy.md
import { definePageChecks } from './shared';

definePageChecks({
  screen: 't-soldout',
  kind: 'tablet',
  frames: {
    some: ['Sold out', 'Items', 'Ingredients', '2 sold out', 'In 2 items', 'In 1 item', 'Mark sold out', 'Put back on menu', 'Phones show this as sold out: no bread left.'],
    // The line above is lower case since UX report 20 ({group} mid-sentence).
    none: ['Everything is on the menu.'],
    saving: ['Side salad is now sold out.', 'Rosemary fries is back on the menu.', 'Saving', 'Orders (5)'],
    failed: ["That didn't save. Try again.", "We couldn't confirm that. Check what's on screen, then try again if needed."],
    offline: ["You're offline. What you see may be out of date."],
    reconnecting: ['Reconnecting. What you see may be out of date.'],
    loading: ['Loading the menu'],
    error: ["We couldn't load this. Check the connection and try again.", 'Try again'],
    empty: ["There's no menu yet.", 'Try again'],
  },
});

// Source: docs/ux/phase-1-ordering/flow/05-tablet-states.md "T-SETUP" (report 19: expired code; "Go to sign in" on every
// state after the store check), 07-tablet-copy.md; docs/adr/0004-staff-authentication.md "First run" (setup signs in)
import { definePageChecks } from './shared';

const go = 'Go to sign in';

definePageChecks({
  screen: 't-setup',
  kind: 'tablet',
  frames: {
    default: ['Set up this store', 'Setup code', 'The one-time code from the person who installed the system.', 'Choose a 4-digit PIN', 'Enter the PIN again', 'Save PIN', go],
    fields: ['Enter the setup code.', 'Enter 4 digits.', go],
    mismatch: ["The PINs don't match. Enter them again.", go],
    'wrong-code': ["That setup code isn't right. Check it and try again.", go],
    done: ['This store is already set up. Sign in with your PIN.', go],
    rate: ['Too many tries. Wait a moment, then try again.', go],
    'expired-code': ['That setup code has expired. Ask the person who installed the system for a new one.', go],
    saving: ['Saving your PIN', go], // shown but off while saving
    unsure: ["We couldn't confirm that. Tap Save PIN again.", go],
    offline: [go],
    reconnecting: [go],
    loading: ['Loading'],
    'load-error': ["We couldn't load this. Check the connection and try again.", 'Try again'],
    success: ['Your PIN is saved.', 'Your sign-in name is priya.'], // second line: typed (B) only, pending
  },
  anywhere: { 'Expired code (t.setup.err.code.expired)': 'That setup code has expired. Ask the person who installed the system for a new one.' },
});

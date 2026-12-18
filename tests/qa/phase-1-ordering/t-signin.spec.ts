// Source: docs/ux/phase-1-ordering/flow/05-tablet-states.md "T-SIGNIN"; 07-tablet-copy.md "Sign-in strings";
// docs/design-system/components/pin-pad.md "PIN field" and "States"; docs/adr/0004-staff-authentication.md refusals.
// The name step (typed against tapped) waits for the owner. The designs draw typed (B), so B's pending strings
// are asserted where B is drawn. "empty" is the A-only state.
import { test, expect } from '@playwright/test';
import { designUrl } from '../lib/checks';
import { definePageChecks, FEATURE } from './shared';

const hint = "Don't know it? Ask your manager or the person who installed the system.";

definePageChecks({
  screen: 't-signin',
  kind: 'tablet',
  frames: {
    name: ["Who's signing in?", 'Sign-in name', hint, 'Next'],
    'name-empty': ['Enter your sign-in name.', 'Next'],
    pin: ['Enter your PIN, priya', 'Back', 'Delete'],
    checking: ['Signing in'],
    wrong: ["That name or PIN isn't right. Try again."],
    'no-pin': ["You don't have a PIN yet. Ask your manager to set one.", 'Back'],
    locked: ['This account is locked. Ask your manager to set a new PIN.', 'This account is locked. Ask the person who installed the system to reset it.', 'Back'],
    rate: ['Too many tries. Wait a moment, then try again.'],
    unsure: ["We couldn't sign you in. Enter your PIN again.", 'Delete'],
    expired: ["You've been signed out. Sign in again to continue."],
    loading: ['Loading'],
    'load-error': ["We couldn't load this. Check the connection and try again.", 'Try again'],
    empty: ['There are no staff accounts yet. Ask the person who installed the system.', 'Try again'],
  },
});

test.describe('t-signin PinPad (design)', () => {
  test('field and key states match pin-pad.md', async ({ page }) => {
    await page.goto(designUrl(FEATURE, 't-signin'));
    const pads = await page.locator('.frames figure[id]').evaluateAll((figs) =>
      figs
        .filter((f) => f.querySelector('.le-pinpad'))
        .map((f) => {
          const pad = f.querySelector('.le-pinpad')!;
          const field = pad.querySelector<HTMLInputElement>('input[type=password]');
          const keys = [...pad.querySelectorAll<HTMLButtonElement>('.keys button')];
          const label = field?.getAttribute('aria-labelledby');
          return {
            id: f.id,
            field: field && {
              inputmode: field.getAttribute('inputmode'),
              autocomplete: field.getAttribute('autocomplete'),
              named: !!label && !!f.querySelector(`[id="${label}"]`)?.textContent?.trim(),
              readonly: field.readOnly,
              maxlength: field.getAttribute('maxlength'),
              inForm: !!field.closest('form'),
              username: !!field.closest('form')?.querySelector('input[autocomplete="username"][readonly]'),
            },
            keys: keys.length,
            types: [...new Set(keys.map((k) => k.type))].join(),
            on: keys.filter((k) => k.getAttribute('aria-disabled') !== 'true' && !k.disabled).map((k) => k.textContent),
          };
        }),
    );
    const all = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Back', '0', 'Delete'];
    // pin-pad.md "States". It has no "Too many tries" state, so "rate" is checked for structure only.
    const want: Record<string, { on: string[]; readonly: boolean } | undefined> = {
      pin: { on: all, readonly: false },
      checking: { on: [], readonly: true },
      wrong: { on: all, readonly: false },
      unsure: { on: all, readonly: false },
      locked: { on: ['Back'], readonly: true },
      'no-pin': { on: ['Back'], readonly: true },
      offline: { on: ['Back'], readonly: true },
    };
    expect(pads.map((p) => p.id).sort()).toEqual([...Object.keys(want), 'rate'].sort());
    for (const p of pads) {
      expect.soft(p.field, `#${p.id} PIN field`).toMatchObject({ inputmode: 'none', autocomplete: 'current-password', named: true, maxlength: null, inForm: true, username: true });
      expect.soft(p.keys, `#${p.id} keys`).toBe(12);
      expect.soft(p.types, `#${p.id} keys are type=button`).toBe('button');
      const w = want[p.id];
      if (w) {
        expect.soft(p.on, `#${p.id} keys on`).toEqual(w.on);
        expect.soft(p.field?.readonly, `#${p.id} field read-only`).toBe(w.readonly);
      }
      console.log(`PINPAD ${p.id}: on=${p.on.join(' ') || 'none'} readonly=${p.field?.readonly}`);
    }
  });
});

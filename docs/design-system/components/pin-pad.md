# PinPad (`le-pinpad`)

New, composed of Buttons and one password Input (step 6: no existing part takes digits on a large keypad without the on-screen keyboard). **For** tablet sign-in only.

**Anatomy:** prompt, PIN field showing four dots (filled or empty), 3-column grid: 1 to 9, then Back, 0, Delete.

**PIN field:** one real `<input type="password" inputmode="none" autocomplete="current-password">`, so a PIN can be typed, pasted or autofilled. `inputmode="none"` keeps the on-screen keyboard closed.
- It fills the box around the dots and is the element that is tapped, long-pressed and focused. Never `display: none`, `visibility: hidden`, `opacity: 0`, off screen, or `readonly` during entry.
- Its own text and caret are transparent. The dots are drawn over it, `aria-hidden="true"`, with `pointer-events: none`, one filled per digit held.
- Never block paste, drop or autofill. Keep digits only, first four. Do this in code, not with `maxlength`, which would cut pasted text before the spaces are removed.
- Put it in a `<form>` with a visually hidden, read-only `autocomplete="username"` input holding the chosen or typed name, so autofill can match the account.

**Sizes:** keys `--control-height-xl`, `--text-h2`, gap `--space-3`. PIN field `--control-height-xl` tall, full pad width.

**Tokens:** field `--surface-raised`, `--line-strong`, `--radius-md`; filled dot `--ink`; empty dot `--line-strong`; the standard focus ring on the field.

**States**
- Entry: the fourth digit submits, however it arrived.
- Checking: keys unavailable, field `readonly`, `t.signin.checking`.
- Wrong PIN, or no reply: Alert above, field cleared, keys on.
- Locked, or no PIN: Alert above, keys except Back unavailable, field `readonly`.
- Too many tries (rate limit): `warning` Alert above with `t.signin.wait`, written once to the live region and linked to the pad's group with `aria-describedby`; field cleared and `readonly`; keys except Back unavailable (`aria-disabled`, still focusable). Back works as usual. No countdown or spinner.
  - When the keys return, and what happens to the message, is set by UX: [T-SIGNIN, "Too many tries"](../../ux/phase-1-ordering/flow/05-tablet-states.md). The pad does not time it; the app clears `locked`. The pad is then in Entry: field empty and editable, all keys on, and focus goes to the PIN field.
- Offline: keys except Back unavailable, field `readonly`, reason shown.

**Accessibility:** keys are `<button type="button">`. The PIN field is named by the prompt (`aria-labelledby`) and takes focus when the step opens; a screen reader reads its contents as hidden characters. Hardware digits and Backspace work from the field and from the keys. Digits are never shown, announced or logged. Paste and autofill are the assisting mechanism for WCAG 3.3.8.

**Don't** add an OK key or a "show PIN" control.

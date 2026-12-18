# Input (`rs-field`, `rs-input`)

**For** one line of text. **Not for** choosing from a set (ChoiceGroup) or the sign-in PIN (PinPad).

**Anatomy:** label above, field, hint, error (icon and text).

**Variants by attribute:**

| Field | Attributes |
| --- | --- |
| First name | `autocomplete="given-name"` |
| Mobile number | `type="tel"`, `autocomplete="tel-national"` |
| Card number | `inputmode="numeric"`, `autocomplete="cc-number"` |
| Expiry | `inputmode="numeric"`, `autocomplete="cc-exp"` |
| Security code | `inputmode="numeric"`, `autocomplete="cc-csc"` |
| Setup code | `autocomplete="off"`, `autocapitalize="off"` |
| New PIN (setup) | `type="password"`, `inputmode="numeric"`, `maxlength="4"` |
| Sign-in name (T-SIGNIN, only if the owner picks typing) | `autocomplete="username"`, `autocapitalize="off"`, `spellcheck="false"` |

**States:** default, focus, error (`--danger` border of `--border-width-strong`), read-only while sending (`readonly`, `--surface-sunken`).

**Change from Roast:** hint and error show together (Roast hides the hint); `aria-describedby` lists both.

**Tokens:** `--surface-raised`, `--line-strong`, `--ink`, `--ink-muted`, `--danger`, `--radius-md`, `--control-height`, `--field-max`, `--text-body` (16px, stops iOS zoom).

**Accessibility:** `<label for>`; `aria-invalid` on error; never a placeholder as the label; never block paste.

**Do** keep what was typed after an error, except where the UX says to empty it. **Don't** validate while the person is still typing.

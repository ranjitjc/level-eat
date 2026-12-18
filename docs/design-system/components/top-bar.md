# TopBar (`le-topbar`)

New (step 6). **For** the header of every screen. **Not for** page actions.

**Variants**
- `phone`: wordmark (menu), or a quiet back Button (other screens).
- `tablet-signed-out`: wordmark.
- `tablet`: wordmark; two tabs "Orders (n)" and "Sold out (n)"; staff name; quiet "Sign out".

**Tabs:** links or buttons with `--text-button`, `--control-height-lg` tall. Current: `--border-width-strong` underline in `--gold-ink`, plus `--ink` text and `aria-current="page"`. Not current: `--ink-muted`, no underline. (Not `--gold`: under 3:1 on Oat.)

**Tokens:** `--surface`, `--line` bottom border, `--logo-height`, `--space-4`/`--space-5`.

**Accessibility:** `<header>` with a `<nav>` for tabs. They are navigation, not ARIA tabs. Counts are part of the name.

**Do** keep "Sign out" away from the tabs. **Don't** add a menu button.

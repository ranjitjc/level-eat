# Page layouts and action bar

**Order, top to bottom:** TopBar, banners (Alert), `h1`, content, action bar.

**Action bar (phone):** sticks to the bottom, `--surface-raised` with a `--line` top border, padding `--space-4` plus safe area. Holds one `primary lg block` Button (View your order, Add to order, Go to payment, Pay) with its reason text above it. Omit it when there is no action.

**Tablet:** no action bar; actions sit on the card or row. Sign-in and setup are one centred column, max `--field-max`.

**Rotate overlay (tablet portrait):** full-screen `--surface` layer with `t.rotate` in `--text-h2`, centred. The screen underneath keeps its state and is `inert`.

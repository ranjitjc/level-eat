# Brand assets, icons and code

## Wordmark (PNG)

- `docs/briefs/brand/roast/assets/logo/leveleat-wordmark-oat.png` on Oat, `...-espresso.png` on Espresso. Swap with the theme. Build copies both into `packages/design-system`, and may downscale them (they are 1600px wide).
- Shown at `--logo-height`, width auto. Alt text is `w.brand.alt`. Never recolour, stretch or add effects; never retype the name as a logo. Keep clear space of at least `--space-2`.

## App icon (PWA)

- Source: `docs/briefs/brand/roast/assets/app-icon/leveleat-icon.svg` and `-1024.png` (Even bowl). Build exports the manifest and touch-icon sizes from them.
- The manifest `theme_color` and `background_color` take the Oat value of `--surface`, read from `tokens.css` at build time where possible.

## Icons

Inline SVG, 24px viewBox, `currentColor`, 2px stroke, round caps, `aria-hidden`. The set: success/check, warning, danger, info (paths in Roast `bundle.js`), plus **minus** (`M5 12h14`) and **plus** (`M12 5v14M5 12h14`). Size `--icon-size` or `--icon-size-sm`. No other icons; use words.

## Code (Frontend Build)

- **Decision: the apps do not load Roast's `bundle.js`.** It needs `window.React` and lacks sizes and states these apps need. Port Button, Badge, Alert, Input, Card and List into `packages/design-system` as typed React 18 modules that `import` React, and add the new components there. Use `index.d.ts` and `bundle.js` as the reference for props and markup, and keep the `rs-` class names. Apps import from the package only.
- Stylesheet: start from `bundle.css` without the `@import` line; replace raw values with tokens; apply the changes in each component file. Ship `tokens.css` under the same token names.
- Fonts: WOFF2 files served by the app, `@font-face` in the package, `font-display: swap`, Latin subset. Fraunces needs the variable `opsz`, `wght` and `SOFT` axes; Source Sans 3 needs 400, 600, 700. Both are SIL OFL. A font package needs owner approval (ADR 0001); until the files are in, the fallback stacks apply.

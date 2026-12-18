# LEVEL eat design system

Version 0.1.1 (17 Dec 2026). Scope: the Phase 1 demo path, phone PWA and landscape tablet, WCAG 2.2 AA. Built on **Roast** (`docs/briefs/brand/roast/`, owned by Ranjit). Where this folder differs from Roast, this folder wins for the apps.

## Use it

1. Values: `tokens.css` only. Token names are Roast's role names (`--ink`, `--surface`); use the role, never the hex.
2. Parts: [components.md](components.md). Combinations: [patterns.md](patterns.md). Screen-by-screen map: [features/phase-1-ordering.md](features/phase-1-ordering.md).
3. Missing something? Ask Design Systems. Don't make a one-off.
4. HTML previews: link `tokens.css`, set `data-theme` on `<html>`, and use the class names in each component file (Roast's `rs-` classes; `docs/briefs/brand/roast/components/bundle.css` is the starting stylesheet, with the changes listed in each component). No external requests.

## Contents

- [Layout](foundations/layout.md)
- [Typography](foundations/typography.md)
- [Colour and contrast](foundations/color.md)
- [Spacing, shape and depth](foundations/spacing-shape.md)
- [Motion](foundations/motion.md)
- [Brand assets, icons and code](foundations/assets-and-code.md)

Changes: [CHANGELOG.md](CHANGELOG.md).

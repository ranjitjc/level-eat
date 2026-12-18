# Layout

## Phone (customer PWA)

- One column, designed at 390px wide, must work at 320px with no sideways scroll (WCAG 1.4.10).
- Page margin `--space-4`. Content max width `--content-max`, centred on wider screens.
- Top: TopBar. Bottom: at most one sticky action bar (see [page layouts](../patterns/page-layouts.md)). Respect `env(safe-area-inset-*)`.

## Tablet (crew, landscape)

- Designed for landscape, width `--bp-tablet` and up. Check 1024x768 and 1280x800.
- Page margin `--space-5`. Full width.
- Order queue: grid, `repeat(auto-fill, minmax(var(--order-card-min), 1fr))`, gap `--space-5`, oldest first, reading order left to right then down. New cards go at the end; existing cards don't move on arrival.
- Portrait: the rotate overlay (page layouts).

## Both

- Every target is at least `--control-height` square, with `--space-2` between neighbours.
- Use `min-height`, never fixed `height`, on anything holding text. Text must survive 200% zoom.
- A sticky bar or TopBar must not hide the focused element (WCAG 2.4.11): add matching scroll padding.

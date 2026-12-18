Roast is a warm, crafted design system for the LEVELeat app: an oat ground, espresso ink, a roast-brown primary button with a gold accent, serif headings and soft corners. It ships an Oat (light) theme and an Espresso (dark) theme; Oat is first and is the fallback.

## Voice and copy

- Write like a friendly counter person: short, plain sentences, sentence case, no exclamation marks.
- Lead with the food or the outcome: "Ready for pickup in about 10 minutes", not "Your request has been processed".
- Buttons start with a verb: "Add to order", "Reorder", "Pick up here".
- Errors say how to fix it: "Enter a phone number with 10 digits".
- No emoji in the interface.

## Color

Colors are semantic tokens. Use the token for its role, never the hex.

| Role | Token | Use |
| --- | --- | --- |
| Ground | `surface` | Page background: oat in light, espresso in dark. |
| Raised | `surface-raised` | Cards, menus, table bodies, inputs. |
| Sunken | `surface-sunken` | Table headers, wells, disabled fills. |
| Text | `ink`, `ink-muted` | Body and secondary text on every surface above and on `selected`. |
| Edges | `line`, `line-strong` | `line` for hairlines between rows; `line-strong` for control borders (3:1). |
| Primary | `roast`, `roast-hover`, `on-roast` | The primary button and nothing else large. Text on it is `on-roast`, never plain white. |
| Accent | `gold`, `gold-ink`, `gold-soft` | `gold` is the decorative keyline; `gold-ink` when gold must be read (links, check marks); `gold-soft` for highlight fills. |
| Selection | `selected` | Fill of a selected list or table row, always paired with a `gold-ink` check mark. |
| Focus | `focus` | The keyboard focus ring. |

Every text token holds at least 4.5:1 on the grounds its note names, in both themes. Marks that carry meaning (control borders, the focus ring, check marks, the gold keyline on the roast fill) hold at least 3:1.

## Status colors: two changed

Roast keeps four statuses, each a text token plus a `-soft` fill: `success`, `warning`, `danger`, `info`. Two of them were changed from the usual defaults so they sit in the warm palette:

- **`success` is olive sage** (`#4f6b2c` light, `#a9c27a` dark) instead of a bright green. A saturated green looked like a foreign object on oat; olive belongs to the same earthy family as the roast and gold. Because olive and the error red are close in lightness, success is always shown with a word or a check icon, never as color alone.
- **`warning` is caramel** (`#8a4f0e` light, `#e9a95a` dark) instead of a yellow-amber. Yellow text fails contrast on oat and fights the gold accent; caramel reads as "careful" while staying legible and clearly apart from `gold`.
- `danger` stays close to the usual red and `info` stays the usual blue, so errors and neutral notes are recognised at a glance.

Every status is shown with a word (Badge) or an icon and a title (Alert), never by color alone.

## Typography

- Headings use **Fraunces**, a soft serif, through `--font-serif` (styles `display`, `h1`, `h2`, `h3`). Its SOFT axis is set to 60 for headings and 100 for the cover, which rounds the serifs to match the corners.
- Everything else uses **Source Sans 3** through `--font-sans` (styles `body-lg`, `body`, `body-sm`, `label`, `caption`).
- Both load from Google Fonts; `components/bundle.css` imports them. With no network, the stacks fall back to Iowan Old Style or Georgia, and Segoe UI or the system sans.
- Set body copy in `body` (16/24). Use `display` once per screen at most. Use `caption` only for badges and tiny meta.
- Prices and quantities use tabular figures (`font-variant-numeric: tabular-nums`).

## Spacing and layout

- A 4px base: `space-1` 4, `space-2` 8, `space-3` 12, `space-4` 16, `space-5` 24, `space-6` 32, `space-7` 48, `space-8` 64.
- Controls pad `space-4` sideways; cards pad `space-5`; sections are `space-6` apart.
- Touch targets are at least 44px tall (`md` buttons and inputs).

## Corners and elevation

- Corners are soft, never sharp and never fully round except pills: `radius-sm` 6 (checkboxes, small tags), `radius-md` 10 (buttons, inputs, rows), `radius-lg` 16 (cards, alerts, lists), `radius-xl` 24 (sheets, dialogs), `radius-pill` only for badges.
- Elevation is quiet and warm: `shadow-sm` for resting cards and the primary button, `shadow-md` for menus and dialogs. Prefer the `line` hairline over a bigger shadow.

## States and focus

- Hover: `surface-sunken` on rows and secondary buttons, `gold-soft` on quiet buttons, `roast-hover` on primary.
- Focus: a solid 2px `focus` outline with a 2px gap, on every interactive element. It is at least 3:1 on all surfaces in both themes.
- Disabled: `surface-sunken` fill, `line` border, `ink-muted` text, no shadow.
- Motion is short (150ms color changes) and is removed under `prefers-reduced-motion`.

## Rules

1. **No links on selected rows.** A selected row in a list or table contains no links. A click on it would either keep the selection or follow the link, and nobody can tell which. Put actions for the selection in a toolbar or detail view. `Table` and `List` enforce this by rendering links in the selected row as plain text and warning in the console.
2. **One primary button per view.** The roast fill with its gold keyline marks the single most important action. Everything else is secondary or quiet.
3. **The gold is an accent, not a state.** Use `gold` for the keyline and highlights; never use it to mean success, warning or selection on its own.
4. **Status needs a word.** Badges and alerts always carry text; color only reinforces it.
5. **Selection needs a mark.** A selected row shows the `selected` fill plus a `gold-ink` check mark and semibold text.
6. **No decorative extras.** No gradients, colored side stripes on cards, or emoji. Warmth comes from the oat ground, the serif and the roast.

## Iconography

No icon set was provided. The components draw a few simple 24px stroke icons inline (check, warning, error, info) in `currentColor` at a 2px stroke with round caps. Match that style for any new icon.

### App icon

The LEVELeat app icon is **Even bowl**: an oat bowl on roast brown under a gold level line. The files are in the App icon asset group: the master icon on a roast ground, a 1024 PNG, and the bowl alone for light and dark surfaces. Round the tile at 22.5% of its width.

### Logo

**Level e** is the LEVELeat logo, chosen by Ranjit: the e of *eat* drawn in roast, with its crossbar stretched into a gold level line. The Logo asset group holds the final files, each in an Oat and an Espresso version, as SVG and PNG: the full wordmark, the tile mark and the e alone. The Logos card shows them on both backgrounds.

The wordmark is LEVEL*eat* in Fraunces 700 with SOFT at 100, led by the e glyph: LEVEL in `ink`, *eat* in `roast` on Oat and in `gold` on Espresso. Its type is converted to outlines, so always use the files rather than setting the name in live text. Even bowl stays the app icon. Keyline and Spirit level are retired.

## Using this system

Components live in `components/bundle.js` as `window.Roast` (Button, Badge, Alert, Input, Card, Table, List) and expect React 18 on the page. Load the tokens, then `components/bundle.css`, then the bundle. Set `data-theme="light"` or `data-theme="dark"` on `<html>` to switch themes.


---

## Consuming this system (generated — do not edit)

Every path named below is under `project/` in this design system: read `project/api/tokens.md`, not `api/tokens.md`.

`components/bundle.js` defines `window.Roast` (7 components); `components/bundle.css` is its stylesheet; `tokens.css` is every token as a CSS variable plus `@font-face` for the fonts. `components/bundle.css` reads its variables from `tokens.css`. The bundle needs react 18 (not packed in this system: bring your own copy) (`window.React`), react-dom 18 (not packed in this system: bring your own copy) (`window.ReactDOM`), loaded before it. Build any UI by mounting these components; never hand-build a control or draw an icon the system provides.

- **Standalone page:** inline `tokens.css` and `components/bundle.css` in a `<style>`, then the library files and `components/bundle.js` as classic scripts (a file containing `</style`, `</script` or `<!--` breaks an inline element: write the sequence `<\/style`, `<\/script` or `\x3C!--` in your copy, or load that file by URL).
- **Design canvas:** bring `tokens.css`, `components/bundle.css`, `components/bundle.js` and `components/index.d.ts` (for the editor’s props panel) onto the canvas in full, as the canvas type’s design-system components reference says (a server-side copy first where it offers one); in each artboard that uses this system, right after the `support.js` line, load `tokens.css` first, then the stylesheet, then the script; skip the library files (the artboard supplies React); mount with `<x-import component-from-global-scope="Roast.<Comp>" …>`.
- **Slides deck, or any surface that cannot run the bundle:** tokens only — the values are on `api/tokens.md`; the deck takes `tokens.json` by file path for its colour pickers.

**Read, per thing:** a component’s props, parts and examples: `api/components/<Comp>.md`; token values: `api/tokens.md`; stored assets and their paths: `api/assets/<Group>.md`. After this README, fetch the cards and fonts you need in ONE message as parallel calls — none depends on another.

**Two rules.** Before you use a thing — a component, a token group, an icon, an asset — read its card from the index below; a value you did not read from a card is a guess. `tokens.json`, `manifest.json`, `components/index.d.ts` and `design-system.json` are sources for tools: hand them over. `components/<Comp>/README.md` and `assets/<Group>/README.md` are the long-form second read a card links to; `SKILL.md` and `artifact-type/` beside them are authoring guidance, not needed to consume the system.

## Index (generated — do not edit)

**Tokens**

- `api/tokens.md` — Every token: surface, text, fill, palette, type, spacing, radius, shadow. (10.5k)

**Icons and assets**

- `api/assets/App-icon.md` — App icon: 4 files, by asset id. (2.3k)
- `api/assets/Logo-candidates.md` — Logo candidates: 2 files, by asset id. (2.5k)

**Components** (`api/components/<Comp>.md`, 8; 1 of them showcase pages)

- **Actions**: `Button` — The roast-brown primary button, with its gold inner keyline, marks the one action a screen is for; everything else is secondary or quiet
- **Status**: `Badge` — A pill of one or two words that labels status or a highlight; the word carries the meaning and the color only reinforces it · `Alert` — A banner that tells people about something that changed or needs attention, with an icon, a title and an optional action
- **Forms**: `Input` — A labeled single-line text field with an optional hint or error message under it
- **Layout**: `Card` — A raised surface that groups one item, such as a dish or an order, with its title, a meta line, body and a footer for price and actions
- **Data**: `Table` — A data table whose rows can be selected; a selected row never holds links, and actions on the selection live outside the row · `List` — A selectable list of rows, such as saved addresses or pickup locations; like Table, a selected row holds no links
- **Brand**: `Logos` (showcase page) — The LEVELeat app icon and the three logo candidates, side by side on Oat and Espresso

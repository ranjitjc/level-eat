# 14. Design Systems: Phase 1 setup

Status: done, not self-approved. Date: 17 Dec 2026. Version 0.1.0.

## Files (all new)

- `docs/design-system/`: `README.md`, `CHANGELOG.md`, `tokens.css`, `components.md`, `patterns.md`
- `foundations/` (layout, typography, color, spacing-shape, motion, assets-and-code)
- `components/` (12), `patterns/` (6), `features/phase-1-ordering.md`
- this report and `progress/14-design-systems.md`

## Reuse

Checked first: `docs/design-system/` (empty), `packages/design-system/` (absent), Roast tokens, bundle and assets.

| Part | Ladder step | Why |
| --- | --- | --- |
| Button, Badge, Alert, Input, Card, List | 1, with step 4 options (`lg`, `block`, busy, `link`/`actions`/`summary` rows, `order` card) | Roast parts, extended for touch and the states UX lists |
| QuantityStepper | 3 | two Buttons |
| Size, border, focus, motion, scrim, button-type tokens | 5 | Roast had no token for these |
| ChoiceGroup, Dialog, TopBar, PinPad, ProgressSteps | 6 | no Roast part does the job (reason in each file) |

The brief allows these additions. Colours and token names are Roast's, unchanged. Nothing deprecated; no existing screens affected.

## Demo screens and components

Full table: `docs/design-system/features/phase-1-ordering.md`.

| Screen | Components |
| --- | --- |
| P-MENU | TopBar, List, Badge, Alert, Button |
| P-ITEM | TopBar, ChoiceGroup, Badge, Alert, Button |
| P-CART | TopBar, List, QuantityStepper, Button, Alert |
| P-PAY | TopBar, Input, Alert, Button |
| P-UNSURE | Alert, List, Input, Button |
| P-ORDER | Badge, ProgressSteps, List, Alert, Button |
| T-SETUP | TopBar, Input, Button, Alert |
| T-SIGNIN | TopBar, Button, PinPad, Alert |
| T-QUEUE | TopBar, Card, Badge, Button, Alert |
| T-PICKUP | Dialog, Button, Alert |
| T-CANCEL | Dialog, ChoiceGroup, Button, Alert |
| T-SOLDOUT | TopBar, List, Badge, Button, Alert |

## Consuming Roast (React 18)

The apps do not load `bundle.js` or set `window.React`. Frontend Build ports the parts into `packages/design-system` as React 18 modules (`foundations/assets-and-code.md`). ADR 0001 left this choice to Design Systems.

## Contrast

All required text pairs are at least 4.5:1 (lowest 4.9, Oat `success` on `success-soft`) and all control edges and marks at least 3:1 (lowest 3.0, Espresso `line-strong` on `selected`), in both themes. Primary button label: 9.0 Oat, 5.7 Espresso. Focus ring: 4.5 or more. Full tables: `foundations/color.md`. Two limits: the ratios are calculated by hand (no tool in this run), and Espresso primary fill against a card is 2.75:1, which passes because the label and keyline identify the button.

## Done means

- Tokens in one file, both themes: `tokens.css`.
- Foundations, components, patterns as index plus one file per section.
- Every demo screen mapped; phone and landscape tablet rules; AA rules per component.
- Not done, by choice: no `index.html` showcase, no Table.

## Open questions (the recommended answer is what is written)

| # | For | Question | Why it matters | Recommended |
| --- | --- | --- | --- | --- |
| 1 | Owner | May each tablet order card have its own roast primary button? Roast says one per view. | Changes the look of the queue | Yes, one per card; the next step must stand out |
| 2 | Owner | Should both apps follow the device's light or dark setting? | Which theme the demo shows | Yes, Oat as fallback; keep the demo tablet on light |
| 3 | Owner | Approve self-hosted fonts through `@fontsource-variable/fraunces` and `@fontsource-variable/source-sans-3`? | Without files the demo shows fallback fonts | Yes; Build checks the Fraunces package carries `SOFT` and `opsz` |
| 4 | UX | What is the back control's label on P-ITEM, P-CART, P-PAY? | TopBar needs words | `p.act.backToMenu`; on P-PAY `p.act.backToOrder` |
| 5 | UX | Label for the Button that scrolls to a new order below? (`t.queue.below` is the message only) | The Alert action needs a name | Add "Show it" |

Assumptions: "Sold out" uses a neutral badge; the tablet is at least 900px wide.

## For others

- **UI:** start from `features/phase-1-ordering.md`. No `sm` buttons, no icons beyond the listed set.
- **Frontend Build:** port, don't import, Roast; self-host fonts; PNG wordmark per theme; export PWA icons; keep token names.
- **UX:** questions 4 and 5. PinPad entry has no spoken "digits entered" copy; add one if wanted.
- **QA:** verify the contrast tables with a tool.

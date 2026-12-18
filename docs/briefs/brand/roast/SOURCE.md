# Roast design system: imported source

This folder is a copy of the **Roast** design system for LEVELeat, taken from Ranjit's Roast design-system artifact on 17 December 2026. It is source input for the team, not the live design system.

- The **Design Systems** agent adopts it into `docs/design-system/` (tokens, components, patterns). Until then, treat these files as the brand's source of truth for colors, type, spacing, radius, voice and logos.
- `tokens.json` is the master list of tokens; `tokens.css` is its generated CSS (`--<token-name>` variables, Oat and Espresso themes). `tokens-reference.md` documents each token.
- `components/` holds the reference bundle (Alert, Badge, Button, Card, Input, List, Table) and its types.
- `assets/logo/`: the **Level e** logo. `assets/app-icon/`: the **Even bowl** app icon. Each folder's README says which file to use on which background.
- The two full wordmarks are here as PNG only (1600 px wide, transparent). The outlined SVG wordmarks stay in the Roast artifact; ask Ranjit for them if a build needs vector wordmarks.

Don't edit these files to change the brand; propose changes to Ranjit, who owns Roast.

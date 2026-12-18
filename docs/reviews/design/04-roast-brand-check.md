# 04. Roast brand source check (ADR 0001)

- Claim: ADR 0001 (`docs/adr/0001-phase-1-tech-stack.md`, Forces section) says "The Roast brand source (`docs/briefs/brand/roast/`) is a React bundle. Matching it keeps the design work portable."
- Date checked: 2026-12-17
- Method: read-only. Read the brand index (`docs/briefs/brand/roast/README.md`), `SOURCE.md`, and the component and token files.

## Evidence

1. **React component bundle: yes.**
   - `docs/briefs/brand/roast/components/bundle.js` defines `window.Roast` with 7 components (Button, Badge, Alert, Input, Card, Table, List). It reads `window.React` and calls `React.createElement`, `React.cloneElement`, `React.isValidElement` and `React.useId`.
   - `docs/briefs/brand/roast/components/index.d.ts` is TypeScript typing for those components, with props such as `ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>`.
   - `docs/briefs/brand/roast/README.md` (section "Using this system") says the bundle "expect[s] React 18 on the page". The consuming section says React 18 and react-dom 18 are "not packed in this system: bring your own copy".
   - Caveat: the bundle is React 18 specific, and it ships no React runtime. It is a React component library, not a framework-neutral one.
2. **Plain CSS and tokens: also present.**
   - `docs/briefs/brand/roast/tokens.css` (CSS variables), `tokens.json` (token master list), `tokens-reference.md`, and `components/bundle.css`. Any stack can use these, so the tokens are portable on their own.
3. **Themes: Oat and Espresso both present.**
   - `docs/briefs/brand/roast/tokens.css` line 2: `:root, [data-theme="light"]` (Oat). Line 29: `[data-theme="dark"]` (Espresso).
   - `docs/briefs/brand/roast/tokens.json` lines 8 and 12 name "Oat (light)" and "Espresso (dark)".
4. **Wordmark PNG: present, PNG only.**
   - `docs/briefs/brand/roast/assets/logo/leveleat-wordmark-oat.png` and `leveleat-wordmark-espresso.png`.
   - `docs/briefs/brand/roast/SOURCE.md` says the two wordmarks are "PNG only (1600 px wide, transparent)" and the outlined SVG wordmarks are not in this folder. This matches the brief's "PNG wordmark for now".

## Verdict

**CONFIRMED.** The brand source is a React 18 component bundle (`components/bundle.js`, `components/index.d.ts`). The ADR's wording is accurate. Two notes for the ADR owner, neither of which changes the verdict:
- The bundle needs React 18 and react-dom 18 supplied by the consumer. The ADR could say so.
- The tokens are plain CSS variables (`tokens.css`), so the design tokens do not depend on React.

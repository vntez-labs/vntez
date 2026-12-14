# @workspace/design-system

Centralized design tokens and framework adapters for the VNTEZ ecosystem.

## Token Layers

1. **Primitives (`--vntez-palette-*`, `--vntez-space-*`, `--vntez-radius-*`)**: Raw color scales, spacing (`4px`–`96px`), radii, and motion timings in `src/tokens.css`.
2. **Semantic Tokens (`--vntez-background`, `--vntez-foreground`, `--vntez-primary`, `--vntez-sidebar`, etc.)**: Light (`#FFFFFF` / `#0078D4`) and Dark (`#0D1117` / `#60A5FA`) theme mappings.
3. **Framework Adapters**:
   - `tailwind.css`: Imports `tokens.css` and exposes `@theme` utilities.
   - `fumadocs.css`: Maps Fumadocs `--color-fd-*` variables to `--vntez-*`, eliminating `fumadocs-ui/css/neutral.css` washed-out gray backgrounds.

## Onboarding a New Application

1. Add `"@workspace/design-system": "workspace:*"` to `package.json`.
2. Import `@workspace/design-system/tailwind.css` in your app's `global.css` (and `@workspace/design-system/fumadocs.css` after Fumadocs CSS presets if using Fumadocs).
3. Consume semantic tokens (`var(--vntez-background)`, `var(--vntez-primary)`, etc.) rather than hardcoded hex values.

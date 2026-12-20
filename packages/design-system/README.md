# `@workspace/design-system`

Shared visual foundations for the VNTEZ apps. Keep palette, semantic colors, typography, content widths, gutters, radii, shadows, and layer values here so apps do not grow separate token sets.

## Files

- `src/tokens.css`: primitive and light/dark semantic tokens, including CJK font fallback and responsive hero/container values.
- `src/tailwind.css`: imports the tokens and exposes font and color theme variables to Tailwind CSS 4.
- `src/fumadocs.css`: maps Fumadocs UI colors to the same semantic tokens.

## Use

For a standard app, import `@workspace/design-system/tailwind.css` in its global stylesheet. For `packages/ui`, the shared stylesheet imports `tokens.css` and maps the semantic values to the component theme. For Fumadocs, import its CSS preset first, then `@workspace/design-system/tailwind.css` and `@workspace/design-system/fumadocs.css`.

Add new visual values here when more than one app needs them. Keep feature-specific visuals in the owning app.

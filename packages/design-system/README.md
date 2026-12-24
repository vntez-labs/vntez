# `@workspace/design-system`

Shared visual foundations for the VNTEZ apps. Keep palette, semantic colors, typography, content widths, gutters, radii, shadows, and layer values here so apps do not grow separate token sets.

## Files

- `src/tokens.css`: primitive and light/dark semantic tokens, including CJK font fallback and responsive hero/container values.
- `src/tailwind.css`: imports the tokens and exposes font and color theme variables to Tailwind CSS 4.
- `src/fumadocs.css`: maps Fumadocs UI colors to the same semantic tokens.

## Use

For a standard app, import `@workspace/design-system/tailwind.css` in its global stylesheet. For `packages/ui`, the shared stylesheet imports `tokens.css` and maps the semantic values to the component theme. For Fumadocs, import its CSS preset first, then `@workspace/design-system/tailwind.css` and `@workspace/design-system/fumadocs.css`.

Add new visual values here when more than one app needs them. Keep feature-specific visuals in the owning app.

## Code typography

Geist Mono Variable is bundled locally in `src/fonts/`, including a Vietnamese subset, and supplies the shared `--vntez-font-mono` token across Web, Console, Docs, and Trust. The font files use SIL OFL 1.1; the license is in `src/fonts/OFL.txt`. Rendered `<code>` and `<pre>` content uses the shared 16px `--vntez-code-font-size` token; editor integrations should also use 16px for source text.

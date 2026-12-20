# `@workspace/common`

Small cross-app helpers that do not depend on React, Next.js, or a specific app.

## Current utilities

- `formatIsoDate(value, locale)`: formats a `YYYY-MM-DD` value with `Intl.DateTimeFormat` and UTC semantics.
- `toIsoDate(value, fallback)`: normalizes ISO and legacy `DD/MM/YYYY` dates.

Import through `@workspace/common` or `@workspace/common/date`. Add a helper here when multiple apps need the same stable behavior; keep app-specific API and product rules beside the app that owns them.

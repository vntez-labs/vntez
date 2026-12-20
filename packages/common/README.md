# `@workspace/common`

Small cross-app helpers that do not depend on React, Next.js, or a specific app.

## Current utilities

- `formatIsoDate(value, locale)`: formats a `YYYY-MM-DD` value with `Intl.DateTimeFormat` and UTC semantics.
- `toIsoDate(value, fallback)`: normalizes ISO and legacy `DD/MM/YYYY` dates.
- `requireEnv(name, value, minLength)`: trims and validates a required environment value, with an optional minimum length.
- `@workspace/common/public-config`: stable public VNTEZ URLs and browser-safe Supabase project settings shared by apps. Do not put server secrets here.

Import through `@workspace/common`, `@workspace/common/date`, `@workspace/common/env`, or `@workspace/common/public-config`. Add shared values here when multiple apps use the same stable public configuration; keep app-specific API and product rules beside the app that owns them.

# `@workspace/ui`

Reusable React components and hooks shared by VNTEZ apps. Visual tokens are sourced from `@workspace/design-system`; general non-React utilities live in `@workspace/common` and translation data in `@workspace/langs`.

## Components and hooks

- `button`, `card`, `input`, `checkbox`, `badge`, `copy-button`, and `toaster`.
- `top-progress-bar`, `error-boundary-view`, `not-found-view`, and `under-construction-view`.
- `skeleton` and `layout-skeletons` for loading states.
- `use-clipboard` for copy interactions.
- `lib/formatters` for byte, number, and relative-time formats used by UI features.
- `@workspace/ui/icons` is the single icon entry point and re-exports Tabler icons.

The package stylesheet imports centralized semantic tokens and maps them to the component variables used by Tailwind/shadcn. Apps should use those semantic classes instead of defining another palette.

## Usage

```tsx
import { Button } from "@workspace/ui/components/button";
import { Toaster, toast } from "@workspace/ui/components/toaster";
import { CopyButton } from "@workspace/ui/components/copy-button";
import { TopProgressBar } from "@workspace/ui/components/top-progress-bar";
import { IconArrowRight } from "@workspace/ui/icons";
import { DashboardSkeleton } from "@workspace/ui/components/layout-skeletons";
```

Import `@workspace/ui/globals.css` once from the app's root stylesheet. Use `@workspace/common` for shared dates and `@workspace/langs` for localized messages.

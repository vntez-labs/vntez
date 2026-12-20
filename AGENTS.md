# VNTEZ monorepo agent instructions

## Read the current handover first

Before changing an app, read `ARCHITECTURE.md`, the root `HANDOVER.md` index, that app's `HANDOVER.md`, and its `README.md`. For shared-package work, read the relevant package README as well. Current apps are `web`, `console`, `docs`, and `trust`; there is no `apps/id` in this checkout.

## Preserve the existing architecture

- `apps/web/app/(docs)`: preserve the three-column API explorer, app switcher, generated OpenAPI output, and Prism integration.
- `apps/console`: preserve feature Zustand stores and the `@vntez/sdk` IAM PKCE flow.
- `apps/docs` and `apps/trust`: preserve Fumadocs loaders and existing MDX content; add locale-suffixed content when translating an article.
- `packages/ui`: reuse existing shared UI components and hooks.
- `packages/design-system`, `packages/langs`, and `packages/common`: central sources for shared design tokens, locale data, and reusable utilities. Do not re-create app-local copies of these shared concerns.
- Keep route files in `app/` as thin Next.js entry points. Put domain UI, model, data, and server behavior in `features/<domain>/` following `ARCHITECTURE.md`.
- Use Tabler icons through `@workspace/ui/icons`. Do not import another icon package directly.
- Keep all public-site interface translations in the four JSON locale files under `packages/langs` and run `bun run check:locales` after editing them.
- Do not create generic `utils.ts` buckets. Put app-specific behavior in its feature and promote only stable cross-app helpers to `packages/common`.

## File size

Every `.ts` and `.tsx` file in `apps` and `packages` must stay below 300 lines. Split files before they reach that limit. Check with:

```bash
find apps packages -type f \( -name "*.ts" -o -name "*.tsx" \) ! -path "*/node_modules/*" ! -path "*/.next/*" ! -path "*/dist/*" ! -path "*/.git/*" -exec wc -l {} + | awk '$1 >= 300 && $2 != "total" {print $1, $2}'
```

## Required verification

Run these from the repository root before completing a code change:

```bash
bun run typecheck
bun run build
```

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

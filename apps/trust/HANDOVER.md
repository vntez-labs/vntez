# Trust app handover

## Purpose and architecture

`apps/trust` is the public Trust Center and legal-content app. It uses Fumadocs and MDX for policies, product disclosures, commitments, and transparency records.

Home, search, and legal document UI live in `features/home`, `features/search`, and `features/legal-documents`. Keep `app/` focused on routes and composition.

## Shared code boundaries

- Locale helpers and all Trust UI/home/product/policy JSON: `packages/langs` (`@workspace/langs/trust`).
- Shared date formatting: `packages/common`.
- Shared visual tokens and Fumadocs theme mapping: `packages/design-system`.
- Product IDs and legal paths stay in `apps/trust/lib/registry/legal-products.ts`; localized descriptions and policy labels stay in the shared JSON.
- Legal source content stays in `apps/trust/content/legal`. Add locale-suffixed MDX when a translation is approved; otherwise the English source is marked in the localized UI.
- `lib/seo.ts` owns canonical/hreflang and social metadata. The `/api/og/trust` image route is excluded from locale redirect middleware so crawlers receive the localized PNG directly.
- Tabler icons are available through `@workspace/ui/icons`.

## Local work

- Start: `bun run --cwd apps/trust dev` (port 3005).
- Check: `bun run --cwd apps/trust typecheck`.
- Build: `bun run --cwd apps/trust build`.
- No app-specific runtime variables are currently required.

## Constraints

Preserve document version/status/date metadata and the Fumadocs source loader. Keep TypeScript files below 300 lines. Run root `bun run typecheck` and `bun run build` before completing code changes.

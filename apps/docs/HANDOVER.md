# Docs app handover

## Purpose and architecture

`apps/docs` is the developer documentation site, separate from the Web portal's API explorer. It uses Fumadocs, generated OpenAPI pages, and MDX content.

Home UI lives in `features/home`, API rendering in `features/api-reference`, and Mermaid UI in `features/diagrams`. Keep `app/` focused on route composition and framework handlers.

## Shared code boundaries

- Locale helpers and all Docs interface/page JSON: `packages/langs` (`@workspace/langs/docs`).
- Shared semantic tokens and Fumadocs theme mapping: `packages/design-system`.
- Product structure and OpenAPI references stay in `apps/docs/lib/registry/products.ts`; translated product descriptions stay in the locale JSON.
- Technical articles stay in `apps/docs/content/docs`. Add `.vi.mdx`, `.zh.mdx`, or `.ja.mdx` when translating an article. Missing translations show the localized English-source notice.
- `lib/seo.ts` emits canonical/hreflang links and language-specific social images through `app/api/og/docs`; keep preview labels in each locale's `metadata` JSON.
- Tabler icons are available through `@workspace/ui/icons`.

## Local work

- Start: `bun run --cwd apps/docs dev` (port 3004).
- Check: `bun run --cwd apps/docs typecheck`.
- Build: `bun run --cwd apps/docs build`.
- Production canonical and preview URLs come from `@workspace/common/public-config`; local development uses `http://localhost:3004`. No `.env.example` is needed.

## Constraints

Keep the Fumadocs source loader, generated API reference, and content frontmatter. Keep TypeScript files below 300 lines. Run root `bun run typecheck` and `bun run build` before completing code changes.

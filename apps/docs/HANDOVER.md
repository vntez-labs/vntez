# Docs app handover

## Purpose and architecture

`apps/docs` is the developer documentation site, separate from the Web portal's API explorer. It uses Fumadocs, generated OpenAPI pages, and MDX content.

Home UI lives in `features/home`, API rendering in `features/api-reference`, and Mermaid UI in `features/diagrams`. Keep `app/` focused on route composition and framework handlers.

## Shared code boundaries

- Locale helpers and all Docs interface/page JSON: `packages/langs` (`@workspace/langs/docs`).
- Shared semantic tokens and Fumadocs theme mapping: `packages/design-system`.
- Cloud service structure and OpenAPI references stay in `apps/docs/lib/registry/products.ts`; keep product-app articles out of this site while those products are changing. Worker operations documentation will be consolidated into the VNTEZ docs site.
- Technical articles stay in `apps/docs/content/docs`. Add `.vi.mdx`, `.zh.mdx`, or `.ja.mdx` when translating an article. Missing translations show the localized English-source notice.
- `lib/seo.ts` emits canonical/hreflang links and language-specific social images through `app/api/og/docs`; keep preview labels in each locale's `metadata` JSON.
- Tabler icons are available through `@workspace/ui/icons`.

## Local work

- Start: `bun run --cwd apps/docs dev` (port 3004).
- Check: `bun run --cwd apps/docs typecheck`.
- Build: `bun run --cwd apps/docs build`.
- Production canonical and preview URLs come from `@workspace/common/public-config`; local development uses `http://localhost:3004`. No `.env.example` is needed.

## SDK documentation

- The current npm package is `@vntez/sdk@0.3.1`; local SDK source is `@vntez/sdk@0.4.0` in `~/Workspace/lib/vntez-sdk` and is not published.
- Keep version availability explicit in SDK and Analytics articles. Treat the local `~/Workspace/lib/vntez-sdk/README.md`, `ARCHITECTURE.md`, and source types as the source contract for the local version.
- The SDK checkout now has its own handover at `~/Workspace/lib/vntez-sdk/HANDOVER.md`.
- Analytics collection uses the browser module and public project key. Report and management calls require server-side IAM permission checks. In the Worker checkout, report handlers are not mounted by the router, and the metrics migration is not deployed; report endpoints are not callable locally or in production until both steps are completed.

## Constraints

Keep the Fumadocs source loader, generated API reference, and content frontmatter. Keep TypeScript files below 300 lines. Run root `bun run typecheck` and `bun run build` before completing code changes.

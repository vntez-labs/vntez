# Docs app handover

## Purpose and architecture

`apps/docs` is the developer documentation site, separate from the Web portal's API explorer. It uses Fumadocs, generated OpenAPI pages, and MDX content.

Home UI lives in `features/home`, API rendering in `features/api-reference`, and Mermaid UI in `features/diagrams`. The docs homepage and global navigation send first-time readers to the platform overview before service-specific setup. The global SDK landing collects Auth, Remote Config, Upload, and Analytics guides. Keep `app/` focused on route composition and framework handlers.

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

- Install snippets use `bun add @vntez/sdk` or `npm install @vntez/sdk` so new projects follow the registry `latest` tag. Repo dependencies remain pinned in manifests and lockfiles.
- VNTEZ Docs is the maintained user-facing source for SDK setup, API, security, and Analytics guidance. Keep the SDK README as a short install and navigation page. Verify public API claims against `~/Workspace/lib/vntez-sdk/src/`, package exports, and generated declarations; keep release availability explicit where it affects a feature.
- SDK reference pages and snippets use the published `0.6.0` API, including server Auth app initialization. Dedicated Remote Config and Edge Storage SDK guides show how to configure and call the modular `/config` and `/upload` entry points.
- The SDK checkout has its own handover at `~/Workspace/lib/vntez-sdk/HANDOVER.md`.
- Analytics collection uses the browser module and public project key. Production report routes and Console per-app admin routes are mounted; an unauthenticated request to `/v1/admin/apps/:appId/analytics` returned `401`. Report requests require server-side IAM permission checks.
- Console app deletion now calls the local Analytics Worker `DELETE /v1/admin/apps/:appId/analytics` route. It needs Analytics migration `20261225000100_delete_analytics_project.sql` and a Worker deploy before it can succeed in production; those steps are blocked until Supabase account access is available.

## Constraints

Keep the Fumadocs source loader, generated API reference, and content frontmatter. Keep TypeScript files below 300 lines. Run root `bun run typecheck` and `bun run build` before completing code changes.

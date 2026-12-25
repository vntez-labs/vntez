# Web app handover

## Purpose and architecture

`apps/web` is the public portal. The locale-prefixed App Router routes use `next-intl`; the separate `app/(docs)` route group contains the API explorer and OpenAPI endpoints. Keep those systems intact.

The home page and shared brand/navigation UI live in `features/marketing`. Cloud, products, services, contact, API explorer, blog, case study, changelog, and status behavior live in their matching feature folders. Keep `app/` as route composition and framework handlers.

## Shared code boundaries

- Locale types, labels, path helpers, and all portal translations: `packages/langs` (`@workspace/langs/web`).
- Shared CSS tokens and component styles: `packages/design-system` through `@workspace/ui/globals.css`.
- Shared date helpers: `packages/common`.
- Locale-aware canonical, hreflang, Open Graph, and Twitter metadata: `lib/seo.ts`; generated public previews are served from `app/api/og/web` using the matching locale dictionary.
- Shared app infrastructure such as Supabase, IAM, and OAuth remains under `lib` and `app/api`; domain data and services stay in the owning feature.
- Import Tabler icons through `@workspace/ui/icons`. Keep cross-app UI and helpers in their existing workspace packages.

## Local work

- Start: `bun run --cwd apps/web dev` (port 3000).
- Check: `bun run --cwd apps/web typecheck`.
- Build: `bun run --cwd apps/web build`.
- Add or edit localized portal strings in all four `packages/langs/src/web/{en,vi,zh,ja}.json` files.
- Run `bun run check:locales` after translation edits.
- Environment reference: `apps/web/.env.example`; IAM callback: `/api/auth/callback`. Public site endpoints and browser-safe Supabase settings are in `@workspace/common/public-config`.

## Runtime variables

IAM client/session values and server-only `SUPABASE_SECRET_KEY`; optional inquiry webhook and monitoring URL. The server credentials are initialized in `lib/vntez-auth.ts`; the auth route only configures its paths. Get the IAM client ID and one-time client secret from **Applications → Web app → OAuth & Credentials** in Console. Generate `VNTEZ_SESSION_SECRET` separately for Web's encrypted cookies; it is not an IAM credential. Stable public URLs, contact channels, and browser-safe Supabase settings are constants. See the app README table for variable purposes. Keep Supabase secret and OAuth client secrets server-only.

## Constraints

Preserve the API explorer app switcher, three-column layout, code samples, and dynamic OpenAPI output. Keep TypeScript files below 300 lines. Run root `bun run typecheck` and `bun run build` before completing code changes.

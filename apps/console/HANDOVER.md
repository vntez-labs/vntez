# Console app handover

## Purpose and architecture

`apps/console` is the authenticated administration app. It uses Next.js App Router, Zustand feature stores, Supabase, Cloudflare R2, and `@vntez/sdk` for IAM OAuth PKCE. Console does not use public-site locale routing.

Keep domain state and mutations in the related feature store/lib instead of moving them into a large route component. Keep server-only secrets out of browser components and `NEXT_PUBLIC_*` values.

Dashboard and reusable permission matrix modules are under `features/dashboard` and `features/permissions`. The shared shell is grouped below `components/console/{access,account,appearance,command,nav,page-header,shell,sidebar,status,tooltip}`. Providers, editors, and analytics live in matching `components/providers`, `components/editors`, and `components/analytics` folders. Route-specific feature UI stays colocated below `app/<feature>`; keep route entry files thin and move shared domain behavior into the matching `features/<feature>/{ui,model,data,server}` slice.

Analytics setup is under `features/analytics`. It uses the Analytics Worker project/key management API through authenticated Console route handlers. The Worker scopes one project to the IAM application's `app_id`; its public project key is returned only once. The setup page builds an Analytics-only Next.js snippet with the Analytics endpoint and project key, using `initializeApp` and `getAnalytics` from the modular SDK. It does not need an OAuth `clientId` or the Auth module. Snippet install commands stay unpinned; the Console package manifest and lockfile pin the build dependency.

The per-app Remote Config inspector generates a modular `initializeApp` + `getConfig` snippet. The `/config` and `/upload` entry points are available in published SDK `0.5.0`; manifests and lockfile pin Console to that release while copied install commands stay unpinned.

Every application also has an IAM snippet in the OAuth tab and immediately after creation. The canonical OAuth client ID is `apps.id`; do not use a generated alias from the older encrypted R2 metadata. `client_type`, `redirect_uris`, `is_internal`, owner, contact email, and timestamps are read from the `apps` row. Updating OAuth settings writes those columns directly. Confidential app secrets must be stored as `sha256:v1:<sha256-hex>` and are only revealed at creation/rotation; the browser receives the one-time raw value only in that explicit response. Accent color, supported platforms, and CTA link are non-column metadata stored in the encrypted R2 app metadata map.

## Shared code boundaries

- Shared UI and tokens: `packages/ui` and `packages/design-system`.
- Tabler icons: `@workspace/ui/icons` (do not add app-local icon libraries).
- Shared date parsing/formatting: `packages/common`.
- Shared IAM session primitives: `packages/auth` and `@vntez/sdk`.
- Console-specific workflows, R2, Supabase, encryption, and route guards stay in this app.

## Local work

- Start: `bun run --cwd apps/console dev` (port 3001).
- Check: `bun run --cwd apps/console typecheck`.
- Build: `bun run --cwd apps/console build`.
- Environment reference: `apps/console/.env.example`; stable public endpoints and browser-safe Supabase settings are in `@workspace/common/public-config`.
- Register the deployed `/api/auth/callback` route with IAM.
- Root share preview: `app/opengraph-image.tsx`; keep its product copy aligned with the root metadata in `app/layout.tsx`. Console routes remain `noindex`.

## Runtime variables

IAM client and session values, server-only `SUPABASE_SECRET_KEY`, encrypted metadata key, R2 credentials/bucket, and the optional per-deployment Analytics project key. Public URLs, Worker endpoints, and browser-safe Supabase config are in `@workspace/common/public-config`. `APP_METADATA_ENCRYPTION_KEY` is 32 bytes encoded as 64 hexadecimal characters. See `apps/console/README.md` for details.

## Constraints

Preserve feature stores, app workspace flows, and the SDK auth callback. Keep TypeScript files below 300 lines. Run root `bun run typecheck` and `bun run build` before completing code changes.

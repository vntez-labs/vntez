# Console app handover

## Purpose and architecture

`apps/console` is the authenticated administration app. It uses Next.js App Router, Zustand feature stores, Supabase, Cloudflare R2, and `@vntez/sdk` for IAM OAuth PKCE. Console does not use public-site locale routing.

Keep domain state and mutations in the related feature store/lib instead of moving them into a large route component. Keep server-only secrets out of browser components and `NEXT_PUBLIC_*` values.

Dashboard and reusable permission matrix modules are under `features/dashboard` and `features/permissions`. The shared shell is grouped below `components/console/{access,account,appearance,command,nav,page-header,shell,sidebar,status,tooltip}`. Providers, editors, and analytics live in matching `components/providers`, `components/editors`, and `components/analytics` folders. Route-specific feature UI stays colocated below `app/<feature>`; keep route entry files thin and move shared domain behavior into the matching `features/<feature>/{ui,model,data,server}` slice.

Analytics is selected from the global app picker and configured under each application's Analytics workspace. The project/key/report API is proxied through authenticated Console route handlers. Production report and per-app admin routes are mounted; an unauthenticated probe of `/v1/admin/apps/:appId/analytics` returned `401`. The new deletion route still needs its migration and Worker deploy before app deletion can purge Analytics data. Analytics setup does not need the app's OAuth `clientId`.

The per-app Remote Config inspector generates a modular `initializeApp` + `getConfig` snippet using the published SDK `0.6.0` API.

Every application also has IAM snippets in the OAuth tab and immediately after creation. The generated Next.js setup keeps credentials in `lib/vntez-auth.ts` through `initializeServerApp` and `getAuth(app)`; the route passes that capability to `createAuthHandler` with its path options. These snippets use the published SDK `0.6.0` API. The canonical OAuth client ID is `apps.id`; do not use a generated alias from the older encrypted R2 metadata. `client_type`, `redirect_uris`, `is_internal`, owner, contact email, and timestamps are read from the `apps` row. Updating OAuth settings writes those columns directly. Confidential app secrets must be stored as `sha256:v1:<sha256-hex>` and are only revealed at creation/rotation; the browser receives the one-time raw value only in that explicit response. Accent color, supported platforms, and CTA link are non-column metadata stored in the encrypted R2 app metadata map.

Deleting an app revokes its OAuth refresh tokens and removes OAuth consents, Analytics project/keys/data, encrypted R2 metadata, the avatar, the public app snapshot entry, app-scoped roles, documents, and Remote Config rows before deleting the IAM `apps` row. The local Analytics Worker deletion is transactional and idempotent. Production needs Analytics migration `20261225000100_delete_analytics_project.sql` and a Worker deploy first. If any cleanup fails, the Console keeps the app row so an authorized owner or Console Admin can retry.

The OAuth workspace shows the latest `app.secret_created` or `app.secret_rotated` audit timestamp. Older credentials may not have a credential-specific audit row, so their timestamp is shown as unavailable. Rotation revokes refresh sessions before writing the replacement secret.

## Shared code boundaries

- Shared UI and tokens: `packages/ui` and `packages/design-system`.
- Tabler icons: `@workspace/ui/icons` (do not add app-local icon libraries).
- Shared date parsing/formatting: `packages/common`.
- Shared IAM session primitives: `packages/auth` and `@vntez/sdk`.
- Console-specific workflows, R2, Supabase, encryption, and route guards stay in this app.
- In an app's workspace, General holds app metadata, OAuth & Credentials holds IAM client identity, and Analytics holds that app's public Analytics project key. `VNTEZ_SESSION_SECRET` belongs to the integrating app's server deployment, not the IAM app row.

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

# VNTEZ Console

Authenticated platform management console using Next.js 16, React 19, Tailwind CSS 4, Zustand, Supabase, and `@vntez/sdk`. Console UI does not use the public sites' locale system.

## Structure

- `app`: thin Next.js route entry points, plus route-owned feature components where co-location is useful.
- `features`: dashboard and permissions UI, with domain modules organized as `ui`, `model`, `data`, and `server` when needed.
- `features/analytics`: an application picker and per-app project setup, public-key issuance, SDK snippet, and report dashboard. The snippet uses `initializeApp` and `getAnalytics`, records page views after consent, and includes an add-to-cart example showing where `track()` belongs. Analytics setup does not need the app's OAuth `clientId`. Production report endpoints are available; the per-app Console admin route still needs its Worker deployment.
- The per-app Remote Config inspector generates an integration using `initializeApp` and `getConfig` from the SDK's `/app` and `/config` entry points.
- Each app workspace's `OAuth & Credentials` page and the app creation dialog show copyable IAM integration snippets. OAuth `clientId` is the application row's `apps.id`; the route also reads `client_type`, `redirect_uris`, and `is_internal` from that row. Confidential secrets are returned once and stored as `sha256:v1:<sha256-hex>`; public clients have no secret. The generated Next.js example puts credentials in `lib/vntez-auth.ts` with `initializeServerApp` and `getAuth(app)`, then gives route paths and redirects to `createAuthHandler`. These snippets use the published SDK `0.6.0` API.
- The OAuth workspace shows the last credential creation/rotation time from audit logs. Older secrets without a credential-specific audit event show no timestamp. Secret rotation revokes existing refresh tokens before replacing the secret.
- The app table stores registry and IAM fields. **General** contains app metadata; **OAuth & Credentials** is the source for the IAM client ID and one-time client secret. Branding-only values such as accent color, platforms, and CTA link are preserved in encrypted app metadata in R2. Owner ID and database timestamps are read-only in General; contact email and release date are editable. `app_secret` is never sent to the browser; only its prefix is shown for confidential clients.
- The per-app OAuth snippet is for IAM. Analytics project keys are managed in that app's Analytics workspace and are not guessed or copied from another app's project.
- Deleting an app also revokes OAuth refresh tokens, removes OAuth consents, purges its Analytics project/keys/events, clears its encrypted R2 metadata and avatar, and deletes app-scoped database records. Console keeps the IAM app row until Analytics cleanup succeeds, so a failed cleanup can be retried.
- `components/console`: shell concerns grouped by access, account, appearance, command menu, navigation, page header, shell, sidebar, status, and tooltip.
- `components/providers`, `components/editors`, and `components/analytics`: shared app providers, code editors, and route tracking.
- `lib`: IAM session, Supabase clients, R2, portal URLs, and metadata encryption.
- The Console is `noindex`; its root metadata and preview image describe the product for direct sharing. Internal routes do not need public search indexing.
- Keep feature state, data access, and mutations in the owning domain. Import Tabler icons through `@workspace/ui/icons`.

## Local development

```bash
bun install
bun run --cwd apps/console dev
bun run --cwd apps/console typecheck
bun run --cwd apps/console build
```

The console runs on `http://localhost:3001`.

## Runtime environment

Copy `.env.example` to `.env.local`.

| Variable | Purpose |
| --- | --- |
| `VNTEZ_CLIENT_ID` | Required IAM OAuth application ID. |
| `VNTEZ_CLIENT_SECRET` | Server-only secret for confidential IAM clients; leave empty for public clients. |
| `VNTEZ_IAM_URL` | Optional server-only IAM issuer override. |
| `VNTEZ_SESSION_SECRET` | Server-only session encryption secret; at least 16 characters and stable across instances. |
| `SUPABASE_SECRET_KEY` | Required by current Console server APIs for privileged database work. It bypasses RLS; never expose it. |
| `APP_METADATA_ENCRYPTION_KEY` | Server-only 32-byte key encoded as 64 hexadecimal characters. |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME` | Cloudflare R2 S3-compatible storage credentials and bucket. The endpoint is derived from the account ID. |
| `NEXT_PUBLIC_VNTEZ_ANALYTICS_KEY` | Public project key generated for this Console deployment; empty disables route tracking. |

Stable public links, IAM/Worker endpoints, and the Supabase browser URL/publishable key live in `@workspace/common/public-config`. The Analytics key stays in the environment because it is issued per Analytics project and Console deployment.

For an app integration, copy the IAM client ID and (for confidential clients) client secret from **Applications → app → OAuth & Credentials**. Console generates a separate `VNTEZ_SESSION_SECRET` in the `.env.local` snippet for the app's encrypted cookies. Copy it into the app's server environment; it is not stored in General metadata. Analytics project keys are managed separately in that app's Analytics workspace.

The Console app and generated snippets use the published SDK `0.6.0`. Install commands are unpinned so new projects get npm's `latest` dist-tag; package manifests and lockfiles pin the Console build to a reproducible version. See the [SDK Reference](https://vntez-docs.vercel.app/docs/cloud/vntez-iam/sdk) and [Analytics SDK guide](https://vntez-docs.vercel.app/docs/cloud/vntez-analytics/sdk-ingestion) for maintained integration details.

## Deployment

Deploy as a separate Next.js project with Root Directory `apps/console`. Register `/api/auth/callback` in IAM. Keep `SUPABASE_SECRET_KEY`, `VNTEZ_CLIENT_SECRET`, `VNTEZ_SESSION_SECRET`, and `APP_METADATA_ENCRYPTION_KEY` server-only; never expose them through `NEXT_PUBLIC_*` variables.

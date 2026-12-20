# VNTEZ Console

Authenticated platform management console using Next.js 16, React 19, Tailwind CSS 4, Zustand, Supabase, and `@vntez/sdk`. Console UI does not use the public sites' locale system.

## Structure

- `app`: thin Next.js route entry points, plus route-owned feature components where co-location is useful.
- `features`: dashboard and permissions UI, with domain modules organized as `ui`, `model`, `data`, and `server` when needed.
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
| `VNTEZ_CLIENT_ID`, `VNTEZ_CLIENT_SECRET` | IAM OAuth client credentials. |
| `VNTEZ_IAM_URL` or `VNTEZ_BASE_URL` | IAM issuer/API base URL. |
| `VNTEZ_SESSION_SECRET` | Signs and protects the server session cookie. |
| `NEXT_PUBLIC_IAM_API_URL` | IAM API URL used by permissions features. |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser-safe Supabase client. |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | Server-side Supabase endpoint and public role key. |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional server-only Supabase admin access. Keep secret. |
| `APP_METADATA_ENCRYPTION_KEY` | Base64-encoded 32-byte key for encrypted OAuth client metadata. |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_ENDPOINT`, `R2_BUCKET_NAME` | Cloudflare R2 S3-compatible storage credentials and bucket. |
| `R2_UPLOAD_WORKER_URL` | Worker endpoint used for uploads. |
| `NEXT_PUBLIC_PORTAL_URL` or `NEXT_PUBLIC_WEB_URL` | Public portal link used in navigation and callback setup. |
| `NEXT_PUBLIC_DOCS_URL` | Developer documentation link. |
| `NEXT_PUBLIC_VNTEZ_ANALYTICS_KEY` | Optional public analytics project key; empty disables tracking. |
| `NEXT_PUBLIC_TELEBOT_API_URL` | Telebot API endpoint. |

## Deployment

Deploy as a separate Next.js project with Root Directory `apps/console`. Register `/api/auth/callback` in IAM. Add the server secrets only to the deployment's server environment; never expose them through `NEXT_PUBLIC_*` variables.

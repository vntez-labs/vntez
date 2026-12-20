# VNTEZ Web

Public VNTEZ portal built with Next.js 16, React 19, Tailwind CSS 4, and `next-intl`.

## Structure

- `app/[locale]`: localized portal routes, metadata, privacy, and terms.
- `app/(docs)`: three-column API explorer and generated OpenAPI endpoints.
- `features/marketing`: home page, brand, navigation, and shared marketing UI.
- `features/{cloud,products,services,contact,blog,case-studies,changelog,status,api-explorer}`: domain-owned UI, models, data, and server behavior.
- `i18n`: Next Intl routing and request configuration.
- `lib`: app-wide server integrations and framework infrastructure. Feature data and services stay in their feature folders.
- `packages/langs/src/web/*.json`: centralized dictionaries for English, Vietnamese, Simplified Chinese, and Japanese.

The locale switcher uses the shared locale list and keeps the current route when the translated route exists. Shared tokens are loaded through `@workspace/ui/globals.css`; shared date helpers come from `@workspace/common`.

All Web interface dictionaries are stored in `packages/langs/src/web/{en,vi,zh,ja}.json`. Authored blog content still follows the language available in its source record; the UI identifies the source language where a content translation is unavailable.

## Local development

```bash
bun install
bun run --cwd apps/web dev
bun run --cwd apps/web typecheck
bun run --cwd apps/web build
```

The portal runs on `http://localhost:3000`.

## Runtime environment

Copy `.env.example` to `.env.local`. Optional variables may stay empty when their feature is unused.

| Variable | Purpose |
| --- | --- |
| `VNTEZ_CLIENT_ID`, `VNTEZ_CLIENT_SECRET` | IAM OAuth client credentials for sign-in. |
| `VNTEZ_IAM_URL` or `VNTEZ_BASE_URL` | IAM issuer/API base URL. |
| `VNTEZ_SESSION_SECRET` | Signs and protects the server session cookie. |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser-safe Supabase client. |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | Server-side Supabase endpoint and public role key. |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional server-only admin access for legal content. Keep secret. |
| `NEXT_PUBLIC_DOCS_URL`, `NEXT_PUBLIC_LEGAL_URL` | Links and metadata for Docs and Trust Center. |
| `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_SUPPORT_EMAIL`, `NEXT_PUBLIC_CONTACT_PHONE` | Public contact details. |
| `NEXT_PUBLIC_FACEBOOK_URL`, `NEXT_PUBLIC_ZALO_URL` | Public contact links. |
| `VNTEZ_INQUIRY_WEBHOOK_URL` | Optional destination for project inquiry submissions. |
| `VNTEZ_MONITORING_URL` | Optional monitoring service used by the status page. |

## Deployment

Create a separate Next.js deployment for this app with Root Directory `apps/web`. Configure the variables above for the deployment environment. Register the deployed `/api/auth/callback` URL in VNTEZ IAM. No locale environment variable is needed; all four locale routes are generated from `packages/langs`.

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
| `VNTEZ_CLIENT_ID` | Required IAM OAuth application ID for sign-in. |
| `VNTEZ_CLIENT_SECRET` | Server-only secret for confidential IAM clients; leave empty for public clients. |
| `VNTEZ_IAM_URL` | Optional server-only IAM issuer override. |
| `VNTEZ_SESSION_SECRET` | Server-only session encryption secret; at least 16 characters and stable across instances. |
| `SUPABASE_SECRET_KEY` | Server-only access for blog interactions and admin checks. It bypasses RLS; never expose it. |
| `VNTEZ_INQUIRY_WEBHOOK_URL` | Optional destination for project inquiry submissions. |
| `VNTEZ_MONITORING_URL` | Optional monitoring service used by the status page. |

Stable public links, contact details, IAM endpoints, and the Supabase browser URL/publishable key live in `@workspace/common/public-config` or the owning Web feature. They are public browser configuration, not secrets. The Supabase secret key and IAM client/session secrets remain in server environment variables.

For IAM, get `VNTEZ_CLIENT_ID` and (for confidential clients) the one-time `VNTEZ_CLIENT_SECRET` from **Applications → this app → OAuth & Credentials** in VNTEZ Console. Console generates a separate `VNTEZ_SESSION_SECRET` in the `.env.local` snippet for this app's encrypted cookies. Copy the values into the Web deployment environment; they are not app metadata from Console's General section. The IAM issuer URL is already supplied by `@workspace/common/public-config`.

## Deployment

Create a separate Next.js deployment for this app with Root Directory `apps/web`. Configure the variables above for the deployment environment. Register the deployed `/api/auth/callback` URL in VNTEZ IAM. No locale environment variable is needed; all four locale routes are generated from `packages/langs`.

# Console app handover

## Purpose and architecture

`apps/console` is the authenticated administration app. It uses Next.js App Router, Zustand feature stores, Supabase, Cloudflare R2, and `@vntez/sdk` for VNTEZ IAM OAuth PKCE. Console does not use public-site locale routing.

Keep domain state and mutations in the related feature store/lib instead of moving them into a large route component. Keep server-only secrets out of browser components and `NEXT_PUBLIC_*` values.

Dashboard and reusable permission matrix modules are under `features/dashboard` and `features/permissions`. The shared shell is grouped below `components/console/{access,account,appearance,command,nav,page-header,shell,sidebar,status,tooltip}`. Providers, editors, and analytics live in matching `components/providers`, `components/editors`, and `components/analytics` folders. Route-specific feature UI stays colocated below `app/<feature>`; keep route entry files thin and move shared domain behavior into the matching `features/<feature>/{ui,model,data,server}` slice.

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
- Environment reference: `apps/console/.env.example`.
- Register the deployed `/api/auth/callback` route with IAM.
- Root share preview: `app/opengraph-image.tsx`; keep its product copy aligned with the root metadata in `app/layout.tsx`. Console routes remain `noindex`.

## Runtime variables

IAM client and session values, Supabase keys, encrypted metadata key, R2 credentials and upload worker URL, portal/docs links, optional analytics key, and Telebot API URL. See `apps/console/README.md` for details. The encryption key must be a base64-encoded 32-byte value.

## Constraints

Preserve feature stores, app workspace flows, and the SDK auth callback. Keep TypeScript files below 300 lines. Run root `bun run typecheck` and `bun run build` before completing code changes.

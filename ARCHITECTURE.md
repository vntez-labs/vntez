# VNTEZ project architecture

This is the shared starting point for engineers and coding agents. Read this file, then the handover and README for the app being changed.

## Feature-first structure

Keep Next.js `app/` focused on framework entry points: route pages, layouts, route handlers, loading and error boundaries. A route should validate route input and compose feature modules. Put business behavior and interface code in a domain feature.

```text
apps/<app>/
  app/                    # Next.js routes and framework entry points
  features/<domain>/      # vertical slices owned by a product capability
    ui/                   # domain components and feature page views
    model/                # domain types, state, schemas, selectors
    data/                 # static content, repositories, query definitions
    server/               # server-only services and mutations
  components/             # app shell and genuinely app-wide components
  lib/                    # app bootstrap, infrastructure clients and adapters
```

Create only the subfolders a feature needs. Existing route folders can remain colocated when Next.js routing requires it; keep their page files thin and move reusable or domain-heavy code into `features/<domain>`. Use domain names such as `blog`, `products`, `api-explorer`, `database`, and `permissions`; avoid broad buckets such as `misc` or `utils`.

## Responsibility and dependency rules

- A component owns one presentation task. A function owns one clear operation. Split files when they mix UI, persistence, validation, formatting, and orchestration.
- Keep product rules beside their feature. Move code to a shared package only after at least two apps need the same stable behavior.
- `app` may import features and shared packages. Features may import shared packages. Avoid feature-to-feature imports; extract a stable shared contract when two features need the same behavior.
- Keep `lib` for app infrastructure such as Supabase, IAM clients, environment parsing, and framework adapters. Do not add catch-all `utils.ts` files.
- Keep server credentials and server-only data services out of client components.
- Before deleting a suspected dead module, search its exports and paths with `rg`; remove its imports, tests or fixtures that only exercise dead behavior, and package dependency together when it has no remaining use.
- Group Console shell modules by responsibility under `components/console/{access,account,appearance,command,nav,page-header,shell,sidebar,status,tooltip}`. Keep shared providers, editors, and analytics in dedicated `components/providers`, `components/editors`, and `components/analytics` folders.

## Shared package ownership

- `packages/common`: pure, framework-independent behavior reused by multiple apps.
- `packages/langs`: locale types, locale helpers, and all Web, Docs, and Trust UI translation JSON. The four locale files in each site namespace must keep the same keys.
- `packages/ui`: shared React components and the only icon entry point, `@workspace/ui/icons`, which re-exports Tabler icons.
- `packages/design-system`: semantic visual tokens and adapters for Tailwind and Fumadocs.
- `packages/auth`: shared VNTEZ IAM session primitives.

Do not add another icon library or a second copy of a shared token, locale helper, or common date function.

## Localization

The supported public-site locales are `en`, `vi`, `zh`, and `ja`. Add interface strings to the relevant `packages/langs/src/{web,docs,trust}/{en,vi,zh,ja}.json` files together. Do not create app-local translation dictionaries. Preserve product names, protocol names, identifiers, code, and legal meaning. Keep prose concise and professional. If authored article content is not translated, show the existing localized source-language notice instead of presenting it as translated.

Keep page titles, descriptions, canonical/hreflang links, and social preview text in the same locale. Web, Docs, and Trust generate Open Graph/Twitter preview images from their localized metadata; Console has one branded root preview and stays `noindex`.

Run `bun run check:locales` to find missing or extra translation keys.

## Start work safely

1. Read this guide, root `HANDOVER.md`, and the target app's `HANDOVER.md` and `README.md`.
2. Trace the route to its feature before editing. Search for the component, hook, data source, and all imports with `rg`.
3. Keep the change inside the owning feature; extract to a package only for proven cross-app reuse.
4. Remove dead code and dependencies only after confirming there are no references.
5. Run `bun run check:locales`, `bun run typecheck`, and `bun run build`. Keep every `.ts` and `.tsx` file below 300 lines.

## Current feature examples

- Web: `features/marketing`, `features/cloud`, `features/products`, `features/services`, `features/contact`, `features/api-explorer`, `features/blog`, `features/case-studies`, `features/changelog`, and `features/status`.
- Docs: `features/home`, `features/api-reference`, and `features/diagrams`.
- Trust: `features/home`, `features/search`, and `features/legal-documents`.
- Console: `features/dashboard` and `features/permissions`; route-owned feature modules also live beside their App Router entry points.

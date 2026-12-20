# VNTEZ Trust Center

Trust and legal information site built with Next.js 16, Fumadocs, and MDX.

## Structure

- `app/[lang]`: localized home, policy routes, security, commitments, change history, and legal docs.
- `content/legal`: source MDX and optional Vietnamese translations for platform, product, commitment, security, and transparency documents.
- `features/home`, `features/search`, and `features/legal-documents`: home visual, search control, and document metadata UI.
- `lib/source.ts`: Fumadocs content loader; `lib/home-content.ts` maps centralized policy JSON to locale-aware links.
- `packages/langs/src/trust/*.json`: all navigation, UI, home, product summaries, policy listings, metadata, and document labels for `en`, `vi`, `zh`, and `ja`.

The locale switcher and interface strings read `packages/langs`. Legal source content stays with its policy feature; if an article has not been authored in the requested language, the English source is identified with a localized notice.

## Local development

```bash
bun install
bun run --cwd apps/trust dev
bun run --cwd apps/trust typecheck
bun run --cwd apps/trust build
```

The site runs on `http://localhost:3005`.

## Runtime environment

No app-specific environment variables are currently required. The public origin is used for canonical URLs in metadata.

## Deployment

Deploy as a separate Next.js project with Root Directory `apps/trust`. Keep workspace packages available to the install/build step. Add an environment variable only if the app begins using a configurable public origin or service integration.

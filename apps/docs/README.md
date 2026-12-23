# VNTEZ Docs

Developer documentation site built with Next.js 16, Fumadocs, MDX, and OpenAPI tooling. It is separate from the portal's `/docs` API explorer.

## Structure

- `app/[lang]`: locale-prefixed home, start-here guide, SDK landing, Cloud directory, API reference, and MDX pages.
- `content/docs`: VNTEZ Cloud service and integration articles with `.vi.mdx`, `.zh.mdx`, and `.ja.mdx` translations.
- `features/home/ui`: the first-time reading path, SDK landing, and task-oriented guide cards.
- `features/api-reference` and `features/diagrams`: API rendering and diagram components.
- `lib/source.ts`: Fumadocs content loader; `lib/openapi.ts` and API components render generated API references.
- `packages/langs/src/docs/*.json`: all UI, navigation, home, metadata, and product copy for `en`, `vi`, `zh`, and `ja`.

Keep interface copy in `packages/langs`. Technical articles live with their feature under `content/docs`; when an article has not been authored in the requested language, the English source is identified with a localized notice.

## Local development

```bash
bun install
bun run --cwd apps/docs dev
bun run --cwd apps/docs typecheck
bun run --cwd apps/docs build
```

The site runs on `http://localhost:3004`.

## Runtime environment

Docs has no runtime environment variables. Its production origin is a public constant in `@workspace/common/public-config`; local development uses `http://localhost:3004`.

## Deployment

Deploy as a separate Next.js project with Root Directory `apps/docs`. No environment variables or API credentials are required by the Docs app.

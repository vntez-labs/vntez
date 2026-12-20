# VNTEZ ecosystem

Monorepo managed with Bun workspaces and Turborepo. It contains four Next.js applications and shared packages for UI, design tokens, locale data, authentication, and common utilities.

## Applications

| App | Purpose | Local port | Guide |
| --- | --- | ---: | --- |
| `apps/web` | VNTEZ public portal, product pages, and API explorer | 3000 | [README](apps/web/README.md) |
| `apps/console` | Authenticated platform and app management console | 3001 | [README](apps/console/README.md) |
| `apps/docs` | Developer documentation and interactive API reference | 3004 | [README](apps/docs/README.md) |
| `apps/trust` | Trust Center, policies, and service commitments | 3005 | [README](apps/trust/README.md) |

## Shared packages

- `packages/common`: reusable date parsing and formatting helpers.
- `packages/langs`: locale identifiers, URL helpers, and all JSON translation dictionaries for Web, Docs, and Trust (`en`, `vi`, `zh`, `ja`).
- `packages/design-system`: shared color, type, spacing, and layout tokens with Tailwind and Fumadocs adapters.
- `packages/ui`: reusable React components and application UI utilities.
- `packages/auth`: shared VNTEZ IAM session helpers.

Apps import shared code from these packages; translation JSON belongs in `packages/langs`, not in app folders. See [ARCHITECTURE.md](ARCHITECTURE.md) for the feature-first folder contract, dependency direction, and AI handover steps.

## Library reuse

- Tabler is the only icon set. Apps import it through `@workspace/ui/icons`, which keeps the dependency and usage consistent.
- `next-intl` handles public portal routing; Fumadocs handles Docs/Trust navigation, search, and MDX article rendering.
- Motion drives existing interface transitions, Three.js renders the portal's custom hero canvas, Prism highlights portal code samples, and Monaco provides Console editors. These libraries serve distinct active features and remain in place.
- Fumadocs package versions are aligned between Docs and Trust to avoid incompatible UI/core APIs.

## Setup and commands

```bash
bun install
bun run dev
bun run typecheck
bun run build
```

Run one app with `bun run --cwd apps/web dev` (replace `web` with `console`, `docs`, or `trust`). Web and Console use `.env.example` for server credentials and deployment-specific settings; Docs and Trust use checked-in public constants and need no `.env.local` unless you add a local integration.

## Deployment

Deploy each app as its own Next.js project with the repository workspace available during installation and build. Set the Vercel Root Directory to the app folder shown above. Add only that app's required variables from its README. Never commit `.env.local` or production secrets.

## Engineering references

- [Repository operating rules](AGENTS.md)
- [Current handover index](HANDOVER.md)
- [Design system](packages/design-system/README.md)
- [Shared UI](packages/ui/README.md)
- [Shared language data](packages/langs/README.md)
- [Common utilities](packages/common/README.md)

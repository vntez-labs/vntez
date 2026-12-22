# VNTEZ handover index

Use this file to find the current app handover. Keep app-specific architecture and environment notes in the relevant app's single `HANDOVER.md` so later sessions do not need to scan one stale monorepo log.

| App | Current handover |
| --- | --- |
| Web portal and API explorer | [apps/web/HANDOVER.md](apps/web/HANDOVER.md) |
| Management Console | [apps/console/HANDOVER.md](apps/console/HANDOVER.md) |
| Developer Docs | [apps/docs/HANDOVER.md](apps/docs/HANDOVER.md) |
| Trust Center | [apps/trust/HANDOVER.md](apps/trust/HANDOVER.md) |

## Shared package handovers

Read the relevant package README for stable usage notes: `packages/common`, `packages/langs`, `packages/design-system`, and `packages/ui`.

Read [ARCHITECTURE.md](ARCHITECTURE.md) before moving code across features or shared packages.

## Current cross-repository state

- Apps in this checkout: `web`, `console`, `docs`, and `trust`.
- The public Web, Docs, and Trust sites support `en`, `vi`, `zh`, and `ja`; translation JSON is centralized in `packages/langs`.
- Console intentionally has no locale routing.
- Shared date helpers are in `packages/common`; visual tokens are in `packages/design-system`.
- Tabler is the only icon set and is imported from `@workspace/ui/icons`.
- Feature-owned Web, Docs, Trust, and Console code is grouped under each app's `features/` directory where it is shared beyond a route entry point.
- The apps currently depend on published `@vntez/sdk@0.3.1`; source for the next modular `0.4.0` release is in `~/Workspace/lib/vntez-sdk` and remains unpublished. Read that checkout's `ARCHITECTURE.md` and `HANDOVER.md` before SDK work.
- Root verification commands: `bun run typecheck` and `bun run build`.
- Keep `.ts` and `.tsx` files below 300 lines.

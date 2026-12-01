# Phase 1C.1 dependency security report

## Advisory identification

The previous build error used the npm bulk-advisory endpoint and did not name a
single advisory. Querying that same endpoint on 2026-12-01 returned seven applicable
advisories for Next.js 16.4.2. All are rated Moderate by npm/GitHub. The official
November blog labels the first High, but its individual GitHub advisory and the
16.4.5 release notes classify it Moderate; this report uses the advisory rating.

| Advisory | Severity | Affected Next.js 16 range | Patched |
| --- | --- | --- | --- |
| [GHSA-mfr8-8qww-v76h](https://github.com/advisories/GHSA-mfr8-8qww-v76h) | Moderate | `>=16.3.0 <=16.4.4` | `16.4.5` |
| [GHSA-vc7v-qv4w-wrv8](https://github.com/advisories/GHSA-vc7v-qv4w-wrv8) | Moderate | `>=16.2.0 <=16.4.4` | `16.4.5` |
| [GHSA-7qx7-33qx-rqx2](https://github.com/advisories/GHSA-7qx7-33qx-rqx2) | Moderate | `>=16.0.0 <=16.4.4` | `16.4.5` |
| [GHSA-f3mh-rxg3-f5g2](https://github.com/advisories/GHSA-f3mh-rxg3-f5g2) | Moderate | `>=16.0.0 <=16.4.4` | `16.4.5` |
| [GHSA-pc58-hwjq-p385](https://github.com/advisories/GHSA-pc58-hwjq-p385) | Moderate | `>=16.0.0 <=16.4.4` | `16.4.5` |
| [GHSA-rhh4-g77r-r9qj](https://github.com/advisories/GHSA-rhh4-g77r-r9qj) | Moderate | `>=16.0.0 <=16.4.4` | `16.4.5` |
| [GHSA-vvgp-ww4w-46vf](https://github.com/advisories/GHSA-vvgp-ww4w-46vf) | Moderate | `>=16.4.0 <=16.4.4` | `16.4.5` |

These cover cache disclosure/poisoning, response framing, SVG rejection bypass,
and HttpOnly cookie exposure on Edge routes. Package-level detection does not
establish that each advisory is exploitable in this deployment.

Sources: [official 16.4.5 release notes](https://github.com/vercel/next.js/releases/tag/v16.4.5),
[November security release](https://nextjs.org/blog/november-2026-security-release),
and POST `https://registry.npmjs.org/-/npm/v1/security/advisories/bulk`.
The endpoint returns the affected ranges above for versions 16.4.2–16.4.4;
a separate request containing only 16.4.5 returned `{}` (no current Next advisories).

## Versions and scope

| Workspace/dependency | Previous | Updated |
| --- | --- | --- |
| apps/console next | 16.4.2 | 16.4.5 |
| apps/web next | 16.4.2 | 16.4.5 |
| packages/auth development next | 16.4.2 | 16.4.5 |
| @next/env and platform @next/swc-* lock entries | 16.4.2 | 16.4.5 |

All three workspace resolutions were checked after installation. Docs and Legal
use Astro and have no direct Next dependency. `@next/eslint-plugin-next` stays at
its existing lock version 16.4.3 (declared ^16.4.2); it is not the runtime package
and does not require exact patch alignment. Existing React/React DOM 19.3.1 satisfy
the unchanged ^19 peer range. Node minimum remains >=20.9.0.

16.4.5 is the smallest stable patch clearing all returned advisories: 16.4.3 and
16.4.4 remain affected. The newer 16.4.6 release is not needed for these fixes.

## Modified files in this phase

- `apps/console/package.json`: exact next pin.
- `apps/web/package.json`: exact next pin.
- `packages/auth/package.json`: development next pin; Phase 1C exports preserved.
- `bun.lock`: workspace pins, Next runtime, @next/env and eight platform SWC entries.
- `docs/security/phase-1c1-dependency-report.md`: this report.

A lock-entry comparison confirmed every unrelated package entry is unchanged.
Phase 1B and Phase 1C application/test/security changes were preserved. No framework
configuration, security-check suppression, test weakening or major migration was made.

## Validation

- Phase 1B backend-hardening: 17 passed, 0 failed.
- Phase 1C session-security: 10 passed, 0 failed.
- Admin-session: 1 passed, 0 failed (expected fixture failure is logged by the guard).
- Protected-blog: 1 passed, 0 failed.
- Each suite ran in a separate Bun invocation to isolate their module mocks.
- `git diff --check`: passed.
- Required TypeScript file-length check: zero files >=300 lines.

- Final sequential `bun run typecheck`: exit 0; 6/6 tasks successful, 4 cached.
- `bun install --frozen-lockfile --offline`: exit 0; 863 installs checked across
  1050 packages, no changes.
- Root `bun run build`: exit 1. Docs and Legal succeeded; Next builds could not
  fetch Google Fonts in the sandbox (Console was cancelled by Turbo).
- Network-enabled retry of root `bun run build`: exit 1, Next Turbopack EPERM
  when binding worker ports. Docs/Legal successful results were cached.
- `apps/web`: `bun run build --webpack`, network-enabled: exit 0, 19/19 pages,
  TypeScript and production optimization complete; no SecurityFatalError.
- `apps/console`: `bun run build --webpack`, network-enabled: exit 0, 42/42 pages,
  TypeScript and production optimization complete; no SecurityFatalError.

All four applications produced production builds, with Web/Console validated
through Webpack. The default root Turbopack build is still environment-blocked;
this report does not claim that command passed. Security checks remain enabled.

## Compatibility and environment

No application breaking changes identified; patch-only upgrade with unchanged React
and Node requirements. Existing Phase 1C migration requirements still apply.
The live external IAM issuer remains unverified, as recorded in the Phase 1C report.
Dependency patching does not close that separate verification gap.

The initial sandbox build could not fetch Google Fonts; Docs/Legal used their
existing checked-in content after Supabase DNS failure. The network-enabled
default build was still blocked by Turbopack worker port binding (EPERM).
Webpack validation uses the documented CLI option, with no project build-script
change and no vulnerability checks disabled.
An initial typecheck overlapped a build and hit disappearing generated .next/types
files; final typechecking is run sequentially after builds to avoid that race.
Some typecheck/build logs replay cached fnm read-only-directory and content-sync
warnings; those warnings are not TypeScript diagnostics or successful live sync.

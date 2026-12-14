# VNTEZ Legal

Static legal documents built with Astro.

## Local commands

- `bun run --cwd apps/legal dev`
- `bun run --cwd apps/legal build`

The build generates `apps/legal/dist`.

## Vercel deployment

Create a separate Vercel project for this app and set **Root Directory** to
`apps/legal`. Keep access to files outside the Root Directory enabled so workspace
dependencies can be resolved.

`vercel.json` pins the Astro preset, `bun run build` command, and `dist` output
directory relative to that project root. Redeploy after changing these settings.

If the Vercel project instead uses the repository root, `dist` points to the wrong
directory. Prefer the app root above; a repository-root deployment would need
`bun run --filter legal build` and output directory `apps/legal/dist` instead.

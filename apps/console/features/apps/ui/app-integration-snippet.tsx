"use client"

import { Button } from "@workspace/ui/components/button"
import { toast } from "@workspace/ui/components/toaster"

export type AppClientType = "public" | "confidential"

export function buildAuthRouteSnippet(clientType: AppClientType): string {
  const secret = clientType === "confidential"
    ? "  clientSecret: process.env.VNTEZ_CLIENT_SECRET,\n"
    : ""

  return `import { createVntezAuthHandler } from "@vntez/sdk/next";

export const { GET, POST } = createVntezAuthHandler({
  clientId: process.env.VNTEZ_CLIENT_ID!,
${secret}  sessionSecret: process.env.VNTEZ_SESSION_SECRET!,
  basePath: "/api/auth",
});`
}

export function buildAppEnvExample(appId: string, clientType: AppClientType, secret?: string): string {
  const secretLine = clientType === "confidential"
    ? `VNTEZ_CLIENT_SECRET=${secret || "copy-the-one-time-secret-here"}\n`
    : ""
  return `VNTEZ_CLIENT_ID=${appId}\n${secretLine}VNTEZ_SESSION_SECRET=replace-with-a-random-secret-of-at-least-16-characters`
}

export function AppIntegrationSnippet({
  appId,
  clientType,
  active = true,
  secret,
}: {
  appId: string
  clientType: AppClientType
  active?: boolean
  secret?: string
}) {
  const route = buildAuthRouteSnippet(clientType)
  const env = buildAppEnvExample(appId, clientType, secret)

  const copy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value)
      toast.success(`${label} copied`)
    } catch {
      toast.error(`Could not copy ${label.toLowerCase()}`)
    }
  }

  return (
    <section className="space-y-3 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Next.js integration</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Install the latest SDK with <code>bun add @vntez/sdk</code> or <code>npm install @vntez/sdk</code>.
          </p>
        </div>
        <Button type="button" size="xs" variant="outline" onClick={() => void copy(route, "Integration code")}>
          Copy route
        </Button>
      </div>

      {!active && (
        <p className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
          Set the registry status to Active before using this client with IAM.
        </p>
      )}

      <div className="overflow-x-auto rounded-lg bg-secondary/70 p-3">
        <pre className="text-xs leading-5 text-foreground"><code>{route}</code></pre>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium text-muted-foreground">Environment values</p>
        <Button type="button" size="xs" variant="ghost" onClick={() => void copy(env, "Environment values")}>
          Copy env values
        </Button>
      </div>
      <div className="overflow-x-auto rounded-lg bg-secondary/70 p-3">
        <pre className="break-all whitespace-pre-wrap text-xs leading-5 text-foreground"><code>{env}</code></pre>
      </div>

      {secret && (
        <div className="space-y-2 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">One-time client secret</p>
            <Button type="button" size="xs" variant="outline" onClick={() => void copy(secret, "Client secret")}>
              Copy secret
            </Button>
          </div>
          <code className="block break-all text-xs text-foreground">{secret}</code>
          <p className="text-xs text-muted-foreground">Put this value in the server-side <code>.env.local</code>. It is never included in browser code.</p>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Register the deployed origin plus <code>/api/auth/callback</code> in Redirect URIs. Keep <code>VNTEZ_SESSION_SECRET</code> server-only.
      </p>
    </section>
  )
}

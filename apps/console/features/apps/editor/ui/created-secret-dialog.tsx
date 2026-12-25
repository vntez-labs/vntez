"use client"

import { IconCircleCheck as CircleCheck } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button"
import { SdkSnippetPanel } from "../../ui/sdk-snippet/sdk-snippet-panel"
import type { AppClientType } from "../../ui/sdk-snippet/snippet-builders"

export function CreatedSecretDialog({
  appId,
  clientType,
  redirectUri,
  secret,
  onDone,
}: {
  appId: string
  clientType: AppClientType
  redirectUri?: string
  secret?: string
  onDone: () => void
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="created-secret-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-xs"
    >
      <div className="my-auto w-full max-w-3xl space-y-5 rounded-2xl border border-border bg-background p-6 shadow-2xl">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 rounded-xl bg-emerald-500/10 p-2 text-emerald-600 dark:text-emerald-400">
            <CircleCheck className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="created-secret-title" className="text-base font-semibold text-foreground">
              Application created
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Your OAuth client ID is <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-foreground">{appId}</code>. Copy your install command and SDK snippet below to connect your app.
            </p>
          </div>
        </div>

        <SdkSnippetPanel
          appId={appId}
          clientType={clientType}
          redirectUri={redirectUri}
          secret={secret}
          defaultTab={clientType === "confidential" ? "server-auth" : "auth"}
        />

        <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
          <Button type="button" size="sm" onClick={onDone} className="cursor-pointer">
            Open application workspace
          </Button>
        </div>
      </div>
    </div>
  )
}

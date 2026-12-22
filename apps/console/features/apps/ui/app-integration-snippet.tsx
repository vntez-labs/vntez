"use client"

import {
  SdkSnippetPanel,
} from "./sdk-snippet/sdk-snippet-panel"
import {
  buildEnvSnippet,
  buildNextRouteSnippet,
  type AppClientType,
} from "./sdk-snippet/snippet-builders"

export type { AppClientType }
export const buildAuthRouteSnippet = buildNextRouteSnippet
export const buildAppEnvExample = buildEnvSnippet

export function AppIntegrationSnippet({
  appId,
  clientType,
  redirectUri,
  active = true,
  secret,
}: {
  appId: string
  clientType: AppClientType
  redirectUri?: string
  active?: boolean
  secret?: string
}) {
  return (
    <section className="w-full space-y-3">
      <div>
        <h3 className="text-sm font-semibold text-foreground">SDK Quickstart</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Code for the published <code>@vntez/sdk</code> v0.3.1, filled with your application ID. Call <code>signIn()</code> from your login button and <code>finishSignIn()</code> on the registered callback page.
        </p>
      </div>
      <SdkSnippetPanel
        appId={appId}
        clientType={clientType}
        redirectUri={redirectUri}
        active={active}
        secret={secret}
        defaultTab={clientType === "confidential" ? "next" : "auth"}
      />
    </section>
  )
}

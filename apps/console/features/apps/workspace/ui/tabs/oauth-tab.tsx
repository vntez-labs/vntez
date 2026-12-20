"use client"

import React, { useMemo } from "react"
import { IconCopy as Copy, IconCheck as Check, IconRefresh as RefreshCw, IconInfoCircle as Info } from "@workspace/ui/icons"
import { Input } from "@workspace/ui/components/input"
import { Button } from "@workspace/ui/components/button"
import { Checkbox } from "@workspace/ui/components/checkbox"
import { CustomSelect } from "@workspace/ui/components/custom-select"
import { AutoResizeTextarea } from "@workspace/ui/components/auto-resize-textarea"
import { useAppWorkspaceStore } from "../../model/app-workspace-store"
import { AppIntegrationSnippet } from "../../../ui/app-integration-snippet"

const CLIENT_TYPE_OPTIONS = [
  { value: "unset", label: "Select client type" },
  { value: "public", label: "Public · PKCE · no client secret" },
  { value: "confidential", label: "Confidential · server-side only" },
]

function validateRedirectUri(uri: string): string | null {
  if (!uri) return null
  if (uri.includes("*")) {
    return "Wildcards (*) are not permitted; exact-match URIs are required."
  }
  if (uri.includes("#")) {
    return "URL fragments (#) are not allowed in OAuth redirect URIs."
  }
  try {
    const parsed = new URL(uri)
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return "Redirect URI must use http:// or https://."
    }
    return null
  } catch {
    return "Invalid URL format."
  }
}

export function OAuthTab() {
  const {
    app,
    updateApp: updateAppField,
    rotateSecret,
    isRotatingSecret,
    copiedField,
    copyToClipboard,
  } = useAppWorkspaceStore()

  const redirectUris = app?.redirectUris || []
  const redirectUrisText = redirectUris.join("\n")

  const uriErrors = useMemo(() => {
    const errors: { uri: string; message: string }[] = []
    const seen = new Set<string>()
    for (const uri of redirectUris) {
      if (seen.has(uri)) {
        errors.push({ uri, message: "Duplicate redirect URI." })
        continue
      }
      seen.add(uri)
      const err = validateRedirectUri(uri)
      if (err) errors.push({ uri, message: err })
    }
    return errors
  }, [redirectUris])

  if (!app) return null

  const clientType = app.clientType || null
  const isConfigured = Boolean(clientType)
  const isConfidential = clientType === "confidential"
  const isPublic = clientType === "public"
  const hasNewlyRotatedSecret = Boolean(app.clientSecret)

  const handleRedirectsChange = (val: string) => {
    const list = val
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
    updateAppField({ redirectUris: list })
  }

  return (
    <div className="max-w-5xl divide-y divide-border border-t border-border">
      {/* Client Identity */}
      <section className="grid grid-cols-1 gap-6 py-6 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-4">
          <h2 className="text-sm font-semibold text-foreground">
            OAuth 2.0 Credentials
          </h2>
          <p className="text-xs text-muted-foreground">
            Registered client identity and PKCE settings.
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span
              className="console-status"
              data-tone={isConfigured ? "success" : "neutral"}
            >
              {isConfigured ? "Registered" : "Not configured"}
            </span>
            {isConfigured && (
              <span className="font-mono text-xs text-muted-foreground">
                ·{" "}
                {isConfidential
                  ? "Confidential"
                  : isPublic
                    ? "Public (PKCE)"
                    : "Standard"}
              </span>
            )}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-8">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-foreground">Client Type</label>
            <CustomSelect
              value={clientType || "unset"}
              onChange={(value) => updateAppField({
                clientType: value === "unset" ? null : value as "public" | "confidential",
              })}
              options={CLIENT_TYPE_OPTIONS}
              variant="outline"
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">
              Public clients use PKCE and have no secret. Confidential clients are for server-side integrations.
            </p>
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-foreground">
              Client ID
            </label>
            {isConfigured ? (
              <div className="flex items-center gap-2">
                <Input
                  type="text"
                  readOnly
                  value={app.clientId}
                  className="h-9 flex-1 bg-secondary font-mono text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(app.clientId || "", "clientId")}
                  className="h-9 cursor-pointer px-3"
                >
                  {copiedField === "clientId" ? (
                    <Check className="size-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </Button>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                No OAuth client ID is registered for this application.
              </p>
            )}
          </div>

          {isConfigured && isConfidential && (
            <div className="space-y-2 border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium text-foreground">
                  Client Secret
                </label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={rotateSecret}
                  disabled={isRotatingSecret}
                  className="h-7 cursor-pointer gap-1.5 px-2.5 text-xs"
                >
                  <RefreshCw
                    className={`size-3 ${isRotatingSecret ? "animate-spin" : ""}`}
                  />
                  <span>{isRotatingSecret ? "Rotating..." : "Rotate Secret"}</span>
                </Button>
              </div>

              {hasNewlyRotatedSecret ? (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Input
                      type="text"
                      readOnly
                      value={app.clientSecret}
                      className="h-9 flex-1 bg-amber-500/5 font-mono text-xs"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        copyToClipboard(app.clientSecret || "", "clientSecret")
                      }
                      className="h-9 cursor-pointer px-3"
                    >
                      {copiedField === "clientSecret" ? (
                        <Check className="size-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-amber-600 dark:text-amber-400">
                    Copy this secret now — it cannot be viewed again after leaving.
                  </p>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Stored prefix: <code className="font-mono">{app.secretPrefix || "not generated"}</code>. The secret is hashed at rest. Rotate to reveal a new secret once.
                </p>
              )}
            </div>
          )}

          {isConfigured && isPublic && (
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <Info className="size-3.5 shrink-0 text-primary" />
              <span>Public clients use OAuth 2.0 PKCE without a client secret.</span>
            </p>
          )}
        </div>
      </section>

      {/* Redirect URIs */}
      <section className="grid grid-cols-1 gap-6 py-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="text-sm font-semibold text-foreground">
            Redirect URIs
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Exact-match callback URLs allowed during OAuth 2.0 authorization, one per line.
          </p>
        </div>

        <div className="space-y-2 lg:col-span-8">
          <AutoResizeTextarea
            minRows={3}
            value={redirectUrisText}
            onChange={(e) => handleRedirectsChange(e.target.value)}
            placeholder={"https://app.example.com/api/auth/callback\nhttp://localhost:3000/api/auth/callback"}
            className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-xs leading-relaxed text-foreground outline-none focus:border-primary"
          />

          {uriErrors.length > 0 && (
            <div className="space-y-1 pt-1">
              {uriErrors.map((err, idx) => (
                <p key={`${err.uri}-${idx}`} className="text-xs text-destructive">
                  <span className="font-mono font-medium">{err.uri}</span>: {err.message}
                </p>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Internal App Flag */}
      <section className="grid grid-cols-1 items-center gap-6 py-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="text-sm font-semibold text-foreground">
            Internal Application
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Skip user consent screen during VNTEZ IAM SSO sign-in.
          </p>
        </div>

        <div className="flex items-center gap-3 lg:col-span-8">
          <Checkbox
            checked={Boolean(app.isInternal)}
            onCheckedChange={(checked) => updateAppField({ isInternal: checked })}
          />
          <span className="text-xs text-foreground">
            Trusted first-party VNTEZ application
          </span>
        </div>
      </section>

      {clientType && (
        <section className="py-6">
          <AppIntegrationSnippet
            appId={app.id}
            clientType={clientType}
            active={app.status === "active"}
          />
        </section>
      )}
    </div>
  )
}

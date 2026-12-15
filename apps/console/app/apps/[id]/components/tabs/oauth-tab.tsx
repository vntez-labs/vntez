"use client"


import { Input } from "@workspace/ui/components/input"
import React, { useMemo } from "react"
import {
  Copy,
  Check,
  RefreshCw,
  ShieldCheck,
  AlertCircle,
  Info,
} from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Checkbox } from "@workspace/ui/components/checkbox"
import { AutoResizeTextarea } from "@workspace/ui/components/auto-resize-textarea"
import { useAppWorkspaceStore } from "../../app-workspace-store"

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

  const clientType =
    (app as typeof app & { clientType?: string; client_type?: string })
      .clientType ??
    (app as typeof app & { client_type?: string }).client_type
  const isConfigured = Boolean(app.clientId)
  const isConfidential = clientType === "confidential"
  const isPublic = clientType === "public"

  // Only show plaintext secret if it was just rotated in this session
  const hasNewlyRotatedSecret = Boolean(app.clientSecret)

  const handleRedirectsChange = (val: string) => {
    const list = val
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
    updateAppField({ redirectUris: list })
  }

  return (
    <div className="max-w-3xl space-y-6">
      {/* Registration Status & Client Identity */}
      <section className="rounded-xl border border-border bg-card p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              OAuth 2.0 Client Registration
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Registered client identity and OAuth 2.0 PKCE configuration.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isConfigured ? (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Registered</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>Not configured</span>
              </span>
            )}
            {isConfigured && (
              <span
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${
                  isConfidential
                    ? "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                    : "bg-sky-500/10 text-sky-700 dark:text-sky-400"
                }`}
              >
                {isConfidential
                  ? "Confidential Client"
                  : isPublic
                    ? "Public Client"
                    : "Unknown Type"}
              </span>
            )}
          </div>
        </div>

        <div className="space-y-4">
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
                  className="flex-1 rounded-lg border border-input bg-muted/50 px-3 py-2 font-mono text-xs text-foreground"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(app.clientId || "", "clientId")}
                  className="h-9 cursor-pointer rounded-lg px-3"
                >
                  {copiedField === "clientId" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </Button>
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-border bg-muted/30 px-3 py-2.5 text-xs text-muted-foreground">
                No OAuth client ID is registered for this application.
              </div>
            )}
          </div>

          {/* Client Secret Section */}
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
                  className="h-7 cursor-pointer gap-1.5 rounded-lg px-2.5 text-xs"
                >
                  <RefreshCw
                    className={`h-3 w-3 ${isRotatingSecret ? "animate-spin" : ""}`}
                  />
                  <span>{isRotatingSecret ? "Rotating..." : "Rotate Secret"}</span>
                </Button>
              </div>

              {hasNewlyRotatedSecret ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Input
                      type="text"
                      readOnly
                      value={app.clientSecret}
                      className="flex-1 rounded-lg border border-amber-500/40 bg-amber-500/5 px-3 py-2 font-mono text-xs text-foreground"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        copyToClipboard(app.clientSecret || "", "clientSecret")
                      }
                      className="h-9 cursor-pointer rounded-lg px-3"
                    >
                      {copiedField === "clientSecret" ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  </div>
                  <p className="text-[11px] text-amber-700 dark:text-amber-400">
                    Copy this secret now. For security, it cannot be viewed again
                    after you leave this page.
                  </p>
                </div>
              ) : (
                <p className="rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
                  Client secrets are hashed at rest and cannot be recovered.
                  Rotate the secret to generate a new one.
                </p>
              )}
            </div>
          )}

          {isConfigured && isPublic && (
            <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/30 p-3 text-xs text-muted-foreground">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
              <span>
                Public clients use OAuth 2.0 PKCE without a client secret.
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Redirect URIs */}
      <section className="rounded-xl border border-border bg-card p-6 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Redirect URIs
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Exact-match callback URLs allowed during OAuth 2.0 authorization
            (one per line).
          </p>
        </div>

        <div className="rounded-lg border border-input bg-background p-2.5 transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
          <AutoResizeTextarea
            minRows={3}
            value={redirectUrisText}
            onChange={(e) => handleRedirectsChange(e.target.value)}
            placeholder="https://app.vntez.net/auth/callback&#10;http://localhost:3000/auth/callback"
            className="bg-transparent font-mono text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/40"
          />
        </div>

        {uriErrors.length > 0 && (
          <div className="space-y-1 rounded-lg border border-rose-500/30 bg-rose-500/5 p-3">
            {uriErrors.map((err, idx) => (
              <p
                key={`${err.uri}-${idx}`}
                className="text-[11px] text-rose-600 dark:text-rose-400"
              >
                <span className="font-mono font-medium">{err.uri}</span>:{" "}
                {err.message}
              </p>
            ))}
          </div>
        )}
      </section>

      {/* Internal App Flag */}
      <section className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-0.5">
            <span className="block text-xs font-semibold text-foreground">
              Internal Application
            </span>
            <span className="block text-xs text-muted-foreground">
              Skip the user consent screen during VNTEZ IAM SSO sign-in.
            </span>
          </div>
          <Checkbox
            checked={Boolean(app.isInternal)}
            onCheckedChange={(checked) => updateAppField({ isInternal: checked })}
          />
        </div>
      </section>
    </div>
  )
}

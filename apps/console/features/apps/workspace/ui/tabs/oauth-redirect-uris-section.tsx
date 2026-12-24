"use client"

import { useMemo } from "react"
import { AutoResizeTextarea } from "@workspace/ui/components/auto-resize-textarea"

export function validateRedirectUri(uri: string, allowNativeScheme: boolean): string | null {
  if (uri.includes("*")) {
    return "Wildcards (*) are not permitted; exact-match URIs are required."
  }
  if (uri.includes("#")) {
    return "URL fragments (#) are not allowed in OAuth redirect URIs."
  }

  try {
    const parsed = new URL(uri)
    if (parsed.protocol === "https:" || parsed.protocol === "http:") return null

    const isNativeCallback =
      allowNativeScheme &&
      Boolean(parsed.host) &&
      /^[a-z][a-z\d+.-]*:\/\/[^/?#]+(?:\/[^#]*)?$/i.test(uri)
    return isNativeCallback
      ? null
      : "Use an HTTP(S) callback, or a custom scheme for a public mobile app."
  } catch {
    return "Invalid URL format."
  }
}

export function OAuthRedirectUrisSection({
  redirectUris,
  allowNativeScheme,
  onChange,
}: {
  redirectUris: string[]
  allowNativeScheme: boolean
  onChange: (values: string[]) => void
}) {
  const errors = useMemo(() => {
    const seen = new Set<string>()
    return redirectUris.flatMap((uri) => {
      if (seen.has(uri)) return [{ uri, message: "Duplicate redirect URI." }]
      seen.add(uri)
      const message = validateRedirectUri(uri, allowNativeScheme)
      return message ? [{ uri, message }] : []
    })
  }, [allowNativeScheme, redirectUris])

  return (
    <section className="console-panel grid grid-cols-1 gap-6 rounded-xl border border-border/80 p-5 shadow-sm sm:p-6 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <h2 className="text-sm font-semibold text-foreground">Redirect URIs</h2>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Enter one exact callback per line. Public mobile apps can use a custom scheme such as vntez-myapp://auth/callback.
        </p>
      </div>
      <div className="space-y-2 lg:col-span-8">
        <AutoResizeTextarea
          minRows={3}
          value={redirectUris.join("\n")}
          onChange={(event) =>
            onChange(
              event.target.value
                .split("\n")
                .map((value) => value.trim())
                .filter(Boolean)
            )
          }
          placeholder={"https://app.example.com/api/auth/callback\nhttp://localhost:3000/api/auth/callback"}
          className="w-full rounded-lg border border-transparent bg-background px-3 py-2 font-mono text-sm leading-relaxed text-foreground outline-none"
        />
        {errors.length > 0 && (
          <div className="space-y-1 pt-1">
            {errors.map((error, index) => (
              <p key={`${error.uri}-${index}`} className="text-xs text-destructive">
                <span className="font-mono font-medium">{error.uri}</span>: {error.message}
              </p>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

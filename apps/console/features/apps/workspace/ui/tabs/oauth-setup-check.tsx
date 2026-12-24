import { IconAlertCircle, IconCircleCheck } from "@workspace/ui/icons"
import type { AppClientType } from "../../../ui/app-integration-snippet"
import { validateRedirectUri } from "./oauth-redirect-uris-section"

export function OAuthSetupCheck({
  clientType,
  redirectUris,
}: {
  clientType: AppClientType | null
  redirectUris: string[]
}) {
  const allowNativeScheme = clientType !== "confidential"
  const uniqueUris = new Set(redirectUris)
  const invalidUri = redirectUris.some(
    (uri) => validateRedirectUri(uri, allowNativeScheme) || uniqueUris.size !== redirectUris.length,
  )
  const checks = [
    { label: "Client type selected", ready: Boolean(clientType) },
    { label: "At least one callback URL registered", ready: redirectUris.length > 0 },
    { label: "Callback URLs use exact, supported formats", ready: redirectUris.length > 0 && !invalidUri },
  ]
  const ready = checks.every((check) => check.ready)

  return (
    <section className="console-panel rounded-xl border border-border/80 p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground">OAuth setup check</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Checks the saved configuration in Console before you test sign-in from your app.
          </p>
        </div>
        <span className="console-status" data-tone={ready ? "success" : "warning"}>
          {ready ? "Ready to test" : "Needs attention"}
        </span>
      </div>
      <ul className="mt-4 grid gap-2 sm:grid-cols-3">
        {checks.map((check) => (
          <li key={check.label} className="flex items-start gap-2 rounded-lg bg-secondary/50 px-3 py-2.5 text-sm">
            {check.ready ? (
              <IconCircleCheck className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden="true" />
            ) : (
              <IconAlertCircle className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden="true" />
            )}
            <span className="text-secondary-foreground">{check.label}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

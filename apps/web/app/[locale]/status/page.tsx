import type { Metadata } from "next"
import { getServerWebCopy } from "@/i18n/copy-server"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { IconActivity as Activity, IconAlertCircle as AlertCircle, IconCircleCheck as CheckCircle2, IconHelpCircle as HelpCircle } from "@workspace/ui/icons"
import { getSystemStatusReport, type ServiceHealthState } from "@/features/status/server/status-service"
import type { WebCopy } from "@/i18n/copy"
import { createWebPageMetadata } from "@/lib/seo"

export const dynamic = "force-dynamic"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const { copy } = await getServerWebCopy(locale)
  return createWebPageMetadata({ locale, path: "/status", title: copy("System Status — VNTEZ"), description: copy("Transparent operational status and monitoring scope for VNTEZ services.") })
}

function StateBadge({ state, copy }: { state: ServiceHealthState; copy: WebCopy }) {
  switch (state) {
    case "operational":
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copy("Reachable (point-in-time)")}</span>
        </span>
      )
    case "degraded":
    case "outage":
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400">
          <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copy("Degraded / Unreachable")}</span>
        </span>
      )
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copy("Monitoring not connected")}</span>
        </span>
      )
  }
}

export default async function StatusPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const { copy } = await getServerWebCopy(locale)
  setRequestLocale(locale)
  await getTranslations({ locale, namespace: "Nav" })
  const report = await getSystemStatusReport()

  return (
    <main className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 pt-16 pb-28 space-y-14">
      <header className="max-w-3xl space-y-4">
        <p className="text-xs font-medium text-primary">
          {copy("Operational Transparency")}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-[-0.025em] text-foreground leading-[1.1]">
          {copy("System Status")}
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
          {copy("VNTEZ only publishes verified monitoring results. Historical uptime and incident timelines will appear here once a dedicated monitoring backend is connected.")}
        </p>
      </header>

      {!report.monitoringConfigured && (
        <div className="max-w-4xl rounded-2xl bg-card p-5 flex items-start gap-3.5">
          <Activity className="h-5 w-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1 text-sm">
            <div className="font-medium text-foreground">
              {copy("24/7 Monitoring Backend Not Connected")}
            </div>
            <p className="text-muted-foreground leading-relaxed">
              {copy("Automatic uptime history is currently unavailable. Where configured, live point-in-time endpoint checks are executed on request.")}
            </p>
          </div>
        </div>
      )}

      <section className="max-w-4xl divide-y divide-border/50">
        {report.services.map((svc) => (
          <div
            key={svc.id}
            className="py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-1">
              <h2 className="font-display text-base font-semibold text-foreground">
                {copy(svc.name)}
              </h2>
              <p className="text-xs text-muted-foreground">
                {copy(svc.note)}
              </p>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              {svc.responseTimeMs !== null && (
                <span className="font-mono text-xs text-muted-foreground">
                  {svc.responseTimeMs}ms
                </span>
              )}
              <StateBadge state={svc.state} copy={copy} />
            </div>
          </div>
        ))}
      </section>

      <section className="max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
        <div className="space-y-2">
          <h2 className="font-display text-lg font-semibold text-foreground">
            {copy("Incident History")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {copy("No verified incident history is recorded in this environment.")}
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="font-display text-lg font-semibold text-foreground">
            {copy("Scheduled Maintenance")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {copy("No scheduled maintenance windows announced.")}
          </p>
        </div>
      </section>
    </main>
  )
}

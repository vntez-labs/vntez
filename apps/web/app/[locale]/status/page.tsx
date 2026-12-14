import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Activity, AlertCircle, CheckCircle2, HelpCircle } from "lucide-react"
import { getSystemStatusReport, type ServiceHealthState } from "@/lib/status-service"

export const dynamic = "force-dynamic"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const isEn = locale === "en"
  return {
    title: isEn ? "System Status — VNTEZ" : "Trạng thái hệ thống — VNTEZ",
    description: isEn
      ? "Transparent operational status and monitoring scope for VNTEZ services."
      : "Trạng thái vận hành minh bạch và phạm vi giám sát các dịch vụ VNTEZ.",
  }
}

function StateBadge({ state, isEn }: { state: ServiceHealthState; isEn: boolean }) {
  switch (state) {
    case "operational":
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isEn ? "Reachable (point-in-time)" : "Phản hồi (kiểm tra tức thời)"}</span>
        </span>
      )
    case "degraded":
    case "outage":
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400">
          <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isEn ? "Degraded / Unreachable" : "Gián đoạn / Không phản hồi"}</span>
        </span>
      )
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isEn ? "Monitoring not connected" : "Chưa kết nối giám sát"}</span>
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
  setRequestLocale(locale)
  await getTranslations({ locale, namespace: "Nav" })
  const isEn = locale === "en"
  const report = await getSystemStatusReport()

  return (
    <main className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 pt-16 pb-28 space-y-14">
      <header className="max-w-3xl space-y-4">
        <p className="text-xs font-medium text-primary">
          {isEn ? "Operational Transparency" : "Minh bạch vận hành"}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-[-0.025em] text-foreground leading-[1.1]">
          {isEn ? "System Status" : "Trạng thái hệ thống"}
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
          {isEn
            ? "VNTEZ only publishes verified monitoring results. Historical uptime and incident timelines will appear here once a dedicated monitoring backend is connected."
            : "VNTEZ chỉ hiển thị kết quả giám sát có căn cứ thực tế. Lịch sử uptime và sự cố sẽ được cập nhật khi hệ thống giám sát chuyên dụng được kết nối."}
        </p>
      </header>

      {!report.monitoringConfigured && (
        <div className="max-w-4xl rounded-2xl bg-card p-5 flex items-start gap-3.5">
          <Activity className="h-5 w-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1 text-sm">
            <div className="font-medium text-foreground">
              {isEn
                ? "24/7 Monitoring Backend Not Connected"
                : "Chưa kết nối hệ thống giám sát 24/7"}
            </div>
            <p className="text-muted-foreground leading-relaxed">
              {isEn
                ? "Automatic uptime history is currently unavailable. Where configured, live point-in-time endpoint checks are executed on request."
                : "Dữ liệu lịch sử uptime tự động hiện chưa khả dụng. Các endpoint có cấu hình sẽ được kiểm tra phản hồi tức thời khi bạn tải trang."}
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
                {svc.name}
              </h2>
              <p className="text-xs text-muted-foreground">
                {isEn ? svc.note.en : svc.note.vi}
              </p>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              {svc.responseTimeMs !== null && (
                <span className="font-mono text-xs text-muted-foreground">
                  {svc.responseTimeMs}ms
                </span>
              )}
              <StateBadge state={svc.state} isEn={isEn} />
            </div>
          </div>
        ))}
      </section>

      <section className="max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
        <div className="space-y-2">
          <h2 className="font-display text-lg font-semibold text-foreground">
            {isEn ? "Incident History" : "Lịch sử sự cố"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {isEn
              ? "No verified incident history is recorded in this environment."
              : "Chưa có dữ liệu sự cố nào được ghi nhận từ hệ thống giám sát."}
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="font-display text-lg font-semibold text-foreground">
            {isEn ? "Scheduled Maintenance" : "Lịch bảo trì định kỳ"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {isEn
              ? "No scheduled maintenance windows announced."
              : "Hiện chưa có lịch bảo trì nào được thông báo."}
          </p>
        </div>
      </section>
    </main>
  )
}

import type { DashboardStats } from "./dashboard-types"
import { Skeleton } from "@workspace/ui/components/skeleton"

export function DashboardKpis({ stats }: { stats: DashboardStats | null }) {
  if (!stats) {
    return (
      <div className="console-panel grid grid-cols-1 divide-y divide-border sm:grid-cols-2 xl:grid-cols-4 xl:divide-x xl:divide-y-0">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="space-y-2.5 px-5 py-5">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-3 w-28" />
          </div>
        ))}
      </div>
    )
  }

  const s = stats.summary
  const metrics = [
    {
      label: "Registered apps",
      value: s.totalApps,
      detail: `${s.activeApps} enabled in catalog`,
    },
    {
      label: "Registered users",
      value: s.totalUsers,
      detail: `${s.adminUsersCount} administrator${s.adminUsersCount === 1 ? "" : "s"}`,
    },
    {
      label: "OAuth authorization codes",
      value: s.totalRequests,
      detail: `${s.requestsThisWeek ?? 0} in the last 7 days`,
    },
    {
      label: "Code usage rate",
      value: s.totalRequests ? s.successRate : "—",
      detail: "Used codes / stored codes",
    },
  ]

  return (
    <section
      aria-label="Key workspace metrics"
      className="console-panel grid grid-cols-1 divide-y divide-border sm:grid-cols-2 xl:grid-cols-4 xl:divide-x xl:divide-y-0"
    >
      {metrics.map(({ label, value, detail }) => (
        <div key={label} className="flex flex-col justify-between gap-2 px-5 py-5">
          <p className="text-[13px] font-medium text-secondary-foreground">
            {label}
          </p>
          <p className="console-metric-value text-foreground">
            {typeof value === "number" ? value.toLocaleString("en-US") : value}
          </p>
          <p className="text-[13px] text-muted-foreground">{detail}</p>
        </div>
      ))}
    </section>
  )
}

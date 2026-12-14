import { AppWindow, Users, KeyRound, CheckCheck } from "lucide-react"
import type { DashboardStats } from "./dashboard-types"
import { Skeleton } from "@workspace/ui/components/skeleton"

export function DashboardKpis({ stats }: { stats: DashboardStats | null }) {
  if (!stats)
    return (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-36 w-full" />
        ))}
      </div>
    )
  const s = stats.summary
  const metrics = [
    {
      label: "Registered apps",
      value: s.totalApps,
      detail: `${s.activeApps} enabled in catalog`,
      icon: AppWindow,
    },
    {
      label: "Registered users",
      value: s.totalUsers,
      detail: `${s.adminUsersCount} admins`,
      icon: Users,
    },
    {
      label: "OAuth authorization codes",
      value: s.totalRequests,
      detail: `${s.requestsThisWeek ?? 0} codes in the last 7 days`,
      icon: KeyRound,
    },
    {
      label: "Code usage rate",
      value: s.totalRequests ? s.successRate : "—",
      detail: "Used codes / stored codes",
      icon: CheckCheck,
    },
  ]
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map(({ label, value, detail, icon: Icon }) => (
        <div key={label} className="console-panel p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[13px] font-medium text-muted-foreground">
              {label}
            </p>
            <span className="console-metric-icon" aria-hidden="true">
              <Icon size={16} />
            </span>
          </div>
          <p className="console-metric-value my-3">
            {typeof value === "number" ? value.toLocaleString("en-US") : value}
          </p>
          <p className="text-xs text-muted-foreground">{detail}</p>
        </div>
      ))}
    </div>
  )
}

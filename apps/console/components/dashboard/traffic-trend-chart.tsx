import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { ConsoleStatus } from "@/components/console-status"
import { AppRegistryLogo } from "./app-registry-logo"
import type { DashboardStats } from "./dashboard-types"

export function TrafficTrendChart({ stats }: { stats: DashboardStats | null }) {
  if (!stats) return null
  const max = Math.max(1, ...stats.sevenDayTrend.map((d) => d.total))
  const ceiling = Math.max(4, Math.ceil(max / 4) * 4)
  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <section className="console-panel" aria-labelledby="oauth-chart-title">
        <h2 id="oauth-chart-title" className="console-panel-heading">
          Authorization codes created{" "}
          <span className="mt-1 block text-xs font-normal tracking-normal text-muted-foreground">
            Last 7 days · UTC
          </span>
        </h2>
        <div className="px-5 pt-2 pb-10">
          <div
            className="console-chart-columns"
            role="group"
            aria-label="OAuth codes created per day (UTC)"
          >
            <div className="console-chart-grid" aria-hidden="true">
              {[4, 3, 2, 1, 0].map((tick) => (
                <span key={tick}>
                  <small>
                    {((ceiling * tick) / 4).toLocaleString("en-US")}
                  </small>
                </span>
              ))}
            </div>
            {stats.sevenDayTrend.map((day, index) => (
              <div
                key={day.date}
                className="console-chart-day"
                tabIndex={0}
                aria-label={`${day.date} UTC: ${day.total} codes`}
                aria-describedby={`oauth-day-${index}`}
              >
                <span
                  id={`oauth-day-${index}`}
                  role="tooltip"
                  className="console-chart-tooltip"
                >
                  <span className="font-mono">{day.date}</span>:{" "}
                  <strong>{day.total.toLocaleString("en-US")}</strong> codes
                </span>
                <div
                  className="console-chart-bar"
                  aria-hidden="true"
                  style={{ height: `${(day.total / ceiling) * 100}%` }}
                />
                {day.total === 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1 font-mono text-[11px] text-muted-foreground"
                  >
                    0
                  </span>
                )}
                <time className="console-chart-date" dateTime={day.date}>
                  {day.date.slice(8)}/{day.date.slice(5, 7)}
                </time>
              </div>
            ))}
          </div>
        </div>
        <p className="border-t border-border px-5 py-3 text-xs text-muted-foreground italic">
          Stored code count; does not represent login counts or API requests.
        </p>
      </section>
      <section className="console-panel">
        <div className="console-panel-heading flex items-center justify-between gap-3">
          <h2>App catalog</h2>
          <Link
            href="/apps"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            View all
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
        {stats.appsList.length ? (
          <div className="divide-y divide-border">
            {stats.appsList.map((app) => (
              <Link
                key={app.id}
                href={`/apps/${app.id}`}
                className="group flex items-center gap-3 px-5 py-3.5 hover:bg-muted/60"
              >
                <AppRegistryLogo name={app.name} url={app.avatarUrl} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium group-hover:text-primary">
                    {app.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {app.category}
                  </span>
                </span>
                <ConsoleStatus
                  tone={app.status === "active" ? "success" : "neutral"}
                >
                  {app.status === "active" ? "Enabled" : app.status}
                </ConsoleStatus>
              </Link>
            ))}
          </div>
        ) : (
          <p className="console-empty">
            No apps yet. Register an app to get started.
          </p>
        )}
      </section>
    </div>
  )
}

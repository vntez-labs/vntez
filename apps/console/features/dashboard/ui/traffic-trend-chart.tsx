"use client"

import Link from "next/link"
import { IconArrowUpRight as ArrowUpRight } from "@workspace/ui/icons"
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { ConsoleStatus } from "@/components/console/status/status"
import { AppRegistryLogo } from "./app-registry-logo"
import type { DashboardStats } from "./dashboard-types"

const VISIBLE_CATALOG_LIMIT = 6

export function TrafficTrendChart({ stats }: { stats: DashboardStats | null }) {
  if (!stats) return null

  const chartData = stats.sevenDayTrend.map((day) => ({
    date: day.date,
    label: `${day.date.slice(8)}/${day.date.slice(5, 7)}`,
    total: day.total,
  }))

  const hasActivity = chartData.some((d) => d.total > 0)
  const visibleApps = stats.appsList.slice(0, VISIBLE_CATALOG_LIMIT)

  return (
    <div className="grid items-stretch gap-6 lg:grid-cols-12">
      <section
        className="console-panel flex flex-col lg:col-span-7"
        aria-labelledby="oauth-chart-title"
      >
        <div className="console-panel-heading flex items-baseline justify-between gap-3">
          <div>
            <h2 id="oauth-chart-title">Authorization codes created</h2>
            <p className="mt-0.5 text-[13px] text-secondary-foreground">
              Last 7 days · UTC
            </p>
          </div>
          <span className="font-mono text-[13px] font-medium text-secondary-foreground tabular-nums">
            {stats.summary.requestsThisWeek ?? 0} total
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-center px-5 py-3">
          {hasActivity ? (
            <div className="h-[172px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <CartesianGrid
                    vertical={false}
                    stroke="var(--input)"
                    strokeDasharray="3 3"
                  />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={{ stroke: "var(--border)" }}
                    tick={{ fill: "var(--secondary-foreground)", fontSize: 13 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "var(--secondary-foreground)", fontSize: 13 }}
                  />
                  <Tooltip
                    cursor={{ fill: "var(--console-table-header)" }}
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null
                      const item = payload[0]?.payload as
                        | { date: string; total: number }
                        | undefined
                      if (!item) return null
                      return (
                        <div className="rounded-lg border border-input bg-popover px-3 py-2 text-[13px] text-popover-foreground shadow-md">
                          <p className="font-mono text-xs text-secondary-foreground">
                            {item.date} UTC
                          </p>
                          <p className="mt-0.5 font-semibold text-foreground tabular-nums">
                            {item.total.toLocaleString("en-US")} authorization
                            code{item.total === 1 ? "" : "s"}
                          </p>
                        </div>
                      )
                    }}
                  />
                  <Bar
                    dataKey="total"
                    fill="var(--primary)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-[172px] items-center justify-center text-center">
              <p className="text-[13px] text-secondary-foreground">
                No authorization codes recorded in the last 7 days.
              </p>
            </div>
          )}
        </div>

      </section>

      <section className="console-panel flex flex-col lg:col-span-5">
        <div className="console-panel-heading flex items-center justify-between gap-3">
          <div>
            <h2>Applications</h2>
          </div>
          <Link
            href="/apps"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            View all
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        {visibleApps.length ? (
          <>
            <div className="flex-1 divide-y divide-border">
              {visibleApps.map((app) => (
                <Link
                  key={app.id}
                  href={`/apps/${encodeURIComponent(app.id)}`}
                  className="group flex items-center gap-3 px-5 py-3 hover:bg-secondary/60"
                >
                  <AppRegistryLogo
                    name={app.name}
                    url={app.avatarUrl}
                    size="sm"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-foreground group-hover:text-primary">
                      {app.name}
                    </span>
            <span className="block truncate font-mono text-[13px] text-secondary-foreground">
                      {app.id}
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
          </>
        ) : (
          <p className="console-empty">
            No applications registered yet. Register an application to get
            started.
          </p>
        )}
      </section>
    </div>
  )
}

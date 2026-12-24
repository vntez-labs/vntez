"use client";

import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AppAnalyticsTimeseriesRow } from "../model/types";

export function AppAnalyticsTimeseries({ data }: { data: AppAnalyticsTimeseriesRow[] }) {
  const [metric, setMetric] = useState<"active_visitors" | "sessions" | "page_views" | "events">("active_visitors");
  const options = [
    { key: "active_visitors", label: "Visitors" },
    { key: "sessions", label: "Sessions" },
    { key: "page_views", label: "Page views" },
    { key: "events", label: "Events" },
  ] as const;
  const hasEvents = data.some((row) => row[metric] > 0);

  return (
    <section className="console-panel min-w-0 rounded-xl border border-border/80 p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-foreground">Traffic over time</h2>
          <p className="mt-1 text-sm text-muted-foreground">Daily unique visitors for the selected period.</p>
        </div>
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-secondary/55 p-1">
          {options.map((option) => (
            <button
              key={option.key}
              type="button"
              aria-pressed={metric === option.key}
              onClick={() => setMetric(option.key)}
              className={`rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors ${metric === option.key ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      {hasEvents ? (
        <div className="h-[280px] min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
              <defs>
                <linearGradient id="app-analytics-visitors" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.24} />
                  <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.015} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 5" vertical={false} />
              <XAxis
                dataKey="local_date"
                tickFormatter={(value: string) => value.slice(5)}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                minTickGap={26}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={40}
              />
              <Tooltip
                labelFormatter={(value) => String(value)}
                contentStyle={{
                  borderRadius: 10,
                  borderColor: "var(--border)",
                  background: "var(--popover)",
                  color: "var(--popover-foreground)",
                  fontSize: 13,
                }}
              />
              <Area
                type="monotone"
                dataKey={metric}
                name={options.find((option) => option.key === metric)?.label ?? "Visitors"}
                stroke="var(--primary)"
                strokeWidth={2.5}
                fill="url(#app-analytics-visitors)"
                activeDot={{ r: 4, strokeWidth: 0 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="flex h-[220px] items-center justify-center rounded-lg bg-secondary/35 px-5 text-center">
          <p className="max-w-sm text-sm text-muted-foreground">
            No events received yet. Add the Analytics SDK to this app, then refresh this dashboard.
          </p>
        </div>
      )}
    </section>
  );
}

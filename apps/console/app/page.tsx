"use client"

import React, { useEffect, useState } from "react"
import { AuthGuard } from "@workspace/auth/guard"
import { ConsoleShell } from "@/components/console/shell/shell"
import { api } from "@workspace/ui/lib/api-client"
import type { DashboardStats } from "@/features/dashboard/ui/dashboard-types"
import { DashboardHeader } from "@/features/dashboard/ui/dashboard-header"
import { DashboardKpis } from "@/features/dashboard/ui/dashboard-kpis"
import { TrafficTrendChart } from "@/features/dashboard/ui/traffic-trend-chart"
import { RecentActivityCard } from "@/features/dashboard/ui/recent-activity-card"

export default function DashboardPage() {
  return (
    <AuthGuard>
      <ConsoleShell>
        <DashboardContent />
      </ConsoleShell>
    </AuthGuard>
  )
}

function DashboardContent() {
  const [stats, setStats] = useState<DashboardStats | null>(null)

  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    const controller = new AbortController()
    setError(false)
    api
      .get<DashboardStats & { success: boolean }>("/api/dashboard/stats", {
        signal: controller.signal,
        silent: true,
      })
      .then((data) => {
        if (!active) return
        if (data.success) {
          setStats(data)
        } else {
          setError(true)
        }
      })
      .catch(() => {
        if (active) setError(true)
      })
    return () => {
      active = false
      controller.abort()
    }
  }, [attempt])

  return (
    <div className="w-full min-w-0 space-y-6">
      <DashboardHeader />
      {error ? (
        <div role="alert" className="console-panel p-5">
          <p>Unable to load overview data.</p>
          <button
            className="mt-3 text-primary"
            onClick={() => setAttempt((v) => v + 1)}
          >
            Retry
          </button>
        </div>
      ) : (
        <DashboardKpis stats={stats} />
      )}
      <TrafficTrendChart stats={stats} />
      <RecentActivityCard stats={stats} />
    </div>
  )
}

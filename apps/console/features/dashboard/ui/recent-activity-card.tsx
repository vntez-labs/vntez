"use client"

import { useMemo } from "react"
import { createColumnHelper, createSortedRowModel, rowSortingFeature, tableFeatures, useTable } from "@tanstack/react-table"
import { DataTable, DataTableSortHeader } from "@workspace/ui/components/data-table"
import { ConsoleStatus } from "@/components/console/status/status"
import type { DashboardStats } from "./dashboard-types"

type AuthorizationEvent = DashboardStats["recentEvents"][number]
const activityTableFeatures = tableFeatures({ rowSortingFeature, sortedRowModel: createSortedRowModel() })
const activityColumn = createColumnHelper<typeof activityTableFeatures, AuthorizationEvent>()

export function RecentActivityCard({ stats }: { stats: DashboardStats | null }) {
  const events = stats?.recentEvents ?? []
  const columns = useMemo(() => activityColumn.columns([
    activityColumn.accessor((event) => stats?.appsList.find((app) => app.id === event.clientId)?.name ?? event.clientId, {
      id: "application",
      header: ({ column }) => <DataTableSortHeader column={column} label="Application" />,
      cell: ({ getValue }) => <span className="font-medium text-foreground">{getValue()}</span>,
    }),
    activityColumn.accessor("clientId", {
      header: ({ column }) => <DataTableSortHeader column={column} label="Client ID" />,
      cell: ({ getValue }) => <span className="font-mono text-[13px] text-secondary-foreground">{getValue()}</span>,
    }),
    activityColumn.accessor("createdAt", {
      header: ({ column }) => <DataTableSortHeader column={column} label="Created at" />,
      cell: ({ getValue }) => <time dateTime={getValue()} className="whitespace-nowrap text-[13px] text-secondary-foreground tabular-nums">{new Date(getValue()).toLocaleString("en-US")}</time>,
    }),
    activityColumn.accessor((event) => event.used ? "used" : new Date(event.expiresAt).getTime() <= Date.now() ? "expired" : "unused", {
      id: "status",
      header: "Status",
      enableSorting: false,
      cell: ({ row }) => {
        const event = row.original
        const expired = new Date(event.expiresAt).getTime() <= Date.now()
        return <ConsoleStatus tone={event.used ? "success" : expired ? "warning" : "info"}>{event.used ? "Used" : expired ? "Expired, unused" : "Unused"}</ConsoleStatus>
      },
    }),
  ]), [stats?.appsList])
  const table = useTable({ features: activityTableFeatures, columns, data: events, getRowId: (event) => `${event.createdAt}-${event.clientId}` })

  if (!stats) return null
  return (
    <section aria-labelledby="activity-heading" className="min-w-0">
      <div className="flex items-baseline justify-between gap-3 pb-3">
        <div>
          <h2 id="activity-heading" className="text-lg font-semibold text-foreground">Recent authorization code activity</h2>
        </div>
        <span className="font-mono text-[13px] text-secondary-foreground tabular-nums">{events.length} recent</span>
      </div>
      <DataTable table={table} label="Recent authorization code activity" emptyState={<p className="py-8 text-center text-sm text-secondary-foreground">No authorization code activity yet.</p>} tableClassName="min-w-[620px]" />
    </section>
  )
}

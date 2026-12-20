"use client"

import Link from "next/link"
import { useMemo } from "react"
import { useRouter } from "next/navigation"
import { createColumnHelper, createSortedRowModel, rowSortingFeature, tableFeatures, useTable } from "@tanstack/react-table"
import { IconExternalLink as ExternalLink, IconSettings as Settings, IconTrash as Trash2 } from "@workspace/ui/icons"
import { DataTable, DataTableSortHeader } from "@workspace/ui/components/data-table"
import type { AppItem } from "@workspace/ui/lib/content-types"
import { AppRegistryLogo } from "@/features/dashboard/ui/app-registry-logo"
import { ConsoleStatus } from "@/components/console/status/status"

const appTableFeatures = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
})
const appColumn = createColumnHelper<typeof appTableFeatures, AppItem>()

export function getOAuthState(app: AppItem): {
  label: string
  configured: boolean
  tone: "info" | "warning" | "neutral"
} {
  const withType = app as AppItem & { clientType?: string; client_type?: string }
  const clientType = withType.clientType ?? withType.client_type
  if (!app.clientId) return { label: "Not configured", configured: false, tone: "neutral" }
  if (clientType === "confidential") return { label: "Confidential", configured: true, tone: "warning" }
  if (clientType === "public") return { label: "Public", configured: true, tone: "info" }
  return { label: "Configured", configured: true, tone: "info" }
}

export function AppsTable({ apps, onRequestDelete }: { apps: AppItem[]; onRequestDelete: (app: AppItem) => void }) {
  const router = useRouter()
  const columns = useMemo(() => appColumn.columns([
    appColumn.accessor("name", {
      header: ({ column }) => <DataTableSortHeader column={column} label="Application" />,
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <AppRegistryLogo name={row.original.name} url={row.original.avatarUrl} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-medium text-foreground group-hover:text-primary">{row.original.name}</p>
            <p className="truncate font-mono text-[13px] text-secondary-foreground">{row.original.id}</p>
          </div>
        </div>
      ),
    }),
    appColumn.accessor("url", {
      header: ({ column }) => <DataTableSortHeader column={column} label="Homepage" />,
      cell: ({ getValue }) => {
        const url = getValue()
        const host = url?.replace(/^https?:\/\//, "").replace(/\/$/, "")
        return host && url ? (
          <a href={url} target="_blank" rel="noreferrer" onClick={(event) => event.stopPropagation()} className="inline-flex max-w-[240px] items-center gap-1 truncate font-mono text-[13px] text-secondary-foreground hover:text-foreground hover:underline">
            <span className="truncate">{host}</span><ExternalLink className="size-3.5 shrink-0" />
          </a>
        ) : <span className="text-secondary-foreground">—</span>
      },
    }),
    appColumn.accessor("status", {
      header: ({ column }) => <DataTableSortHeader column={column} label="Status" />,
      cell: ({ row }) => <ConsoleStatus tone={row.original.status === "active" ? "success" : "neutral"}>{row.original.status === "active" ? "Active" : row.original.status ? `${row.original.status.charAt(0).toUpperCase()}${row.original.status.slice(1)}` : "Inactive"}</ConsoleStatus>,
    }),
    appColumn.display({
      id: "oauth",
      header: "OAuth",
      cell: ({ row }) => { const oauth = getOAuthState(row.original); return <ConsoleStatus tone={oauth.tone}>{oauth.label}</ConsoleStatus> },
    }),
    appColumn.display({
      id: "actions",
      header: "Actions",
      enableSorting: false,
      cell: ({ row }) => {
        const app = row.original
        const href = `/apps/${encodeURIComponent(app.id)}`
        return (
          <div className="inline-flex items-center justify-end gap-1" onClick={(event) => event.stopPropagation()}>
            <Link href={href} aria-label={`Manage ${app.name}`} title="Open workspace" className="inline-flex size-9 items-center justify-center rounded-md text-secondary-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"><Settings className="size-4" /></Link>
            <button type="button" aria-label={`Delete ${app.name}`} onClick={() => onRequestDelete(app)} title="Delete application" className="inline-flex size-9 items-center justify-center rounded-md text-secondary-foreground hover:bg-destructive/10 hover:text-destructive focus-visible:outline-2 focus-visible:outline-primary"><Trash2 className="size-4" /></button>
          </div>
        )
      },
    }),
  ]), [onRequestDelete])
  const table = useTable({ features: appTableFeatures, columns, data: apps, getRowId: (app) => app.id })

  return <DataTable table={table} label="Applications" emptyState={<p className="px-4 py-10 text-center text-sm text-secondary-foreground">No applications found.</p>} onRowClick={(app) => router.push(`/apps/${encodeURIComponent(app.id)}`)} tableClassName="min-w-[720px]" />
}

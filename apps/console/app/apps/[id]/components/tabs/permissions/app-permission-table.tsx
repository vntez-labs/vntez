"use client"

import { useMemo, useState } from "react"
import { Check, CheckCheck, Copy, Eye, X } from "lucide-react"
import { createColumnHelper, tableFeatures, useTable } from "@tanstack/react-table"
import { DataTable } from "@workspace/ui/components/data-table"
import { PermissionCheckbox } from "@workspace/ui/components/permission-checkbox"
import type { ReactNode } from "react"
import { formatResourceName, getActionTheme, getResourceIcon } from "./resource-display-utils"

type ResourceRow = { resource: string }
const appPermissionFeatures = tableFeatures({})
const permissionColumn = createColumnHelper<typeof appPermissionFeatures, ResourceRow>()

function ResourceIdentity({ appId, resource, granted, total }: { appId: string; resource: string; granted: number; total: number }) {
  const [copied, setCopied] = useState(false)
  const urn = `${appId}:${resource}:*`
  const copyUrn = async () => {
    await navigator.clipboard.writeText(urn)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }
  return (
    <div className="flex min-w-[250px] items-center gap-3">
      <span className="flex size-8 shrink-0 items-center justify-center text-secondary-foreground">{getResourceIcon(resource)}</span>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-semibold text-foreground">{formatResourceName(resource)}</span>
          <span className="whitespace-nowrap font-mono text-[13px] text-secondary-foreground tabular-nums">{granted}/{total}</span>
        </div>
        <div className="flex items-center gap-1.5 text-[13px] text-secondary-foreground">
          <span className="truncate font-mono">{urn}</span>
          <button type="button" onClick={copyUrn} aria-label={`Copy ${urn}`} title={copied ? "Copied resource URN" : "Copy resource URN"} className="inline-flex size-7 shrink-0 items-center justify-center rounded text-secondary-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary">{copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}</button>
        </div>
      </div>
    </div>
  )
}

function QuickActions({ resource, allGranted, onGrantAll, onRevokeAll, onGrantReadOnly }: {
  resource: string
  allGranted: boolean
  onGrantAll: (resource: string) => void
  onRevokeAll: (resource: string) => void
  onGrantReadOnly: (resource: string) => void
}) {
  return allGranted ? (
    <button type="button" onClick={() => onRevokeAll(resource)} className="inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium text-destructive hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-primary" title="Revoke all permissions for this resource"><X className="size-3.5" />Clear</button>
  ) : (
    <div className="flex items-center justify-end gap-1">
      <button type="button" onClick={() => onGrantAll(resource)} className="inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium text-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-primary" title="Grant all permissions for this resource"><CheckCheck className="size-3.5 text-primary" />Select all</button>
      <button type="button" onClick={() => onGrantReadOnly(resource)} className="inline-flex size-9 items-center justify-center rounded-md text-secondary-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary" title="Grant read-only permissions (Read Self and Read All)" aria-label={`Grant read-only access to ${resource}`}><Eye className="size-4" /></button>
    </div>
  )
}

export interface AppPermissionTableProps {
  appId: string
  resources: string[]
  actions: string[]
  rolePerms: Set<string>
  onTogglePerm: (resource: string, action: string) => void
  onGrantAllForResource: (resource: string) => void
  onRevokeAllForResource: (resource: string) => void
  onGrantReadOnlyForResource: (resource: string) => void
  onToggleColumnAction: (action: string) => void
  emptyState: ReactNode
}

export function AppPermissionTable(props: AppPermissionTableProps) {
  const {
    appId, resources, actions, rolePerms, onTogglePerm, onGrantAllForResource,
    onRevokeAllForResource, onGrantReadOnlyForResource, onToggleColumnAction, emptyState,
  } = props
  const rows = useMemo(() => resources.map((resource) => ({ resource })), [resources])
  const columns = useMemo(() => {
    const groups = actions.reduce<Record<string, string[]>>((result, action) => {
      const category = getActionTheme(action).category
      ;(result[category] ??= []).push(action)
      return result
    }, {})
    const groupedActions = Object.entries(groups).map(([category, groupActions]) =>
      permissionColumn.group({
        id: `group-${category.toLowerCase()}`,
        header: () => <span className="text-[13px] font-semibold uppercase text-secondary-foreground">{category}</span>,
        columns: groupActions.map((action) => {
          const actionTheme = getActionTheme(action)
          return permissionColumn.display({
            id: action,
            header: () => <button type="button" onClick={() => onToggleColumnAction(action)} className="inline-flex min-h-10 w-full flex-col items-center justify-center gap-0.5 rounded-md px-1 text-[13px] font-medium text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-primary" title={`Toggle all ${action} permissions`}><span>{actionTheme.subLabel}</span><span className="font-mono text-[13px] text-secondary-foreground">{resources.filter((resource) => rolePerms.has(`${appId}:${resource}:${action}`) || rolePerms.has(`${appId}:*:*`)).length}/{resources.length}</span></button>,
            cell: ({ row }) => {
              const resource = row.original.resource
              const permission = `${appId}:${resource}:${action}`
              const checked = rolePerms.has(permission) || rolePerms.has(`${appId}:*:*`)
              return <PermissionCheckbox checked={checked} label={`${permission} (${checked ? "granted" : "not granted"})`} onCheckedChange={() => onTogglePerm(resource, action)} />
            },
          })
        }),
      }),
    )
    return permissionColumn.columns([
      permissionColumn.accessor("resource", {
        header: "Resource",
        cell: ({ row }) => {
          const resource = row.original.resource
          const granted = actions.filter((action) => rolePerms.has(`${appId}:${resource}:${action}`) || rolePerms.has(`${appId}:*:*`)).length
          return <ResourceIdentity appId={appId} resource={resource} granted={granted} total={actions.length} />
        },
      }),
      ...groupedActions,
      permissionColumn.display({
        id: "quickActions",
        header: "Resource actions",
        cell: ({ row }) => {
          const resource = row.original.resource
          const allGranted = actions.length > 0 && actions.every((action) => rolePerms.has(`${appId}:${resource}:${action}`) || rolePerms.has(`${appId}:*:*`))
          return <QuickActions resource={resource} allGranted={allGranted} onGrantAll={onGrantAllForResource} onRevokeAll={onRevokeAllForResource} onGrantReadOnly={onGrantReadOnlyForResource} />
        },
      }),
    ])
  }, [actions, appId, onGrantAllForResource, onGrantReadOnlyForResource, onRevokeAllForResource, onToggleColumnAction, onTogglePerm, resources, rolePerms])
  const table = useTable({ features: appPermissionFeatures, columns, data: rows, getRowId: (row) => row.resource })

  return <DataTable table={table} label="Application permission matrix" emptyState={emptyState} stickyHeader containerClassName="max-h-[65vh] overflow-auto" tableClassName="min-w-[1080px]" getHeaderProps={(header) => header.column.id === "resource" ? { className: "sticky left-0 z-30 min-w-[270px]" } : header.column.id === "quickActions" ? { className: "min-w-[150px] text-center" } : { className: "text-center" }} getCellProps={(cell) => cell.column.id === "resource" ? { className: "sticky left-0 z-[1] bg-card group-hover/permission-row:bg-secondary" } : cell.column.id === "quickActions" ? { className: "text-right" } : { className: "p-0 text-center" }} getRowProps={() => ({ className: "group/permission-row" })} />
}

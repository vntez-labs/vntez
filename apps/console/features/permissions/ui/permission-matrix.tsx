"use client"

import { useMemo, useState } from "react"
import { createColumnHelper, tableFeatures, useTable } from "@tanstack/react-table"
import { IconSearch as Search, IconX as X } from "@workspace/ui/icons"
import { Input } from "@workspace/ui/components/input"
import { DataTable } from "@workspace/ui/components/data-table"
import { PermissionCheckbox } from "@workspace/ui/components/permission-checkbox"

type PermissionRow = { resource: string }
const matrixFeatures = tableFeatures({})
const matrixColumn = createColumnHelper<typeof matrixFeatures, PermissionRow>()

export interface PermissionMatrixProps {
  resources: string[]
  actions: string[]
  roleLabel: string
  isGranted: (resource: string, action: string) => boolean
  onToggle: (resource: string, action: string) => void
  onToggleColumn?: (action: string) => void
  formatResource?: (resource: string) => string
  disabled?: boolean
  headerLeft?: React.ReactNode
  headerRight?: React.ReactNode
  emptyMessage?: string
}

export function PermissionMatrix({
  resources,
  actions,
  roleLabel,
  isGranted,
  onToggle,
  onToggleColumn,
  formatResource,
  disabled = false,
  headerLeft,
  headerRight,
  emptyMessage = "No resources match this filter.",
}: PermissionMatrixProps) {
  const [filter, setFilter] = useState("")

  const rows = useMemo(() => {
    const q = filter.trim().toLowerCase()
    return resources
      .filter((r) => {
        if (!q) return true
        const display = formatResource ? formatResource(r).toLowerCase() : ""
        return r.toLowerCase().includes(q) || display.includes(q)
      })
      .map((resource) => ({ resource }))
  }, [resources, filter, formatResource])

  const columns = useMemo(() => {
    const grouped = actions.reduce<Record<string, string[]>>((acc, action) => {
      const group = action.split(":")[0] || "Actions"
      ;(acc[group] ??= []).push(action)
      return acc
    }, {})

    const actionGroups = Object.entries(grouped).map(([groupName, groupActions]) =>
      matrixColumn.group({
        id: `group-${groupName}`,
        header: groupName,
        columns: groupActions.map((action) => {
          const shortLabel = action.includes(":")
            ? action.split(":").slice(1).join(":")
            : action
          return matrixColumn.display({
            id: action,
            header: () =>
              onToggleColumn ? (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onToggleColumn(action)}
                  title={`Toggle ${action} for all resources`}
                  className="cursor-pointer font-mono text-xs font-medium text-secondary-foreground hover:text-foreground disabled:opacity-50"
                >
                  {shortLabel}
                </button>
              ) : (
                <span className="font-mono text-xs font-medium">{shortLabel}</span>
              ),
            cell: ({ row }) => {
              const resource = row.original.resource
              const checked = isGranted(resource, action)
              return (
                <PermissionCheckbox
                  checked={checked}
                  label={`${roleLabel}: ${resource}:${action}`}
                  disabled={disabled}
                  onCheckedChange={() => onToggle(resource, action)}
                />
              )
            },
          })
        }),
      })
    )

    return matrixColumn.columns([
      matrixColumn.accessor("resource", {
        header: "Resource",
        cell: ({ row }) => {
          const resource = row.original.resource
          const count = actions.filter((a) => isGranted(resource, a)).length
          return (
            <div className="flex min-w-[200px] items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="block truncate font-mono text-[13px] font-medium text-foreground">
                  {formatResource ? formatResource(resource) : resource}
                </span>
                {formatResource && formatResource(resource) !== resource && (
                  <span className="block truncate font-mono text-[11px] text-muted-foreground">
                    {resource}
                  </span>
                )}
              </div>
              <span className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                {count}/{actions.length}
              </span>
            </div>
          )
        },
      }),
      ...actionGroups,
    ])
  }, [actions, disabled, formatResource, isGranted, onToggle, onToggleColumn, roleLabel])

  const table = useTable({
    features: matrixFeatures,
    columns,
    data: rows,
    getRowId: (row) => row.resource,
  })

  return (
    <section className="min-w-0 space-y-3">
      {(headerLeft || headerRight) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">{headerLeft}</div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">{headerRight}</div>
        </div>
      )}

      <div className="relative max-w-xs">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter resources..."
          className="h-8 w-full pr-7 pl-8 text-xs"
        />
        {filter && (
          <button
            type="button"
            onClick={() => setFilter("")}
            aria-label="Clear filter"
            className="absolute top-1/2 right-1.5 -translate-y-1/2 cursor-pointer rounded p-0.5 text-muted-foreground hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      <DataTable
        table={table}
        label={`${roleLabel} permission matrix`}
        stickyHeader
        tableClassName="min-w-[680px] permission-matrix-table"
        getHeaderProps={(header) =>
          header.column.id === "resource"
            ? { className: "sticky left-0 z-30 min-w-[220px]" }
            : { className: "text-center" }
        }
        getCellProps={(cell) =>
          cell.column.id === "resource"
            ? { className: "sticky left-0 z-[1] bg-background" }
            : { className: "p-0 text-center" }
        }
        emptyState={
          <p className="px-4 py-10 text-center text-xs text-muted-foreground">
            {emptyMessage}
          </p>
        }
      />
    </section>
  )
}

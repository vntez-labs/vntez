"use client"

import { useMemo, useState } from "react"
import { useTable } from "@tanstack/react-table"
import { IconSearch as Search, IconX as X } from "@workspace/ui/icons"
import { Input } from "@workspace/ui/components/input"
import { DataTable } from "@workspace/ui/components/data-table"
import {
  buildPermissionMatrixColumns,
  getPermissionMatrixGroupStartIds,
  matrixFeatures,
} from "./permission-matrix-columns"

export interface PermissionMatrixProps {
  resources: string[]
  actions: string[]
  roleLabel: string
  isGranted: (resource: string, action: string) => boolean
  onToggle: (resource: string, action: string) => void
  onToggleColumn?: (action: string) => void
  onToggleRow?: (resource: string, grantAll: boolean) => void
  formatResource?: (resource: string) => string
  renderResourceIcon?: (resource: string) => React.ReactNode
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
  onToggleRow,
  formatResource,
  renderResourceIcon,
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

  const groupStartIds = useMemo(() => getPermissionMatrixGroupStartIds(actions), [actions])

  const totalCells = rows.length * actions.length
  const grantedCells = useMemo(
    () =>
      rows.reduce(
        (sum, row) => sum + actions.filter((a) => isGranted(row.resource, a)).length,
        0
      ),
    [rows, actions, isGranted]
  )

  const columns = useMemo(
    () =>
      buildPermissionMatrixColumns({
        actions,
        roleLabel,
        isGranted,
        onToggle,
        onToggleColumn,
        onToggleRow,
        formatResource,
        renderResourceIcon,
        disabled,
      }),
    [
      actions,
      disabled,
      formatResource,
      isGranted,
      onToggle,
      onToggleColumn,
      onToggleRow,
      renderResourceIcon,
      roleLabel,
    ],
  )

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

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 bg-secondary/40 px-4 py-2.5">
          <div className="relative w-full max-w-xs">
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

          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="hidden lg:inline">
              {onToggleColumn || onToggleRow
                ? "Click a header or count badge to bulk toggle"
                : "Matrix overview"}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background px-2.5 py-0.5 font-mono text-[11px] font-medium text-foreground tabular-nums">
              <span>{rows.length} resources</span>
              <span className="text-muted-foreground">·</span>
              <span className="text-primary">
                {grantedCells}/{totalCells}
              </span>
            </span>
          </div>
        </div>

        <DataTable
          table={table}
          label={`${roleLabel} permission matrix`}
          stickyHeader
          tableClassName="min-w-[700px] permission-matrix-table border-collapse"
          getHeaderProps={(header) => {
            const isResource = header.column.id === "resource"
            const isGroupStart = groupStartIds.has(header.column.id)
            return {
              className: `${isResource ? "sticky left-0 z-30 min-w-[260px]" : "text-center"} ${
                isGroupStart ? "border-l border-border/70" : ""
              } ${header.depth === 1 ? "matrix-group-header" : "matrix-sub-header"}`,
            }
          }}
          getCellProps={(cell) => {
            const isResource = cell.column.id === "resource"
            const isGroupStart = groupStartIds.has(cell.column.id)
            return {
              className: `${isResource ? "sticky left-0 z-[1] bg-card" : "matrix-check-cell text-center"} ${
                isGroupStart ? "border-l border-border/60" : ""
              }`,
            }
          }}
          emptyState={
            <p className="px-4 py-10 text-center text-xs text-muted-foreground">
              {emptyMessage}
            </p>
          }
        />
      </div>
    </section>
  )
}

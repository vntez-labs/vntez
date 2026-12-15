"use client"


import { Input } from "@workspace/ui/components/input"
import { useMemo, useState } from "react"
import { createColumnHelper, tableFeatures, useTable } from "@tanstack/react-table"
import { Search, Save } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { DataTable } from "@workspace/ui/components/data-table"
import { PermissionCheckbox } from "@workspace/ui/components/permission-checkbox"
import { ConsoleStatus } from "@/components/console-status"
import { usePermissionsStore } from "../permissions-store"

type PermissionRow = { resource: string }
const permissionTableFeatures = tableFeatures({})
const permissionColumn = createColumnHelper<typeof permissionTableFeatures, PermissionRow>()

function getDescriptionWarning(description: string | undefined, activeCount: number, totalCells: number) {
  const claimsFullAccess = Boolean(description && /full\s*access|all\s*permissions|toàn\s*quyền|\*:\*/i.test(description))
  return totalCells > 0 && activeCount < totalCells && claimsFullAccess
    ? "Role description overstates current grants."
    : null
}

export function MatrixTable() {
  const {
    resources, actions, roles, selectedRoleId, rolePermissions, dirtyRoleIds,
    togglePermission, grantAllRolePermissions, revokeAllRolePermissions,
    saveRolePermissions, isSaving, saveMessage, saveError,
  } = usePermissionsStore()
  const [resourceFilter, setResourceFilter] = useState("")
  const currentRole = roles.find((role) => role.id === selectedRoleId)
  const activePerms = rolePermissions[selectedRoleId] || new Set<string>()
  const isDirty = dirtyRoleIds.has(selectedRoleId)
  const rows = useMemo(() => {
    const query = resourceFilter.trim().toLowerCase()
    return resources.filter((resource) => !query || resource.toLowerCase().includes(query)).map((resource) => ({ resource }))
  }, [resources, resourceFilter])
  const totalCells = resources.length * actions.length
  const activeCount = resources.reduce((total, resource) => total + actions.filter((action) => activePerms.has(`${resource}:${action}`) || activePerms.has("*:*" )).length, 0)
  const descriptionWarning = getDescriptionWarning(currentRole?.description, activeCount, totalCells)
  const columns = useMemo(() => {
    const permissionGroups = actions.reduce<Record<string, string[]>>((groups, action) => {
      const group = action.split(":")[0] || "Other"
      ;(groups[group] ??= []).push(action)
      return groups
    }, {})
    const permissionColumns = Object.entries(permissionGroups).map(([groupName, groupActions]) =>
      permissionColumn.group({
        id: `permissions-${groupName}`,
        header: groupName,
        columns: groupActions.map((action) => permissionColumn.display({
          id: action,
          header: action,
          cell: ({ row }) => {
            const permission = `${row.original.resource}:${action}`
            const checked = activePerms.has(permission) || activePerms.has("*:*" )
            return <PermissionCheckbox checked={checked} label={`${currentRole?.name || selectedRoleId}: ${permission}`} disabled={isSaving} onCheckedChange={() => togglePermission(selectedRoleId, permission)} />
          },
        })),
      }),
    )
    return permissionColumn.columns([
      permissionColumn.accessor("resource", {
        header: "Resource",
        cell: ({ row }) => {
          const resource = row.original.resource
          const count = actions.filter((action) => activePerms.has(`${resource}:${action}`) || activePerms.has("*:*" )).length
          return <div className="flex min-w-[230px] items-center justify-between gap-3"><span className="font-mono text-[13px] font-semibold text-foreground">{resource}</span><span className="whitespace-nowrap font-mono text-[13px] text-secondary-foreground tabular-nums">{count}/{actions.length}</span></div>
        },
      }),
      ...permissionColumns,
    ])
  }, [actions, activePerms, currentRole?.name, isSaving, selectedRoleId, togglePermission])
  const table = useTable({ features: permissionTableFeatures, columns, data: rows, getRowId: (row) => row.resource })

  return (
    <section aria-labelledby="matrix-role-heading" className="min-w-0">
      <div className="flex flex-col justify-between gap-3 pb-4 sm:flex-row sm:items-start">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 id="matrix-role-heading" className="text-lg font-semibold capitalize text-foreground">{currentRole?.name || selectedRoleId}</h2>
            <span className="font-mono text-[13px] text-secondary-foreground tabular-nums">{activeCount}/{totalCells} granted</span>
            {isDirty && <ConsoleStatus tone="warning">Unsaved changes</ConsoleStatus>}
            {!isDirty && saveMessage && <ConsoleStatus tone="success">{saveMessage}</ConsoleStatus>}
            {saveError && <ConsoleStatus tone="danger">{saveError}</ConsoleStatus>}
          </div>
          {descriptionWarning && <p className="text-[13px] font-medium text-warning">{descriptionWarning}</p>}
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => grantAllRolePermissions(selectedRoleId)} disabled={isSaving} className="h-9 gap-1.5 text-[13px]">Select all</Button>
          <Button variant="outline" size="sm" onClick={() => revokeAllRolePermissions(selectedRoleId)} disabled={isSaving} className="h-9 gap-1.5 text-[13px]">Clear all</Button>
          <Button size="sm" onClick={() => saveRolePermissions(selectedRoleId)} disabled={isSaving || !isDirty} className="h-9 gap-1.5 text-[13px]"><Save className="size-3.5" aria-hidden="true" />{isSaving ? "Saving..." : "Save changes"}</Button>
        </div>
      </div>
      <label className="relative mb-3 block max-w-sm">
        <span className="sr-only">Filter permission resources</span>
        <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-secondary-foreground" aria-hidden="true" />
        <Input type="search" value={resourceFilter} onChange={(event) => setResourceFilter(event.target.value)} placeholder="Filter resources..." className="h-9 w-full rounded-md border border-input bg-background pr-3 pl-9 text-[13px] text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring" />
      </label>
      <DataTable
        table={table}
        label="Role permission matrix"
        stickyHeader
        tableClassName="min-w-[760px] permission-matrix-table"
        getHeaderProps={(header) => header.column.id === "resource" ? { className: "sticky left-0 z-30 min-w-[240px]" } : { className: "text-center" }}
        getCellProps={(cell) => cell.column.id === "resource" ? { className: "sticky left-0 z-[1] bg-card" } : { className: "p-0 text-center" }}
        emptyState={<p className="px-4 py-10 text-center text-sm text-secondary-foreground">No resources match this filter.</p>}
      />
    </section>
  )
}

"use client"

import { IconRotate as RotateCcw, IconDeviceFloppy as Save } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button"
import { ConsoleStatus } from "@/components/console/status/status"
import { PermissionMatrix } from "@/features/permissions/ui/permission-matrix"
import { useSaveShortcut, useUnsavedChangesGuard } from "@/lib/keyboard-utils"
import { usePermissionsStore } from "../model/permissions-store"

export function MatrixTable() {
  const {
    resources,
    actions,
    roles,
    selectedRoleId,
    rolePermissions,
    dirtyRoleIds,
    togglePermission,
    grantAllRolePermissions,
    revokeAllRolePermissions,
    discardRolePermissions,
    saveRolePermissions,
    isSaving,
    saveError,
  } = usePermissionsStore()

  const currentRole = roles.find((role) => role.id === selectedRoleId)
  const activePerms = rolePermissions[selectedRoleId] || new Set<string>()
  const isDirty = dirtyRoleIds.has(selectedRoleId)

  useUnsavedChangesGuard(dirtyRoleIds.size > 0)
  useSaveShortcut({
    enabled: isDirty && !isSaving,
    onSave: () => {
      void saveRolePermissions(selectedRoleId)
    },
  })

  const totalCells = resources.length * actions.length
  const activeCount = resources.reduce(
    (sum, r) =>
      sum +
      actions.filter((a) => activePerms.has(`${r}:${a}`) || activePerms.has("*:*")).length,
    0
  )

  return (
    <PermissionMatrix
      resources={resources}
      actions={actions}
      roleLabel={currentRole?.name || selectedRoleId}
      disabled={isSaving}
      isGranted={(resource, action) =>
        activePerms.has(`${resource}:${action}`) || activePerms.has("*:*")
      }
      onToggle={(resource, action) =>
        togglePermission(selectedRoleId, `${resource}:${action}`)
      }
      headerLeft={
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-sm font-semibold capitalize text-foreground">
            {currentRole?.name || selectedRoleId}
          </h2>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {activeCount}/{totalCells}
          </span>
          {isDirty && <ConsoleStatus tone="warning">Unsaved changes</ConsoleStatus>}
          {saveError && <ConsoleStatus tone="danger">{saveError}</ConsoleStatus>}
        </div>
      }
      headerRight={
        <>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => grantAllRolePermissions(selectedRoleId)}
            disabled={isSaving}
            className="h-8 cursor-pointer text-xs"
          >
            Select all
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => revokeAllRolePermissions(selectedRoleId)}
            disabled={isSaving}
            className="h-8 cursor-pointer text-xs"
          >
            Clear all
          </Button>
          {isDirty && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => discardRolePermissions(selectedRoleId)}
                disabled={isSaving}
                className="h-8 cursor-pointer gap-1 text-xs"
              >
                <RotateCcw className="size-3.5" />
                <span>Discard</span>
              </Button>
              <Button
                size="sm"
                onClick={() => saveRolePermissions(selectedRoleId)}
                disabled={isSaving}
                className="h-8 cursor-pointer gap-1.5 text-xs"
              >
                <Save className="size-3.5" />
                <span>{isSaving ? "Saving…" : "Save changes"}</span>
              </Button>
            </>
          )}
        </>
      }
    />
  )
}

"use client"

import React from "react"
import { STANDARD_APP_ACTIONS } from "@/features/apps/server/repository"
import { PermissionMatrix } from "@/features/permissions/ui/permission-matrix"
import { formatResourceName } from "./resource-display-utils"

interface PermissionsMatrixGridProps {
  appId: string
  resources: string[]
  rolePerms: Set<string>
  onTogglePerm: (resource: string, action: string) => void
  onGrantAllForResource?: (resource: string) => void
  onRevokeAllForResource?: (resource: string) => void
  onGrantReadOnlyForResource?: (resource: string) => void
  onToggleColumnAction: (action: string) => void
}

export function PermissionsMatrixGrid({
  appId,
  resources,
  rolePerms,
  onTogglePerm,
  onToggleColumnAction,
}: PermissionsMatrixGridProps) {
  return (
    <PermissionMatrix
      resources={resources}
      actions={STANDARD_APP_ACTIONS}
      roleLabel={appId}
      formatResource={formatResourceName}
      isGranted={(resource, action) =>
        rolePerms.has(`${resource}:${action}`) ||
        rolePerms.has("*:*")
      }
      onToggle={onTogglePerm}
      onToggleColumn={onToggleColumnAction}
    />
  )
}

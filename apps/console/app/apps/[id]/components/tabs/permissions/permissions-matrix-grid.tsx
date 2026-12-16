"use client"

import React from "react"
import { STANDARD_APP_ACTIONS } from "@/lib/apps-repository"
import { PermissionMatrix } from "@/components/shared/permission-matrix"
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
        rolePerms.has(`${appId}:${resource}:${action}`) ||
        rolePerms.has(`${appId}:*:*`)
      }
      onToggle={onTogglePerm}
      onToggleColumn={onToggleColumnAction}
    />
  )
}

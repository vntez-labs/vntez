"use client"

import React, { useEffect } from "react"
import { AuthGuard } from "@workspace/auth/guard"
import { ConsoleShell } from "@/components/console/shell/shell"
import { ConsolePageHeader } from "@/components/console/page-header/page-header"
import { usePermissionsStore } from "../../features/permissions/model/permissions-store"
import { TableSkeleton } from "@workspace/ui/components/skeleton"
import { RoleSelector } from "../../features/permissions/ui/role-selector"
import { MatrixTable } from "../../features/permissions/ui/matrix-table"
import { CreateRoleModal } from "../../features/permissions/ui/create-role-modal"

export default function PermissionsPage() {
  return (
    <AuthGuard>
      <ConsoleShell>
        <PermissionsContent />
      </ConsoleShell>
    </AuthGuard>
  )
}

function PermissionsContent() {
  const { fetchMatrix, isLoading } = usePermissionsStore()

  useEffect(() => {
    fetchMatrix()
  }, [fetchMatrix])

  return (
    <div className="w-full min-w-0 space-y-5">
      <ConsolePageHeader
        title="Permissions"
      />

      {isLoading ? (
        <div className="console-panel p-4">
          <TableSkeleton rows={6} columns={6} />
        </div>
      ) : (
        <>
          <RoleSelector />
          <MatrixTable />
          <CreateRoleModal />
        </>
      )}
    </div>
  )
}

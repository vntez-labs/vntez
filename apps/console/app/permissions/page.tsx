"use client"

import React, { useEffect } from "react"
import { AuthGuard } from "@workspace/auth/guard"
import { ConsoleShell } from "@/components/console-shell"
import { ConsolePageHeader } from "@/components/console-page-header"
import { usePermissionsStore } from "./permissions-store"
import { TableSkeleton } from "@workspace/ui/components/skeleton"
import { RoleSelector } from "./components/role-selector"
import { MatrixTable } from "./components/matrix-table"
import { CreateRoleModal } from "./components/create-role-modal"
import { CreateResourceModal } from "./components/create-resource-modal"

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
          <CreateResourceModal />
        </>
      )}
    </div>
  )
}

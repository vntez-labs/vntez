"use client"

import { ConsolePageHeader } from "@/components/console-page-header"

import React, { useEffect } from "react"
import { ShieldCheck } from "lucide-react"
import { AuthGuard } from "@workspace/auth/guard"
import { ConsoleShell } from "@/components/console-shell"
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
    <div className="w-full max-w-7xl min-w-0 space-y-5">
      {/* Header */}
      <ConsolePageHeader
        title="Permissions"
        description="Manage roles and system access permissions."
      />

      {isLoading ? (
        <TableSkeleton rows={6} columns={6} />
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

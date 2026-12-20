"use client"

import React, { useEffect } from "react"
import { useParams } from "next/navigation"
import { IconAlertCircle as AlertCircle } from "@workspace/ui/icons"
import { AuthGuard } from "@workspace/auth/guard"
import { ConsoleShell } from "@/components/console/shell/shell"
import { useSaveShortcut, useUnsavedChangesGuard } from "@/lib/keyboard-utils"
import { useAppWorkspaceStore } from "../../../features/apps/workspace/model/app-workspace-store"
import { WorkspaceHeader } from "../../../features/apps/workspace/ui/workspace-tabs-nav"
import { GeneralTab } from "../../../features/apps/workspace/ui/tabs/general-tab"
import { OAuthTab } from "../../../features/apps/workspace/ui/tabs/oauth-tab"
import { PermissionsTab } from "../../../features/apps/workspace/ui/tabs/permissions-tab"
import { DocsTab } from "../../../features/apps/workspace/ui/tabs/docs-tab"
import { LegalTab } from "../../../features/apps/workspace/ui/tabs/legal-tab"
import { RemoteConfigTab } from "../../../features/apps/workspace/ui/tabs/remote-config-tab"

export default function AppWorkspacePage() {
  const params = useParams()
  const rawId = Array.isArray(params?.id) ? params.id[0] : params?.id
  const id: string = typeof rawId === "string" ? rawId : ""

  return (
    <AuthGuard>
      <ConsoleShell>
        <AppWorkspaceContent id={id} />
      </ConsoleShell>
    </AuthGuard>
  )
}

function AppWorkspaceContent({ id }: { id: string }) {
  const {
    app,
    isLoading,
    isSaving,
    isDirty,
    errorMessage,
    activeTab,
    fetchApp,
    saveChanges,
  } = useAppWorkspaceStore()

  useEffect(() => {
    if (id) fetchApp(id)
  }, [id, fetchApp])

  useUnsavedChangesGuard(isDirty)
  useSaveShortcut({
    enabled: isDirty && !isSaving,
    onSave: () => {
      void saveChanges()
    },
  })

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center text-xs text-muted-foreground">
        <span className="animate-pulse font-mono">Loading workspace…</span>
      </div>
    )
  }

  if (errorMessage && !app) {
    return (
      <div className="space-y-2 py-12 text-center">
        <AlertCircle className="mx-auto size-7 text-destructive" />
        <h3 className="text-sm font-semibold text-foreground">
          Application not found
        </h3>
        <p className="text-xs text-muted-foreground">{errorMessage}</p>
      </div>
    )
  }

  return (
    <div className="w-full max-w-full min-w-0 space-y-3">
      <WorkspaceHeader />
      <div className="min-w-0">
        {activeTab === "general" && <GeneralTab />}
        {activeTab === "oauth" && <OAuthTab />}
        {activeTab === "permissions" && <PermissionsTab />}
        {activeTab === "docs" && <DocsTab />}
        {activeTab === "legal" && <LegalTab />}
        {activeTab === "remote-config" && <RemoteConfigTab />}
      </div>
    </div>
  )
}

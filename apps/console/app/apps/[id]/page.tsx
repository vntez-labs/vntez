"use client"

import React, { useEffect } from "react"
import { useParams } from "next/navigation"
import { AuthGuard } from "@workspace/auth/guard"
import { ConsoleShell } from "@/components/console-shell"
import { Check, AlertCircle } from "lucide-react"
import { useAppWorkspaceStore } from "./app-workspace-store"
import { WorkspaceHeader, WorkspaceTabsNav } from "./components/workspace-tabs-nav"
import { GeneralTab } from "./components/tabs/general-tab"
import { OAuthTab } from "./components/tabs/oauth-tab"
import { PermissionsTab } from "./components/tabs/permissions-tab"
import { DocsTab } from "./components/tabs/docs-tab"
import { LegalTab } from "./components/tabs/legal-tab"
import { RemoteConfigTab } from "./components/tabs/remote-config-tab"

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
    isDirty,
    errorMessage,
    successMessage,
    activeTab,
    fetchApp,
  } = useAppWorkspaceStore()

  useEffect(() => {
    if (id) {
      fetchApp(id)
    }
  }, [id, fetchApp])

  useEffect(() => {
    if (!isDirty) return
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
    }
    window.addEventListener("beforeunload", handleBeforeUnload)
    return () => window.removeEventListener("beforeunload", handleBeforeUnload)
  }, [isDirty])

  if (isLoading) {
    return (
      <div className="flex h-72 items-center justify-center rounded-xl border border-border bg-card">
        <span className="animate-pulse font-mono text-xs text-muted-foreground">
          Loading application workspace [{id}]...
        </span>
      </div>
    )
  }

  if (errorMessage && !app) {
    return (
      <div className="space-y-3 rounded-xl border border-rose-200 bg-card p-8 text-center dark:border-rose-950/40">
        <AlertCircle className="mx-auto h-8 w-8 text-rose-500" />
        <h3 className="text-sm font-semibold text-foreground">
          Application not found
        </h3>
        <p className="text-xs text-muted-foreground">{errorMessage}</p>
      </div>
    )
  }

  return (
    <div className="w-full max-w-full min-w-0 space-y-6">
      <WorkspaceHeader />

      {successMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          <Check className="h-4 w-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <WorkspaceTabsNav />

        <div className="min-w-0 flex-1">
          {activeTab === "general" && <GeneralTab />}
          {activeTab === "oauth" && <OAuthTab />}
          {activeTab === "permissions" && <PermissionsTab />}
          {activeTab === "docs" && <DocsTab />}
          {activeTab === "legal" && <LegalTab />}
          {activeTab === "remote-config" && <RemoteConfigTab />}
        </div>
      </div>
    </div>
  )
}

"use client"


import { Input } from "@workspace/ui/components/input"
import React, { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { AuthGuard } from "@workspace/auth/guard"
import { ConsoleShell } from "@/components/console/shell/shell"
import { ConsolePageHeader } from "@/components/console/page-header/page-header"
import { IconLayoutGrid as LayoutGrid, IconPlus as Plus, IconSearch as Search, IconTable as Table2 } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button"
import { CustomSelect } from "@workspace/ui/components/custom-select"
import { TableSkeleton } from "@workspace/ui/components/skeleton"
import { api } from "@workspace/ui/lib/api-client"
import { toast } from "@workspace/ui/components/toaster"
import type { AppItem } from "@workspace/ui/lib/content-types"
import { queryKeys } from "@/lib/query-keys"
import { AppCard } from "../../features/apps/ui/list/app-card"
import { AppsTable, getOAuthState } from "../../features/apps/ui/list/apps-table"
import { AppRequestsPanel } from "../../features/apps/ui/list/app-requests-panel"

type StatusFilter = "all" | "active" | "inactive"
type OAuthFilter = "all" | "configured" | "unconfigured"
const STATUS_OPTIONS = [
  { value: "all", label: "Status: All" },
  { value: "active", label: "Status: Active" },
  { value: "inactive", label: "Status: Inactive" },
]
const OAUTH_OPTIONS = [
  { value: "all", label: "OAuth: All" },
  { value: "configured", label: "OAuth: Configured" },
  { value: "unconfigured", label: "OAuth: Not configured" },
]

export default function AppsPage() {
  return (
    <AuthGuard>
      <ConsoleShell>
        <AppsManagementContent />
      </ConsoleShell>
    </AuthGuard>
  )
}

function AppsManagementContent() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const appsQuery = useQuery({
    queryKey: queryKeys.apps.list,
    queryFn: async ({ signal }) => {
      const response = await api.get<{ success: boolean; apps: AppItem[] }>("/api/apps", { signal })
      if (!response.success || !Array.isArray(response.apps)) throw new Error("Applications response was invalid")
      return response.apps
    },
  })
  const apps = appsQuery.data ?? []
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [oauthFilter, setOAuthFilter] = useState<OAuthFilter>("all")
  const [viewMode, setViewMode] = useState<"table" | "grid">("table")
  const [pendingDelete, setPendingDelete] = useState<AppItem | null>(null)
  const deleteApplication = useMutation({
    mutationFn: (app: AppItem) => api.delete(`/api/apps/${encodeURIComponent(app.id)}`),
    onSuccess: async (_result, app) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.apps.list })
      toast.success(`Deleted application "${app.name}"`)
      setPendingDelete(null)
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Failed to delete application"),
  })

  const filteredApps = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    const list = apps.filter((app) => {
      if (statusFilter === "active" && app.status !== "active") return false
      if (statusFilter === "inactive" && app.status === "active") return false
      const oauth = getOAuthState(app)
      if (oauthFilter === "configured" && !oauth.configured) return false
      if (oauthFilter === "unconfigured" && oauth.configured) return false
      if (!q) return true
      return (
        app.name.toLowerCase().includes(q) ||
        app.id.toLowerCase().includes(q) ||
        (app.url && app.url.toLowerCase().includes(q)) ||
        (app.description && app.description.toLowerCase().includes(q))
      )
    })

    return list
  }, [apps, oauthFilter, searchTerm, statusFilter])

  const handleConfirmDelete = () => {
    if (!pendingDelete) return
    deleteApplication.mutate(pendingDelete)
  }

  return (
    <div className="w-full min-w-0 space-y-5">
      <ConsolePageHeader
        title="Applications"
        badge={
          <span className="font-mono text-[13px] text-secondary-foreground">{apps.length} applications</span>
        }
        actions={
          <Button
            size="sm"
            onClick={() => router.push("/apps/editor")}
            className="h-8 cursor-pointer gap-1.5"
          >
            <Plus className="size-3.5" />
            <span>New application</span>
          </Button>
        }
      />

      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            aria-label="Search applications"
            placeholder="Search by name, identifier, or URL..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-9 w-full rounded-lg border border-input bg-background pr-3 pl-8.5 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CustomSelect
            ariaLabel="Filter by status"
            value={statusFilter}
            onChange={(value) => setStatusFilter(value as StatusFilter)}
            options={STATUS_OPTIONS}
            variant="outline"
            size="sm"
            width="auto"
            className="w-36"
          />

          <CustomSelect
            ariaLabel="Filter by OAuth state"
            value={oauthFilter}
            onChange={(value) => setOAuthFilter(value as OAuthFilter)}
            options={OAUTH_OPTIONS}
            variant="outline"
            size="sm"
            width="auto"
            className="w-44"
          />

          <div
            role="group"
            aria-label="View mode"
            className="flex items-center rounded-lg border border-border bg-secondary p-0.5"
          >
            <button
              type="button"
              aria-label="Table view"
              aria-pressed={viewMode === "table"}
              onClick={() => setViewMode("table")}
              className={`flex size-7 cursor-pointer items-center justify-center rounded-md ${
                viewMode === "table"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Table2 className="size-3.5" />
            </button>
            <button
              type="button"
              aria-label="Grid view"
              aria-pressed={viewMode === "grid"}
              onClick={() => setViewMode("grid")}
              className={`flex size-7 cursor-pointer items-center justify-center rounded-md ${
                viewMode === "grid"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <LayoutGrid className="size-3.5" />
            </button>
          </div>
        </div>
      </div>

      <AppRequestsPanel />

      {appsQuery.isLoading ? (
        <div className="console-panel p-4">
          <TableSkeleton rows={6} columns={5} />
        </div>
      ) : appsQuery.isError ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 py-8 text-sm text-destructive">
          <span>Applications could not be loaded: {appsQuery.error.message}</span>
          <Button type="button" variant="outline" size="sm" onClick={() => appsQuery.refetch()}>Retry</Button>
        </div>
      ) : filteredApps.length === 0 ? (
        <div className="console-panel p-12 text-center">
          <p className="text-sm font-medium text-foreground">
            {searchTerm || statusFilter !== "all" || oauthFilter !== "all"
              ? "No matching applications"
              : "No applications registered"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {searchTerm || statusFilter !== "all" || oauthFilter !== "all"
              ? "Adjust your search or filter criteria."
              : "Register an application to configure OAuth 2.0 and permissions."}
          </p>
        </div>
      ) : viewMode === "table" ? (
        <AppsTable apps={filteredApps} onRequestDelete={setPendingDelete} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredApps.map((app) => (
            <AppCard
              key={app.id}
              app={app}
              onRequestDelete={setPendingDelete}
            />
          ))}
        </div>
      )}

      {pendingDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-app-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-border bg-popover p-6 text-popover-foreground shadow-xl">
            <h2
              id="delete-app-title"
              className="text-base font-semibold text-foreground"
            >
              Delete application
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Delete{" "}
              <span className="font-semibold text-foreground">
                {pendingDelete.name}
              </span>{" "}
              (<span className="font-mono">{pendingDelete.id}</span>)? This
              action cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={deleteApplication.isPending}
                onClick={() => setPendingDelete(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={deleteApplication.isPending}
                onClick={handleConfirmDelete}
              >
                {deleteApplication.isPending ? "Deleting..." : "Delete"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

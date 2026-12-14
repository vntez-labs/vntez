"use client"

import React, { useEffect, useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { AuthGuard } from "@workspace/auth/guard"
import { ConsoleShell } from "@/components/console-shell"
import { Search, Layers, Plus, LayoutGrid, List } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { CardSkeleton } from "@workspace/ui/components/skeleton"
import { api } from "@workspace/ui/lib/api-client"
import { toast } from "@workspace/ui/components/toaster"
import type { AppItem } from "@workspace/ui/lib/content-types"
import { AppCard } from "./components/app-card"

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
  const [apps, setApps] = useState<AppItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [pendingDelete, setPendingDelete] = useState<AppItem | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const fetchApps = async () => {
    setIsLoading(true)
    try {
      const data = await api.get<{ success: boolean; apps: AppItem[] }>(
        "/api/apps"
      )
      if (data.success && Array.isArray(data.apps)) {
        setApps(data.apps)
      }
    } catch (err) {
      console.error("Failed to load apps:", err)
      toast.error("Failed to load applications")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchApps()
  }, [])

  const filteredApps = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    if (!q) return apps
    return apps.filter((app) => {
      return (
        app.name.toLowerCase().includes(q) ||
        app.description.toLowerCase().includes(q) ||
        app.id.toLowerCase().includes(q) ||
        (app.url && app.url.toLowerCase().includes(q))
      )
    })
  }, [apps, searchTerm])

  const handleCreate = () => {
    router.push("/apps/editor")
  }

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return
    setIsDeleting(true)
    try {
      await api.delete(`/api/apps?id=${encodeURIComponent(pendingDelete.id)}`)
      setApps((prev) => prev.filter((a) => a.id !== pendingDelete.id))
      toast.success(`Deleted application "${pendingDelete.name}"`)
      setPendingDelete(null)
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to delete application"
      toast.error(msg)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="w-full max-w-full min-w-0 space-y-6">
      <div className="flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Layers className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-xl font-bold text-foreground">
              Applications
            </h1>
            <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-xs font-medium text-muted-foreground">
              {apps.length}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              aria-label="Search applications"
              placeholder="Search by name, ID, or URL..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-9 w-full rounded-xl border border-input bg-card pr-3 pl-8 text-xs text-foreground shadow-2xs transition-all duration-200 outline-none placeholder:text-muted-foreground/60 focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div
            role="group"
            aria-label="View mode"
            className="flex items-center rounded-xl border border-border bg-card p-0.5"
          >
            <button
              type="button"
              aria-label="Grid view"
              aria-pressed={viewMode === "grid"}
              onClick={() => setViewMode("grid")}
              className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition-colors duration-200 ${
                viewMode === "grid"
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="List view"
              aria-pressed={viewMode === "list"}
              onClick={() => setViewMode("list")}
              className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition-colors duration-200 ${
                viewMode === "list"
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>

          <Button
            size="sm"
            onClick={handleCreate}
            className="h-9 shrink-0 cursor-pointer gap-1.5 rounded-xl bg-primary text-xs font-semibold text-white shadow-xs hover:bg-primary-hover"
          >
            <Plus className="h-4 w-4" />
            <span>New Application</span>
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <CardSkeleton key={idx} />
          ))}
        </div>
      ) : filteredApps.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-border bg-card p-12 text-center">
          <Layers className="h-8 w-8 text-muted-foreground/40" />
          <p className="text-sm font-medium text-foreground">
            {searchTerm
              ? "No matching applications found"
              : "No applications registered yet"}
          </p>
          <p className="text-xs text-muted-foreground">
            {searchTerm
              ? "Try adjusting your search query."
              : 'Click "New Application" to register your first application.'}
          </p>
        </div>
      ) : viewMode === "list" ? (
        <div className="space-y-2">
          {filteredApps.map((app) => (
            <AppCard
              key={app.id}
              app={app}
              viewMode="list"
              onRequestDelete={setPendingDelete}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredApps.map((app) => (
            <AppCard
              key={app.id}
              app={app}
              viewMode="grid"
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
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
            <h2
              id="delete-app-title"
              className="text-base font-semibold text-foreground"
            >
              Delete application
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Are you sure you want to delete{" "}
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
                disabled={isDeleting}
                onClick={() => setPendingDelete(null)}
                className="cursor-pointer rounded-xl text-xs"
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="cursor-pointer rounded-xl bg-rose-600 text-xs font-semibold text-white hover:bg-rose-700"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

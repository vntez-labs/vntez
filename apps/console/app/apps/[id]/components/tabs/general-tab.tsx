"use client"


import { Input } from "@workspace/ui/components/input"
import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { Trash2, AlertTriangle } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { AutoResizeTextarea } from "@workspace/ui/components/auto-resize-textarea"
import {
  CustomSelect,
  type CustomSelectOption,
} from "@workspace/ui/components/custom-select"
import { api } from "@workspace/ui/lib/api-client"
import { toast } from "@workspace/ui/components/toaster"
import { useAppWorkspaceStore } from "../../app-workspace-store"

const STATUS_OPTIONS: CustomSelectOption[] = [
  {
    value: "active",
    label: "Active",
    icon: <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />,
  },
  {
    value: "draft",
    label: "Draft",
    icon: <span className="h-2 w-2 shrink-0 rounded-full bg-zinc-400" />,
  },
]

export function GeneralTab() {
  const router = useRouter()
  const { app, updateApp: updateAppField } = useAppWorkspaceStore()
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  if (!app) return null

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await api.delete(`/api/apps?id=${encodeURIComponent(app.id)}`)
      toast.success(`Deleted application "${app.name}"`)
      router.push("/apps")
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to delete application"
      toast.error(msg)
      setIsDeleting(false)
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      {/* Identity & Description */}
      <section className="rounded-xl border border-border bg-card p-6 space-y-5">
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Application Identity
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Basic metadata used across the VNTEZ ecosystem and developer portal.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-foreground">
              Display Name
            </label>
            <Input
              type="text"
              value={app.name}
              onChange={(e) => updateAppField({ name: e.target.value })}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs text-foreground transition-colors outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-foreground">
              Application ID (Slug)
            </label>
            <Input
              type="text"
              disabled
              value={app.id}
              className="w-full cursor-not-allowed rounded-lg border border-input bg-muted/50 px-3 py-2 font-mono text-xs text-muted-foreground"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="block text-xs font-medium text-foreground">
              Category
            </label>
            <Input
              type="text"
              value={app.category || ""}
              onChange={(e) => updateAppField({ category: e.target.value })}
              placeholder="e.g. Developer Tools, Productivity, Infrastructure"
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs text-foreground transition-colors outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="block text-xs font-medium text-foreground">
              Description
            </label>
            <div className="rounded-lg border border-input bg-background p-2.5 transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
              <AutoResizeTextarea
                minRows={3}
                value={app.description}
                onChange={(e) => updateAppField({ description: e.target.value })}
                placeholder="Describe what this application does..."
                className="bg-transparent text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/50"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Branding & Homepage */}
      <section className="rounded-xl border border-border bg-card p-6 space-y-5">
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Branding &amp; Deployment
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Visual accent, homepage URL, and registry visibility.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-foreground">
              Homepage URL
            </label>
            <Input
              type="url"
              value={app.url || ""}
              onChange={(e) => updateAppField({ url: e.target.value })}
              placeholder="https://example.vntez.net"
              className="w-full rounded-lg border border-input bg-background px-3 py-2 font-mono text-xs text-foreground transition-colors outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-foreground">
              Registry Status
            </label>
            <CustomSelect
              value={app.status || "active"}
              onChange={(val) =>
                updateAppField({ status: val as "active" | "draft" })
              }
              options={STATUS_OPTIONS}
              variant="outline"
              className="w-full"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-foreground">
              Brand Accent Color
            </label>
            <div className="flex items-center gap-2">
              <Input
                type="color"
                value={app.color || "#E5484D"}
                onChange={(e) => updateAppField({ color: e.target.value })}
                className="h-9 w-11 cursor-pointer rounded-lg border border-input bg-background p-1"
              />
              <Input
                type="text"
                value={app.color || "#E5484D"}
                onChange={(e) => updateAppField({ color: e.target.value })}
                className="flex-1 rounded-lg border border-input bg-background px-3 py-2 font-mono text-xs text-foreground transition-colors outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-foreground">
              Logo URL
            </label>
            <Input
              type="url"
              value={app.avatarUrl || ""}
              onChange={(e) => updateAppField({ avatarUrl: e.target.value })}
              placeholder="https://..."
              className="w-full rounded-lg border border-input bg-background px-3 py-2 font-mono text-xs text-foreground transition-colors outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </div>
        </div>
      </section>

      {/* Danger Zone */}
      <section className="rounded-xl border border-rose-500/30 bg-card p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-semibold text-rose-600 dark:text-rose-400">
              <AlertTriangle className="h-4 w-4" />
              <span>Danger Zone</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Permanently delete this application and its workspace
              configuration. This action cannot be undone.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setConfirmDeleteOpen(true)}
            className="shrink-0 cursor-pointer gap-1.5 rounded-lg border-rose-500/40 text-xs font-medium text-rose-600 hover:bg-rose-500/10 hover:text-rose-700 dark:text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete Application</span>
          </Button>
        </div>
      </section>

      {confirmDeleteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-app"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
            <h3
              id="confirm-delete-app"
              className="text-base font-semibold text-foreground"
            >
              Delete application
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">{app.name}</span>{" "}
              (<span className="font-mono">{app.id}</span>)? This action cannot
              be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isDeleting}
                onClick={() => setConfirmDeleteOpen(false)}
                className="cursor-pointer rounded-lg text-xs"
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={isDeleting}
                onClick={handleDelete}
                className="cursor-pointer rounded-lg bg-rose-600 text-xs font-semibold text-white hover:bg-rose-700"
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

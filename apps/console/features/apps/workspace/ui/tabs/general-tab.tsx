"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { IconTrash as Trash2 } from "@workspace/ui/icons"
import { Input } from "@workspace/ui/components/input"
import { Button } from "@workspace/ui/components/button"
import { AutoResizeTextarea } from "@workspace/ui/components/auto-resize-textarea"
import {
  CustomSelect,
  type CustomSelectOption,
} from "@workspace/ui/components/custom-select"
import { api } from "@workspace/ui/lib/api-client"
import { toast } from "@workspace/ui/components/toaster"
import { useAppWorkspaceStore } from "../../model/app-workspace-store"
import { DatabaseMetadata } from "./database-metadata"

const STATUS_OPTIONS: CustomSelectOption[] = [
  {
    value: "active",
    label: "Active",
    icon: <span className="size-2 shrink-0 rounded-full bg-emerald-500" />,
  },
  {
    value: "draft",
    label: "Draft",
    icon: <span className="size-2 shrink-0 rounded-full bg-zinc-400" />,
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
      await api.delete(`/api/apps/${encodeURIComponent(app.id)}`)
      toast.success(`Deleted application "${app.name}"`)
      router.push("/apps")
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete application"
      )
      setIsDeleting(false)
    }
  }

  return (
    <div className="max-w-5xl divide-y divide-border border-t border-border">
      {/* Identity */}
      <section className="grid grid-cols-1 gap-6 py-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="text-sm font-semibold text-foreground">
            Application Identity
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Metadata shown across the VNTEZ ecosystem and developer portal.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-foreground">
              Display Name
            </label>
            <Input
              type="text"
              value={app.name}
              onChange={(e) => updateAppField({ name: e.target.value })}
              className="h-9 text-xs"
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
              className="h-9 cursor-not-allowed bg-secondary font-mono text-xs text-muted-foreground"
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
              className="h-9 text-xs"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="block text-xs font-medium text-foreground">
              Description
            </label>
            <AutoResizeTextarea
              minRows={2}
              value={app.description}
              onChange={(e) => updateAppField({ description: e.target.value })}
              placeholder="Describe what this application does..."
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs leading-relaxed text-foreground outline-none focus:border-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-foreground">Contact Email</label>
            <Input
              type="email"
              value={app.contactEmail || ""}
              onChange={(e) => updateAppField({ contactEmail: e.target.value })}
              placeholder="team@example.com"
              className="h-9 text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-foreground">Release Date</label>
            <Input
              type="text"
              value={app.releaseDate || ""}
              onChange={(e) => updateAppField({ releaseDate: e.target.value })}
              placeholder="2026-12"
              className="h-9 font-mono text-xs"
            />
          </div>
        </div>
      </section>

      {/* Branding & Deployment */}
      <section className="grid grid-cols-1 gap-6 py-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="text-sm font-semibold text-foreground">
            Branding &amp; Deployment
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Homepage URL, registry status, accent color, and logo.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-foreground">
              Homepage URL
            </label>
            <Input
              type="url"
              value={app.url || ""}
              onChange={(e) => updateAppField({ url: e.target.value })}
              placeholder="https://example.vntez.net"
              className="h-9 font-mono text-xs"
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
                className="h-9 w-11 cursor-pointer p-1"
              />
              <Input
                type="text"
                value={app.color || "#E5484D"}
                onChange={(e) => updateAppField({ color: e.target.value })}
                className="h-9 flex-1 font-mono text-xs"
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
              className="h-9 font-mono text-xs"
            />
          </div>
        </div>
      </section>

      <DatabaseMetadata ownerId={app.ownerId} createdAt={app.createdAt} updatedAt={app.updatedAt} />

      {/* Danger Zone */}
      <section className="grid grid-cols-1 items-center gap-4 py-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="text-sm font-semibold text-destructive">
            Delete Application
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Permanently remove this application and its configuration.
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 lg:col-span-8">
          <p className="text-xs text-muted-foreground">
            This action cannot be undone.
          </p>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => setConfirmDeleteOpen(true)}
            className="shrink-0 cursor-pointer gap-1.5 text-xs"
          >
            <Trash2 className="size-3.5" />
            <span>Delete Application</span>
          </Button>
        </div>
      </section>

      {confirmDeleteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          onClick={() => !isDeleting && setConfirmDeleteOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-delete-app"
            className="w-full max-w-md rounded-xl border border-border bg-popover p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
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
                className="cursor-pointer text-xs"
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={isDeleting}
                onClick={handleDelete}
                className="cursor-pointer text-xs"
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

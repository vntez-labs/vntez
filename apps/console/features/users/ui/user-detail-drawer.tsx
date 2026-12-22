"use client"

import React, { useEffect, useState } from "react"
import { IconCheck, IconCopy, IconGlobe as IconWorld, IconTrash, IconX } from "@workspace/ui/icons"
import { formatDate } from "@workspace/ui/lib/formatters"
import { useUsersStore } from "../model/users-store"
import { JsonCodeView } from "./json-code-view"

export function UserDetailDrawer() {
  const {
    selectedUser,
    setSelectedUser,
    drawerTab,
    setDrawerTab,
    copiedId,
    handleCopy,
    setDeletingUser,
  } = useUsersStore()

  const [isVisible, setIsVisible] = useState(false)

  const handleClose = () => {
    setIsVisible(false)
    window.setTimeout(() => {
      setSelectedUser(null)
    }, 240)
  }

  useEffect(() => {
    if (!selectedUser) return
    const frame = window.requestAnimationFrame(() => setIsVisible(true))
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener("keydown", onKeyDown)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedUser?.id])

  if (!selectedUser) return null

  return (
    <div
      onClick={handleClose}
      className={`fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px] transition-opacity duration-200 ease-out ${
        isVisible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`flex h-full w-full max-w-lg flex-col overflow-hidden bg-background p-6 shadow-2xl transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isVisible ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 pb-4">
          <div className="flex min-w-0 items-center gap-3">
            {selectedUser.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={selectedUser.avatar}
                alt={selectedUser.name}
                className="size-11 shrink-0 rounded-full object-cover"
              />
            ) : (
              <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-sm font-bold text-primary">
                {selectedUser.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <h3 className="truncate text-base font-semibold text-foreground">
                {selectedUser.name}
              </h3>
              <div className="mt-0.5 flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                <span className="truncate">{selectedUser.email}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(selectedUser.email, "drawer-email")}
                  className="shrink-0 cursor-pointer p-0.5 hover:text-foreground"
                >
                  {copiedId === "drawer-email" ? (
                    <IconCheck className="size-3.5 text-emerald-600" />
                  ) : (
                    <IconCopy className="size-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close user details"
            className="cursor-pointer rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <IconX className="size-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex shrink-0 items-center justify-between gap-2 pb-4">
          <div className="flex items-center gap-1 rounded-lg bg-[#f1f5f9] p-1 dark:bg-white/[0.06]">
            <button
              type="button"
              onClick={() => setDrawerTab("overview")}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                drawerTab === "overview"
                  ? "bg-background font-semibold text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => setDrawerTab("raw")}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                drawerTab === "raw"
                  ? "bg-background font-semibold text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Raw JSON
            </button>
          </div>

          {drawerTab === "raw" && (
            <button
              type="button"
              onClick={() => handleCopy(JSON.stringify(selectedUser.rawUser, null, 2), "raw-json")}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[#f1f5f9] px-3 text-xs font-medium text-foreground transition-colors hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1]"
            >
              {copiedId === "raw-json" ? (
                <>
                  <IconCheck className="size-3.5 text-emerald-600" />
                  Copied
                </>
              ) : (
                <>
                  <IconCopy className="size-3.5" />
                  Copy JSON
                </>
              )}
            </button>
          )}
        </div>

        {drawerTab === "overview" ? (
          <div className="flex-1 space-y-5 overflow-y-auto pr-1 text-xs">
            {/* UID */}
            <div className="space-y-1.5 rounded-xl bg-[#f1f5f9] p-4 dark:bg-white/[0.04]">
              <div className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                User UID
              </div>
              <div className="flex items-center justify-between gap-2 font-mono text-xs font-medium text-foreground">
                <span className="truncate">{selectedUser.id}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(selectedUser.id, "drawer-uid")}
                  className="shrink-0 cursor-pointer p-1 text-muted-foreground hover:text-foreground"
                >
                  {copiedId === "drawer-uid" ? (
                    <IconCheck className="size-3.5 text-emerald-600" />
                  ) : (
                    <IconCopy className="size-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Metadata */}
            <div className="divide-y divide-border/70 rounded-xl bg-[#f1f5f9] px-4 dark:bg-white/[0.04]">
              <MetaRow label="Created" value={formatDate(selectedUser.createdAt, true)} />
              <MetaRow label="Updated" value={formatDate(selectedUser.updatedAt, true)} />
              <MetaRow label="Confirmed" value={formatDate(selectedUser.confirmedAt, true)} />
              <MetaRow label="Last sign-in" value={formatDate(selectedUser.lastSignInAt, true)} />
              <MetaRow label="Phone" value={selectedUser.phone || "—"} />
            </div>

            {/* Providers */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-foreground">Providers</h4>
              <div className="space-y-2">
                {selectedUser.providers.map((p) => (
                  <div
                    key={p}
                    className="flex items-center justify-between rounded-xl bg-[#f1f5f9] px-4 py-3 dark:bg-white/[0.04]"
                  >
                    <div className="flex items-center gap-2 font-medium capitalize text-foreground">
                      <IconWorld className="size-4 text-primary" />
                      <span>{p}</span>
                    </div>
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                      Enabled
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Delete */}
            {!selectedUser.isCurrentUser && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setDeletingUser(selectedUser)}
                  className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-100 text-xs font-semibold text-red-700 transition-colors hover:bg-red-200 dark:bg-red-500/20 dark:text-red-300 dark:hover:bg-red-500/30"
                >
                  <IconTrash className="size-4" />
                  Delete user
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col pt-1">
            <JsonCodeView data={selectedUser.rawUser} />
          </div>
        )}
      </div>
    </div>
  )
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-mono text-foreground">{value}</span>
    </div>
  )
}

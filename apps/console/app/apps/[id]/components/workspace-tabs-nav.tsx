"use client"

import React from "react"
import Link from "next/link"
import {
  Settings,
  KeyRound,
  ShieldCheck,
  FileCode2,
  Scale,
  SlidersHorizontal,
  Save,
  Check,
  ExternalLink,
  ArrowLeft,
  AppWindow,
} from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { useAppWorkspaceStore } from "../app-workspace-store"
import type { WorkspaceTab } from "../types"

export const WORKSPACE_SECTIONS: {
  id: WorkspaceTab
  label: string
  icon: React.ComponentType<{ className?: string }>
}[] = [
  { id: "general", label: "General", icon: Settings },
  { id: "oauth", label: "OAuth & Credentials", icon: KeyRound },
  { id: "permissions", label: "Roles & Permissions", icon: ShieldCheck },
  { id: "docs", label: "Documentation", icon: FileCode2 },
  { id: "legal", label: "Legal Documents", icon: Scale },
  { id: "remote-config", label: "Remote Config", icon: SlidersHorizontal },
]

export function WorkspaceHeader() {
  const { app, isSaving, isDirty, saveChanges } = useAppWorkspaceStore()

  if (!app) return null

  return (
    <div className="flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Link
            href="/apps"
            className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Applications</span>
          </Link>
          <span>/</span>
          <span className="truncate font-medium text-foreground">{app.name}</span>
        </div>

        <div className="flex items-center gap-3">
          {app.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={app.avatarUrl}
              alt={app.name}
              className="h-9 w-9 shrink-0 rounded-lg object-cover ring-1 ring-border"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground ring-1 ring-border">
              <AppWindow className="h-4 w-4" />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="truncate font-display text-lg font-bold text-foreground">
              {app.name}
            </h1>
            <p className="truncate font-mono text-xs text-muted-foreground">
              {app.id}
            </p>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <a
          href={`https://vntez-docs.vercel.app/docs/${app.id}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <span>View Docs</span>
          <ExternalLink className="h-3 w-3 opacity-60" />
        </a>

        <div className="flex items-center gap-2">
          {isDirty ? (
            <span className="rounded-md bg-amber-500/10 px-2 py-1 text-[11px] font-medium text-amber-700 dark:text-amber-400">
              Unsaved changes
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-1 text-[11px] font-medium text-muted-foreground">
              <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
              <span>Saved</span>
            </span>
          )}

          <Button
            size="sm"
            disabled={!isDirty || isSaving}
            onClick={() => saveChanges()}
            className="h-8 cursor-pointer gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-white shadow-xs hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{isSaving ? "Saving..." : "Save changes"}</span>
          </Button>
        </div>
      </div>
    </div>
  )
}

export function WorkspaceTabsNav() {
  const { activeTab, setActiveTab } = useAppWorkspaceStore()

  return (
    <nav
      aria-label="Application settings navigation"
      className="flex flex-row gap-1 overflow-x-auto pb-1 lg:w-52 lg:shrink-0 lg:flex-col lg:overflow-visible lg:pb-0"
    >
      {WORKSPACE_SECTIONS.map((section) => {
        const Icon = section.icon
        const isActive = activeTab === section.id

        return (
          <button
            key={section.id}
            type="button"
            onClick={() => setActiveTab(section.id)}
            aria-current={isActive ? "page" : undefined}
            className={`flex shrink-0 cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium whitespace-nowrap transition-colors duration-200 ${
              isActive
                ? "bg-primary/10 font-semibold text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{section.label}</span>
          </button>
        )
      })}
    </nav>
  )
}

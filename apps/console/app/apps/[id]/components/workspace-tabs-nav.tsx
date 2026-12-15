"use client"

import { Check, ExternalLink, Save } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { getDocsBaseUrl } from "@/lib/portal-url"
import { APP_WORKSPACE_TABS } from "../app-navigation"
import { useAppWorkspaceStore } from "../app-workspace-store"

export function WorkspaceHeader() {
  const { app, activeTab, isSaving, isDirty, saveChanges } = useAppWorkspaceStore()
  const section = APP_WORKSPACE_TABS.find((item) => item.id === activeTab)

  if (!app) return null

  return (
    <header className="flex min-h-9 flex-wrap items-center justify-end gap-3">
      <h1 className="sr-only">{section?.label ?? "General"}</h1>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <a
          href={`${getDocsBaseUrl()}/docs/${encodeURIComponent(app.id)}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium text-secondary-foreground hover:bg-accent hover:text-foreground"
        >
          <span>View Docs</span>
          <ExternalLink className="size-3.5" aria-hidden="true" />
        </a>
        {isDirty ? (
          <span className="console-status" data-tone="warning">Unsaved changes</span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[13px] text-secondary-foreground">
            <Check className="size-3.5 text-success" aria-hidden="true" />
            <span>Saved</span>
          </span>
        )}
        <Button size="sm" disabled={!isDirty || isSaving} onClick={() => saveChanges()} className="h-8 gap-1.5">
          <Save className="size-3.5" aria-hidden="true" />
          <span>{isSaving ? "Saving…" : "Save changes"}</span>
        </Button>
      </div>
    </header>
  )
}

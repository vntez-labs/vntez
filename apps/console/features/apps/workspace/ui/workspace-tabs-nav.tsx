"use client"

import { IconExternalLink as ExternalLink, IconRotate as RotateCcw, IconDeviceFloppy as Save } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button"
import { getDocsBaseUrl } from "@/lib/portal-url"
import { APP_WORKSPACE_TABS } from "../model/app-navigation"
import { useAppWorkspaceStore } from "../model/app-workspace-store"

export function WorkspaceHeader() {
  const { app, activeTab, isSaving, isDirty, saveChanges, discardChanges } =
    useAppWorkspaceStore()
  const section = APP_WORKSPACE_TABS.find((item) => item.id === activeTab)

  if (!app) return null

  return (
    <header className="flex min-h-9 flex-wrap items-center justify-between gap-3">
      <h1 className="text-base font-semibold text-foreground">
        {section?.label ?? "General"}
      </h1>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {isDirty && (
          <>
            <span className="console-status" data-tone="warning">
              Unsaved changes
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isSaving}
              onClick={discardChanges}
              className="h-8 cursor-pointer gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              <span>Discard</span>
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={isSaving}
              onClick={() => saveChanges()}
              className="h-8 cursor-pointer gap-1.5 text-xs"
            >
              <Save className="size-3.5" aria-hidden="true" />
              <span>{isSaving ? "Saving…" : "Save changes"}</span>
            </Button>
          </>
        )}
        <a
          href={`${getDocsBaseUrl()}/docs/${encodeURIComponent(app.id)}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-secondary-foreground hover:bg-accent hover:text-foreground"
        >
          <span>View Docs</span>
          <ExternalLink className="size-3.5" aria-hidden="true" />
        </a>
      </div>
    </header>
  )
}

"use client"

import {
  IconCheck as Check,
  IconCopy as Copy,
  IconExternalLink as ExternalLink,
  IconRotate as RotateCcw,
  IconDeviceFloppy as Save,
} from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button"
import { getDocsBaseUrl } from "@/lib/portal-url"
import { APP_WORKSPACE_TABS } from "../model/app-navigation"
import type { WorkspaceTab } from "../model/types"
import { useAppWorkspaceStore } from "../model/app-workspace-store"

export function WorkspaceHeader({ activeTab }: { activeTab: WorkspaceTab }) {
  const {
    app,
    isSaving,
    isDirty,
    copiedField,
    copyToClipboard,
    saveChanges,
    discardChanges,
  } = useAppWorkspaceStore()
  const section = APP_WORKSPACE_TABS.find((item) => item.id === activeTab)

  if (!app) return null

  const clientId = app.clientId || app.id
  const copied = copiedField === "headerClientId"

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 pb-3">
      <div className="flex min-w-0 flex-wrap items-center gap-2.5">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {section?.label ?? "General"}
        </h1>
        <button
          type="button"
          onClick={() => copyToClipboard(clientId, "headerClientId")}
          title="Copy Application ID (client_id)"
          className="inline-flex h-6.5 cursor-pointer items-center gap-1.5 rounded-md bg-secondary px-2 font-mono text-xs text-secondary-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <span className="max-w-[180px] truncate">{clientId}</span>
          {copied ? (
            <Check className="size-3 text-emerald-600" aria-hidden="true" />
          ) : (
            <Copy className="size-3" aria-hidden="true" />
          )}
        </button>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {isDirty && (
          <div className="flex items-center gap-2 rounded-lg bg-amber-500/10 px-2.5 py-1">
            <span className="console-status !px-1 !py-0 !text-xs" data-tone="warning">
              Unsaved changes
            </span>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={isSaving}
              onClick={discardChanges}
              className="h-7 cursor-pointer gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              <span>Discard</span>
            </Button>
            <Button
              type="button"
              size="xs"
              disabled={isSaving}
              onClick={() => saveChanges()}
              className="h-7 cursor-pointer gap-1.5 text-xs"
            >
              <Save className="size-3" aria-hidden="true" />
              <span>{isSaving ? "Saving…" : "Save"}</span>
              <kbd className="hidden rounded bg-primary-foreground/20 px-1 py-0.5 font-mono text-[10px] sm:inline">
                ⌘S
              </kbd>
            </Button>
          </div>
        )}
        <a
          href={`${getDocsBaseUrl()}/docs/${encodeURIComponent(app.id)}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-secondary px-3 text-xs font-medium text-secondary-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <span>View Docs</span>
          <ExternalLink className="size-3.5" aria-hidden="true" />
        </a>
      </div>
    </header>
  )
}

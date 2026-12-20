"use client"

import React from "react"
import { Button } from "@workspace/ui/components/button"
import { IconLoader2 as Loader2, IconRotate as RotateCcw, IconDeviceFloppy as Save } from "@workspace/ui/icons"

interface DatabasePendingBarProps {
  changedCellsCount: number
  changedRowsCount: number
  isSaving: boolean
  onDiscard: () => void
  onSave: () => void
}

export function DatabasePendingBar({
  changedCellsCount,
  changedRowsCount,
  isSaving,
  onDiscard,
  onSave,
}: DatabasePendingBarProps) {
  if (changedCellsCount === 0) return null

  return (
    <div
      role="region"
      aria-label="Unsaved table changes"
      className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full border border-border bg-popover/95 px-4 py-2 text-popover-foreground shadow-2xl backdrop-blur-md"
    >
      <div className="flex items-center gap-2 pl-1 text-xs">
        <span className="size-2 rounded-full bg-amber-500" />
        <span className="font-medium text-foreground tabular-nums">
          {changedCellsCount} {changedCellsCount === 1 ? "change" : "changes"}
        </span>
        <span className="hidden text-muted-foreground sm:inline">
          across {changedRowsCount} {changedRowsCount === 1 ? "row" : "rows"}
        </span>
      </div>

      <div className="h-4 w-px bg-border" />

      <div className="flex items-center gap-1.5">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isSaving}
          onClick={onDiscard}
          className="h-7 cursor-pointer gap-1 rounded-full px-3 text-xs text-muted-foreground hover:text-foreground"
        >
          <RotateCcw className="size-3.5" />
          <span>Discard</span>
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={isSaving}
          onClick={onSave}
          className="h-7 cursor-pointer gap-1.5 rounded-full px-3.5 text-xs font-medium"
        >
          {isSaving ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Save className="size-3.5" />
          )}
          <span>{isSaving ? "Saving..." : "Save changes"}</span>
        </Button>
      </div>
    </div>
  )
}

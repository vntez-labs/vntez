"use client"

import Link from "next/link"
import { IconDeviceFloppy as Save, IconLoader2 as Loader2 } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button"

interface AppsEditorHeaderProps {
  isEdit: boolean
  isSaving: boolean
  onSave: () => void
}

export function AppsEditorHeader({
  isEdit,
  isSaving,
  onSave,
}: AppsEditorHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-xl font-semibold tracking-tight text-foreground">
        {isEdit ? "Edit Application" : "Create Application"}
      </h1>

      {isEdit && (
        <div className="flex shrink-0 items-center gap-2">
          <Link href="/apps">
            <Button type="button" variant="ghost" size="sm" className="h-8.5 cursor-pointer px-3 text-xs">
              Cancel
            </Button>
          </Link>
          <Button
            type="button"
            size="sm"
            onClick={onSave}
            disabled={isSaving}
            className="h-8.5 cursor-pointer gap-1.5 px-4 text-xs font-semibold"
          >
            {isSaving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
            <span>{isSaving ? "Saving…" : "Save changes"}</span>
          </Button>
        </div>
      )}
    </header>
  )
}

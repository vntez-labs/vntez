"use client"

import { useState } from "react"
import { IconTrash as Trash } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button"
import { GeneralSection } from "./general-section"

export function GeneralDeleteSection({
  appId,
  appName,
  isDeleting,
  onDelete,
}: {
  appId: string
  appName: string
  isDeleting: boolean
  onDelete: () => void
}) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)

  return (
    <>
      <GeneralSection title="Delete application">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">This cannot be undone.</p>
          <button
            type="button"
            onClick={() => setIsConfirmOpen(true)}
            className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-red-100 px-3 text-xs font-semibold text-red-700 transition-colors hover:bg-red-200 dark:bg-red-500/20 dark:text-red-300 dark:hover:bg-red-500/30"
          >
            <Trash className="size-3.5" aria-hidden="true" />
            Delete application
          </button>
        </div>
      </GeneralSection>

      {isConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          onClick={() => !isDeleting && setIsConfirmOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-delete-app"
            className="w-full max-w-md rounded-xl border border-border bg-popover p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <h3 id="confirm-delete-app" className="text-base font-semibold text-foreground">
              Delete application?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              This permanently deletes <span className="font-medium text-foreground">{appName}</span>, its OAuth access, Analytics keys and collected data, and its stored configuration.
              <span className="mt-1 block font-mono text-xs">{appId}</span>
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isDeleting}
                onClick={() => setIsConfirmOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={isDeleting}
                onClick={onDelete}
              >
                {isDeleting ? "Deleting…" : "Delete application"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

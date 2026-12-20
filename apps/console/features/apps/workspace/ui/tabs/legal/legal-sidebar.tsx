"use client"

import React from "react"
import { IconPlus, IconTrash } from "@workspace/ui/icons"
import type { AppLegalDocument } from "@workspace/ui/lib/content-types"

interface LegalSidebarProps {
  docs: AppLegalDocument[]
  currentSlug: string
  onSelectDoc: (slug: string) => void
  onDeleteDoc: (slug: string) => void
  onOpenCreateModal: () => void
}

export function LegalSidebar({
  docs,
  currentSlug,
  onSelectDoc,
  onDeleteDoc,
  onOpenCreateModal,
}: LegalSidebarProps) {
  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-border lg:w-52 lg:border-r lg:border-b-0">
      <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
        <span className="text-xs font-semibold text-muted-foreground">
          Documents ({docs.length})
        </span>
        <button
          type="button"
          onClick={onOpenCreateModal}
          className="cursor-pointer rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
          title="Thêm văn bản mới"
        >
          <IconPlus className="size-4" />
        </button>
      </div>

      <div className="flex-1 space-y-0.5 overflow-y-auto p-1.5">
        {docs.map((d) => {
          const isSelected = d.slug === currentSlug
          return (
            <div
              key={d.slug}
              onClick={() => onSelectDoc(d.slug)}
              className={`group flex cursor-pointer items-center justify-between rounded-md px-2.5 py-2 transition-colors ${
                isSelected
                  ? "bg-accent font-medium text-foreground"
                  : "text-secondary-foreground hover:bg-accent/50 hover:text-foreground"
              }`}
            >
              <div className="min-w-0 flex-1 pr-2">
                <div className="truncate text-[13px]">{d.title}</div>
                <div className="truncate font-mono text-[11px] text-muted-foreground">
                  /{d.slug} · v{d.version || "1.0"}
                </div>
              </div>
              {docs.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onDeleteDoc(d.slug)
                  }}
                  className="cursor-pointer rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
                  title="Xóa văn bản"
                >
                  <IconTrash className="size-3.5" />
                </button>
              )}
            </div>
          )
        })}
      </div>
    </aside>
  )
}

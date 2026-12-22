"use client"

import { IconCopy, IconPencil as IconEdit, IconExternalLink, IconEye, IconLayoutDashboard as IconLayoutColumns, IconSettings } from "@workspace/ui/icons"

export type DocsViewMode = "split" | "edit" | "preview"

export function DocsTabToolbar({
  title,
  publicDocUrl,
  viewMode,
  onTitleChange,
  onOpenMetadata,
  onDuplicate,
  onViewModeChange,
}: {
  title: string
  publicDocUrl: string
  viewMode: DocsViewMode
  onTitleChange: (title: string) => void
  onOpenMetadata: () => void
  onDuplicate: () => void
  onViewModeChange: (viewMode: DocsViewMode) => void
}) {
  const modes = [
    { id: "edit", icon: IconEdit, title: "Editor only" },
    { id: "split", icon: IconLayoutColumns, title: "Split view" },
    { id: "preview", icon: IconEye, title: "Preview only" },
  ] as const

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2">
      <input
        data-borderless-input
        type="text"
        value={title}
        onChange={(event) => onTitleChange(event.target.value)}
        className="min-w-0 flex-1 !border-0 !bg-transparent !shadow-none !ring-0 text-sm font-semibold text-foreground outline-none placeholder:text-muted-foreground focus:!ring-0"
        placeholder="Document title..."
      />

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={onOpenMetadata}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-secondary-foreground hover:bg-accent hover:text-foreground"
          title="Rename, edit path or category"
        >
          <IconSettings className="size-3.5" />
          <span className="hidden sm:inline">Metadata</span>
        </button>
        <button
          type="button"
          onClick={onDuplicate}
          className="inline-flex cursor-pointer items-center rounded-md p-1.5 text-secondary-foreground hover:bg-accent hover:text-foreground"
          title="Duplicate page"
        >
          <IconCopy className="size-3.5" />
        </button>

        <div className="mx-1 flex items-center rounded-md bg-secondary p-0.5">
          {modes.map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => onViewModeChange(mode.id)}
              aria-pressed={viewMode === mode.id}
              className={`cursor-pointer rounded p-1.5 transition-colors ${
                viewMode === mode.id
                  ? "bg-background text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              title={mode.title}
            >
              <mode.icon className="size-3.5" />
            </button>
          ))}
        </div>

        <a
          href={publicDocUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-secondary-foreground hover:bg-accent hover:text-foreground"
          title="Open published doc"
        >
          <IconExternalLink className="size-3.5" />
        </a>
      </div>
    </div>
  )
}

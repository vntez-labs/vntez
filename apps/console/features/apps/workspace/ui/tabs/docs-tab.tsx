"use client"

import React, { useRef, useState } from "react"
import { IconPlus, IconTrash } from "@workspace/ui/icons"
import { toast } from "@workspace/ui/components/toaster"
import { MarkdownCodeEditor } from "@/components/editors/markdown-code-editor"
import { isDeepEqual } from "@/lib/dirty-state"
import { useAppWorkspaceStore } from "../../model/app-workspace-store"
import { MdxLivePreview } from "../shared/mdx-live-preview"
import { DocumentMetaModal } from "../shared/document-meta-modal"
import { CreateDocPageModal } from "./create-doc-page-modal"
import { DocsTabToolbar, type DocsViewMode } from "./docs-tab-toolbar"
import type { AppDocPage } from "@workspace/ui/lib/content-types"

export function DocsTab() {
  const { app, persistedApp, updateApp } = useAppWorkspaceStore()
  const [viewMode, setViewMode] = useState<DocsViewMode>("split")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isMetaOpen, setIsMetaOpen] = useState(false)
  const [selectedSlug, setSelectedSlug] = useState<string>("index")
  const [splitPercent, setSplitPercent] = useState(50)
  const splitRef = useRef<HTMLDivElement>(null)

  if (!app) return null

  const fallbackPage: AppDocPage = {
    slug: "index",
    title: "Overview",
    category: "Getting Started",
    content: app.docsMdx || `# ${app.name}\n\nWrite documentation in MDX...`,
    updatedAt: new Date().toISOString(),
  }

  const pages: AppDocPage[] =
    app.docsPages && app.docsPages.length > 0 ? app.docsPages : [fallbackPage]

  const currentPage =
    pages.find((p) => p.slug === selectedSlug) || pages[0] || fallbackPage

  const persistedPages = persistedApp?.docsPages || []
  const isPageDirty = (page: AppDocPage) => {
    const orig = persistedPages.find((p) => p.slug === page.slug)
    if (!orig) return true
    return !isDeepEqual(
      { title: orig.title, category: orig.category || "", content: orig.content || "" },
      { title: page.title, category: page.category || "", content: page.content || "" }
    )
  }

  const handleUpdateCurrentPage = (updates: Partial<AppDocPage>) => {
    const nextPages = pages.map((p) =>
      p.slug === currentPage.slug
        ? { ...p, ...updates, updatedAt: new Date().toISOString() }
        : p
    )
    updateApp({ docsPages: nextPages })
    if (updates.slug && updates.slug !== currentPage.slug) {
      setSelectedSlug(updates.slug)
    }
  }

  const handleAddPage = (newPage: AppDocPage) => {
    updateApp({ docsPages: [...pages, newPage] })
    setSelectedSlug(newPage.slug)
  }

  const handleDuplicatePage = () => {
    let candidate = `${currentPage.slug}-copy`
    let idx = 2
    while (pages.some((p) => p.slug === candidate)) {
      candidate = `${currentPage.slug}-copy-${idx++}`
    }
    handleAddPage({
      ...currentPage,
      slug: candidate,
      title: `${currentPage.title} (Copy)`,
      updatedAt: new Date().toISOString(),
    })
    toast.success(`Duplicated as /${candidate}`)
  }

  const handleDeletePage = (slug: string) => {
    if (pages.length <= 1) { toast.error("At least one documentation page is required."); return }
    if (!confirm(`Delete documentation page "/${slug}"?`)) return
    const nextPages = pages.filter((p) => p.slug !== slug)
    updateApp({ docsPages: nextPages })
    if (selectedSlug === slug) setSelectedSlug(nextPages[0]?.slug || "index")
  }

  const startResize = (e: React.MouseEvent) => {
    e.preventDefault()
    const onMove = (ev: MouseEvent) => {
      if (!splitRef.current) return
      const rect = splitRef.current.getBoundingClientRect()
      setSplitPercent(Math.min(72, Math.max(28, ((ev.clientX - rect.left) / rect.width) * 100)))
    }
    const onUp = () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp) }
    window.addEventListener("mousemove", onMove)
    window.addEventListener("mouseup", onUp)
  }

  const isRoot = !app.id || app.id === "root"
  const publicDocUrl = isRoot
    ? "https://vntez-docs.vercel.app"
    : `https://vntez-docs.vercel.app/docs/${app.id}${currentPage.slug === "index" ? "" : `/${currentPage.slug}`}`

  return (
    <div className="flex min-h-[calc(100vh-148px)] w-full min-w-0 flex-col border-t border-border lg:flex-row">
      <aside className="flex w-full shrink-0 flex-col border-b border-border lg:w-52 lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between border-b border-border px-3 py-2">
          <span className="text-xs font-semibold text-muted-foreground">
            Pages ({pages.length})
          </span>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="cursor-pointer rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
            title="New page"
          >
            <IconPlus className="size-4" />
          </button>
        </div>

        <div className="flex-1 space-y-0.5 overflow-y-auto p-1.5">
          {pages.map((p) => {
            const isSelected = p.slug === currentPage.slug
            const dirty = isPageDirty(p)
            return (
              <div
                key={p.slug}
                onClick={() => setSelectedSlug(p.slug)}
                className={`group flex cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 transition-colors ${
                  isSelected
                    ? "bg-accent font-medium text-foreground"
                    : "text-secondary-foreground hover:bg-accent/50 hover:text-foreground"
                }`}
              >
                <div className="min-w-0 flex-1 pr-2">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-[13px]">{p.title}</span>
                    {dirty && (
                      <span
                        className="size-1.5 shrink-0 rounded-full bg-amber-500"
                        title="Unsaved changes"
                      />
                    )}
                  </div>
                  <div className="truncate font-mono text-[11px] text-muted-foreground">
                    /{p.slug}
                  </div>
                </div>
                {pages.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDeletePage(p.slug)
                    }}
                    className="cursor-pointer rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
                    title="Delete page"
                  >
                    <IconTrash className="size-3.5" />
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <DocsTabToolbar
          title={currentPage.title}
          publicDocUrl={publicDocUrl}
          viewMode={viewMode}
          onTitleChange={(title) => handleUpdateCurrentPage({ title })}
          onOpenMetadata={() => setIsMetaOpen(true)}
          onDuplicate={handleDuplicatePage}
          onViewModeChange={setViewMode}
        />

        <div ref={splitRef} className="flex min-h-[560px] min-w-0 flex-1 flex-col xl:flex-row">
          {(viewMode === "edit" || viewMode === "split") && (
            <div
              style={viewMode === "split" ? { width: `${splitPercent}%` } : undefined}
              className={`flex min-w-0 flex-col ${viewMode === "split" ? "w-full xl:flex-none" : "flex-1"}`}
            >
              <MarkdownCodeEditor
                value={currentPage.content || ""}
                onChange={(val) => handleUpdateCurrentPage({ content: val })}
                minHeight="calc(100vh - 200px)"
                borderless
              />
            </div>
          )}

          {viewMode === "split" && (
            <div
              role="separator"
              aria-orientation="vertical"
              onMouseDown={startResize}
              className="hidden w-px cursor-col-resize bg-border transition-colors hover:w-0.5 hover:bg-primary/60 xl:block"
            />
          )}

          {(viewMode === "preview" || viewMode === "split") && (
            <div className="flex max-h-[calc(100vh-190px)] min-w-0 flex-1 flex-col overflow-y-auto border-t border-border xl:border-t-0">
              <MdxLivePreview content={currentPage.content} borderless />
            </div>
          )}
        </div>
      </div>

      <CreateDocPageModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddPage={handleAddPage}
      />
      <DocumentMetaModal
        open={isMetaOpen}
        mode="doc"
        initialTitle={currentPage.title}
        initialSlug={currentPage.slug}
        initialCategory={currentPage.category}
        existingSlugs={pages.map((p) => p.slug)}
        onClose={() => setIsMetaOpen(false)}
        onSave={(vals) => handleUpdateCurrentPage(vals)}
      />
    </div>
  )
}

"use client"

import React, { useRef, useState } from "react"
import { IconCheck, IconCopy, IconPencil as IconEdit, IconExternalLink, IconEye, IconLayoutDashboard as IconLayoutColumns, IconSettings } from "@workspace/ui/icons"
import { toast } from "@workspace/ui/components/toaster"
import { MarkdownCodeEditor } from "@/components/editors/markdown-code-editor"
import { useAppWorkspaceStore } from "../../model/app-workspace-store"
import { MdxLivePreview } from "../shared/mdx-live-preview"
import { DocumentMetaModal } from "../shared/document-meta-modal"
import { CreateLegalDocModal } from "./create-legal-doc-modal"
import { LegalSidebar } from "./legal/legal-sidebar"
import type { AppLegalDocument } from "@workspace/ui/lib/content-types"

type ViewMode = "split" | "edit" | "preview"

export function LegalTab() {
  const { app, updateApp, copyToClipboard, copiedField } =
    useAppWorkspaceStore()
  const [viewMode, setViewMode] = useState<ViewMode>("split")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isMetaOpen, setIsMetaOpen] = useState(false)
  const [selectedSlug, setSelectedSlug] = useState<string>("privacy")
  const [splitPercent, setSplitPercent] = useState(50)
  const splitRef = useRef<HTMLDivElement>(null)

  if (!app) return null

  const fallbackDoc: AppLegalDocument = {
    slug: "privacy",
    title: "Privacy Policy",
    version: "1.0",
    effectiveDate: "2026-11-01",
    content: `# Privacy Policy — ${app.name}\n\nDescribe how data is handled.\n`,
    updatedAt: new Date().toISOString(),
  }

  const docs: AppLegalDocument[] =
    app.legalDocuments && app.legalDocuments.length > 0
      ? app.legalDocuments
      : [
          fallbackDoc,
          {
            slug: "terms",
            title: "Terms of Service",
            version: "1.0",
            effectiveDate: "2026-11-01",
            content: `# Terms of Service — ${app.name}\n\nService usage terms.\n`,
            updatedAt: new Date().toISOString(),
          },
        ]

  const currentDoc =
    docs.find((d) => d.slug === selectedSlug) || docs[0] || fallbackDoc

  const handleUpdateCurrentDoc = (updates: Partial<AppLegalDocument>) => {
    const nextDocs = docs.map((d) =>
      d.slug === currentDoc.slug
        ? { ...d, ...updates, updatedAt: new Date().toISOString() }
        : d
    )
    updateApp({ legalDocuments: nextDocs })
    if (updates.slug && updates.slug !== currentDoc.slug) {
      setSelectedSlug(updates.slug)
    }
  }

  const handleAddDoc = (newDoc: AppLegalDocument) => {
    updateApp({ legalDocuments: [...docs, newDoc] })
    setSelectedSlug(newDoc.slug)
  }

  const handleDeleteDoc = (slug: string) => {
    if (docs.length <= 1) {
      toast.error("At least one legal document is required.")
      return
    }
    if (!confirm(`Delete legal document "/${slug}"?`)) return

    const nextDocs = docs.filter((d) => d.slug !== slug)
    updateApp({ legalDocuments: nextDocs })
    if (selectedSlug === slug) {
      setSelectedSlug(nextDocs[0]?.slug || "privacy")
    }
  }

  const startResize = (e: React.MouseEvent) => {
    e.preventDefault()
    const onMove = (ev: MouseEvent) => {
      if (!splitRef.current) return
      const rect = splitRef.current.getBoundingClientRect()
      const next = ((ev.clientX - rect.left) / rect.width) * 100
      setSplitPercent(Math.min(72, Math.max(28, next)))
    }
    const onUp = () => {
      window.removeEventListener("mousemove", onMove)
      window.removeEventListener("mouseup", onUp)
    }
    window.addEventListener("mousemove", onMove)
    window.addEventListener("mouseup", onUp)
  }

  const isRoot = !app.id || app.id === "root"
  const canonicalUrl = isRoot
    ? `https://vntez-legal.vercel.app/${currentDoc.slug}`
    : `https://vntez-legal.vercel.app/${app.id}/${currentDoc.slug}`

  return (
    <div className="flex min-h-[calc(100vh-148px)] w-full min-w-0 flex-col border-t border-border lg:flex-row">
      <LegalSidebar
        docs={docs}
        currentSlug={currentDoc.slug}
        onSelectDoc={setSelectedSlug}
        onDeleteDoc={handleDeleteDoc}
        onOpenCreateModal={() => setIsModalOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2">
          <input
            data-borderless-input
            type="text"
            value={currentDoc.title}
            onChange={(e) => handleUpdateCurrentDoc({ title: e.target.value })}
            className="min-w-0 flex-1 !border-0 !bg-transparent !shadow-none !ring-0 text-sm font-semibold text-foreground outline-none placeholder:text-muted-foreground focus:!ring-0"
            placeholder="Legal document title..."
          />

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => setIsMetaOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-secondary-foreground hover:bg-accent hover:text-foreground"
              title="Rename, edit path or version"
            >
              <IconSettings className="size-3.5" />
              <span className="hidden sm:inline">Metadata</span>
            </button>
            <button
              type="button"
              onClick={() => copyToClipboard(canonicalUrl, "legalCanonical")}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-secondary-foreground hover:bg-accent hover:text-foreground"
              title={canonicalUrl}
            >
              {copiedField === "legalCanonical" ? (
                <IconCheck className="size-3.5 text-emerald-500" />
              ) : (
                <IconCopy className="size-3.5" />
              )}
              <span className="hidden sm:inline">URL</span>
            </button>

            <div className="mx-1 flex items-center rounded-md bg-secondary p-0.5">
              {(
                [
                  { id: "edit", icon: IconEdit, title: "Editor only" },
                  { id: "split", icon: IconLayoutColumns, title: "Split view" },
                  { id: "preview", icon: IconEye, title: "Preview only" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setViewMode(m.id)}
                  aria-pressed={viewMode === m.id}
                  className={`cursor-pointer rounded p-1.5 transition-colors ${
                    viewMode === m.id
                      ? "bg-background text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  title={m.title}
                >
                  <m.icon className="size-3.5" />
                </button>
              ))}
            </div>

            <a
              href={canonicalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center rounded-md p-1.5 text-secondary-foreground hover:bg-accent hover:text-foreground"
              title="Open published page"
            >
              <IconExternalLink className="size-3.5" />
            </a>
          </div>
        </div>

        <div ref={splitRef} className="flex min-h-[560px] min-w-0 flex-1 flex-col xl:flex-row">
          {(viewMode === "edit" || viewMode === "split") && (
            <div
              style={viewMode === "split" ? { width: `${splitPercent}%` } : undefined}
              className={`flex min-w-0 flex-col ${viewMode === "split" ? "w-full xl:flex-none" : "flex-1"}`}
            >
              <MarkdownCodeEditor
                value={currentDoc.content || ""}
                onChange={(val) => handleUpdateCurrentDoc({ content: val })}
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
              <MdxLivePreview content={currentDoc.content} borderless />
            </div>
          )}
        </div>
      </div>

      <CreateLegalDocModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddDoc={handleAddDoc}
      />
      <DocumentMetaModal
        open={isMetaOpen}
        mode="legal"
        initialTitle={currentDoc.title}
        initialSlug={currentDoc.slug}
        initialVersion={currentDoc.version}
        existingSlugs={docs.map((d) => d.slug)}
        onClose={() => setIsMetaOpen(false)}
        onSave={(vals) => handleUpdateCurrentDoc(vals)}
      />
    </div>
  )
}

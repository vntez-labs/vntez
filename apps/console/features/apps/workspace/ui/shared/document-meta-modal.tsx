"use client"

import React, { useEffect, useState } from "react"
import { IconX as X, IconAlertTriangle as AlertTriangle } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { isImeComposing } from "@/lib/keyboard-utils"

interface DocumentMetaModalProps {
  open: boolean
  mode: "doc" | "legal"
  initialTitle: string
  initialSlug: string
  initialCategory?: string
  initialVersion?: string
  existingSlugs: string[]
  onClose: () => void
  onSave: (values: {
    title: string
    slug: string
    category?: string
    version?: string
  }) => void
}

function normalizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, "")
    .replace(/[^a-z0-9/_-]+/g, "-")
    .replace(/-+/g, "-")
}

export function DocumentMetaModal({
  open,
  mode,
  initialTitle,
  initialSlug,
  initialCategory = "",
  initialVersion = "1.0",
  existingSlugs,
  onClose,
  onSave,
}: DocumentMetaModalProps) {
  const [title, setTitle] = useState(initialTitle)
  const [slug, setSlug] = useState(initialSlug)
  const [category, setCategory] = useState(initialCategory)
  const [version, setVersion] = useState(initialVersion)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setTitle(initialTitle)
    setSlug(initialSlug)
    setCategory(initialCategory)
    setVersion(initialVersion)
    setError(null)
  }, [open, initialTitle, initialSlug, initialCategory, initialVersion])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (isImeComposing(e)) return
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, onClose])

  if (!open) return null

  const normalizedSlug = normalizeSlug(slug)
  const slugChanged = normalizedSlug !== initialSlug
  const isDuplicate =
    slugChanged && existingSlugs.some((s) => s === normalizedSlug)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setError("Title is required.")
      return
    }
    if (!normalizedSlug) {
      setError("Slug / path is required.")
      return
    }
    if (isDuplicate) {
      setError(`Path "/${normalizedSlug}" already exists.`)
      return
    }
    onSave({
      title: title.trim(),
      slug: normalizedSlug,
      category: mode === "doc" ? category.trim() : undefined,
      version: mode === "legal" ? version.trim() || "1.0" : undefined,
    })
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Document metadata"
        className="w-full max-w-md rounded-xl border border-border bg-popover p-5 text-popover-foreground shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">
            {mode === "doc" ? "Document settings" : "Legal document settings"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="cursor-pointer rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-foreground">
              Title
            </label>
            <Input
              autoFocus
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-9 text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-foreground">
              Slug / Path
            </label>
            <Input
              type="text"
              value={slug}
              onChange={(e) => {
                setSlug(e.target.value)
                setError(null)
              }}
              className="h-9 font-mono text-xs"
            />
            {slugChanged && !isDuplicate && (
              <p className="flex items-start gap-1.5 text-xs text-amber-600 dark:text-amber-400">
                <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                <span>
                  Changing the path from <code>/{initialSlug}</code> to{" "}
                  <code>/{normalizedSlug}</code> will update the published URL.
                </span>
              </p>
            )}
          </div>

          {mode === "doc" ? (
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-foreground">
                Category
              </label>
              <Input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Getting Started, API Reference..."
                className="h-9 text-xs"
              />
            </div>
          ) : (
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-foreground">
                Version
              </label>
              <Input
                type="text"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="1.0"
                className="h-9 font-mono text-xs"
              />
            </div>
          )}

          {error && <p className="text-xs text-destructive">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 cursor-pointer text-xs"
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" className="h-8 cursor-pointer text-xs">
              Apply
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

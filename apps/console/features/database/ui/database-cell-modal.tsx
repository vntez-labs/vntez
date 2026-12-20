"use client"

import React, { useEffect, useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { IconCopy as Copy, IconCheck as Check, IconX as X } from "@workspace/ui/icons"
import type { ColumnMeta } from "../model/types"
import { isImeComposing } from "@/lib/keyboard-utils"
import { getColumnTypeLabel } from "./database-cell-formatter"

interface DatabaseCellModalProps {
  open: boolean
  rowId: string
  column: ColumnMeta
  initialValue: unknown
  readOnly?: boolean
  onClose: () => void
  onApply: (nextValue: unknown) => void
}

function serializeValue(val: unknown): string {
  if (val === null || val === undefined) return ""
  if (typeof val === "string") return val
  return JSON.stringify(val, null, 2)
}

export function DatabaseCellModal({
  open,
  rowId,
  column,
  initialValue,
  readOnly = false,
  onClose,
  onApply,
}: DatabaseCellModalProps) {
  const [text, setText] = useState(() => serializeValue(initialValue))
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setText(serializeValue(initialValue))
    setError(null)
  }, [initialValue, open])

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

  const typeStr = (column.format || column.type).toLowerCase()
  const isJson = /json|array|object/.test(typeStr)

  const handleApply = () => {
    if (readOnly) {
      onClose()
      return
    }
    if (text === "") {
      onApply(null)
      onClose()
      return
    }
    if (isJson) {
      try {
        const parsed = JSON.parse(text)
        onApply(parsed)
        onClose()
      } catch (err) {
        setError(err instanceof Error ? err.message : "Invalid JSON")
      }
      return
    }
    onApply(text)
    onClose()
  }

  const handleCopy = () => {
    void navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Edit ${column.name}`}
        className="flex w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex min-w-0 items-center gap-2 text-xs">
            <span className="font-semibold text-foreground">{column.name}</span>
            <span className="font-mono text-muted-foreground">
              {getColumnTypeLabel(column)}
            </span>
            <span className="text-muted-foreground">·</span>
            <span className="truncate font-mono text-muted-foreground">
              {rowId}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              {copied ? (
                <Check className="size-3.5 text-emerald-500" />
              ) : (
                <Copy className="size-3.5" />
              )}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="cursor-pointer rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        <div className="p-4">
          <textarea
            autoFocus
            readOnly={readOnly}
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              if (error) setError(null)
            }}
            onKeyDown={(e) => {
              if (isImeComposing(e)) return
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                e.preventDefault()
                handleApply()
              }
            }}
            rows={14}
            placeholder={readOnly ? "NULL" : "Enter value (leave empty for NULL)..."}
            className="w-full resize-y rounded-lg border border-input bg-background p-3 font-mono text-[13px] leading-relaxed text-foreground outline-none focus:border-primary"
          />
          {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
        </div>

        <div className="flex items-center justify-between border-t border-border px-4 py-2.5">
          <span className="font-mono text-xs text-muted-foreground">
            {text.length} chars {!readOnly && "· ⌘Enter to apply"}
          </span>
          <div className="flex items-center gap-2">
            {!readOnly && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  onApply(null)
                  onClose()
                }}
                className="h-8 cursor-pointer font-mono text-xs text-muted-foreground"
              >
                Set NULL
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 cursor-pointer text-xs"
            >
              Cancel
            </Button>
            {!readOnly && (
              <Button
                type="button"
                size="sm"
                onClick={handleApply}
                className="h-8 cursor-pointer text-xs"
              >
                Apply
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

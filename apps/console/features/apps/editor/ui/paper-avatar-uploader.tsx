"use client"

import { IconCheck as Check, IconPhoto as ImageIcon, IconUpload as Upload, IconX as X } from "@workspace/ui/icons"
import { Input } from "@workspace/ui/components/input"
import type React from "react"

interface PaperAvatarUploaderProps {
  avatarUrl: string
  setAvatarUrl: (url: string) => void
  isUploading: boolean
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void
  onRemove?: () => void
  required?: boolean
}

export function PaperAvatarUploader({
  avatarUrl,
  setAvatarUrl,
  isUploading,
  onFileUpload,
  onRemove,
  required = false,
}: PaperAvatarUploaderProps) {
  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-foreground">
        Application Logo
        {required && (
          <span className="ml-0.5 text-destructive" aria-hidden="true">
            *
          </span>
        )}
      </label>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative shrink-0">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarUrl}
              alt="Application logo"
              className="size-16 rounded-xl object-cover shadow-xs"
            />
          ) : (
            <div className="flex size-16 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
              <ImageIcon className="size-6 opacity-70" />
            </div>
          )}

          {avatarUrl && (
            <button
              type="button"
              onClick={() => (onRemove ? onRemove() : setAvatarUrl(""))}
              title="Remove logo"
              className="absolute -top-1.5 -right-1.5 cursor-pointer rounded-full bg-destructive p-1 text-white shadow-xs hover:opacity-90"
            >
              <X className="size-3" />
            </button>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-secondary px-3 text-xs font-medium text-foreground transition-colors hover:bg-accent">
              {isUploading ? (
                <Check className="size-3.5 animate-pulse text-primary" />
              ) : (
                <Upload className="size-3.5 text-primary" />
              )}
              <span>{isUploading ? "Uploading…" : "Upload image"}</span>
              <Input
                type="file"
                accept="image/*"
                onChange={onFileUpload}
                disabled={isUploading}
                className="hidden"
              />
            </label>
            <span className="text-[11px] text-muted-foreground">PNG, JPG, WebP, or SVG</span>
          </div>

          <Input
            type="url"
            placeholder="Or paste an image URL (https://...)"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            className="h-9 bg-secondary/40 text-xs"
          />
        </div>
      </div>
    </div>
  )
}

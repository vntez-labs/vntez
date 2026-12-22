"use client"

import React, { useRef, useState } from "react"
import {
  IconAlertCircle as AlertCircle,
  IconCheck as Check,
  IconCloudUpload as UploadCloud,
  IconFolder as Folder,
  IconLoader2 as Loader2,
} from "@workspace/ui/icons"
import { Input } from "@workspace/ui/components/input"
import { useStorageStore } from "../model/storage-store"

export function UploadDropzone() {
  const { uploadFile, isUploading, uploadProgress, uploadError } = useStorageStore()
  const [folder, setFolder] = useState("uploads")
  const [isDragOver, setIsDragOver] = useState(false)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    const file = files[0]
    if (!file) return
    setSuccessMsg(null)
    const ok = await uploadFile(file, folder)
    if (ok) {
      setSuccessMsg(`Uploaded "${file.name}"`)
      if (fileInputRef.current) fileInputRef.current.value = ""
      setTimeout(() => setSuccessMsg(null), 4000)
    }
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    void handleFiles(e.dataTransfer.files)
  }

  return (
    <section className="w-full space-y-3" aria-label="Upload files">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-foreground">Upload</h2>
        <div className="flex items-center gap-2">
          <Folder className="size-4 text-muted-foreground" aria-hidden="true" />
          <span className="text-xs text-muted-foreground">Folder</span>
          <Input
            type="text"
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            disabled={isUploading}
            placeholder="uploads"
            className="h-8 w-32 bg-secondary/50 font-mono text-xs"
          />
        </div>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragOver(true)
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={onDrop}
        onClick={() => !isUploading && fileInputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl px-6 py-8 text-center transition-colors ${
          isDragOver
            ? "bg-primary/10 ring-2 ring-primary/30"
            : "bg-secondary/50 hover:bg-secondary/80"
        } ${isUploading ? "pointer-events-none opacity-60" : ""}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={(e) => void handleFiles(e.target.files)}
        />

        <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          {isUploading ? (
            <Loader2 className="size-5 animate-spin" aria-hidden="true" />
          ) : (
            <UploadCloud className="size-5" aria-hidden="true" />
          )}
        </div>

        <p className="mt-2.5 text-sm font-medium text-foreground">
          {isUploading ? "Uploading to Cloudflare R2…" : "Drop a file here, or click to browse"}
        </p>

        {isUploading && (
          <div className="mt-3 w-full max-w-xs space-y-1">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-primary transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <p className="text-right font-mono text-[11px] text-muted-foreground">{uploadProgress}%</p>
          </div>
        )}
      </div>

      {uploadError && (
        <div className="flex items-center gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          <span>{uploadError}</span>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
          <Check className="size-4 shrink-0" aria-hidden="true" />
          <span>{successMsg}</span>
        </div>
      )}
    </section>
  )
}

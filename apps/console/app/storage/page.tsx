"use client"

import React, { useEffect } from "react"
import { AuthGuard } from "@workspace/auth/guard"
import { ConsoleShell } from "@/components/console/shell/shell"
import { formatBytes } from "@workspace/ui/lib/formatters"
import { UploadDropzone } from "../../features/storage/ui/upload-dropzone"
import { FilesTable } from "../../features/storage/ui/files-table"
import { useStorageStore } from "../../features/storage/model/storage-store"

export default function StoragePage() {
  return (
    <AuthGuard>
      <ConsoleShell>
        <StorageContent />
      </ConsoleShell>
    </AuthGuard>
  )
}

function StorageContent() {
  const { files, isLoading, fetchMetrics } = useStorageStore()

  useEffect(() => {
    fetchMetrics()
  }, [fetchMetrics])

  const totalBytes = files.reduce((total, file) => total + file.size, 0)

  return (
    <div className="w-full min-w-0 space-y-6">
      <header className="flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          R2 Storage
        </h1>
        {!isLoading && (
          <div className="flex items-center gap-5 text-sm text-muted-foreground tabular-nums">
            <span>
              <strong className="font-semibold text-foreground">{files.length}</strong>{" "}
              {files.length === 1 ? "file" : "files"}
            </span>
            <span>
              <strong className="font-semibold text-foreground">{formatBytes(totalBytes)}</strong>{" "}
              total
            </span>
          </div>
        )}
      </header>

      <UploadDropzone />
      <FilesTable />
    </div>
  )
}

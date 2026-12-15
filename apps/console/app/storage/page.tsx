"use client"

import React, { useEffect } from "react"
import { AuthGuard } from "@workspace/auth/guard"
import { ConsoleShell } from "@/components/console-shell"
import { ConsolePageHeader } from "@/components/console-page-header"
import { StorageMeterCard } from "./components/storage-meter-card"
import { UploadDropzone } from "./components/upload-dropzone"
import { FilesTable } from "./components/files-table"
import { useStorageStore } from "./storage-store"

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
  const { fetchMetrics } = useStorageStore()

  useEffect(() => {
    fetchMetrics()
  }, [fetchMetrics])

  return (
    <div className="w-full min-w-0 space-y-5">
      <ConsolePageHeader
        title="R2 Storage"
      />
      <StorageMeterCard />
      <UploadDropzone />
      <FilesTable />
    </div>
  )
}

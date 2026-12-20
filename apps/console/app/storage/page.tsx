"use client"

import React, { useEffect } from "react"
import { AuthGuard } from "@workspace/auth/guard"
import { ConsoleShell } from "@/components/console/shell/shell"
import { ConsolePageHeader } from "@/components/console/page-header/page-header"
import { StorageMeterCard } from "../../features/storage/ui/storage-meter-card"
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

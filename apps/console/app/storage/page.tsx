"use client"

import { ConsolePageHeader } from "@/components/console-page-header"

import React, { useEffect } from "react"
import { ConsoleShell } from "@/components/console-shell"
import { StorageMeterCard } from "./components/storage-meter-card"
import { UploadDropzone } from "./components/upload-dropzone"
import { FilesTable } from "./components/files-table"
import { useStorageStore } from "./storage-store"
import { HardDrive } from "lucide-react"

export default function StoragePage() {
  const { fetchMetrics } = useStorageStore()

  useEffect(() => {
    fetchMetrics()
  }, [fetchMetrics])

  return (
    <ConsoleShell>
      <div className="space-y-5">
        {/* Page Title */}
        <ConsolePageHeader
          title="R2 Storage"
          description="Manage files and upload to storage."
        />

        {/* Storage Meter Quota Gauge */}
        <StorageMeterCard />

        {/* Upload Dropzone */}
        <UploadDropzone />

        {/* Files Table */}
        <FilesTable />
      </div>
    </ConsoleShell>
  )
}

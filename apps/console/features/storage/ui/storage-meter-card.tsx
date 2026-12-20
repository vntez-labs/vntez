"use client"

import { useStorageStore } from "../model/storage-store"
import { formatBytes } from "@workspace/ui/lib/formatters"
import { Skeleton } from "@workspace/ui/components/skeleton"

export function StorageMeterCard() {
  const files = useStorageStore((s) => s.files)
  const isLoading = useStorageStore((s) => s.isLoading)
  if (isLoading) return <Skeleton className="h-28 w-full" />
  const bytes = files.reduce((total, file) => total + file.size, 0)
  return (
    <section className="console-panel">
      <h2 className="console-panel-heading">Files in Current List</h2>
      <div className="grid gap-4 p-5 sm:grid-cols-3">
        <div>
          <p className="text-xs text-muted-foreground">Listed file count</p>
          <p className="mt-1 text-xl font-semibold tabular-nums">
            {files.length}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">
            Total listed size
          </p>
          <p className="mt-1 text-xl font-semibold tabular-nums">
            {formatBytes(bytes)}
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          No quota, Class A/B operations, or bandwidth metrics available yet.
        </p>
      </div>
    </section>
  )
}

"use client"


import { Input } from "@workspace/ui/components/input"
import { useCallback, useMemo, useState } from "react"
import { createColumnHelper, createSortedRowModel, rowSortingFeature, tableFeatures, useTable } from "@tanstack/react-table"
import { IconCheck as Check, IconCopy as Copy, IconDownload as Download, IconExternalLink as ExternalLink, IconFile as File, IconArchive as FileArchive, IconFileText as FileText, IconMovie as Film, IconPhoto as ImageIcon, IconLink as LinkIcon, IconLoader2 as Loader2, IconSearch as Search, IconTrash as Trash2 } from "@workspace/ui/icons"
import { DataTable, DataTableSortHeader } from "@workspace/ui/components/data-table"
import { toast } from "@workspace/ui/components/toaster"
import { formatBytes } from "@workspace/ui/lib/formatters"
import type { R2FileItem } from "../model/types"
import { useStorageStore } from "../model/storage-store"

const filesTableFeatures = tableFeatures({ rowSortingFeature, sortedRowModel: createSortedRowModel() })
const fileColumn = createColumnHelper<typeof filesTableFeatures, R2FileItem>()

function getFileIcon(type: string) {
  if (type.startsWith("image/")) return <ImageIcon className="size-4 text-emerald-700 dark:text-emerald-400" />
  if (type.includes("pdf") || type.includes("text") || type.includes("json")) return <FileText className="size-4 text-sky-700 dark:text-sky-400" />
  if (type.includes("zip") || type.includes("tar") || type.includes("gzip")) return <FileArchive className="size-4 text-amber-700 dark:text-amber-400" />
  if (type.startsWith("video/")) return <Film className="size-4 text-purple-700 dark:text-purple-400" />
  return <File className="size-4 text-secondary-foreground" />
}

export function FilesTable() {
  const {
    files, isLoading, searchQuery, setSearchQuery, filterType, setFilterType,
    deleteFile, getDownloadUrl, generatedSignedUrl, generatingKey, clearGeneratedUrl,
  } = useStorageStore()
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const filteredFiles = useMemo(() => files.filter((file) => {
    if (!file.key.toLowerCase().includes(searchQuery.toLowerCase())) return false
    if (filterType === "image") return file.content_type.startsWith("image/")
    if (filterType === "document") return ["json", "pdf", "text"].some((type) => file.content_type.includes(type))
    if (filterType === "archive") return ["zip", "tar", "gzip"].some((type) => file.content_type.includes(type))
    return true
  }), [files, filterType, searchQuery])
  const handleCopy = useCallback((text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedKey(id)
    toast.success("Copied link to clipboard")
    setTimeout(() => setCopiedKey(null), 2500)
  }, [])
  const columns = useMemo(() => fileColumn.columns([
    fileColumn.accessor("key", {
      header: ({ column }) => <DataTableSortHeader column={column} label="File name / key" />,
      cell: ({ row }) => <div className="flex min-w-0 items-center gap-2.5"><span className="shrink-0">{getFileIcon(row.original.content_type)}</span><span title={row.original.key} className="max-w-[460px] truncate font-mono text-[13px] text-foreground">{row.original.key}</span></div>,
    }),
    fileColumn.accessor("content_type", {
      header: ({ column }) => <DataTableSortHeader column={column} label="Format" />,
      cell: ({ getValue }) => <span className="font-mono text-[13px] text-secondary-foreground">{getValue()}</span>,
    }),
    fileColumn.accessor("size", {
      header: ({ column }) => <DataTableSortHeader column={column} label="Size" />,
      cell: ({ getValue }) => <span className="font-mono text-[13px] text-secondary-foreground tabular-nums">{formatBytes(getValue())}</span>,
    }),
    fileColumn.accessor("uploaded_at", {
      header: ({ column }) => <DataTableSortHeader column={column} label="Modified" />,
      cell: ({ getValue }) => <span className="whitespace-nowrap text-[13px] text-secondary-foreground tabular-nums">{new Date(getValue()).toLocaleDateString("vi-VN", { hour: "2-digit", minute: "2-digit" })}</span>,
    }),
    fileColumn.display({
      id: "actions",
      header: "Actions",
      enableSorting: false,
      cell: ({ row }) => {
        const file = row.original
        return <div className="flex min-w-44 items-center justify-end gap-1"><button type="button" title="Generate presigned download URL" onClick={() => getDownloadUrl(file.key)} disabled={generatingKey === file.key} className="inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium text-foreground hover:bg-secondary disabled:cursor-wait disabled:text-muted-foreground focus-visible:outline-2 focus-visible:outline-primary">{generatingKey === file.key ? <Loader2 className="size-3.5 animate-spin" /> : <Download className="size-3.5" />}Sign URL</button>{file.download_url && <a href={file.download_url} target="_blank" rel="noreferrer" aria-label={`Open ${file.key}`} title="Open URL" className="inline-flex size-9 items-center justify-center rounded-md text-secondary-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"><ExternalLink className="size-4" /></a>}<button type="button" onClick={() => deleteFile(file.key)} title="Delete file" aria-label={`Delete ${file.key}`} className="inline-flex size-9 items-center justify-center rounded-md text-destructive hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-primary"><Trash2 className="size-4" /></button></div>
      },
    }),
  ]), [deleteFile, generatingKey, getDownloadUrl])
  const table = useTable({ features: filesTableFeatures, columns, data: filteredFiles, getRowId: (file) => file.key })

  return (
    <section className="min-w-0" aria-label="Stored files">
      <div className="flex flex-col gap-3 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2"><h2 className="text-base font-semibold text-foreground">Stored files</h2><span className="font-mono text-[13px] text-secondary-foreground tabular-nums">{filteredFiles.length.toLocaleString()}</span></div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative block"><span className="sr-only">Search by file key</span><Search aria-hidden="true" className="pointer-events-none absolute left-2.5 top-2.5 size-4 text-secondary-foreground" /><Input type="search" placeholder="Search by file key..." value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} className="h-9 w-56 rounded-md border border-input bg-background pr-3 pl-9 text-[13px] text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring" /></label>
          <div className="flex items-center gap-1" role="group" aria-label="Filter files by type">{(["all", "image", "document", "archive"] as const).map((type) => <button key={type} type="button" aria-pressed={filterType === type} onClick={() => setFilterType(type)} className="h-9 rounded-md px-2.5 text-[13px] font-medium capitalize text-secondary-foreground hover:bg-secondary hover:text-foreground aria-pressed:bg-accent aria-pressed:text-foreground focus-visible:outline-2 focus-visible:outline-primary">{type}</button>)}</div>
        </div>
      </div>
      {generatedSignedUrl && <div className="mb-3 flex min-w-0 items-center justify-between gap-3 border-l-2 border-warning bg-warning/10 p-3 text-[13px] text-foreground"><div className="flex min-w-0 items-center gap-2"><LinkIcon className="size-4 shrink-0 text-warning" /><span className="shrink-0 font-semibold">Presigned GET:</span><span className="truncate font-mono text-[13px]">{generatedSignedUrl}</span></div><div className="flex shrink-0 items-center gap-1"><button type="button" onClick={() => handleCopy(generatedSignedUrl, "signed_banner")} className="inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 font-medium text-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-primary">{copiedKey === "signed_banner" ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}{copiedKey === "signed_banner" ? "Copied" : "Copy"}</button><button type="button" onClick={clearGeneratedUrl} aria-label="Dismiss signed URL" className="inline-flex size-9 items-center justify-center rounded-md text-secondary-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary">×</button></div></div>}
      <DataTable table={table} label="Stored files" isLoading={isLoading} emptyState={<p className="px-4 py-10 text-center text-sm text-secondary-foreground">No matching files found.</p>} tableClassName="min-w-[780px]" />
    </section>
  )
}

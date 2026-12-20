"use client"

import { useMemo, useState } from "react"
import { createColumnHelper, tableFeatures, useTable } from "@tanstack/react-table"
import { IconAlertTriangle as AlertTriangle, IconCheck as Check, IconClock as Clock, IconCode as Code, IconCopy as Copy, IconDatabase as Database, IconDownload as Download, IconExternalLink as ExternalLink } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button"
import { DataTable } from "@workspace/ui/components/data-table"
import { toast } from "@workspace/ui/components/toaster"
import type { SqlQueryResult } from "@/features/database/server/sql-executor"

type QueryRow = Record<string, unknown>
const resultTableFeatures = tableFeatures({})
const resultColumn = createColumnHelper<typeof resultTableFeatures, QueryRow>()

export function SqlResultsViewer({ result, isLoading }: { result: SqlQueryResult | null; isLoading: boolean }) {
  const [copied, setCopied] = useState(false)
  const rows = result?.data ?? []
  const columns = result?.columns?.length ? result.columns : rows[0] ? Object.keys(rows[0]) : []
  const tableColumns = useMemo(() => resultColumn.columns([
    resultColumn.display({ id: "rowNumber", header: "#", cell: ({ row }) => <span className="font-mono text-[13px] text-secondary-foreground tabular-nums">{row.index + 1}</span> }),
    ...columns.map((column) => resultColumn.accessor((row) => row[column], {
      id: column,
      header: column,
      cell: ({ getValue }) => {
        const value = getValue()
        if (value === null || value === undefined) return <span className="font-mono text-[13px] italic text-secondary-foreground">NULL</span>
        if (typeof value === "object") return <span className="font-mono text-[13px] text-foreground" title={JSON.stringify(value, null, 2)}>{Array.isArray(value) ? `Array (${value.length})` : "JSON object"}</span>
        return <span className="block max-w-[480px] truncate font-mono text-[13px] text-foreground" title={String(value)}>{String(value)}</span>
      },
    })),
  ]), [columns])
  const table = useTable({ features: resultTableFeatures, columns: tableColumns, data: rows })

  const handleCopyJson = async () => {
    await navigator.clipboard.writeText(JSON.stringify(rows, null, 2))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  const handleExportCsv = () => {
    if (rows.length === 0) return
    const body = rows.map((row) => columns.map((column) => {
      const value = row[column]
      if (value === null || value === undefined) return ""
      const text = typeof value === "object" ? JSON.stringify(value) : String(value)
      return `"${text.replace(/"/g, '""')}"`
    }).join(",")).join("\n")
    const blob = new Blob([`${columns.join(",")}\n${body}`], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `sql-export-${Date.now()}.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  if (isLoading) return <div role="status" className="flex min-h-36 flex-col items-center justify-center gap-3 text-[13px] text-secondary-foreground"><div className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" /><span>Running query…</span></div>
  if (!result) return <p className="py-8 text-center text-[13px] text-secondary-foreground">Enter a query above and choose Run to view its result.</p>
  if (!result.success || result.error) {
    const isDdlError = result.error?.includes("DDL") || result.error?.includes("exec_sql")
    return <div role="alert" className="space-y-3 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm font-semibold text-destructive"><span className="inline-flex items-center gap-2"><AlertTriangle className="size-4" />Query failed</span>{isDdlError && <a href="https://supabase.com/dashboard/project/stbswcnsitztbusqrdhi/sql/new" target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-[13px] text-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-primary">Open Supabase SQL editor<ExternalLink className="size-3.5" /></a>}</div>
      <pre className="whitespace-pre-wrap break-words font-mono text-[13px] text-destructive">{result.error}</pre>
      {isDdlError && <div className="space-y-1 border-l-2 border-warning pl-3 text-[13px] text-secondary-foreground"><p className="inline-flex items-center gap-1.5 font-semibold text-foreground"><Code className="size-4 text-warning" />DDL operations</p><p>Run schema changes through Supabase Studio with the appropriate administrator access.</p></div>}
    </div>
  }

  return <section className="min-w-0" aria-label="SQL query results">
    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 text-[13px]">
      <div className="flex flex-wrap items-center gap-3 text-secondary-foreground">
        <span className="inline-flex items-center gap-1.5 font-semibold text-success"><Check className="size-4" />Succeeded</span>
        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums"><Clock className="size-3.5" />{result.executionTimeMs ?? 0} ms</span>
        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums"><Database className="size-3.5" />{(result.rowCount ?? rows.length).toLocaleString()} rows</span>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={handleCopyJson} disabled={rows.length === 0} className="h-9 gap-1.5 text-[13px]">{copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}{copied ? "Copied" : "Copy JSON"}</Button>
        <Button variant="outline" size="sm" onClick={handleExportCsv} disabled={rows.length === 0} className="h-9 gap-1.5 text-[13px]"><Download className="size-4" />Export CSV</Button>
      </div>
    </div>
    {rows.length === 0 ? <p className="py-8 text-center text-[13px] text-secondary-foreground">{result.message || "No rows returned."}</p> : <DataTable table={table} label="SQL query result rows" stickyHeader containerClassName="max-h-[360px] overflow-auto" tableClassName="min-w-max font-mono" />}
  </section>
}

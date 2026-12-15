"use client"


import { Input } from "@workspace/ui/components/input"
import { useMemo, useRef, useState } from "react"
import { ArrowDown, ArrowUp, ArrowUpDown, Check, Clipboard, KeyRound, Pencil, Save, Trash2, X } from "lucide-react"
import { columnResizingFeature, columnSizingFeature, createColumnHelper, rowSortingFeature, tableFeatures, useTable, type ColumnSizingState, type SortingState } from "@tanstack/react-table"
import { useVirtualizer } from "@tanstack/react-virtual"
import { Button } from "@workspace/ui/components/button"
import { Checkbox } from "@workspace/ui/components/checkbox"
import { CustomSelect } from "@workspace/ui/components/custom-select"
import { DataTable, type DataTableVirtualItem } from "@workspace/ui/components/data-table"
import { toast } from "@workspace/ui/components/toaster"
import type { ColumnMeta, TableMeta } from "../types"
import { formatDatabaseCell, getColumnTypeLabel, getDatabaseCellText } from "./database-cell-formatter"

type DatabaseRow = Record<string, unknown>
type CellEdit = { rowKey: string; column: string; value: string }
type InspectedCell = { row: DatabaseRow; column: ColumnMeta; value: unknown }
const databaseGridFeatures = tableFeatures({ columnSizingFeature, columnResizingFeature, rowSortingFeature })
const databaseColumn = createColumnHelper<typeof databaseGridFeatures, DatabaseRow>()

function parseCellValue(raw: string, column: ColumnMeta): unknown {
  const type = (column.format || column.type).toLowerCase()
  if (raw === "") return null
  if (type.includes("bool")) return raw === "true"
  if (/int|numeric|decimal|float|double|real/.test(type)) {
    const value = Number(raw)
    if (!Number.isFinite(value)) throw new Error("Enter a valid number.")
    return value
  }
  return raw
}

function CellValue({
  column, value, editing, onBeginEdit, onEditChange, onSaveEdit, onCancelEdit,
  onInspect, isSaving,
}: {
  column: ColumnMeta
  value: unknown
  editing: boolean
  onBeginEdit: () => void
  onEditChange: (value: string) => void
  onSaveEdit: () => void
  onCancelEdit: () => void
  onInspect: () => void
  isSaving: boolean
}) {
  const type = (column.format || column.type).toLowerCase()
  const canEditInline = !column.isPrimaryKey && !type.includes("json") && !type.includes("array") && !type.includes("object")
  if (editing) {
    return <div className="flex min-w-40 items-center gap-1.5" onClick={(event) => event.stopPropagation()}>
      {type.includes("bool") ? <CustomSelect autoFocus value={String(value ?? "")} onChange={onEditChange} options={[{ value: "", label: "NULL" }, { value: "true", label: "TRUE" }, { value: "false", label: "FALSE" }]} variant="outline" size="xs" width="auto" ariaLabel={`Edit ${column.name}`} className="min-w-24" /> : <Input autoFocus type={/int|numeric|decimal|float|double|real/.test(type) ? "number" : "text"} step="any" value={String(value ?? "")} onChange={(event) => onEditChange(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); onSaveEdit() } if (event.key === "Escape") onCancelEdit() }} aria-label={`Edit ${column.name}`} className="h-8 min-w-24 flex-1 rounded border border-input bg-background px-2 font-mono text-[13px] text-foreground focus-visible:outline-2 focus-visible:outline-primary" />}
      <button type="button" disabled={isSaving} onClick={onSaveEdit} title="Save cell" aria-label="Save cell edit" className="inline-flex size-8 items-center justify-center rounded text-primary hover:bg-primary/10 disabled:opacity-60"><Check className="size-4" /></button>
      <button type="button" disabled={isSaving} onClick={onCancelEdit} title="Cancel edit" aria-label="Cancel cell edit" className="inline-flex size-8 items-center justify-center rounded text-secondary-foreground hover:bg-secondary"><X className="size-4" /></button>
    </div>
  }
  return <div className="group/cell flex min-h-7 min-w-0 items-center gap-1.5" onDoubleClick={() => canEditInline && onBeginEdit()}>
    <button type="button" onClick={onInspect} title="Inspect cell value" className="min-w-0 flex-1 cursor-text text-left focus-visible:outline-2 focus-visible:outline-primary">{formatDatabaseCell(value, column.name)}</button>
    {!column.isPrimaryKey && <button type="button" onClick={onBeginEdit} aria-label={`Edit ${column.name}`} title="Edit this cell" className="inline-flex size-7 shrink-0 items-center justify-center rounded text-secondary-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"><Pencil className="size-3.5" /></button>}
    {value !== null && value !== undefined && (typeof value === "object" || String(value).length > 80) && <button type="button" onClick={onInspect} aria-label={`Inspect ${column.name}`} title="Open cell inspector" className="inline-flex size-7 shrink-0 items-center justify-center rounded text-secondary-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"><Clipboard className="size-3.5" /></button>}
  </div>
}

export function DatabaseGrid({
  tableMeta, rows, totalCount, page, limit, sorting, onSortingChange, error, canEditRows,
  onPageChange, selectedPks, onToggleSelectRow, onToggleSelectAll, onEditRow,
  onDeleteSingle, isLoading, onSaveCell,
}: {
  tableMeta: TableMeta
  rows: DatabaseRow[]
  totalCount: number
  page: number
  limit: number
  sorting: SortingState
  onSortingChange: (sorting: SortingState) => void
  error: string | null
  canEditRows: boolean
  onPageChange: (page: number) => void
  selectedPks: Set<string>
  onToggleSelectRow: (pkValue: string) => void
  onToggleSelectAll: () => void
  onEditRow: (row: DatabaseRow) => void
  onDeleteSingle: (pkValue: string) => void
  isLoading: boolean
  onSaveCell: (row: DatabaseRow, column: string, value: unknown) => Promise<boolean>
}) {
  const [cellEdit, setCellEdit] = useState<CellEdit | null>(null)
  const [inspectedCell, setInspectedCell] = useState<InspectedCell | null>(null)
  const [isSavingCell, setIsSavingCell] = useState(false)
  const [activeCell, setActiveCell] = useState("0:0")
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>({})
  const scrollRef = useRef<HTMLDivElement>(null)
  const primaryKey = tableMeta.primaryKey
  const totalPages = Math.max(1, Math.ceil(totalCount / limit))
  const tableRows = useMemo(() => rows.filter((row) => row && row[primaryKey] !== undefined), [rows, primaryKey])
  const allSelected = tableRows.length > 0 && tableRows.every((row) => selectedPks.has(String(row[primaryKey])))

  const columns = useMemo(() => databaseColumn.columns([
    databaseColumn.display({
      id: "selection",
      header: () => <Checkbox checked={allSelected} disabled={!canEditRows} onCheckedChange={onToggleSelectAll} aria-label="Select all rows on this page" />,
      enableSorting: false,
      enableResizing: false,
      size: 48,
      minSize: 48,
      maxSize: 48,
      cell: ({ row }) => {
        const key = String(row.original[primaryKey])
        return <Checkbox checked={selectedPks.has(key)} disabled={!canEditRows} onCheckedChange={() => onToggleSelectRow(key)} aria-label={`Select row ${key}`} />
      },
    }),
    ...tableMeta.columns.map((column) => databaseColumn.accessor((row) => row[column.name], {
      id: column.name,
      size: column.isPrimaryKey ? 260 : 220,
      minSize: column.isPrimaryKey ? 180 : 120,
      maxSize: 900,
      header: ({ column: tableColumn, header }) => {
        const sorted = tableColumn.getIsSorted()
        const size = tableColumn.getSize()
        return <div className="group/header relative flex min-w-0 items-center gap-2 pr-2" style={{ width: size }}>
          <button type="button" onClick={tableColumn.getToggleSortingHandler()} aria-label={`Sort by ${column.name}${sorted ? `, currently ${sorted}ending` : ""}`} className="flex min-w-0 flex-1 flex-col items-start text-left hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary">
            <span className="flex items-center gap-1.5 whitespace-nowrap text-[13px] font-semibold text-foreground">{column.isPrimaryKey && <KeyRound className="size-3.5 text-primary" aria-label="Primary key" />}{column.name}{sorted === "asc" ? <ArrowUp className="size-3.5" aria-hidden="true" /> : sorted === "desc" ? <ArrowDown className="size-3.5" aria-hidden="true" /> : <ArrowUpDown className="size-3.5 text-muted-foreground" aria-hidden="true" />}</span>
            <span className="font-mono text-[13px] font-normal text-secondary-foreground">{getColumnTypeLabel(column)}</span>
          </button>
          <button type="button" role="separator" aria-orientation="vertical" aria-label={`Resize ${column.name} column`} aria-valuenow={tableColumn.getSize()} aria-valuemin={column.isPrimaryKey ? 180 : 120} aria-valuemax={900} onMouseDown={tableColumn.getCanResize() ? header.getResizeHandler() : undefined} onTouchStart={tableColumn.getCanResize() ? header.getResizeHandler() : undefined} onKeyDown={(event) => { if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return; event.preventDefault(); const next = tableColumn.getSize() + (event.key === "ArrowRight" ? 16 : -16); setColumnSizing((current) => ({ ...current, [column.name]: Math.max(column.isPrimaryKey ? 180 : 120, Math.min(900, next)) })) }} tabIndex={0} className="absolute top-1/2 right-0 h-8 w-1 -translate-y-1/2 cursor-col-resize rounded-full bg-border hover:bg-primary focus-visible:bg-primary focus-visible:outline-none" />
        </div>
      },
      cell: ({ row, getValue }) => {
        const rowData = row.original
        const rowKey = String(rowData[primaryKey])
        const value = getValue()
        const isEditing = cellEdit?.rowKey === rowKey && cellEdit.column === column.name
        const beginEdit = () => {
          if (!canEditRows || column.isPrimaryKey) return
          if (/json|array|object/i.test(column.format || column.type)) {
            onEditRow(rowData)
            return
          }
          setCellEdit({ rowKey, column: column.name, value: value === null || value === undefined ? "" : String(value) })
        }
        return <CellValue column={column} value={isEditing ? cellEdit.value : value} editing={isEditing} onBeginEdit={beginEdit} onEditChange={(nextValue) => setCellEdit((current) => current ? { ...current, value: nextValue } : current)} onCancelEdit={() => setCellEdit(null)} onSaveEdit={async () => {
          if (!cellEdit) return
          setIsSavingCell(true)
          try {
            const parsed = parseCellValue(cellEdit.value, column)
            const saved = await onSaveCell(rowData, column.name, parsed)
            if (saved) setCellEdit(null)
          } catch (saveError) {
            toast.error(saveError instanceof Error ? saveError.message : "Could not save this cell")
          } finally {
            setIsSavingCell(false)
          }
        }} onInspect={() => setInspectedCell({ row: rowData, column, value })} isSaving={isSavingCell} />
      },
    })),
    databaseColumn.display({
      id: "actions",
      header: "Actions",
      enableSorting: false,
      enableResizing: false,
      size: 104,
      minSize: 104,
      maxSize: 104,
      cell: ({ row }) => {
        const key = String(row.original[primaryKey])
        return <div className="flex items-center justify-end gap-1"><Button variant="ghost" size="icon" disabled={!canEditRows} onClick={() => onEditRow(row.original)} aria-label={`Edit row ${key}`} title="Edit row" className="size-9 text-secondary-foreground"><Pencil className="size-4" /></Button><Button variant="ghost" size="icon" disabled={!canEditRows} onClick={() => onDeleteSingle(key)} aria-label={`Delete row ${key}`} title="Delete row" className="size-9 text-destructive"><Trash2 className="size-4" /></Button></div>
      },
    }),
  ]), [allSelected, canEditRows, cellEdit, isSavingCell, onDeleteSingle, onEditRow, onSaveCell, onToggleSelectAll, onToggleSelectRow, primaryKey, selectedPks, tableMeta.columns])

  const table = useTable({
    features: databaseGridFeatures,
    columns,
    data: tableRows,
    state: { sorting, columnSizing },
    onSortingChange: (updater) => onSortingChange(typeof updater === "function" ? updater(sorting) : updater),
    onColumnSizingChange: (updater) => setColumnSizing(typeof updater === "function" ? updater(columnSizing) : updater),
    manualSorting: true,
    enableColumnResizing: true,
    columnResizeMode: "onChange",
    getRowId: (row) => String(row[primaryKey]),
  })
  const virtualizer = useVirtualizer({ count: table.getRowModel().rows.length, getScrollElement: () => scrollRef.current, estimateSize: () => 50, overscan: 8 })
  const virtualRows: DataTableVirtualItem[] = virtualizer.getVirtualItems().map(({ index, start, end, size }) => ({ index, start, end, size }))
  const inspectorValue = inspectedCell ? inspectedCell.value === null || inspectedCell.value === undefined ? "NULL" : typeof inspectedCell.value === "string" ? inspectedCell.value : JSON.stringify(inspectedCell.value, null, 2) : ""
  const inspectedRowId = inspectedCell ? String(inspectedCell.row[primaryKey]) : ""

  return <div className="flex min-h-0 w-full flex-col gap-3">
    <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
      <p className="text-secondary-foreground tabular-nums"><span className="font-semibold text-foreground">{totalCount.toLocaleString()}</span> rows · Page {page} of {totalPages} · {tableMeta.columns.length} columns</p>
      {cellEdit && <span role="status" className="inline-flex items-center gap-1.5 font-medium text-warning"><Save className="size-3.5" />Unsaved cell edit</span>}
      {!canEditRows && !isLoading && <span className="text-secondary-foreground">Read only</span>}
    </div>
    <DataTable
      table={table}
      label={`${tableMeta.name} database grid`}
      isLoading={isLoading}
      error={error ? <span>{error}</span> : undefined}
      emptyState={<p className="px-4 py-10 text-center text-sm text-secondary-foreground">This table has no rows on the current page.</p>}
      stickyHeader
      tableClassName="min-w-full database-grid-table"
      tableStyle={{ width: table.getTotalSize(), minWidth: "100%", tableLayout: "fixed" }}
      containerRef={scrollRef}
      containerClassName="h-[clamp(320px,calc(100dvh-430px),900px)] overflow-auto rounded-md bg-card"
      virtualRows={virtualRows}
      virtualTotalSize={virtualizer.getTotalSize()}
      getHeaderProps={(header) => ({ style: { width: header.column.getSize() } })}
      getRowProps={(row) => ({ className: selectedPks.has(String(row.original[primaryKey])) ? "bg-accent/70" : "" })}
      getCellProps={(cell) => {
        const rowIndex = cell.row.index
        const columnIndex = table.getAllLeafColumns().findIndex((column) => column.id === cell.column.id)
        const active = activeCell === `${rowIndex}:${columnIndex}`
        return {
          style: { width: cell.column.getSize(), overflow: "hidden" },
          tabIndex: active ? 0 : -1,
          "aria-selected": active,
          className: active ? "outline outline-2 -outline-offset-2 outline-primary" : "",
          onClick: () => setActiveCell(`${rowIndex}:${columnIndex}`),
          onKeyDown: (event) => {
            if (event.target !== event.currentTarget) return
            if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
              event.preventDefault()
              const nextRow = Math.max(0, Math.min(table.getRowModel().rows.length - 1, rowIndex + (event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0)))
              const nextColumn = Math.max(0, Math.min(table.getAllLeafColumns().length - 1, columnIndex + (event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0)))
              setActiveCell(`${nextRow}:${nextColumn}`)
              virtualizer.scrollToIndex(nextRow)
              window.requestAnimationFrame(() => scrollRef.current?.querySelector<HTMLElement>(`[data-grid-row="${nextRow}"][data-grid-column="${nextColumn}"]`)?.focus())
            }
            if (event.key === "Enter") {
              const column = tableMeta.columns.find((item) => item.name === cell.column.id)
              if (column) setInspectedCell({ row: cell.row.original, column, value: cell.getValue() })
            }
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "c") {
              event.preventDefault()
              void navigator.clipboard.writeText(getDatabaseCellText(cell.getValue())).then(() => toast.success("Cell copied"))
            }
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "v") {
              event.preventDefault()
              toast.error("Paste into the grid is disabled. Use the validated edit control for this field.")
            }
          },
          onDoubleClick: () => {
            const column = tableMeta.columns.find((item) => item.name === cell.column.id)
            if (!column) return
            if (column.isPrimaryKey) return
            if (/json|array|object/i.test(column.format || column.type)) onEditRow(cell.row.original)
            else setCellEdit({ rowKey: String(cell.row.original[primaryKey]), column: column.name, value: cell.getValue() == null ? "" : String(cell.getValue()) })
          },
          onCopy: (event) => {
            event.preventDefault()
            void navigator.clipboard.writeText(getDatabaseCellText(cell.getValue())).then(() => toast.success("Cell copied"))
          },
          onPaste: (event) => {
            event.preventDefault()
            toast.error("Paste into the grid is disabled. Use the validated edit control for this field.")
          },
        }
      }}
      footer={<div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-3 py-2.5 text-[13px]">
        <span className="text-secondary-foreground tabular-nums">Showing {tableRows.length} rows · {totalCount.toLocaleString()} total</span>
        <div className="flex items-center gap-2"><Button variant="outline" size="sm" disabled={page <= 1 || isLoading} onClick={() => onPageChange(page - 1)}>Previous</Button><span className="min-w-20 text-center font-mono text-secondary-foreground tabular-nums">{page} / {totalPages}</span><Button variant="outline" size="sm" disabled={page >= totalPages || isLoading} onClick={() => onPageChange(page + 1)}>Next</Button></div>
      </div>}
    />
    {inspectedCell && <section className="border-t border-border pt-3" aria-label="Cell inspector"><div className="mb-2 flex flex-wrap items-center justify-between gap-2"><div className="text-[13px]"><span className="font-semibold text-foreground">{inspectedCell.column.name}</span><span className="mx-2 text-muted-foreground">·</span><span className="font-mono text-secondary-foreground">{getColumnTypeLabel(inspectedCell.column)}</span><span className="mx-2 text-muted-foreground">·</span><span className="font-mono text-secondary-foreground">{inspectedRowId}</span></div><div className="flex items-center gap-1"><Button type="button" variant="ghost" size="sm" onClick={() => void navigator.clipboard.writeText(inspectorValue).then(() => toast.success("Value copied"))}>Copy value</Button><Button type="button" variant="ghost" size="icon" aria-label="Close cell inspector" onClick={() => setInspectedCell(null)}><X className="size-4" /></Button></div></div><pre className="max-h-52 overflow-auto whitespace-pre-wrap break-words rounded-md bg-secondary p-3 font-mono text-[13px] leading-5 text-foreground">{inspectorValue}</pre></section>}
  </div>
}

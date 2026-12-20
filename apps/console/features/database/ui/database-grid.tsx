"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useTable, type ColumnSizingState, type SortingState } from "@tanstack/react-table"
import { useVirtualizer } from "@tanstack/react-virtual"
import { DataTable, type DataTableVirtualItem } from "@workspace/ui/components/data-table"
import { toast } from "@workspace/ui/components/toaster"
import type { ColumnMeta, TableMeta } from "../model/types"
import { DatabaseCellModal } from "./database-cell-modal"
import { DatabasePendingBar } from "./database-pending-bar"
import { DatabaseGridFooter, DatabaseGridStatus } from "./database-grid-status"
import { handleGridCellKeyDown, handleGridCellPaste } from "./database-grid-keyboard"
import {
  buildDatabaseGridColumns,
  databaseGridFeatures,
  parseScalarValue,
  shouldUseModalEditor,
  type DatabaseRow,
  type InlineEdit,
} from "./database-grid-columns"

type ModalEdit = { rowKey: string; row: DatabaseRow; column: ColumnMeta; value: unknown }

export function DatabaseGrid({
  tableMeta, rows, totalCount, page, limit, sorting, onSortingChange, error, canEditRows,
  onPageChange, selectedPks, onToggleSelectRow, onToggleSelectAll, onEditRow,
  onDeleteSingle, isLoading, onSaveBatchRows,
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
  onSaveBatchRows: (updates: Array<{ row: DatabaseRow; changes: Record<string, unknown> }>) => Promise<boolean>
}) {
  const [inlineEdit, setInlineEdit] = useState<InlineEdit | null>(null)
  const [modalEdit, setModalEdit] = useState<ModalEdit | null>(null)
  const [pendingChanges, setPendingChanges] = useState<Record<string, Record<string, unknown>>>({})
  const [isSavingBatch, setIsSavingBatch] = useState(false)
  const [activeCell, setActiveCell] = useState("0:0")
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>({})
  const scrollRef = useRef<HTMLDivElement>(null)
  const primaryKey = tableMeta.primaryKey
  const totalPages = Math.max(1, Math.ceil(totalCount / limit))

  useEffect(() => {
    setPendingChanges({})
    setInlineEdit(null)
    setModalEdit(null)
  }, [tableMeta.name])

  const tableRows = useMemo(
    () => rows.filter((row) => row && row[primaryKey] !== undefined),
    [rows, primaryKey]
  )
  const allSelected =
    tableRows.length > 0 && tableRows.every((row) => selectedPks.has(String(row[primaryKey])))

  const stageChange = useCallback(
    (rowKey: string, columnName: string, nextValue: unknown, originalValue: unknown) => {
      setPendingChanges((prev) => {
        const next = { ...prev }
        const rowChanges = { ...(next[rowKey] || {}) }
        if (
          Object.is(nextValue, originalValue) ||
          JSON.stringify(nextValue) === JSON.stringify(originalValue)
        ) {
          delete rowChanges[columnName]
        } else {
          rowChanges[columnName] = nextValue
        }
        if (Object.keys(rowChanges).length === 0) delete next[rowKey]
        else next[rowKey] = rowChanges
        return next
      })
    },
    []
  )

  const commitInlineEdit = useCallback(
    (edit: InlineEdit, rowData: DatabaseRow) => {
      try {
        const parsed = parseScalarValue(edit.value, edit.column)
        stageChange(edit.rowKey, edit.column.name, parsed, rowData[edit.column.name])
        setInlineEdit(null)
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Invalid value")
      }
    },
    [stageChange]
  )

  const openCellEditor = (rowData: DatabaseRow, column: ColumnMeta) => {
    const rowKey = String(rowData[primaryKey])
    const rowPending = pendingChanges[rowKey]
    const currentValue =
      rowPending !== undefined && column.name in rowPending
        ? rowPending[column.name]
        : rowData[column.name]

    if (!canEditRows || column.isPrimaryKey) {
      if (shouldUseModalEditor(column, currentValue)) {
        setModalEdit({ rowKey, row: rowData, column, value: currentValue })
      }
      return
    }
    if (shouldUseModalEditor(column, currentValue)) {
      setInlineEdit(null)
      setModalEdit({ rowKey, row: rowData, column, value: currentValue })
      return
    }
    setInlineEdit({ rowKey, column, value: currentValue == null ? "" : String(currentValue) })
  }

  const changedRowsCount = Object.keys(pendingChanges).length
  const changedCellsCount = Object.values(pendingChanges).reduce(
    (sum, obj) => sum + Object.keys(obj).length,
    0
  )

  const handleSavePending = async () => {
    const updates = Object.entries(pendingChanges)
      .map(([rowKey, changes]) => {
        const row = tableRows.find((r) => String(r[primaryKey]) === rowKey)
        return row ? { row, changes } : null
      })
      .filter((item): item is { row: DatabaseRow; changes: Record<string, unknown> } =>
        Boolean(item)
      )
    if (updates.length === 0) return

    setIsSavingBatch(true)
    try {
      const ok = await onSaveBatchRows(updates)
      if (ok) setPendingChanges({})
    } finally {
      setIsSavingBatch(false)
    }
  }

  const columns = useMemo(
    () =>
      buildDatabaseGridColumns({
        tableMeta, primaryKey, allSelected, canEditRows, selectedPks, pendingChanges,
        inlineEdit, setInlineEdit, commitInlineEdit, onToggleSelectAll,
        onToggleSelectRow, onEditRow, onDeleteSingle,
      }),
    [allSelected, canEditRows, commitInlineEdit, inlineEdit, onDeleteSingle, onEditRow, onToggleSelectAll, onToggleSelectRow, pendingChanges, primaryKey, selectedPks, tableMeta]
  )

  const table = useTable({
    features: databaseGridFeatures,
    columns,
    data: tableRows,
    state: { sorting, columnSizing },
    onSortingChange: (u) => onSortingChange(typeof u === "function" ? u(sorting) : u),
    onColumnSizingChange: (u) => setColumnSizing(typeof u === "function" ? u(columnSizing) : u),
    manualSorting: true,
    enableColumnResizing: true,
    columnResizeMode: "onChange",
    getRowId: (row) => String(row[primaryKey]),
  })

  const virtualizer = useVirtualizer({ count: table.getRowModel().rows.length, getScrollElement: () => scrollRef.current, estimateSize: () => 44, overscan: 8 })
  const virtualRows: DataTableVirtualItem[] = virtualizer.getVirtualItems().map(({ index, start, end, size }) => ({ index, start, end, size }))

  return (
    <div className="flex min-h-0 w-full flex-col gap-2">
      <DatabaseGridStatus
        totalCount={totalCount}
        page={page}
        totalPages={totalPages}
        columnCount={tableMeta.columns.length}
        canEditRows={canEditRows}
      />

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
        containerClassName="h-[clamp(360px,calc(100dvh-340px),920px)] overflow-auto border-t border-border bg-background"
        virtualRows={virtualRows}
        virtualTotalSize={virtualizer.getTotalSize()}
        getHeaderProps={(header) => ({ style: { width: header.column.getSize() } })}
        getRowProps={(row) => ({
          className: selectedPks.has(String(row.original[primaryKey])) ? "bg-accent/60" : "",
        })}
        getCellProps={(cell) => {
          const rowIndex = cell.row.index
          const columnIndex = table.getAllLeafColumns().findIndex((c) => c.id === cell.column.id)
          const active = activeCell === `${rowIndex}:${columnIndex}`
          const rowKey = String(cell.row.original[primaryKey])
          const isDirty = pendingChanges[rowKey]?.[cell.column.id] !== undefined
          return {
            style: { width: cell.column.getSize(), overflow: "hidden" },
            tabIndex: active ? 0 : -1,
            "aria-selected": active,
            className: `${isDirty ? "bg-amber-500/10 ring-1 ring-inset ring-amber-500/40" : ""} ${active ? "outline outline-2 -outline-offset-2 outline-primary" : ""}`,
            onClick: () => setActiveCell(`${rowIndex}:${columnIndex}`),
            onDoubleClick: () => {
              const col = tableMeta.columns.find((item) => item.name === cell.column.id)
              if (col) openCellEditor(cell.row.original, col)
            },
            onKeyDown: (event) => {
              const col = tableMeta.columns.find((item) => item.name === cell.column.id)
              handleGridCellKeyDown({
                event,
                rowIndex,
                columnIndex,
                totalRowsCount: table.getRowModel().rows.length,
                totalColsCount: table.getAllLeafColumns().length,
                column: col,
                rowData: cell.row.original,
                cellValue: isDirty ? pendingChanges[rowKey]?.[cell.column.id] : cell.getValue(),
                moveFocus: (nextRow, nextCol) => {
                  setActiveCell(`${nextRow}:${nextCol}`)
                  virtualizer.scrollToIndex(nextRow)
                  window.requestAnimationFrame(() =>
                    scrollRef.current
                      ?.querySelector<HTMLElement>(`[data-grid-row="${nextRow}"][data-grid-column="${nextCol}"]`)
                      ?.focus()
                  )
                },
                openCellEditor,
              })
            },
            onPaste: (event) => {
              const col = tableMeta.columns.find((item) => item.name === cell.column.id)
              handleGridCellPaste({
                event,
                canEditRows,
                column: col,
                rowKey,
                originalValue: cell.row.original[cell.column.id],
                stageChange,
              })
            },
          }
        }}
        footer={
          <DatabaseGridFooter
            displayedRows={tableRows.length}
            totalCount={totalCount}
            page={page}
            totalPages={totalPages}
            isLoading={isLoading}
            onPageChange={onPageChange}
          />
        }
      />

      {modalEdit && (
        <DatabaseCellModal
          open
          rowId={modalEdit.rowKey}
          column={modalEdit.column}
          initialValue={modalEdit.value}
          readOnly={!canEditRows || modalEdit.column.isPrimaryKey}
          onClose={() => setModalEdit(null)}
          onApply={(nextValue) =>
            stageChange(modalEdit.rowKey, modalEdit.column.name, nextValue, modalEdit.row[modalEdit.column.name])
          }
        />
      )}

      <DatabasePendingBar
        changedCellsCount={changedCellsCount}
        changedRowsCount={changedRowsCount}
        isSaving={isSavingBatch}
        onDiscard={() => setPendingChanges({})}
        onSave={handleSavePending}
      />
    </div>
  )
}

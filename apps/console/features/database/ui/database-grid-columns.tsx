"use client"

import { IconArrowDown as ArrowDown, IconArrowUp as ArrowUp, IconArrowsUpDown as ArrowUpDown, IconKey as KeyRound, IconPencil as Pencil, IconTrash as Trash2 } from "@workspace/ui/icons"
import {
  columnResizingFeature,
  columnSizingFeature,
  createColumnHelper,
  rowSortingFeature,
  tableFeatures,
} from "@tanstack/react-table"
import { Button } from "@workspace/ui/components/button"
import { Checkbox } from "@workspace/ui/components/checkbox"
import { CustomSelect } from "@workspace/ui/components/custom-select"
import type { ColumnMeta, TableMeta } from "../model/types"
import { isImeComposing } from "@/lib/keyboard-utils"
import { formatDatabaseCell, getColumnTypeLabel } from "./database-cell-formatter"

export type DatabaseRow = Record<string, unknown>
export type InlineEdit = { rowKey: string; column: ColumnMeta; value: string }

export const databaseGridFeatures = tableFeatures({
  columnSizingFeature,
  columnResizingFeature,
  rowSortingFeature,
})

const databaseColumn = createColumnHelper<typeof databaseGridFeatures, DatabaseRow>()
const LONG_TEXT_COL_PATTERN = /(content|body|description|excerpt|markdown|mdx|html|json|payload|config|meta)/i

export function shouldUseModalEditor(column: ColumnMeta, value: unknown): boolean {
  const type = (column.format || column.type).toLowerCase()
  if (/json|array|object/.test(type)) return true
  if (LONG_TEXT_COL_PATTERN.test(column.name)) return true
  if (typeof value === "object" && value !== null) return true
  if (typeof value === "string" && (value.length >= 80 || value.includes("\n"))) return true
  return false
}

export function parseScalarValue(raw: string, column: ColumnMeta): unknown {
  const type = (column.format || column.type).toLowerCase()
  if (raw === "") return null
  if (type.includes("bool")) return raw === "true"
  if (/int|numeric|decimal|float|double|real/.test(type)) {
    const num = Number(raw)
    if (!Number.isFinite(num)) throw new Error("Enter a valid number.")
    return num
  }
  return raw
}

interface BuildColumnsParams {
  tableMeta: TableMeta
  primaryKey: string
  allSelected: boolean
  canEditRows: boolean
  selectedPks: Set<string>
  pendingChanges: Record<string, Record<string, unknown>>
  inlineEdit: InlineEdit | null
  setInlineEdit: React.Dispatch<React.SetStateAction<InlineEdit | null>>
  commitInlineEdit: (edit: InlineEdit, rowData: DatabaseRow) => void
  onToggleSelectAll: () => void
  onToggleSelectRow: (pkValue: string) => void
  onEditRow: (row: DatabaseRow) => void
  onDeleteSingle: (pkValue: string) => void
}

export function buildDatabaseGridColumns({
  tableMeta,
  primaryKey,
  allSelected,
  canEditRows,
  selectedPks,
  pendingChanges,
  inlineEdit,
  setInlineEdit,
  commitInlineEdit,
  onToggleSelectAll,
  onToggleSelectRow,
  onEditRow,
  onDeleteSingle,
}: BuildColumnsParams) {
  return databaseColumn.columns([
    databaseColumn.display({
      id: "selection",
      header: () => (
        <Checkbox
          checked={allSelected}
          disabled={!canEditRows}
          onCheckedChange={onToggleSelectAll}
          aria-label="Select all rows"
        />
      ),
      enableSorting: false,
      enableResizing: false,
      size: 44,
      minSize: 44,
      maxSize: 44,
      cell: ({ row }) => {
        const key = String(row.original[primaryKey])
        return (
          <Checkbox
            checked={selectedPks.has(key)}
            disabled={!canEditRows}
            onCheckedChange={() => onToggleSelectRow(key)}
            aria-label={`Select row ${key}`}
          />
        )
      },
    }),
    ...tableMeta.columns.map((column) =>
      databaseColumn.accessor((row) => row[column.name], {
        id: column.name,
        size: column.isPrimaryKey ? 240 : 210,
        minSize: column.isPrimaryKey ? 160 : 110,
        maxSize: 900,
        header: ({ column: tableColumn, header }) => {
          const sorted = tableColumn.getIsSorted()
          return (
            <div
              className="group/header relative flex min-w-0 items-center gap-2 pr-2"
              style={{ width: tableColumn.getSize() }}
            >
              <button
                type="button"
                onClick={tableColumn.getToggleSortingHandler()}
                className="flex min-w-0 flex-1 cursor-pointer flex-col items-start text-left hover:text-foreground"
              >
                <span className="flex items-center gap-1.5 whitespace-nowrap text-[13px] font-semibold text-foreground">
                  {column.isPrimaryKey && <KeyRound className="size-3.5 text-primary" />}
                  {column.name}
                  {sorted === "asc" ? (
                    <ArrowUp className="size-3.5" />
                  ) : sorted === "desc" ? (
                    <ArrowDown className="size-3.5" />
                  ) : (
                    <ArrowUpDown className="size-3 text-muted-foreground opacity-50" />
                  )}
                </span>
                <span className="font-mono text-[11px] font-normal text-muted-foreground">
                  {getColumnTypeLabel(column)}
                </span>
              </button>
              <button
                type="button"
                role="separator"
                aria-orientation="vertical"
                aria-label={`Resize ${column.name}`}
                onMouseDown={tableColumn.getCanResize() ? header.getResizeHandler() : undefined}
                onTouchStart={tableColumn.getCanResize() ? header.getResizeHandler() : undefined}
                className="absolute top-1/2 right-0 h-6 w-1 -translate-y-1/2 cursor-col-resize rounded-full bg-border opacity-0 transition-opacity hover:bg-primary group-hover/header:opacity-100"
              />
            </div>
          )
        },
        cell: ({ row, getValue }) => {
          const rowData = row.original
          const rowKey = String(rowData[primaryKey])
          const rowPending = pendingChanges[rowKey]
          const hasPending = rowPending !== undefined && column.name in rowPending
          const displayValue = hasPending ? rowPending[column.name] : getValue()
          const isEditing = inlineEdit?.rowKey === rowKey && inlineEdit.column.name === column.name
          const type = (column.format || column.type).toLowerCase()

          if (isEditing) {
            return (
              <div onClick={(e) => e.stopPropagation()} className="w-full">
                {type.includes("bool") ? (
                  <CustomSelect
                    autoFocus
                    value={inlineEdit.value}
                    onChange={(val) => commitInlineEdit({ ...inlineEdit, value: val }, rowData)}
                    options={[
                      { value: "", label: "NULL" },
                      { value: "true", label: "TRUE" },
                      { value: "false", label: "FALSE" },
                    ]}
                    variant="outline"
                    size="xs"
                    width="auto"
                  />
                ) : (
                  <input
                    autoFocus
                    data-borderless-input
                    type={/int|numeric|decimal|float|double|real/.test(type) ? "number" : "text"}
                    step="any"
                    value={inlineEdit.value}
                    onChange={(e) =>
                      setInlineEdit((cur) => (cur ? { ...cur, value: e.target.value } : cur))
                    }
                    onBlur={() => commitInlineEdit(inlineEdit, rowData)}
                    onKeyDown={(e) => {
                      if (isImeComposing(e)) return
                      if (e.key === "Enter") {
                        e.preventDefault()
                        commitInlineEdit(inlineEdit, rowData)
                      }
                      if (e.key === "Escape") {
                        e.preventDefault()
                        setInlineEdit(null)
                      }
                    }}
                    className="h-full w-full border-0 bg-transparent p-0 font-mono text-[13px] text-foreground outline-none"
                  />
                )}
              </div>
            )
          }

          return (
            <div className="min-h-5 w-full truncate select-none">
              {formatDatabaseCell(displayValue, column.name)}
            </div>
          )
        },
      })
    ),
    databaseColumn.display({
      id: "actions",
      header: "",
      enableSorting: false,
      enableResizing: false,
      size: 80,
      minSize: 80,
      maxSize: 80,
      cell: ({ row }) => {
        const key = String(row.original[primaryKey])
        return (
          <div className="flex items-center justify-end gap-0.5">
            <Button
              variant="ghost"
              size="icon"
              disabled={!canEditRows}
              onClick={() => onEditRow(row.original)}
              title="Edit full row"
              className="size-7 cursor-pointer text-muted-foreground hover:text-foreground"
            >
              <Pencil className="size-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              disabled={!canEditRows}
              onClick={() => onDeleteSingle(key)}
              title="Delete row"
              className="size-7 cursor-pointer text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        )
      },
    }),
  ])
}

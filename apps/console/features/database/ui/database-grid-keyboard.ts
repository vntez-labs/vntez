import { toast } from "@workspace/ui/components/toaster"
import { isImeComposing } from "@/lib/keyboard-utils"
import type { ColumnMeta } from "../model/types"
import { getDatabaseCellText } from "./database-cell-formatter"
import { parseScalarValue, type DatabaseRow } from "./database-grid-columns"

export function handleGridCellKeyDown({
  event,
  rowIndex,
  columnIndex,
  totalRowsCount,
  totalColsCount,
  column,
  rowData,
  cellValue,
  moveFocus,
  openCellEditor,
}: {
  event: React.KeyboardEvent<HTMLElement>
  rowIndex: number
  columnIndex: number
  totalRowsCount: number
  totalColsCount: number
  column?: ColumnMeta
  rowData: DatabaseRow
  cellValue: unknown
  moveFocus: (nextRow: number, nextCol: number) => void
  openCellEditor: (row: DatabaseRow, col: ColumnMeta) => void
}) {
  if (event.target !== event.currentTarget || isImeComposing(event)) return

  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
    event.preventDefault()
    const nextRow = Math.max(
      0,
      Math.min(
        totalRowsCount - 1,
        rowIndex + (event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0)
      )
    )
    const nextCol = Math.max(
      0,
      Math.min(
        totalColsCount - 1,
        columnIndex + (event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0)
      )
    )
    moveFocus(nextRow, nextCol)
    return
  }

  if (event.key === "Tab") {
    event.preventDefault()
    const flat = rowIndex * totalColsCount + columnIndex + (event.shiftKey ? -1 : 1)
    const clamped = Math.max(0, Math.min(totalRowsCount * totalColsCount - 1, flat))
    moveFocus(Math.floor(clamped / totalColsCount), clamped % totalColsCount)
    return
  }

  if ((event.key === "Enter" || event.key === "F2") && column) {
    event.preventDefault()
    openCellEditor(rowData, column)
    return
  }

  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "c") {
    event.preventDefault()
    void navigator.clipboard
      .writeText(getDatabaseCellText(cellValue))
      .then(() => toast.success("Copied"))
  }
}

export function handleGridCellPaste({
  event,
  canEditRows,
  column,
  rowKey,
  originalValue,
  stageChange,
}: {
  event: React.ClipboardEvent<HTMLElement>
  canEditRows: boolean
  column?: ColumnMeta
  rowKey: string
  originalValue: unknown
  stageChange: (rowKey: string, colName: string, nextVal: unknown, origVal: unknown) => void
}) {
  if (event.target !== event.currentTarget || !canEditRows || !column || column.isPrimaryKey) {
    return
  }
  event.preventDefault()
  const raw = event.clipboardData.getData("text/plain")
  try {
    const typeStr = (column.format || column.type).toLowerCase()
    const parsed = /json|array|object/.test(typeStr)
      ? raw.trim() === ""
        ? null
        : JSON.parse(raw)
      : parseScalarValue(raw, column)
    stageChange(rowKey, column.name, parsed, originalValue)
    toast.success(`Pasted into ${column.name}`)
  } catch (err) {
    toast.error(err instanceof Error ? err.message : "Invalid pasted value")
  }
}

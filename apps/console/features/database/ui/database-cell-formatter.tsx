import type { ColumnMeta } from "../model/types"

export function getColumnTypeLabel(column: ColumnMeta) {
  return column.format || column.type
}

export function getDatabaseCellText(value: unknown) {
  if (value === null || value === undefined) return "NULL"
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE"
  if (typeof value === "object") {
    if (Array.isArray(value)) return `Array (${value.length})`
    return "JSON object"
  }
  if (value === "") return "Empty string"
  return String(value)
}

export function formatDatabaseCell(value: unknown, columnName: string) {
  if (value === null || value === undefined) {
    return <span className="font-mono text-[13px] italic text-secondary-foreground">NULL</span>
  }
  if (typeof value === "boolean") {
    return <span className="font-mono text-[13px] font-medium text-foreground">{value ? "TRUE" : "FALSE"}</span>
  }
  if (typeof value === "object") {
    const preview = getDatabaseCellText(value)
    return <span title="Open the cell inspector to view this value" className="font-mono text-[13px] text-foreground">{preview}</span>
  }
  if (typeof value === "number") {
    return <span className="font-mono text-[13px] text-foreground tabular-nums">{value.toLocaleString("vi-VN")}</span>
  }
  const text = String(value)
  const identifier = columnName === "id" || columnName.endsWith("_id")
  return <span title={text} className={`block max-w-[420px] truncate text-[13px] text-foreground ${identifier ? "font-mono" : ""}`}>{text || <span className="italic text-secondary-foreground">Empty string</span>}</span>
}

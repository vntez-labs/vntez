"use client"

import type { CSSProperties, HTMLAttributes, Ref, ReactNode } from "react"
import type { Cell, Header, ReactTable, RowData, Row, TableFeatures } from "@tanstack/react-table"

export type DataTableRow<TFeatures extends TableFeatures, TData extends RowData> =
  Row<TFeatures, TData>

export interface DataTableVirtualItem {
  index: number
  start: number
  end: number
  size: number
}

export function DataTableSortHeader({
  column,
  label,
}: {
  column: {
    getIsSorted: () => false | "asc" | "desc"
    getToggleSortingHandler: () => ((event: unknown) => void) | undefined
  }
  label: string
}) {
  const direction = column.getIsSorted()
  return (
    <button
      type="button"
      onClick={column.getToggleSortingHandler()}
      className="inline-flex items-center gap-1.5 rounded-sm text-left hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
    >
      {label}
      {direction && (
        <span aria-label={direction === "asc" ? "ascending" : "descending"}>
          {direction === "asc" ? "↑" : "↓"}
        </span>
      )}
    </button>
  )
}

export interface DataTableProps<
  TFeatures extends TableFeatures,
  TData extends RowData,
> {
  table: ReactTable<TFeatures, TData>
  label: string
  isLoading?: boolean
  error?: ReactNode
  emptyState?: ReactNode
  loadingState?: ReactNode
  footer?: ReactNode
  stickyHeader?: boolean
  tableClassName?: string
  tableStyle?: CSSProperties
  containerClassName?: string
  containerRef?: Ref<HTMLDivElement>
  virtualRows?: DataTableVirtualItem[]
  virtualTotalSize?: number
  onRowClick?: (row: TData) => void
  getRowProps?: (row: DataTableRow<TFeatures, TData>) => HTMLAttributes<HTMLTableRowElement>
  getHeaderProps?: (header: Header<TFeatures, TData>) => HTMLAttributes<HTMLTableCellElement>
  getCellProps?: (cell: Cell<TFeatures, TData>) => HTMLAttributes<HTMLTableCellElement>
}

export function DataTable<
  TFeatures extends TableFeatures,
  TData extends RowData,
>({
  table,
  label,
  isLoading = false,
  error,
  emptyState,
  loadingState,
  footer,
  stickyHeader = false,
  tableClassName,
  tableStyle,
  containerClassName,
  containerRef,
  virtualRows,
  virtualTotalSize,
  onRowClick,
  getRowProps,
  getHeaderProps,
  getCellProps,
}: DataTableProps<TFeatures, TData>) {
  const rows = table.getRowModel().rows
  const columnCount = Math.max(1, table.getAllLeafColumns().length)

  return (
    <div className="w-full min-w-0">
      <div ref={containerRef} className={`w-full min-w-0 overflow-x-auto ${containerClassName ?? ""}`} role="region" aria-label={label}>
        <table className={`w-full text-left ${tableClassName ?? ""}`} style={tableStyle} aria-busy={isLoading}>
          <thead className={stickyHeader ? "sticky top-0 z-10" : undefined}>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => {
                  const props = getHeaderProps?.(header)
                  return <th key={header.id} {...props} colSpan={header.colSpan} scope="col" className={`border-b border-border bg-secondary px-3 py-2.5 text-[13px] font-semibold text-secondary-foreground ${props?.className ?? ""}`}>
                    {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                  </th>
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {isLoading && rows.length === 0 ? (
              <tr>
                <td colSpan={columnCount}>
                  {loadingState ?? <p role="status" className="px-4 py-8 text-center text-[13px] text-secondary-foreground">Loading {label.toLowerCase()}…</p>}
                </td>
              </tr>
            ) : error && rows.length === 0 ? (
              <tr>
                <td colSpan={columnCount}>
                  <div role="alert" className="px-4 py-8 text-center text-[13px] text-destructive">{error}</div>
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={columnCount}>
                  {emptyState ?? <p className="px-4 py-8 text-center text-[13px] text-secondary-foreground">No {label.toLowerCase()} to display.</p>}
                </td>
              </tr>
            ) : (
              <>
              {virtualRows && virtualRows.length > 0 && virtualRows[0]!.start > 0 && <tr aria-hidden="true"><td colSpan={columnCount} className="!border-0 !p-0" style={{ height: virtualRows[0]!.start }} /></tr>}
              {(virtualRows ? virtualRows.map((item) => ({ item, row: rows[item.index] })) : rows.map((row) => ({ row, item: undefined }))).map(({ row, item }) => {
                if (!row) return null
                const props = getRowProps?.(row)
                return (
                  <tr
                    key={row.id}
                    {...props}
                    style={{ height: item?.size ?? props?.style?.height, ...props?.style }}
                    onClick={onRowClick ? () => onRowClick(row.original) : props?.onClick}
                    className={`border-b border-border/70 hover:bg-secondary/60 ${onRowClick ? "cursor-pointer focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-[-2px]" : ""} ${props?.className ?? ""}`}
                    tabIndex={onRowClick ? 0 : props?.tabIndex}
                    onKeyDown={(event) => {
                      props?.onKeyDown?.(event)
                      if (!event.defaultPrevented && onRowClick && (event.key === "Enter" || event.key === " ")) {
                        event.preventDefault()
                        onRowClick(row.original)
                      }
                    }}
                  >
                    {row.getAllCells().map((cell, columnIndex) => {
                      const cellProps = getCellProps?.(cell)
                      return <td key={cell.id} data-grid-row={row.index} data-grid-column={columnIndex} {...cellProps} className={`px-3 py-2.5 align-middle text-[13px] text-foreground ${cellProps?.className ?? ""}`}>
                        <table.FlexRender cell={cell} />
                      </td>
                    })}
                  </tr>
                )
              })}
              {virtualRows && virtualRows.length > 0 && virtualTotalSize !== undefined && virtualTotalSize > virtualRows[virtualRows.length - 1]!.end && <tr aria-hidden="true"><td colSpan={columnCount} className="!border-0 !p-0" style={{ height: virtualTotalSize - virtualRows[virtualRows.length - 1]!.end }} /></tr>}
              </>
            )}
          </tbody>
        </table>
      </div>
      {footer}
    </div>
  )
}

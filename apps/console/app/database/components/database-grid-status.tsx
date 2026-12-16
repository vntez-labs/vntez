import { Button } from "@workspace/ui/components/button"

export function DatabaseGridStatus({
  totalCount,
  page,
  totalPages,
  columnCount,
  canEditRows,
}: {
  totalCount: number
  page: number
  totalPages: number
  columnCount: number
  canEditRows: boolean
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
      <p className="tabular-nums">
        <span className="font-semibold text-foreground">{totalCount.toLocaleString()}</span> rows · Page {page} / {totalPages} · {columnCount} columns
      </p>
      <span>{canEditRows ? "Double-click any cell to edit" : "Read only"}</span>
    </div>
  )
}

export function DatabaseGridFooter({
  displayedRows,
  totalCount,
  page,
  totalPages,
  isLoading,
  onPageChange,
}: {
  displayedRows: number
  totalCount: number
  page: number
  totalPages: number
  isLoading: boolean
  onPageChange: (page: number) => void
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-2 py-2.5 text-xs">
      <span className="text-muted-foreground tabular-nums">
        Showing {displayedRows} of {totalCount.toLocaleString()}
      </span>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1 || isLoading} onClick={() => onPageChange(page - 1)} className="h-7 text-xs">Previous</Button>
        <span className="min-w-16 text-center font-mono text-muted-foreground tabular-nums">{page} / {totalPages}</span>
        <Button variant="outline" size="sm" disabled={page >= totalPages || isLoading} onClick={() => onPageChange(page + 1)} className="h-7 text-xs">Next</Button>
      </div>
    </div>
  )
}

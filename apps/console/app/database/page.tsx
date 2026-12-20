"use client"


import { Input } from "@workspace/ui/components/input"
import React, { useState } from "react"
import { AuthGuard } from "@workspace/auth/guard"
import { ConsoleShell } from "@/components/console/shell/shell"
import { ConsolePageHeader } from "@/components/console/page-header/page-header"
import { IconFileCode as FileCode, IconPlus as Plus, IconRefresh as RefreshCw, IconSearch as Search, IconTerminal as Terminal } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button"
import { TableSkeleton } from "@workspace/ui/components/skeleton"
import { useDatabaseManager } from "../../features/database/model/hooks/use-database-manager"
import { DatabaseTableTabs } from "../../features/database/ui/database-table-tabs"
import { DatabaseGrid } from "../../features/database/ui/database-grid"
import { DatabaseBatchToolbar } from "../../features/database/ui/database-batch-toolbar"
import { DatabaseRowModal } from "../../features/database/ui/database-row-modal"
import { DatabaseSqlModal } from "../../features/database/ui/database-sql-modal"
import { DatabaseSqlRunnerModal } from "../../features/database/ui/database-sql-runner-modal"

export default function DatabasePage() {
  return (
    <AuthGuard>
      <ConsoleShell>
        <DatabaseContent />
      </ConsoleShell>
    </AuthGuard>
  )
}

function DatabaseContent() {
  const {
    tables,
    selectedTableName,
    setSelectedTableName,
    isLoadingTables,
    fetchTables,
    currentTableMeta,
    rows,
    totalCount,
    page,
    setPage,
    limit,
    sorting,
    setSorting,
    searchQuery,
    setSearchQuery,
    isLoadingRows,
    rowsError,
    canEditRows,
    refreshRows,
    selectedPks,
    setSelectedPks,
    isDeleting,
    handleToggleSelectRow,
    handleToggleSelectAll,
    handleDeleteSelected,
    handleDeleteSingle,
    handleSaveRow,
    handleSaveBatchRows,
  } = useDatabaseManager()

  const [editingRow, setEditingRow] = useState<Record<string, unknown> | null>(
    null
  )
  const [rowModalTable, setRowModalTable] = useState<string | null>(null)
  const [isSqlModalOpen, setIsSqlModalOpen] = useState(false)
  const [isSqlRunnerOpen, setIsSqlRunnerOpen] = useState(false)

  return (
    <div className="flex w-full min-w-0 flex-col gap-4">
      <ConsolePageHeader
        title="Database Explorer"
        badge={
          <span className="font-mono text-[13px] text-secondary-foreground">{tables.length} bảng</span>
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsSqlModalOpen(true)}
              className="h-9 cursor-pointer gap-1.5 text-[13px]"
              title="Inspect the database schema"
            >
              <FileCode className="size-4 text-secondary-foreground" />
              <span className="hidden sm:inline">Schema</span>
            </Button>

            <Button
              size="sm"
              onClick={() => setIsSqlRunnerOpen(true)}
              className="h-9 cursor-pointer gap-1.5 text-[13px]"
              title="Mở trình thực thi truy vấn SQL trực tiếp"
            >
              <Terminal className="size-4" />
              <span>SQL editor</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={fetchTables}
              disabled={isLoadingTables}
              className="size-9 cursor-pointer p-0 text-secondary-foreground"
              title="Tải lại danh sách bảng"
              aria-label="Tải lại danh sách bảng"
            >
              <RefreshCw
                className={`size-3.5 ${isLoadingTables ? "animate-spin" : ""}`}
              />
            </Button>
          </>
        }
      />

      <DatabaseTableTabs
        tables={tables}
        selectedTable={selectedTableName}
        onSelectTable={(t) => {
          setRowModalTable(null)
          setSelectedTableName(t)
          setPage(1)
          setSearchQuery("")
          setSorting([])
        }}
        isLoading={isLoadingTables}
      />

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative max-w-md flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
              aria-label="Search database rows"
              placeholder={`Search text values in ${selectedTableName || "table"}...`}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setPage(1)
            }}
            className="h-9 w-full rounded-md border border-input bg-background pr-3 pl-9 text-[13px] text-foreground outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        {currentTableMeta && (
          <Button
            size="sm"
            variant="outline"
            disabled={!canEditRows}
            onClick={() => {
              setEditingRow(null)
              setRowModalTable(selectedTableName)
            }}
            className="h-9 shrink-0 cursor-pointer gap-1.5 text-[13px]"
          >
            <Plus className="size-3.5" />
            <span>Thêm Bản ghi</span>
          </Button>
        )}
      </div>

      {isLoadingTables || (!currentTableMeta && isLoadingRows) ? (
        <div className="console-panel p-4">
          <TableSkeleton rows={7} columns={6} />
        </div>
      ) : currentTableMeta ? (
        <DatabaseGrid
          tableMeta={currentTableMeta}
          rows={rows}
          totalCount={totalCount}
          page={page}
          limit={limit}
          sorting={sorting}
          onSortingChange={(nextSorting) => {
            setSorting(nextSorting)
            setPage(1)
          }}
          error={rowsError}
          canEditRows={canEditRows}
          onPageChange={setPage}
          selectedPks={selectedPks}
          onToggleSelectRow={handleToggleSelectRow}
          onToggleSelectAll={handleToggleSelectAll}
          onEditRow={(row) => {
            setEditingRow(row)
            setRowModalTable(selectedTableName)
          }}
          onDeleteSingle={handleDeleteSingle}
          isLoading={isLoadingRows}
          onSaveBatchRows={handleSaveBatchRows}
        />
      ) : (
        <div className="console-panel p-12 text-center text-xs text-muted-foreground">
          Vui lòng chọn một bảng dữ liệu từ danh sách phía trên.
        </div>
      )}

      <DatabaseBatchToolbar
        selectedCount={selectedPks.size}
        tableName={selectedTableName}
        onClearSelection={() => setSelectedPks(new Set())}
        onDeleteSelected={handleDeleteSelected}
        isDeleting={isDeleting}
      />

      {currentTableMeta && rowModalTable === selectedTableName && (
        <DatabaseRowModal
          key={rowModalTable}
          isOpen
          onClose={() => {
            setRowModalTable(null)
            setEditingRow(null)
          }}
          tableMeta={currentTableMeta}
          initialRow={editingRow}
          onSave={(data) => handleSaveRow(editingRow, data)}
        />
      )}

      <DatabaseSqlModal
        isOpen={isSqlModalOpen}
        onClose={() => setIsSqlModalOpen(false)}
        tables={tables}
        isLoading={isLoadingTables}
      />

      <DatabaseSqlRunnerModal
        isOpen={isSqlRunnerOpen}
        onClose={() => setIsSqlRunnerOpen(false)}
        tables={tables}
        defaultTable={selectedTableName}
        onTableMutated={refreshRows}
      />
    </div>
  )
}

"use client"

import { IconDatabase as Database, IconTable as Table } from "@workspace/ui/icons"
import { CustomSelect } from "@workspace/ui/components/custom-select"
import type { TableMeta } from "../model/types"

export function DatabaseTableTabs({
  tables,
  selectedTable,
  onSelectTable,
  isLoading,
}: {
  tables: TableMeta[]
  selectedTable: string
  onSelectTable: (tableName: string) => void
  isLoading: boolean
}) {
  const current = tables.find((table) => table.name === selectedTable)
  const options = tables.map((table) => ({
    value: table.name,
    label: table.name,
    description: `${table.rowCount.toLocaleString()} rows · ${table.columns.length} columns`,
    icon: <Table className="size-4 text-secondary-foreground" aria-hidden="true" />,
  }))

  return (
    <section className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between" aria-label="Database table selector">
      <div className="min-w-0">
        <label className="mb-1.5 inline-flex items-center gap-2 text-[13px] font-semibold text-foreground">
          <Database className="size-4 text-secondary-foreground" aria-hidden="true" />
          Table
        </label>
        <CustomSelect
          ariaLabel="Search and select database table"
          value={selectedTable}
          onChange={onSelectTable}
          options={options}
          placeholder="Select a table"
          searchable
          searchPlaceholder="Search tables..."
          variant="outline"
          disabled={isLoading || tables.length === 0}
          className="max-w-[440px]"
        />
      </div>
      {current && (
        <p className="pb-1 text-[13px] text-secondary-foreground tabular-nums">
          <span className="font-mono font-semibold text-foreground">{current.name}</span>
          <span className="mx-2 text-muted-foreground">·</span>
          {current.rowCount.toLocaleString()} rows
          <span className="mx-2 text-muted-foreground">·</span>
          {current.columns.length} columns
        </p>
      )}
    </section>
  )
}

"use client"

import { useCallback } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "@workspace/ui/lib/api-client"
import { queryKeys } from "@/lib/query-keys"

interface TableRows {
  rows: Record<string, unknown>[]
  totalCount: number
}

export function useDatabaseRows(
  table: string,
  page: number,
  limit: number,
  search: string,
  sortBy?: string,
  sortOrder: "asc" | "desc" = "desc",
) {
  const queryClient = useQueryClient()
  const queryParams = new URLSearchParams({ table, page: String(page), limit: String(limit), search })
  if (sortBy) {
    queryParams.set("sortBy", sortBy)
    queryParams.set("sortOrder", sortOrder)
  }
  const queryKey = queryKeys.database.rows(table, page, limit, search, sortBy, sortOrder)
  const rowsQuery = useQuery({
    queryKey,
    enabled: Boolean(table),
    queryFn: async ({ signal }) => {
      const response = await api.get<TableRows & { success: boolean }>(`/api/database/rows?${queryParams}`, { silent: true, signal })
      if (!response.success || !Array.isArray(response.rows) || typeof response.totalCount !== "number") {
        throw new Error("Database rows response was invalid")
      }
      return { rows: response.rows, totalCount: response.totalCount }
    },
  })
  const refreshRows = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey })
  }, [queryClient, queryKey])
  const data = rowsQuery.data
  return {
    requestKey: JSON.stringify(queryKey),
    rows: data?.rows ?? [],
    totalCount: data?.totalCount ?? 0,
    isLoadingRows: Boolean(table) && rowsQuery.isPending,
    error: rowsQuery.error instanceof Error ? rowsQuery.error.message : null,
    canEditRows: Boolean(data),
    refreshRows,
  }
}

"use client"

import { useMemo } from "react"
import { Input } from "@workspace/ui/components/input"
import { createColumnHelper, createSortedRowModel, rowSortingFeature, tableFeatures, useTable } from "@tanstack/react-table"
import { IconBan as Ban, IconCircleCheck as CheckCircle, IconSearch as Search, IconTrash as Trash2 } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button"
import { ConsoleStatus, type ConsoleStatusTone } from "@/components/console/status/status"
import { useTelebotStore } from "../model/telebot-store"
import { DataTable, DataTableSortHeader } from "@workspace/ui/components/data-table"
import type { TelegramSubscriber } from "../model/types"

const subscriberTableFeatures = tableFeatures({ rowSortingFeature, sortedRowModel: createSortedRowModel() })
const subscriberColumn = createColumnHelper<typeof subscriberTableFeatures, TelegramSubscriber>()

function formatJoinedAt(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })
}

const statusLabels = {
  active: { label: "Active", tone: "success" },
  blocked: { label: "Blocked", tone: "danger" },
  pending: { label: "Pending", tone: "warning" },
} satisfies Record<string, { label: string; tone: ConsoleStatusTone }>

export function SubscribersTable() {
  const {
    subscribers,
    searchQuery,
    setSearchQuery,
    toggleBlockSubscriber,
    deleteSubscriber,
    isLoading,
  } = useTelebotStore()

  const query = searchQuery.trim().toLowerCase()
  const filtered = useMemo(
    () =>
      subscribers.filter((subscriber) =>
        [
          String(subscriber.chat_id),
          subscriber.email,
          subscriber.username,
          subscriber.first_name,
          subscriber.user_id,
        ].some((value) => value?.toLowerCase().includes(query))
      ),
    [query, subscribers]
  )

  const columns = useMemo(
    () =>
      subscriberColumn.columns([
        subscriberColumn.accessor((s) => s.first_name || s.username || "", {
          id: "subscriber",
          header: ({ column }) => <DataTableSortHeader column={column} label="Subscriber" />,
          cell: ({ row }) => {
            const s = row.original
            return (
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  {s.first_name || "Unknown"}
                  {s.username && (
                    <span className="ml-1.5 font-mono text-xs font-normal text-muted-foreground">
                      @{s.username}
                    </span>
                  )}
                </p>
                {s.email && (
                  <p className="truncate text-xs text-muted-foreground">{s.email}</p>
                )}
              </div>
            )
          },
        }),
        subscriberColumn.accessor("chat_id", {
          header: ({ column }) => <DataTableSortHeader column={column} label="Chat ID" />,
          cell: ({ getValue }) => (
            <span className="font-mono text-xs text-foreground tabular-nums">{getValue()}</span>
          ),
        }),
        subscriberColumn.accessor((s) => s.user_id || "", {
          id: "iamAccount",
          header: ({ column }) => <DataTableSortHeader column={column} label="IAM Account" />,
          cell: ({ getValue }) => {
            const val = getValue()
            return (
              <span className={`font-mono text-xs ${val ? "text-foreground" : "text-muted-foreground"}`}>
                {val || "Not linked"}
              </span>
            )
          },
        }),
        subscriberColumn.accessor("joined_at", {
          header: ({ column }) => <DataTableSortHeader column={column} label="Joined" />,
          cell: ({ getValue }) => (
            <span className="whitespace-nowrap text-xs text-muted-foreground tabular-nums">
              {formatJoinedAt(getValue())}
            </span>
          ),
        }),
        subscriberColumn.accessor("status", {
          header: ({ column }) => <DataTableSortHeader column={column} label="Status" />,
          cell: ({ getValue }) => {
            const status = statusLabels[getValue()] ?? statusLabels.active
            return <ConsoleStatus tone={status.tone}>{status.label}</ConsoleStatus>
          },
        }),
        subscriberColumn.display({
          id: "actions",
          header: "",
          enableSorting: false,
          cell: ({ row }) => {
            const subscriber = row.original
            const isActive = subscriber.status === "active"
            return (
              <div className="flex items-center justify-end gap-0.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  title={isActive ? "Block subscriber" : "Unblock subscriber"}
                  onClick={() => toggleBlockSubscriber(subscriber.chat_id)}
                  className="size-8 cursor-pointer text-muted-foreground hover:text-foreground"
                >
                  {isActive ? <Ban className="size-3.5" /> : <CheckCircle className="size-3.5" />}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  title="Remove subscriber"
                  onClick={() => deleteSubscriber(subscriber.chat_id)}
                  className="size-8 cursor-pointer text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            )
          },
        }),
      ]),
    [deleteSubscriber, toggleBlockSubscriber]
  )

  const table = useTable({
    features: subscriberTableFeatures,
    columns,
    data: filtered,
    getRowId: (subscriber) => String(subscriber.chat_id),
  })

  return (
    <section className="space-y-3" aria-label="Subscribers">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="subscriber-search"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search by name, @username, email, or Chat ID..."
            className="h-8 w-full pl-8.5 text-xs"
          />
        </div>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {filtered.length} {filtered.length === 1 ? "subscriber" : "subscribers"}
        </span>
      </div>

      <DataTable
        table={table}
        label="Subscribers"
        isLoading={isLoading}
        emptyState={
          <div className="py-10 text-center text-xs text-muted-foreground">
            {subscribers.length
              ? "No subscribers match your search."
              : "No subscribers yet. Link your Telegram account above or add one manually."}
          </div>
        }
        tableClassName="min-w-[780px]"
      />
    </section>
  )
}

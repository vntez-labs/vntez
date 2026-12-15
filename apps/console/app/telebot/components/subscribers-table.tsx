"use client"


import { Input } from "@workspace/ui/components/input"
import { useMemo } from "react"
import { createColumnHelper, createSortedRowModel, rowSortingFeature, tableFeatures, useTable } from "@tanstack/react-table"
import { Ban, CheckCircle, Mail, Search, Trash2, UserPlus } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { ConsoleStatus, type ConsoleStatusTone } from "@/components/console-status"
import { useTelebotStore } from "../telebot-store"
import { DataTable, DataTableSortHeader } from "@workspace/ui/components/data-table"
import type { TelegramSubscriber } from "../telebot-types"

const subscriberTableFeatures = tableFeatures({ rowSortingFeature, sortedRowModel: createSortedRowModel() })
const subscriberColumn = createColumnHelper<typeof subscriberTableFeatures, TelegramSubscriber>()

function formatJoinedAt(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? "Unknown"
    : date.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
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
    openAddModal,
    deleteSubscriber,
    isLoading,
  } = useTelebotStore()
  const query = searchQuery.trim().toLowerCase()
  const filtered = useMemo(() => subscribers.filter((subscriber) =>
    [
      String(subscriber.chat_id),
      subscriber.email,
      subscriber.username,
      subscriber.first_name,
      subscriber.user_id,
    ].some((value) => value?.toLowerCase().includes(query)),
  ), [query, subscribers])
  const columns = useMemo(() => subscriberColumn.columns([
    subscriberColumn.accessor("email", {
      header: ({ column }) => <DataTableSortHeader column={column} label="Account" />,
      cell: ({ row }) => (
        <div className="flex min-w-0 items-start gap-2.5">
          <Mail className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <div className="min-w-0">
            <p className="max-w-64 truncate text-sm font-medium text-foreground">{row.original.email || "No email"}</p>
            <p className="max-w-64 truncate text-[13px] text-secondary-foreground">{row.original.first_name || "Telegram account"}</p>
            <p className="mt-0.5 font-mono text-[13px] text-secondary-foreground md:hidden">Chat ID: {row.original.chat_id}</p>
          </div>
        </div>
      ),
    }),
    subscriberColumn.accessor("chat_id", {
      header: ({ column }) => <DataTableSortHeader column={column} label="Chat ID" />,
      cell: ({ getValue }) => <span className="font-mono text-[13px] text-foreground tabular-nums">{getValue()}</span>,
    }),
    subscriberColumn.accessor((subscriber) => subscriber.username || subscriber.first_name || "", {
      id: "telegramUser",
      header: ({ column }) => <DataTableSortHeader column={column} label="Telegram user" />,
      cell: ({ row }) => <div><p className="text-sm font-medium text-foreground">{row.original.first_name || "Unknown"}</p><p className="text-[13px] text-secondary-foreground">{row.original.username ? `@${row.original.username}` : "No username"}</p></div>,
    }),
    subscriberColumn.accessor((subscriber) => subscriber.user_id || "", {
      id: "iamAccount",
      header: ({ column }) => <DataTableSortHeader column={column} label="IAM account" />,
      cell: ({ getValue }) => <span className="max-w-48 break-all font-mono text-[13px] text-foreground">{getValue() || "Not linked"}</span>,
    }),
    subscriberColumn.accessor("joined_at", {
      header: ({ column }) => <DataTableSortHeader column={column} label="Joined" />,
      cell: ({ getValue }) => <span className="whitespace-nowrap text-[13px] text-secondary-foreground tabular-nums">{formatJoinedAt(getValue())}</span>,
    }),
    subscriberColumn.accessor("status", {
      header: ({ column }) => <DataTableSortHeader column={column} label="Status" />,
      cell: ({ getValue }) => { const status = statusLabels[getValue()]; return <ConsoleStatus tone={status.tone}>{status.label}</ConsoleStatus> },
    }),
    subscriberColumn.display({
      id: "actions",
      header: "Actions",
      enableSorting: false,
      cell: ({ row }) => {
        const subscriber = row.original
        const isActive = subscriber.status === "active"
        return (
          <div className="flex min-w-24 items-center justify-end gap-1">
            <Button type="button" variant="ghost" size="icon" aria-label={isActive ? "Block subscriber" : "Unblock subscriber"} title={isActive ? "Block subscriber" : "Unblock subscriber"} onClick={() => toggleBlockSubscriber(subscriber.chat_id)} className="size-9 text-secondary-foreground">
              {isActive ? <Ban className="size-4" aria-hidden="true" /> : <CheckCircle className="size-4" aria-hidden="true" />}
            </Button>
            <Button type="button" variant="ghost" size="icon" aria-label="Delete subscriber" title="Delete subscriber" onClick={() => deleteSubscriber(subscriber.chat_id)} className="size-9 text-destructive"><Trash2 className="size-4" aria-hidden="true" /></Button>
          </div>
        )
      },
    }),
  ]), [deleteSubscriber, toggleBlockSubscriber])
  const table = useTable({ features: subscriberTableFeatures, columns, data: filtered, getRowId: (subscriber) => String(subscriber.chat_id) })

  return (
    <section className="console-panel" aria-labelledby="subscribers-heading">
      <div className="flex flex-col justify-between gap-3 border-b border-border p-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <h2 id="subscribers-heading">Subscriber directory</h2>
          <Badge variant="outline" className="font-mono text-[13px] tabular-nums">
            {filtered.length.toLocaleString("en-US")}
          </Badge>
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <div className="relative min-w-0 flex-1 sm:w-72 sm:flex-none">
            <label className="sr-only" htmlFor="subscriber-search">
              Search subscribers
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="subscriber-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Email, account ID, or Chat ID"
              className="h-9 w-full rounded-md border border-input bg-background pr-3 pl-9 text-[13px] text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
            />
          </div>
          <Button size="sm" onClick={openAddModal} className="h-9 shrink-0 gap-1.5">
            <UserPlus className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Add subscriber</span>
            <span className="sm:hidden">Add</span>
          </Button>
        </div>
      </div>

      <DataTable
        table={table}
        label="Subscriber directory"
        isLoading={isLoading}
        emptyState={(
          <div className="space-y-1 px-5 py-10 text-center">
            <p className="text-sm font-medium text-foreground">{subscribers.length ? "No matching subscribers" : "No subscribers yet"}</p>
            <p className="text-[13px] text-secondary-foreground">{subscribers.length ? "Change the search terms to find a Telegram account." : "Add a subscriber or connect an account using the Telegram link above."}</p>
          </div>
        )}
        tableClassName="min-w-[980px]"
      />
    </section>
  )
}

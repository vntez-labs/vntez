"use client"

import { useMemo } from "react"
import { createColumnHelper, createSortedRowModel, rowSortingFeature, tableFeatures, useTable } from "@tanstack/react-table"
import { IconCheck as Check, IconCopy as Copy, IconFingerprint as Fingerprint, IconMail as Mail, IconPencil as Pencil, IconShield as Shield, IconTrash as Trash2, IconUser as UserRound } from "@workspace/ui/icons"
import { DataTable, DataTableSortHeader } from "@workspace/ui/components/data-table"
import { formatDate } from "@workspace/ui/lib/formatters"
import type { SupabaseAuthUser } from "@/features/users/server/console-users"
import { useUsersStore } from "../model/users-store"

const usersTableFeatures = tableFeatures({ rowSortingFeature, sortedRowModel: createSortedRowModel() })
const userColumn = createColumnHelper<typeof usersTableFeatures, SupabaseAuthUser>()

function RoleLabel({ role }: { role: string }) {
  const normalized = role.toLowerCase()
  const label = normalized.includes("admin") ? "Admin" : normalized.includes("dev") ? "Developer" : normalized.includes("operator") ? "Operator" : "Viewer"
  return <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-foreground">{label === "Admin" && <Shield className="size-3.5 text-primary" aria-hidden="true" />}{label}</span>
}

export function UsersTable() {
  const {
    users, isLoading, searchQuery, copiedId, handleCopy, selectedUser,
    setSelectedUser, openEditUserModal, setDeletingUser,
  } = useUsersStore()
  const query = searchQuery.toLowerCase()
  const filteredUsers = useMemo(() => users.filter((user) =>
    [user.name, user.email, user.id, user.role].some((value) => value.toLowerCase().includes(query)),
  ), [query, users])
  const columns = useMemo(() => userColumn.columns([
    userColumn.accessor("name", {
      header: ({ column }) => <DataTableSortHeader column={column} label="User" />,
      cell: ({ row }) => {
        const user = row.original
        return (
          <div className="flex min-w-0 items-center gap-2.5">
            {user.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.avatar} alt="" className="size-8 shrink-0 rounded-full object-cover" />
            ) : <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{user.name ? user.name.slice(0, 2).toUpperCase() : <UserRound className="size-4" />}</span>}
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 truncate text-sm font-semibold text-foreground">
                <span className="truncate">{user.name}</span>
                {user.isCurrentUser && <span className="shrink-0 text-[13px] font-medium text-primary">You</span>}
              </p>
              <p className="flex max-w-56 items-center gap-1 truncate text-[13px] text-secondary-foreground"><Mail className="size-3.5 shrink-0" aria-hidden="true" /><span className="truncate">{user.email}</span></p>
            </div>
          </div>
        )
      },
    }),
    userColumn.accessor("id", {
      header: ({ column }) => <DataTableSortHeader column={column} label="UID" />,
      cell: ({ row }) => {
        const user = row.original
        return <div className="flex max-w-56 items-center gap-1 font-mono text-[13px] text-secondary-foreground"><Fingerprint className="size-3.5 shrink-0 text-primary" aria-hidden="true" /><span className="truncate" title={user.id}>{user.id}</span><button type="button" onClick={(event) => { event.stopPropagation(); handleCopy(user.id, user.id) }} title="Copy UID" aria-label={`Copy user ID ${user.id}`} className="rounded p-1 text-secondary-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary">{copiedId === user.id ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}</button></div>
      },
    }),
    userColumn.accessor("role", {
      header: ({ column }) => <DataTableSortHeader column={column} label="Role" />,
      cell: ({ getValue }) => <RoleLabel role={getValue()} />,
    }),
    userColumn.accessor("lastSignInAt", {
      header: ({ column }) => <DataTableSortHeader column={column} label="Last sign-in" />,
      cell: ({ getValue }) => <span className="whitespace-nowrap text-[13px] text-secondary-foreground tabular-nums">{formatDate(getValue(), true)}</span>,
    }),
    userColumn.display({
      id: "actions",
      header: "Actions",
      enableSorting: false,
      cell: ({ row }) => {
        const user = row.original
        return (
          <div className="flex min-w-36 items-center justify-end gap-1" onClick={(event) => event.stopPropagation()}>
            <button type="button" onClick={() => openEditUserModal(user)} title="Edit user and role" className="inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium text-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-primary"><Pencil className="size-3.5" aria-hidden="true" />Edit</button>
            <button type="button" onClick={() => setSelectedUser(user)} title="View user details" aria-label={`View ${user.name}`} className="inline-flex size-9 items-center justify-center rounded-md text-secondary-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"><UserRound className="size-4" aria-hidden="true" /></button>
            <button type="button" disabled={user.isCurrentUser} onClick={() => setDeletingUser(user)} title={user.isCurrentUser ? "Cannot delete your own account" : "Delete this account"} aria-label={`Delete ${user.name}`} className="inline-flex size-9 items-center justify-center rounded-md text-destructive hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:text-muted-foreground"><Trash2 className="size-4" aria-hidden="true" /></button>
          </div>
        )
      },
    }),
  ]), [copiedId, handleCopy, openEditUserModal, setDeletingUser, setSelectedUser])
  const table = useTable({ features: usersTableFeatures, columns, data: filteredUsers, getRowId: (user) => user.id })

  return (
    <DataTable
      table={table}
      label="Users"
      isLoading={isLoading}
      emptyState={<div className="space-y-2 px-5 py-12 text-center"><UserRound className="mx-auto size-8 text-secondary-foreground" aria-hidden="true" /><p className="text-sm text-secondary-foreground">No users found matching your search.</p></div>}
      onRowClick={setSelectedUser}
      getRowProps={(row) => ({ "aria-selected": selectedUser?.id === row.original.id, className: selectedUser?.id === row.original.id ? "bg-secondary/70" : "" })}
      tableClassName="min-w-[760px]"
    />
  )
}

"use client"


import { Input } from "@workspace/ui/components/input"
import React, { useEffect, useRef, useState } from "react"
import {
  Check,
  ChevronDown,
  Layers,
  Plus,
  Search,
  Shield,
} from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { usePermissionsStore } from "../permissions-store"

export function RoleSelector() {
  const {
    roles,
    resources,
    actions,
    selectedRoleId,
    setSelectedRoleId,
    rolePermissions,
    dirtyRoleIds,
    openCreateRoleModal,
    openCreateResourceModal,
  } = usePermissionsStore()

  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false)
    }
    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [isOpen])

  const totalCells = resources.length * actions.length
  const currentRole = roles.find((r) => r.id === selectedRoleId) || roles[0]
  const filteredRoles = roles.filter(
    (r) =>
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.description &&
        r.description.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  return (
    <div className="console-panel flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
      <div>
        <h2>System Root Roles</h2>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            onClick={() => {
              setIsOpen(!isOpen)
              setSearchQuery("")
            }}
            className="flex h-9 cursor-pointer items-center gap-2.5 rounded-lg border border-input bg-background px-3 text-[13px] font-medium text-foreground hover:border-muted-foreground"
          >
            <Shield className="size-4 shrink-0 text-primary" />
            <span className="font-semibold capitalize">
              {currentRole?.name || "Select role"}
            </span>
            <ChevronDown
              className={`size-3.5 text-secondary-foreground transition-transform ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {isOpen && (
            <div className="absolute right-0 top-full z-50 mt-1.5 flex w-72 flex-col rounded-xl border border-input bg-popover p-2 text-popover-foreground shadow-xl">
              <div className="relative mb-2">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter roles..."
                  className="h-8.5 w-full rounded-lg border border-input bg-background pr-3 pl-8 text-[13px] text-foreground outline-none focus:border-primary"
                />
              </div>

              <div className="max-h-60 space-y-0.5 overflow-y-auto">
                {filteredRoles.length === 0 ? (
                  <p className="p-3 text-center text-[13px] text-secondary-foreground">
                    No matching roles found.
                  </p>
                ) : (
                  filteredRoles.map((r) => {
                    const isSelected = r.id === selectedRoleId
                    const perms = rolePermissions[r.id]
                    const permCount = perms?.has("*:*")
                      ? totalCells
                      : perms?.size || 0
                    const isDirty = dirtyRoleIds.has(r.id)
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => {
                          setSelectedRoleId(r.id)
                          setIsOpen(false)
                        }}
                        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] ${
                          isSelected
                            ? "bg-[var(--console-nav-active-bg)] font-semibold text-[var(--console-nav-active-fg)]"
                            : "text-foreground hover:bg-secondary"
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="flex items-center gap-1.5 capitalize">
                            <span className="truncate">{r.name}</span>
                            {isDirty && (
                              <span
                                className="size-1.5 shrink-0 rounded-full bg-warning"
                                title="Unsaved changes"
                              />
                            )}
                          </span>
                          <p className="truncate font-mono text-xs text-muted-foreground">
                            {r.id}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <span className="font-mono text-xs text-secondary-foreground tabular-nums">
                            {permCount}/{totalCells}
                          </span>
                          {isSelected && <Check className="size-3.5" />}
                        </div>
                      </button>
                    )
                  })
                )}
              </div>
            </div>
          )}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={openCreateResourceModal}
          className="h-9 cursor-pointer gap-1.5 text-[13px]"
        >
          <Layers className="size-3.5 text-primary" />
          <span>Add Resource</span>
        </Button>

        <Button
          size="sm"
          onClick={openCreateRoleModal}
          className="h-9 cursor-pointer gap-1.5 text-[13px]"
        >
          <Plus className="size-3.5" />
          <span>Create Role</span>
        </Button>
      </div>
    </div>
  )
}
